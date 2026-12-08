/* ===== Shared card engine =====
   Piles, legal moves, drawing, hints and dealing. Each game in games/<name>/rules.js adds its own
   deal and any special rules to K. */
var GAMES_UI={},SOLV={},WIN={},RATE={};
const K=(()=>{
/* seeded shuffle: the same seed always gives the same deal (used for winnable deals and restarts) */
const rng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
let R=Math.random;
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=(R()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const SUIT=['♠','♥','♦','♣'],RANK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const red=c=>c.s===1||c.s===2;
const nm=c=>RANK[c.r]+SUIT[c.s];
const longName=c=>['','Ace','2','3','4','5','6','7','8','9','10','Jack','Queen','King'][c.r]+' of '+['spades','hearts','diamonds','clubs'][c.s];
let uid=0;
const card=(s,r,deck=0)=>({id:'c'+(deck*52+s*13+r-1),s,r,u:false});
const deck52=()=>{const d=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)d.push(card(s,r));return d};
const top=a=>a[a.length-1];

/* ---------- generic pile access ---------- */
/* refs: {p:'t',i}, {p:'f',i}, {p:'c',i}, {p:'w'}, {p:'s'}, {p:'py',i} */
function pile(G,ref){
  if(ref.p==='t')return G.t[ref.i];
  if(ref.p==='f')return G.f[ref.i];
  if(ref.p==='w')return G.waste;
  if(ref.p==='s')return G.stock;
  if(ref.p==='c')return G.cells[ref.i]?[G.cells[ref.i]]:[];
  return null;
}
const same=(a,b)=>a&&b&&a.p===b.p&&(a.i===b.i);

function seqOK(G,cards){
  if(!cards.length||cards.some(c=>!c.u))return false;
  for(let k=1;k<cards.length;k++){
    const a=cards[k-1],b=cards[k];
    if(G.mode==='spider'){if(a.s!==b.s||a.r!==b.r+1)return false}
    else if(red(a)===red(b)||a.r!==b.r+1)return false;
  }
  return true;
}
function canPlace(G,cards,to){
  const c=cards[0];
  if(to.p==='f'){
    if(cards.length!==1||G.mode==='spider'||G.mode==='pyramid')return false;
    const f=G.f[to.i];return f.length?(top(f).s===c.s&&c.r===top(f).r+1):c.r===1;
  }
  if(to.p==='c'){return G.mode==='freecell'&&cards.length===1&&!G.cells[to.i]}
  if(to.p==='t'){
    const t=G.t[to.i];
    if(G.mode==='freecell'&&cards.length>maxMove(G,!t.length))return false;
    if(!t.length)return G.mode==='klondike'?c.r===13:true;
    const b=top(t);if(!b.u)return false;
    if(G.mode==='spider')return b.r===c.r+1;
    return red(b)!==red(c)&&b.r===c.r+1;
  }
  return false;
}
function maxMove(G,toEmpty){const fc=G.cells.filter(x=>!x).length,ec=G.t.filter(t=>!t.length).length-(toEmpty?1:0);return(fc+1)*Math.pow(2,Math.max(0,ec))}
/* which cards would be picked up by touching card index k of a pile */
function grab(G,ref,k){
  if(ref.p==='w')return G.waste.length?[top(G.waste)]:null;
  if(ref.p==='f')return G.f[ref.i].length&&G.mode!=='spider'?[top(G.f[ref.i])]:null;
  if(ref.p==='c')return G.cells[ref.i]?[G.cells[ref.i]]:null;
  if(ref.p==='t'){const t=G.t[ref.i];if(k==null)k=t.length-1;const cs=t.slice(k);return cs.length&&seqOK(G,cs)?cs:null}
  return null;
}
function flipTop(G,ref){if(ref.p==='t'){const t=G.t[ref.i];if(t.length&&!top(t).u){top(t).u=true;return true}}return false}
function removeCards(G,ref,n){
  if(ref.p==='c'){const c=G.cells[ref.i];G.cells[ref.i]=null;return[c]}
  const a=pile(G,ref);return a.splice(a.length-n,n);
}
/* move: {from:ref,n,to:ref} */
function move(G,m){
  const cs=removeCards(G,m.from,m.n);
  if(m.to.p==='c')G.cells[m.to.i]=cs[0];else pile(G,m.to).push(...cs);
  cs.forEach(c=>c.u=true);
  const flipped=flipTop(G,m.from);
  G.moves++;G.idle=0;G.lastMv={from:m.from,to:m.to,id:cs[0].id};
  let run=null;if(G.mode==='spider')run=K.spiderCheck(G,m.to.i);
  if(G.mode==='freecell')K.autoSafe(G);
  return{flipped,run};
}
function draw(G){
  if(G.mode==='pyramid')return K.pyDraw(G);
  if(!G.stock.length){
    if(!G.waste.length)return null;
    G.stock=G.waste.reverse().map(c=>(c.u=false,c));G.waste=[];G.passes++;G.idle++;G.moves++;return{recycled:true};
  }
  const n=Math.min(G.draw,G.stock.length);for(let k=0;k<n;k++){const c=G.stock.pop();c.u=true;G.waste.push(c)}
  G.moves++;return{drew:n};
}
const won=G=>G.mode==='spider'?G.done===8:G.mode==='pyramid'?G.py.every(c=>!c):G.f.every(f=>f.length===13);
/* Klondike: can the rest be finished automatically? */
const canFinish=G=>(G.mode==='klondike'&&!G.stock.length&&!G.waste.length&&G.t.every(t=>t.every(c=>c.u)))||(G.mode==='freecell'&&G.t.every(t=>t.every((c,k)=>!k||t[k-1].r>c.r)));
function finishStep(G){ // one card to foundation, lowest first
  let best=null;
  const srcs=[...G.t.map((t,i)=>({p:'t',i})),...(G.mode==='freecell'?G.cells.map((c,i)=>({p:'c',i})):[]),{p:'w'}];
  for(const r of srcs){const g=grab(G,r);if(!g||g.length!==1)continue;for(let j=0;j<4;j++)if(canPlace(G,g,{p:'f',i:j})&&(!best||g[0].r<best.r))best={m:{from:r,n:1,to:{p:'f',i:j}},r:g[0].r}}
  return best?best.m:null;
}

/* ---------- hints: best next move with a plain-English reason ---------- */
function allMoves(G){
  const out=[];
  if(G.mode==='pyramid'){
    const refs=[];for(let i=0;i<28;i++)if(K.pyFree(G,i))refs.push({p:'py',i});if(G.waste.length)refs.push({p:'w'});
    for(const a of refs){if(K.pyCanPair(G,a,null))out.push({k:'pair',a,b:null})}
    for(let x=0;x<refs.length;x++)for(let y=x+1;y<refs.length;y++)if(K.pyCanPair(G,refs[x],refs[y]))out.push({k:'pair',a:refs[x],b:refs[y]});
    return out;
  }
  const srcs=[];
  if(G.mode==='klondike'&&G.waste.length)srcs.push({p:'w'});
  if(G.mode==='freecell')G.cells.forEach((c,i)=>{if(c)srcs.push({p:'c',i})});
  G.t.forEach((t,i)=>{for(let k=0;k<t.length;k++)if(t[k].u)srcs.push({p:'t',i,k})});
  const dests=[...G.f.map((_,i)=>({p:'f',i})),...G.t.map((_,i)=>({p:'t',i})),...(G.mode==='freecell'?G.cells.map((_,i)=>({p:'c',i})):[])];
  for(const s of srcs){
    const g=grab(G,s,s.k);if(!g)continue;
    for(const d of dests){if(d.p===s.p&&d.i===s.i)continue;if(s.p==='c'&&d.p==='c')continue;if(G.mode==='spider'&&d.p==='f')continue;if(canPlace(G,g,d))out.push({k:'move',from:{p:s.p,i:s.i},n:g.length,to:d,k0:s.k,cards:g})}
  }
  return out;
}
function rateMove(G,m){
  if(m.k==='pair'){const pyOnly=(m.a.p==='py')+(m.b?m.b.p==='py':0);return 50+pyOnly*10+(m.b?0:5)}
  const src=m.from.p==='t'?G.t[m.from.i]:null,k0=m.k0,under=src&&k0>0?src[k0-1]:null,dest=m.to.p==='t'?G.t[m.to.i]:null;
  const reveals=under&&!under.u,empties=src&&k0===0,c=m.cards[0];
  const L=G.lastMv;if(L&&L.id===c.id&&L.to.p===m.from.p&&L.to.i===m.from.i&&L.from.p===m.to.p&&L.from.i===m.to.i)return -200;
  const fcFree=G.mode==='freecell'&&under&&[0,1,2,3].some(j=>canPlace(G,[under],{p:'f',i:j}));
  const breaksRun=under&&under.u&&(G.mode==='spider'?(under.s===c.s&&under.r===c.r+1):(red(under)!==red(c)&&under.r===c.r+1));
  let s=0;
  if(m.to.p==='f')s=80-c.r+(reveals?15:0);
  else if(m.to.p==='c')s=G.mode==='freecell'?(fcFree?35:breaksRun?-40:-8):-20;
  else{
    if(dest&&!dest.length){ // to empty column
      if(empties)return -100;
      s=G.mode==='klondike'?(reveals?40:-30):G.mode==='freecell'?(fcFree?25:breaksRun?-40:-8):(reveals?18:-15);
    }else{
      s=10+(reveals?40:0);
      if(G.mode==='spider'&&dest.length&&top(dest).s===c.s)s+=25;
      if(G.mode==='spider'&&under&&under.u&&under.s===c.s&&under.r===c.r+1)s-=60; // would break a same-suit run
      if(m.from.p==='w')s+=15;
      if(m.from.p==='f')s-=30;
      if(m.from.p==='c')s+=20;
      if(G.mode==='klondike'&&src&&under&&under.u&&!empties)s-=25; // shuffling part of a built run
      if(G.mode==='freecell'){if(breaksRun)s-=30;if(fcFree)s+=30}
    }
  }
  return s;
}
function bestMove(G){
  const ms=allMoves(G);let best=null,bs=-1e9;
  for(const m of ms){const r=rateMove(G,m);if(r>bs){bs=r;best=m}}
  if(best&&bs>(G.mode==='freecell'?-12:-10))return best;
  if(G.mode==='klondike'&&(G.stock.length||G.waste.length))return{k:'draw'};
  if(G.mode==='spider'&&G.stock.length&&!G.t.some(t=>!t.length))return{k:'deal'};
  if(G.mode==='pyramid'&&K.pyCanDraw(G))return{k:'draw'};
  if(best&&bs>-100){best.weak=true;return best}
  return null;
}
function explain(G,m){
  if(!m)return G.mode==='klondike'?'No useful moves left. This deal looks stuck: undo some moves or start a new deal.':'No moves left. Undo some moves or start a new deal.';
  if(m.k==='draw')return G.mode==='pyramid'?(G.stock.length?'Nothing pairs up right now. Tap the stock to turn over a new card.':'Tap the stock to turn the waste pile back over.'):(G.stock.length?'Nothing useful to move on the table. Tap the stock to turn over '+(G.draw===3?'three cards':'a card')+'.':'The stock is empty. Tap it to turn the waste pile back over and go through it again.');
  if(m.k==='deal')return'No good moves on the table. Tap the stock to deal a new row of cards.';
  if(m.k==='pair'){const a=K.pyRefCard(G,m.a);if(!m.b)return`Kings are worth 13 on their own. Tap the <b>${nm(a)}</b> to remove it.`;const b=K.pyRefCard(G,m.b);return`<b>${nm(a)}</b> and <b>${nm(b)}</b> add up to 13 (${a.r} + ${b.r}). Tap both to remove them.`}
  if(m.weak&&!m.wk){const x=explain(G,Object.assign({},m,{wk:1}));return'Nothing clearly helps right now, but you can: '+x.charAt(0).toLowerCase()+x.slice(1)}
  const c=m.cards[0],src=m.from.p==='t'?G.t[m.from.i]:null,under=src&&m.k0>0?src[m.k0-1]:null,reveals=under&&!under.u;
  const what=m.n>1?`the run from <b>${nm(c)}</b> down`:`the <b>${nm(c)}</b>`;
  if(m.to.p==='f')return`Move ${what} to a foundation: ${c.r===1?'aces start the foundations':'it continues the '+['spades','hearts','diamonds','clubs'][c.s]+' pile'}.${reveals?' It also uncovers a face-down card.':''}`;
  if(m.to.p==='c'){const u=src&&m.k0>0?src[m.k0-1]:null,f=u&&[0,1,2,3].some(j=>canPlace(G,[u],{p:'f',i:j}));return`Park the <b>${nm(c)}</b> in a free cell${f?` to free the <b>${nm(u)}</b> under it, which can go to a foundation`:''}. Free cells hold one card each.`}
  const dest=G.t[m.to.i];
  if(!dest.length)return`Move ${what} into the empty column${reveals?' to uncover the face-down card under it':''}.${G.mode==='klondike'?' Only a King can start an empty column.':''}`;
  const b=top(dest);
  const why=G.mode==='spider'?(b.s===c.s?`it's one lower and the same suit, which builds a run that can be cleared`:`it's one lower than the ${nm(b)}`):`${red(c)?'red':'black'} on ${red(b)?'red':'black'}, one lower`;
  const u=src&&m.k0>0?src[m.k0-1]:null,fu=G.mode==='freecell'&&u&&[0,1,2,3].some(j=>canPlace(G,[u],{p:'f',i:j}));
  return`Move ${what} onto the <b>${nm(b)}</b>: ${why}.${reveals?' That uncovers a face-down card.':fu?` That frees the <b>${nm(u)}</b> for a foundation.`:''}`;
}
function stuck(G){ // no meaningful options at all
  const m=bestMove(G);if(m)return G.mode==='klondike'&&G.idle>=2&&m.k==='draw';
  return true;
}

function newGame(mode,o={}){
  const seed=o.seed!=null?o.seed>>>0:(Math.random()*4294967296)>>>0;R=rng(seed);
  const G=K.DEAL[mode](o);
  R=Math.random;G.seed=seed;G.t0=0;return G}
function cardsIn(G){
  const all=[];if(G.t)G.t.forEach(t=>all.push(...t));if(G.f)G.f.forEach(f=>all.push(...f));if(G.stock)all.push(...G.stock);if(G.waste)all.push(...G.waste);
  if(G.cells)G.cells.forEach(c=>c&&all.push(c));if(G.py)G.py.forEach(c=>c&&all.push(c));if(G.out)all.push(...G.out);return all;
}
return{rateMove,SUIT,RANK,red,nm,longName,top,pile,grab,canPlace,move,draw,won,canFinish,finishStep,maxMove,seqOK,allMoves,bestMove,explain,stuck,newGame,cardsIn,shuf,deck52,removeCards,flipTop,same,card,maxMove,DEAL:{}};
})();
