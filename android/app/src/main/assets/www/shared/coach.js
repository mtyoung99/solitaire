/* Coach: a guided game. Pick Coach "Guided game" when you deal and the coach walks you through a
   whole winnable deal, one move at a time: it lights up the next move, says what it is and why, and
   adds a short strategy lesson the first time each idea comes up. Tap the lit-up cards (or "Do it for
   me"). You can play a different move: the coach works out a new winning line from there, or tells
   you if that move lost the deal. Ordinary games are left alone: Hint is there for those.
   Works the same in Klondike, Spider, FreeCell and Pyramid. The steps come from the solver's winning
   line (the same one Hint follows in winnable deals).
   Uses the app's globals from shared/app.js (G, hist, view, busy, PLAN, tip, undo, showMove,
   clearHint, render, save, solverHint, doMove, doDraw, after, snap). */
const COACH=(()=>{
let cur=null,pending=null,seq=0;
const B='<span class="cb">Coach</span>';
const btns=(...b)=>'<div class="tb">'+b.map(([id,t,pri])=>`<button id="${id}"${pri?' class="pri"':''}>${t}</button>`).join('')+'</div>';
const on=()=>!!(G&&G.coach&&!G.over&&view==='game');
function say(html,b){tip(B+html,0,b);$('tip').dataset.coach='1'}
function hide(){const t=$('tip');if(t.dataset.coach&&!t.hidden){t.hidden=true;delete t.dataset.coach}}

const rk=r=>r?r.p+(r.i==null?'':r.i):'-';
function key(m){
  if(!m)return null;
  if(m.k==='draw'||m.k==='deal')return m.k;
  if(m.k==='pair')return'pair:'+[rk(m.a),rk(m.b)].sort().join('+');
  return rk(m.from)+'>'+rk(m.to)+'#'+m.n;
}

/* ---------- strategy lessons: each one is shown the first time it comes up in a game ---------- */
const SUITN=['spades','hearts','diamonds','clubs'];
function lesson(H,m){
  const mode=H.mode;
  if(m.k==='draw')return mode==='pyramid'?['pdraw','When nothing pairs up, turn over the next stock card. Trips through the stock are limited, so pair everything you can first.']:['draw','When nothing on the table helps, turn over the stock. You can go through it as many times as you like.'];
  if(m.k==='deal')return['deal','Deal a new row only when the table has nothing useful left: it drops a card on top of every column.'];
  if(m.k==='pair'){
    const w=m.a.p==='w'||(m.b&&m.b.p==='w');
    if(!m.b)return['pking','Kings are worth 13 on their own, so they come off without a partner.'];
    if(w)return['pwaste','Use the waste card while it\'s on top. Once you turn over the next card it\'s buried until the next trip through the stock.'];
    return['pyr','Each pair you clear uncovers cards above it. Work your way up towards the top of the pyramid.'];
  }
  if(!m.cards)return null;
  const c=m.cards[0],src=m.from.p==='t'?H.t[m.from.i]:null,under=src&&m.k0>0?src[m.k0-1]:null,dest=m.to.p==='t'?H.t[m.to.i]:null;
  if(m.from.p==='f')return['back','A card can come back down off a foundation when you need it to build on.'];
  if(m.to.p==='f')return c.r===1?['ace','Aces always go straight to the foundations. Nothing can be built on an Ace on the table.']:['home','Sending a card home is safe once nothing on the table still needs it to build on.'];
  if(m.to.p==='c')return['cell','Free cells are short-term parking. Use one to reach a card you need, then empty it again soon.'];
  if(under&&!under.u)return['reveal','Turning over face-down cards is the main goal: every hidden card is one you can\'t use yet. The columns with the most hidden cards matter most.'];
  if(dest&&!dest.length)return mode==='klondike'?['king','Only a King can fill an empty column, so it pays to choose the King that frees the most.']:['empty','An empty column is the most useful space on the table. Use it to unlock cards, not to store them.'];
  if(m.from.p==='c')return['cellout','Moving cards out of the free cells keeps your options open for later.'];
  if(m.from.p==='w')return['waste','Playing the waste card lets you reach the one underneath.'];
  if(mode==='spider')return dest&&dest.length&&K.top(dest).s===c.s?['suit','Building in the same suit makes runs that move as one, and a full King-to-Ace run clears itself off the table.']:['any','In Spider any card can go on one a rank higher, but only same-suit runs move together, so mixed suits are a stopgap.'];
  if(m.n>1)return['run',mode==='freecell'?'You can move a whole run at once when there are enough free cells and empty columns to shuffle it across.':'A run of face-up cards in order moves as one.'];
  return['build','Building down in alternating colors keeps cards in order, ready to move together later.'];
}

/* ---------- the next step ---------- */
function plan(){ // the next move on a winning line, with its explanation
  const h=solverHint();
  if(h&&h.lost)return{lost:true};
  if(h&&h.m&&(h.m.k!=='move'||h.m.cards))return{m:h.m,text:h.text||(K.explain(G,h.m)+(h.extra||''))};
  const m=K.bestMove(G);return m?{m,text:K.explain(G,m)}:null;
}
function show(lead=''){
  if(!on())return;
  const t=++seq,slow=G.mode==='spider'&&!(PLAN&&PLAN.id===G.id);
  if(slow)say(lead+'Working out the next move…');
  setTimeout(()=>{
    if(t!==seq||!on())return;
    const p=plan();cur=null;
    if(!p){say(lead+'There are no moves left here.',btns(['coUndo','Undo',1],['coStop','Stop coaching']));return}
    if(p.lost){say(lead+'I can\'t find a way to win from here. Undo to get back on the winning line.',btns(['coUndo','Undo',1],['coStop','Stop coaching']));SND.blocked();return}
    cur=p.m;G._ls=G._ls||[];
    const L=lesson(G,p.m),les=L&&!G._ls.includes(L[0])?(G._ls.push(L[0]),L[1]):'';
    const first=!hist.length?'<div class="cl">Every move I show leads to a win. Tap the lit-up cards, or let me do it.</div>':'';
    say(lead+`<b class="cn">Move ${G.moves+1}.</b> `+p.text+(les?`<div class="cl">${les}</div>`:'')+first,
      btns(['coDo','Do it for me',1],['coStop','Stop coaching']));
    showMove(p.m,true);
  },slow?40:0);
}

/* ---------- hooks from the app ---------- */
function act(a){pending=a}
function afterMove(){
  const a=pending;pending=null;
  if(!on()){cur=null;return}
  show(a&&cur&&key(a)!==key(cur)?'You took a different move. ':'');
}
/* tapping a card of the move the coach lit up plays that exact move */
function tap(from,cards){
  if(!on()||!cur||cur.k!=='move'||!cards||!cur.cards)return null;
  if(rk(from)!==rk(cur.from)||!cards.some(c=>cur.cards.some(x=>x.id===c.id)))return null;
  return{from:cur.from,n:cur.n,to:cur.to};
}
function reset(){pending=null;cur=null;seq++;hide();if(G&&G.coach)setTimeout(()=>show(),60)}
function stop(){if(!G)return;G.coach=false;cur=null;seq++;hide();clearHint();render();save();tip('Coaching off. Hint is still there whenever you want it.',3000)}

$('tip').addEventListener('click',e=>{
  const id=e.target.id;if(!/^co(Do|Stop|Undo)$/.test(id))return;
  if(id==='coStop')return stop();
  if(id==='coUndo'){undo();return}
  if(id==='coDo'&&cur&&!busy){const m=cur;
    if(m.k==='draw'||m.k==='deal')doDraw();
    else if(m.k==='pair'){act(m);snap();K.pyRemove(G,m.a,m.b);SND.home();after()}
    else doMove({from:m.from,n:m.n,to:m.to});
  }
});
return{act,after:afterMove,reset,hide,show,tap,stop,get on(){return on()}};
})();
