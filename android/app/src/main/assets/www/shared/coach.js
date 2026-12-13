/* Coach: an optional helper that watches your play (switch it on in Style or when you deal).
   - After a move, it points out a clearly better move you passed up, or a move that hurts
     (splitting a same-suit run in Spider, wasting a free cell in FreeCell). Undo puts things back
     and lights up the better move.
   - In Klondike, FreeCell and Pyramid it quietly checks with the solver, a moment after each move,
     whether the deal can still be won. If your move is the one that lost it, it says so.
     (Spider's solver is too slow to run after every move on a phone, so Spider gets tips only.)
   - If you sit on a position for a while, it nudges you towards where to look, without giving the
     move away. "Show me" turns the nudge into a full hint.
   Uses the app's globals from shared/app.js (G, hist, PLAN, tip, undo, showMove, solverHint, sig). */
const COACH=(()=>{
let pending=null,hintKey=null,seq=0,idle=0,nudged=null,warned=null,alt=null;
const known=new Map(); // position -> true (can be won), false (can't), null (solver gave up)
const LIM={klondike:40000,freecell:40000,pyramid:150000};
const IDLE=40; // seconds without a move before a nudge
const on=()=>!!OPT.coach;
const clone=H=>JSON.parse(JSON.stringify(H));
const B='<span class="cb">Coach</span>';
const btns=(...b)=>'<div class="tb">'+b.map(([id,t,pri])=>`<button id="${id}"${pri?' class="pri"':''}>${t}</button>`).join('')+'</div>';
function say(html,ms,b){tip(B+html,ms,b);$('tip').dataset.coach='1'}
function hide(){const t=$('tip');if(t.dataset.coach&&!t.hidden){t.hidden=true;delete t.dataset.coach}}
const lc=s=>s.charAt(0).toLowerCase()+s.slice(1);

/* the same move, written the same way whether it came from a tap, a drag, a hint or the solver */
const rk=r=>r?r.p+(r.i==null?'':r.i):'-';
function key(m){
  if(!m)return null;
  if(m.k==='draw'||m.k==='deal')return m.k;
  if(m.k==='pair')return'pair:'+[rk(m.a),rk(m.b)].sort().join('+');
  return rk(m.from)+'>'+rk(m.to)+'#'+m.n;
}
/* turn what the player did into a move the engine can rate, in the position before it */
function asMove(H,a){
  if(a.k!=='move')return a;
  const k0=a.from.p==='t'?H.t[a.from.i].length-a.n:undefined,cards=K.grab(H,a.from,k0);
  return cards?{k:'move',from:a.from,n:a.n,to:a.to,k0,cards}:null;
}
/* a move that clearly gets something done */
function strong(H,m){
  if(!m)return null;
  if(m.k==='pair')return'pair';
  if(m.k!=='move'||!m.cards)return null;
  if(K.rateMove(H,m)<=-100)return null;
  const src=m.from.p==='t'?H.t[m.from.i]:null,under=src&&m.k0>0?src[m.k0-1]:null;
  if(m.to.p==='f'&&H.mode!=='spider')return'found';
  if(under&&!under.u)return'reveal';
  if(H.mode==='freecell'&&under&&[0,1,2,3].some(j=>K.canPlace(H,[under],{p:'f',i:j})))return'free';
  if((H.mode==='spider'||H.mode==='freecell')&&src&&m.k0===0&&m.to.p==='t'&&H.t[m.to.i].length)return'empty';
  return null;
}
const ids=(H,m)=>m.k==='pair'?[m.a,m.b].filter(Boolean).map(r=>K.pyRefCard(H,r).id).sort().join('+'):m.cards[0].id+'>'+m.to.p;
/* is the same useful move still there after what the player did? */
function still(H,b,idB){return K.allMoves(H).some(m=>strong(H,m)&&ids(H,m)===idB)}

/* ---------- after each move ---------- */
function act(a){pending=a;idle=0}
function hinted(m){hintKey=key(m);idle=0}
function planKey(H){ // the solver's next step from this position, if a plan is already worked out
  if(!PLAN||!G||PLAN.id!==G.id)return null;const s=sig(H),st=PLAN.steps.slice().reverse().find(x=>x.sig===s);return st?key(st.h.m):null;
}
function after(said){
  const a=pending;pending=null;
  if(!on()||!a||!G||G.over||!hist.length)return;
  const Gb=JSON.parse(hist[hist.length-1]),ak=key(a),guided=ak===hintKey||ak===planKey(Gb);hintKey=null;alt=null;
  if(!said&&!guided)review(Gb,a);
  check(Gb);
}
/* The coach never contradicts Hint: when Hint follows the solver (winnable deals, or a line the coach
   has shown), the coach only speaks up about moves that lose the deal; otherwise its "better move"
   is exactly the move Hint would have shown. */
function review(Gb,a){
  if((Gb.win&&SOLV[Gb.mode])||solves(Gb))return;
  const pm=asMove(Gb,a);if(!pm)return;
  if(strong(Gb,pm))return; // the player's own move got something done
  const hm=K.bestMove(Gb);if(!hm||hm.weak||key(hm)===key(a))return; // Hint would have shown this very move
  /* 1. a clearly better move that is now gone */
  const best=strong(Gb,hm)&&!still(G,hm,ids(Gb,hm))?hm:null;
  if(best){
    const lead=a.k==='draw'?(Gb.mode==='pyramid'?'Before turning another card, look again: ':'Before turning more cards, look at the table: '):a.k==='deal'?'Before dealing, look at the table: ':'Better first: ';
    alt=best;say(lead+lc(K.explain(Gb,best)),9000,btns(['cUndo','Undo, show me',1],['cX','Got it']));return;
  }
  /* 2. a move that does harm */
  if(pm.k!=='move')return;
  const src=pm.from.p==='t'?Gb.t[pm.from.i]:null,under=src&&pm.k0>0?src[pm.k0-1]:null,c=pm.cards[0];
  const splits=under&&under.u&&(Gb.mode==='spider'?(under.s===c.s&&under.r===c.r+1):(K.red(under)!==K.red(c)&&under.r===c.r+1));
  let why=null;
  if(Gb.mode==='spider'&&splits&&!(pm.to.p==='t'&&Gb.t[pm.to.i].length&&K.top(Gb.t[pm.to.i]).s===c.s))why=`That splits up a run of ${['spades','hearts','diamonds','clubs'][c.s]}. Runs in one suit move together, so keeping them whole makes later moves easier.`;
  else if(Gb.mode==='freecell'&&splits&&pm.to.p==='c')why='That breaks up a run to fill a free cell. Free cells are precious: use one when it frees a card you need.';
  else if(Gb.mode==='freecell'&&splits&&pm.to.p==='t'&&!Gb.t[pm.to.i].length)why='That breaks up a run to fill an empty column. Empty columns are the most useful space in FreeCell, so save them for moves that free something.';
  if(why){alt=null;say(why,8000,btns(['cUndo','Undo'],['cX','Got it']))}
}

/* ---------- can the deal still be won? ---------- */
function status(H){
  const s=sig(H);if(known.has(s))return known.get(s);
  const lim=LIM[H.mode];let v=null;
  try{const r=SOLV[H.mode].solve(clone(H),lim);v=r.ok?true:r.nodes<=lim?false:null}catch(e){v=null}
  known.set(s,v);if(known.size>400)known.delete(known.keys().next().value);return v;
}
function check(Gb){
  if(!LIM[G.mode]||!SOLV[G.mode])return;
  const t=++seq;
  setTimeout(()=>{ // wait for the cards to settle and for the player to pause
    if(t!==seq||!on()||!G||G.over||view!=='game'||busy)return;
    const now=sig(G);if(warned===now)return;
    if(status(Gb)!==true)return;
    if(status(G)===false){warned=now;alt=null;
      say('Careful: after that move, this deal can\'t be won anymore.',0,btns(['cBack','Undo',1],['cX','Keep playing']));SND.blocked()}
  },550);
}

/* ---------- nudges when you've been still a while ---------- */
const ord=n=>['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'][n];
function where(H,m){
  if(m.k==='draw')return H.mode==='pyramid'?'No pairs on show right now. Try the stock.':'Nothing on the table helps right now. Try the stock.';
  if(m.k==='deal')return'Time to deal a new row from the stock.';
  if(m.k==='pair')return(m.a.p==='w'||(m.b&&m.b.p==='w'))?'The top card of the waste pile can be used. What adds up to 13 with it?':m.b?'Two uncovered cards in the pyramid add up to 13. Can you spot them?':'There\'s a King you can take off.';
  if(m.from.p==='w')return'Take a look at the waste pile.';
  if(m.from.p==='c')return'Take a look at your free cells.';
  if(m.from.p==='f')return'Sometimes a card comes back down off a foundation. Have a look there.';
  return`Take a look at the ${ord(m.from.i)} column from the left.`;
}
function tick(){
  if(!on()||!G||view!=='game'||G.over||document.hidden||busy||!$('tip').hidden)return;
  if(['tut','setup','style','help','winModal'].some(id=>$(id)&&!$(id).hidden))return;
  if(++idle<IDLE)return;
  const s=sig(G);if(nudged===s)return;nudged=s;idle=0;
  let m=null;
  if((G.win||solves(G))&&SOLV[G.mode]){const h=solverHint();if(h&&h.lost&&G.win)return;if(h&&h.m&&(h.m.k!=='move'||h.m.cards))m=h.m} // the same move Hint would show
  if(!m)m=K.bestMove(G);if(!m)return;
  say(where(G,m),0,btns(['cShow','Show me',1],['cX','Not now']));
}
setInterval(tick,1000);

/* ---------- buttons on the coach's notes ---------- */
$('tip').addEventListener('click',e=>{
  const id=e.target.id;if(!/^c(Undo|Back|Show|X)$/.test(id))return;
  $('tip').hidden=true;
  if(id==='cUndo'){const m=alt;undo();if(m){hintKey=key(m);showMove(m)}}
  if(id==='cBack'){undo();
    const h=solverHint();if(h&&h.m&&!h.lost&&(h.m.k!=='move'||h.m.cards)){hintKey=key(h.m);say('This keeps the deal winnable: '+lc(h.text||(K.explain(G,h.m)+(h.extra||''))),7000);showMove(h.m)}}
  if(id==='cShow')$('hintBtn').click();
});

/* With the coach on, Hint follows the solver in any deal the coach knows can still be won,
   so Hint never suggests a move the coach would then call a losing one. */
function solves(H){return on()&&!!LIM[H.mode]&&!!SOLV[H.mode]&&(!!planKey(H)||status(H)===true)}
function reset(){pending=null;seq++;idle=0;alt=null;hide()}
/* switching the coach on: say once what it does */
function intro(){
  let seen=false;try{seen=localStorage.getItem('sol-coach-intro')}catch(e){}
  if(seen||!on()||view!=='game')return;
  clearTimeout(intro._t);if(!$('tip').hidden||!$('tut').hidden){intro._t=setTimeout(intro,6000);return}
  try{localStorage.setItem('sol-coach-intro','1')}catch(e){}
  say('I\'ll point out better moves, warn you if a move loses the deal, and nudge you if you\'re stuck. Turn me off in Style.',7000);
}
return{act,hinted,after,reset,hide,intro,solves};
})();
