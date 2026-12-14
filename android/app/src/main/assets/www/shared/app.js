/* The app: home, setup, table, moves, hints, rewind, tutorials, style and results.
   Game-specific parts come from games/<name>/screen.js through MODES. */
/* Tables: [name, centre (day), centre (night), edge (day), edge (night)]. Flow, Lagoon, Deep sea, Dusk and Smoke are moving liquid (shared/flow.js). */
const TABLES={jade:['Jade','#1d6a4b','#0f3527','#145238','#09241a'],teal:['Teal','#17656c','#0b3337','#0f4c52','#062124'],navy:['Navy','#24467a','#111f3a','#183257','#0a1428'],burgundy:['Burgundy','#7a2635','#3d1219','#5c1a26','#250a0f'],walnut:['Walnut','#6a4429','#2f1d10','#4f311c','#1d1209'],slate:['Slate','#3d4b54','#1d252a','#2b363d','#12181c'],midnight:['Midnight','#1c2233','#0e121c','#121726','#07090f'],flow:['Flow','#173f5c','#0c2234','#0f2e47','#06141f'],lagoon:['Lagoon','#1d6a52','#114234','#123f33','#08231c'],deepsea:['Deep sea','#21467a','#132849','#14294a','#0a1426'],dusk:['Dusk','#5f2f4e','#34192d','#3a1d33','#1d0e1a'],smoke:['Smoke','#3f4a52','#21292f','#2a3238','#13181c']};
const BACKS={red:['Red','#b3261e','#8c1c16'],blue:['Blue','#1f4f9e','#173b78'],green:['Green','#1f6b46','#154d32'],purple:['Purple','#5b3a8c','#432a69'],teal:['Teal','#13757a','#0d5357'],black:['Black','#3a3a42','#1c1c22']};
const PATS={stripes:'Stripes',lattice:'Lattice',dots:'Dots',plain:'Plain'};
/* Card colours: [name, face, black suits, red, blue (4 colours), green (4 colours)] */
const CARDC={white:['White','#fffdf8','#1b1b1b','#c62828','#1f5fae','#1f7a46'],cream:['Cream','#f5ead0','#2a2116','#b3261e','#1d559c','#1b6b3d'],night:['Night','#222a33','#eef1f4','#ff7066','#7fb2ff','#62d28f']};
const FONTS={modern:['Modern',"Outfit,system-ui,sans-serif",700],book:['Book',"Georgia,'Noto Serif','Times New Roman',serif",700],bold:['Bold',"Outfit,system-ui,sans-serif",800]};
const MODESET={auto:'Auto',day:'Day',night:'Night'};
const fix=(k,T,d)=>{if(!T[OPT[k]])OPT[k]=d};
fix('table',TABLES,'jade');fix('back',BACKS,'red');fix('pat',PATS,'stripes');fix('cardc',CARDC,'white');fix('font',FONTS,'modern');fix('mode',MODESET,'auto');
const isNight=()=>OPT.mode==='night'||(OPT.mode==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
const cardVars=k=>{const c=CARDC[k];return`--cf:${c[1]};--ck:${c[2]};--cr:${c[3]};--cb:${c[4]};--cg:${c[5]}`};
const fontVars=k=>{const f=FONTS[k];return`--cfont:${f[1]};--cw8:${f[2]}`};
function applyStyle(){
  const tb=TABLES[OPT.table],bk=BACKS[OPT.back],d=document.documentElement,r=d.style,night=isNight();
  if(OPT.mode==='auto')delete d.dataset.theme;else d.dataset.theme=OPT.mode==='night'?'dark':'light';
  r.setProperty('--felt',`light-dark(${tb[1]},${tb[2]})`);r.setProperty('--felt2',`light-dark(${tb[3]},${tb[4]})`);
  r.setProperty('--bk1',bk[1]);r.setProperty('--bk2',bk[2]);
  (cardVars(OPT.cardc)+';'+fontVars(OPT.font)).split(';').forEach(v=>{const[k,...x]=v.split(':');r.setProperty(k,x.join(':'))});
  const b=document.body;b.classList.toggle('cls',OPT.face==='classic');b.classList.toggle('nomo',!OPT.motion);
  const liq=!!FLOWFX.kinds[OPT.table];$('flow').hidden=!liq;FLOWFX.set(liq?OPT.table:null,OPT.flow,night);
  document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=night?tb[4]:tb[3]);
  try{if(window.SolitaireApp){const h=night?tb[4]:tb[3];SolitaireApp.setBackground(parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16))}}catch(e){}
}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(OPT.mode==='auto')applyStyle()})}catch(e){}

/* ---------- modes ---------- */
const MODES=GAMES_UI; // filled in by games/<name>/screen.js
const ORDER=['klondike','spider','freecell','pyramid'].filter(k=>MODES[k]),ME=()=>ORDER.map(k=>[k,MODES[k]]);
const OLAB={draw:'Draw',suits:'Suits',recycles:'Times through the stock',win:'Deals',lvl:'Difficulty'};
/* winnable deals: seeds whose deal a solver has beaten, each confirmed by replaying the win through the game rules */
const wkey=(m,o)=>m+':'+MODES[m].wvar(o);
const WSEEDS={};for(const k in WIN)WSEEDS[k]=WIN[k].split(',').map(x=>parseInt(x,36));
const hasWin=(m,o)=>!!WSEEDS[wkey(m,o)];
/* difficulty: how often a strong player who can't see face-down cards wins the deal (8 test games per deal) */
const hasRate=(m,o)=>!!(RATE[wkey(m,o)]);
const level=p=>p>=70?1:p>=35?2:3, LVL=['','Easy','Medium','Hard'];
const rateOf=(m,o,seed)=>{const r=RATE[wkey(m,o)];return r&&r[seed]!=null?r[seed]:null};
function pickWin(m,o){
  const k=wkey(m,o),list=WSEEDS[k];if(!list)return null;
  let pl={};try{pl=JSON.parse(localStorage.getItem('sol-wplayed-v1'))||{}}catch(e){}
  let pool=list;const R=RATE[k];
  if(R){pool=list.filter(x=>R[x]!=null&&(!o.lvl||level(R[x])===o.lvl));if(!pool.length)pool=list}
  let used=new Set(pl[k]||[]);if(pool.every(x=>used.has(x)))pool.forEach(x=>used.delete(x));
  const free=pool.filter(x=>!used.has(x)),seed=free[(Math.random()*free.length)|0];
  used.add(seed);pl[k]=[...used];try{localStorage.setItem('sol-wplayed-v1',JSON.stringify(pl))}catch(e){}
  return seed;
}
const optLabel=(k,v)=>k==='draw'?`Draw ${v}`:k==='suits'?`${v} suit${v>1?'s':''}`:k==='recycles'?(v?'3 times':'Once'):k==='win'?(v?'Winnable only':'Any deal'):k==='lvl'?['Any','Easy','Medium','Hard'][v]:v;

/* ---------- card markup ---------- */
function suitClass(c){if(OPT.suits===4)return c.s===1?'r':c.s===2?'b4':c.s===3?'g4':'';return c.s===1||c.s===2?'r':''}
function faceHTML(c){const R=K.RANK[c.r],u=`<svg><use href="#s${c.s}"/></svg>`;return`<div class="ix"><b>${R}</b>${u}</div><div class="mid${c.r>10?' pic':''}">${c.r>10?`<svg><use href="#f${c.r}"/></svg>`:u}</div>`}
function staticCard(c,x,y,cw,cls='',css=''){ // for tutorial/hero art and style previews
  const up=c.u!==false;return`<div class="card ${up?suitClass(c):'bk'+(/\bp-/.test(cls)?'':' p-'+OPT.pat)} ${cls}" style="--cw:${cw}px;--ch:${cw*1.42}px;transform:translate(${x}px,${y}px);transition:none;${css}">${up?faceHTML(c):''}</div>`;
}

/* ---------- state ---------- */
let G=null,mode='klondike',view='home',hist=[],els=new Map(),L=null,sel=null,hintT=null,busy=false;
const SKEY=m=>'sol-save-v1-'+m;
function save(){if(!G)return;try{localStorage.setItem(SKEY(G.mode),JSON.stringify({G,hist:hist.slice(-60)}))}catch(e){}}
function loadSave(m){try{const o=JSON.parse(localStorage.getItem(SKEY(m)));if(o&&o.G&&o.G.mode===m&&!o.G.over)return o}catch(e){}return null}
function clearSave(m){try{localStorage.removeItem(SKEY(m))}catch(e){}}
const started=g=>g&&!g.over&&!g.recorded&&(g.moves>0||g.t0>=20);

/* ---------- home ---------- */
function drawHome(){
  const cw=46,cs=[{s:0,r:1},{s:1,r:13},{s:2,r:12},{s:3,r:11},{s:1,r:7}];
  const W=$('hero').clientWidth||340;$('hero').innerHTML=cs.map((c,i)=>staticCard(c,W/2-cw/2+(i-2)*34,6+Math.abs(i-2)*6,cw)).join('');
  $('games').innerHTML=ME().map(([k,m])=>`<button class="gcard" data-m="${k}"><span class="gicon">${staticCard(m.icon[0],6,8,26)}${staticCard(m.icon[1],20,12,26)}</span><span><b>${m.name}</b><span>${m.d}</span></span>${loadSave(k)?'<span class="res">Resume</span>':''}</button>`).join('');
}
$('games').addEventListener('click',e=>{const b=e.target.closest('.gcard');if(b)openSetup(b.dataset.m)});

/* ---------- setup ---------- */
let SU={};
function openSetup(m){
  mode=m;const M=MODES[m];let saved={};try{saved=JSON.parse(localStorage.getItem('sol-setup-'+m))||{}}catch(e){}
  SU=Object.assign({},M.def,saved);
  $('suTitle').textContent=M.name;$('suSub').textContent=M.d;
  $('suOpts').innerHTML=Object.entries(M.opts).map(([k,vals])=>`<div data-row="${k}"><div class="lbl">${OLAB[k]}</div><div class="chipset" data-k="${k}">${vals.map(v=>`<button data-v="${v}" aria-pressed="${SU[k]==v}">${optLabel(k,v)}</button>`).join('')}</div></div>`).join('');
  drawCoach();wnote();const sv=loadSave(m);$('suResume').hidden=!sv;$('suRestart').hidden=!sv;$('suRewind').hidden=!(sv&&sv.G.win&&SOLV[m]);$('suStart').textContent=sv?'Start a new deal':'Deal';
  $('setup').hidden=false;
}
$('suOpts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.parentNode.dataset.k;SU[k]=+b.dataset.v;[...b.parentNode.children].forEach(x=>x.setAttribute('aria-pressed',x===b));wnote()});
function drawCoach(){$('suCoachN').hidden=!OPT.coach;$('suCoach').innerHTML=[[0,'Off'],[1,'Guided game']].map(([v,n])=>`<button data-v="${v}" aria-pressed="${!!OPT.coach===!!v}">${n}</button>`).join('')}
$('suCoach').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;OPT.coach=b.dataset.v==='1';saveOPT();drawCoach();SND.tick()});
function wnote(){const row=document.querySelector('#suOpts [data-row=lvl]');if(row)row.hidden=!(SU.win&&hasRate(mode,SU));$('suWn').innerHTML=!SU.win?'':hasWin(mode,SU)?'Each of these deals has been beaten by a computer that could see every card, so a win is always possible. You still have to find it.'+(hasRate(mode,SU)?' Difficulty is how often a strong player who can\'t peek wins it: Easy 70% or more, Medium 35 to 69%, Hard under 35%.':''):'Winnable deals aren\'t offered for 4 suits, so you\'ll get a random deal.'}
$('suRewind').addEventListener('click',()=>{const o=loadSave(mode);$('setup').hidden=true;if(!o)return;if(!(G&&G.id===o.G.id&&!G.over)){G=o.G;hist=o.hist||[]}enter();setTimeout(rewind,400)});
$('suRestart').addEventListener('click',()=>{const o=loadSave(mode);$('setup').hidden=true;if(o)restart(o.G)});
function restart(g){
  if(g.seed==null){openSetup(g.mode);tip('This game was dealt before restarts were added, so start a new deal.',3500);return}
  const o=Object.assign({},g.opts,{seed:g.seed});delete o.win; // same game: it is not counted twice in your results
  G=K.newGame(g.mode,o);G.id=g.id||gid();G.opts=Object.assign({},g.opts);G.win=!!g.win;G.pct=g.pct;G.coach=!!g.coach;hist=[];enter();SND.deal();
  tip('Same deal, fresh start.',2000);
}
$('suCancel').addEventListener('click',()=>{$('setup').hidden=true});
$('suStart').addEventListener('click',()=>{
  const old=loadSave(mode);if(old&&started(old.G))record(old.G,'quit');
  try{localStorage.setItem('sol-setup-'+mode,JSON.stringify(SU))}catch(e){}
  $('setup').hidden=true;deal(mode,SU);
});
$('suResume').addEventListener('click',()=>{const o=loadSave(mode);$('setup').hidden=true;if(o){G=o.G;hist=o.hist||[];enter()}});
$('suTut').addEventListener('click',()=>{$('setup').hidden=true;openTut(mode)});
function deal(m,o){
  if(OPT.coach&&hasWin(m,o))o=Object.assign({},o,{win:1}); // a guided game is always a winnable deal
  const ws=o.win?pickWin(m,o):null,go=Object.assign({},o);delete go.win;if(ws!=null)go.seed=ws;
  G=K.newGame(m,go);G.id=gid();G.opts=Object.assign({},o);delete G.opts.seed;G.win=ws!=null;G.pct=ws!=null?rateOf(m,o,ws):null;G.coach=!!OPT.coach;hist=[];enter();SND.deal();
  if(G.pct!=null&&!G.coach)setTimeout(()=>tip(`<b>${LVL[level(G.pct)]} deal.</b> A strong player who ${G.mode==='pyramid'?'doesn\'t know the order of the stock':'can\'t see the face-down cards'} ${G.pct<=0?'almost never wins it':G.pct>=95?'nearly always wins it':'wins it about '+Math.round(G.pct/10)*10+'% of the time'}.`,5000),500)}
function enter(){
  view='game';['home','game','stats'].forEach(s=>$(s).hidden=s!=='game');
  $('cards').innerHTML='';els.clear();sel=null;clearHint();$('tip').hidden=true;
  requestAnimationFrame(()=>{render();save();COACH.reset()});
  let seen=false;try{seen=localStorage.getItem('sol-tut-'+G.mode)}catch(e){}if(!seen)openTut(G.mode);
}
function goHome(){save();view='home';['home','game','stats'].forEach(s=>$(s).hidden=s!=='home');drawHome()}
$('gHome').addEventListener('click',goHome);
$('newBtn').addEventListener('click',()=>openSetup(G.mode));

/* ---------- layout ---------- */
function geo(){
  const b=$('board'),W=b.clientWidth,H=b.clientHeight,pad=2;
  const GU=MODES[G.mode],cols=GU.cols,gap=Math.max(3,Math.round(W*.012));
  let cw=Math.min((W-pad*2-gap*(cols-1))/cols,96);
  if(GU.fit)cw=GU.fit(cw,gap,H);
  const ch=cw*1.42,X=i=>pad+i*(cw+gap)+(W-pad*2-(cols*cw+(cols-1)*gap))/2;
  b.style.setProperty('--cw',cw+'px');b.style.setProperty('--ch',ch+'px');
  return{W,H,pad,gap,cw,ch,X,cols};
}
function layout(){
  const g=geo(),{W,H,gap,cw,ch,X}=g,pos=new Map(),slots=[],drops=[];let z=1;
  const put=(c,x,y,ref,k)=>pos.set(c.id,{x,y,z:z++,c,ref,k});
  const slot=(ref,x,y,cls='',inner='')=>{slots.push({ref,x,y,cls,inner});};
  const fan=(t,i,x,y0,ref)=>{
    const dn=ch*.13,up=Math.max(ch*.3,cw*.5);
    let tot=0;t.forEach((c,k)=>{if(k<t.length-1)tot+=c.u?up:dn});
    const avail=H-y0-ch-2,f=tot>avail?avail/tot:1;let y=y0;
    t.forEach((c,k)=>{put(c,x,y,ref,k);y+=(c.u?up:dn)*f});
  };
  const top=2,y0=top+ch+gap*2+(MODES[G.mode].yPad||0);
  MODES[G.mode].layout({G,K,W,H,gap,cw,ch,X,top,y0,put,slot,fan,slots,drops});
  return{g,pos,slots,drops};
}

/* ---------- render ---------- */
function render(){
  if(!G||view!=='game')return;
  L=layout();const{g,pos,slots}=L;
  $('slots').innerHTML=slots.map(s=>s.cls==='lab'?`<span class="lab" style="left:${s.x}px;top:${s.y}px">${s.inner}</span>`:`<div class="slot ${s.cls}" data-ref='${JSON.stringify(s.ref)}' style="left:${s.x}px;top:${s.y}px;width:${g.cw}px;height:${g.ch}px">${s.inner}</div>`).join('');
  const seen=new Set();
  for(const[id,p]of pos){
    seen.add(id);let e=els.get(id);
    if(!e){e=document.createElement('div');e.dataset.id=id;$('cards').appendChild(e);els.set(id,e);e.style.transform=`translate(${p.x}px,${p.y}px)`}
    const fk=(p.c.u?'u':'d')+OPT.face+OPT.suits;
    if(e._fk!==fk){e._fk=fk;e.innerHTML=p.c.u?faceHTML(p.c):'';e.setAttribute('aria-label',p.c.u?K.longName(p.c):'Face-down card')}
    const cls='card '+(p.c.u?suitClass(p.c):'bk p-'+OPT.pat)+(sel&&sel.id===id?' sel':'')+(hintIds.has(id)?' hl':'')+(hintSrc.has(id)?' hs':'');
    if(e.className!==cls&&!e.classList.contains('drag'))e.className=cls;
    if(!e.classList.contains('drag'))e.style.transform=`translate(${p.x}px,${p.y}px)`;
    e.style.zIndex=p.z;
  }
  for(const[id,e]of els)if(!seen.has(id)){e.remove();els.delete(id)}
  $('slots').querySelectorAll('.slot').forEach(s=>{if(hintSlot&&s.dataset.ref===JSON.stringify(hintSlot))s.classList.add('hl')});
  fitTitle(MODES[G.mode].name);
  const sub=MODES[G.mode].sub(G);
  $('gSub').textContent=[sub,G.win?(G.pct!=null?LVL[level(G.pct)]:'Winnable'):'',OPT.timer&&fmt(G.t0||0),OPT.timer&&plural(G.moves,'move')].filter(Boolean).join(' · ');
  $('undoBtn').disabled=!hist.length;$('undoBtn').style.opacity=hist.length?1:.45;
  $('finBtn').hidden=!K.canFinish(G)||G.over;
}
/* Large phone text can make the game name too wide for the header: shrink it until it fits. */
function fitTitle(name){
  const t=$('gTitle'),w=t.clientWidth;if(t.textContent===name&&t._w===w)return;
  t.textContent=name;t.style.fontSize='';t._w=w;
  const r=parseFloat(getComputedStyle(t).fontSize)/parseFloat(getComputedStyle(t.parentNode).fontSize); // em, so phone text size still applies
  for(let k=.95;t.scrollWidth>t.clientWidth+1&&k>.68;k-=.05)t.style.fontSize=(r*k).toFixed(3)+'em';
}
addEventListener('resize',()=>{if(view==='game')render()});
new ResizeObserver(()=>{if(view==='game')render()}).observe($('board'));

/* ---------- actions ---------- */
let hintIds=new Set(),hintSrc=new Set(),hintSlot=null;
function clearHint(){hintIds=new Set();hintSrc=new Set();hintSlot=null;clearTimeout(hintT)}
function snap(){hist.push(JSON.stringify(G));if(hist.length>200)hist.shift()}
function tip(html,ms=3600,btns){const t=$('tip');t.innerHTML=html+(btns||'');delete t.dataset.coach;t.hidden=false;clearTimeout(t._h);if(ms)t._h=setTimeout(()=>{t.hidden=true},ms)}
function after(res){
  clearHint();sel=null;
  let said=false;COACH.hide();
  if(res&&res.run){SND.good();tip('Run complete! It moves off the table.',2200);said=true}
  if(!G.over&&K.won(G)){G.over=true;win();said=true}
  else if(!G.over){
    const m=K.bestMove(G);
    if(!m){said=true;tip(G.win?'No moves left. This deal can be won: Rewind takes you back to the last point where it still could be.':'No moves left. Undo a few moves or start a new deal.',0,G.win?'<div class="tb"><button id="tRw" class="pri">Rewind</button><button id="tRe">Restart</button><button id="tNew">New deal</button></div>':'<div class="tb"><button id="tUndo">Undo</button><button id="tRe">Restart</button><button class="pri" id="tNew">New deal</button></div>');}
    else if(G.mode==='klondike'&&G.idle>=2&&m.k==='draw'&&!G._stuckShown){G._stuckShown=true;said=true;
      const h=G.win?solverHint():null;
      if(h&&!h.lost)tip('You\'ve been through the stock twice with nothing new to play, but this deal can still be won from here. The way forward is a move that\'s easy to miss.',0,'<div class="tb"><button id="tHint" class="pri">Show next move</button><button id="tX">Got it</button></div>');
      else tip(G.win?'You\'ve been through the stock twice with nothing new to play, and I can\'t find a way to win from here. Rewind goes back to the last point where this deal could still be won.':'You\'ve been through the stock twice with nothing new to play. This deal may be stuck.',0,G.win?'<div class="tb"><button id="tRw" class="pri">Rewind</button><button id="tRe">Restart</button><button id="tNew">New deal</button></div>':'<div class="tb"><button id="tUndo">Undo</button><button id="tRe">Restart</button><button class="pri" id="tNew">New deal</button></div>')}
  }
  save();render();COACH.after(said);
}
$('tip').addEventListener('click',e=>{if(e.target.id==='tUndo'){$('tip').hidden=true;undo()}if(e.target.id==='tNew'){$('tip').hidden=true;openSetup(G.mode)}if(e.target.id==='tRe'){$('tip').hidden=true;restart(G)}if(e.target.id==='tRw'){rewind()}if(e.target.id==='tX'){$('tip').hidden=true}if(e.target.id==='tHint'){$('tip').hidden=true;$('hintBtn').click()}});
/* Rewind: find the latest point in your history from which the deal can still be won.
   Once a deal can't be won, nothing later can fix it, so the history splits cleanly into
   "still winnable" then "not". A binary search with the solver finds the split in a few checks. */
let rewinding=false;
async function rewind(){
  if(rewinding||!G||!SOLV[G.mode])return;rewinding=true;busy=true;
  tip('Looking for the last point where this deal could still be won…',0);
  const pause=()=>new Promise(r=>setTimeout(r,40));
  const states=hist.map(h=>JSON.parse(h)).concat([JSON.parse(JSON.stringify(G))]);
  const LIM={klondike:60000,freecell:60000,pyramid:150000,spider:60000}[G.mode];
  const can=async i=>{await pause();try{return SOLV[G.mode].solve(JSON.parse(JSON.stringify(states[i])),LIM).ok}catch(e){return false}};
  const last=states.length-1;
  if(await can(last)){busy=false;rewinding=false;tip('Good news: you can still win from here. Hint will show you the way, one move at a time.',0,'<div class="tb"><button id="tHint" class="pri">Show next move</button><button id="tX">Got it</button></div>');return}
  let lo=-1,hi=last;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(await can(mid))lo=mid;else hi=mid}
  busy=false;rewinding=false;
  if(lo<0){if(G.seed!=null&&G.win){restart(G);tip('The deal stopped being winnable further back than your saved moves go, so it starts over from the beginning.',5000)}else tip('Couldn\'t find a point where this deal could still be won.',4000);return}
  const back=last-lo,t0=G.t0;G=states[lo];G.over=false;G.t0=t0;G._stuckShown=false;hist=hist.slice(0,lo);
  clearHint();sel=null;save();render();SND.tick();COACH.reset();
  tip(`Back ${back} move${back>1?'s':''}, to the last point where this deal could still be won. Try a different move from here.`,5000);
}
function doMove(m){
  COACH.act({k:'move',from:m.from,n:m.n,to:m.to});snap();const res=K.move(G,m);
  if(m.to.p==='f')SND.home();else SND.place();
  if(res.flipped)setTimeout(()=>SND.flick(),90);
  after(res);
}
function doDraw(){
  if(G.mode==='spider'){const st=K.spiderDeal(JSON.parse(JSON.stringify(G)));if(st.err){tip(st.err+'.');SND.blocked();return}COACH.act({k:'deal'});snap();const r=K.spiderDeal(G);SND.deal();after({run:r.runs&&r.runs[0]});return}
  const before=JSON.stringify(G),r=K.draw(G);if(!r){SND.blocked();tip(G.mode==='pyramid'?'No more trips through the stock.':'Nothing left to draw.');return}
  COACH.act({k:'draw'});hist.push(before);if(hist.length>200)hist.shift();SND.flick();after();
}
function undo(){if(!hist.length||busy)return;G=JSON.parse(hist.pop());G.over=false;SND.tick();$('tip').hidden=true;clearHint();sel=null;save();render();COACH.reset()}
$('undoBtn').addEventListener('click',undo);
/* For winnable deals, Hint follows the solver's actual winning line, so it never leads into a dead end. */
const ccode=c=>c.s*13+c.r-1;
function hintFor(H,x){ // turn one solver step into the app move to show for position H
  const mv=(from,n,to)=>{const g=from.p==='t'?K.grab(H,from,H.t[from.i].length-n):K.grab(H,from);if(!g)return null;return{k:'move',from,n,to,k0:from.p==='t'?H.t[from.i].length-n:undefined,cards:g}};
  const fs=c=>{for(let j=0;j<4;j++)if(K.canPlace(H,[c],{p:'f',i:j}))return j;return -1};
  return MODES[H.mode].hint(H,x,{K,mv,fs,ccode});
}
const sig=H=>JSON.stringify([H.t,H.f,H.stock,H.waste,H.cells,H.py,H.passes].map(v=>v==null?0:JSON.stringify(v,(k,val)=>val&&typeof val==='object'&&'id'in val?val.id+(val.u?'+':'-'):val)));
function doAct(H,m){ // apply an app move to a copy of the game
  if(m.k==='draw')return!!K.draw(H);
  if(m.k==='deal')return!K.spiderDeal(H).err;
  if(m.k==='pair'){if(!K.pyCanPair(H,m.a,m.b))return false;K.pyRemove(H,m.a,m.b);return true}
  if(!m.cards||!K.canPlace(H,m.cards,m.to))return false;K.move(H,{from:m.from,n:m.n,to:m.to});return true;
}
/* The plan: the solver's winning line turned into app moves, with the position before each one.
   Hints follow the plan while you stay on it, so they never go round in circles. */
let PLAN=null;
function makePlan(){
  const SV=SOLV[G.mode];if(!SV)return null;
  const LIM={klondike:60000,freecell:60000,pyramid:150000,spider:80000}[G.mode];
  let r;try{r=SV.solve(JSON.parse(JSON.stringify(G)),LIM)}catch(e){return null}
  if(!r.ok)return{lost:true};
  const H=JSON.parse(JSON.stringify(G)),steps=[];
  for(const x of r.path){
    for(let g=0;g<80;g++){
      const h=hintFor(H,x);if(!h||!h.m)return null;
      steps.push({sig:sig(H),h});if(!doAct(H,h.m))return null;
      if(!h.again)break;
    }
  }
  return{steps,id:G.id};
}
function solverHint(){
  if(!SOLV[G.mode])return null;
  const cur=sig(G);
  if(PLAN&&PLAN.id===G.id){let i=-1;PLAN.steps.forEach((s,k)=>{if(s.sig===cur)i=k});if(i>=0)return PLAN.steps[i].h} // the latest match, so hints only ever go forward
  const pl=makePlan();if(!pl)return null;if(pl.lost)return pl;
  PLAN=pl;return pl.steps.length?pl.steps[0].h:null;
}
let hinting=false;
$('hintBtn').addEventListener('click',async()=>{
  if(!G||G.over||hinting)return;if(G.coach){COACH.show();return} // a guided game: Hint just shows the coach's step again
  clearHint();let m=null,text=null;
  if(G.win&&SOLV[G.mode]){
    hinting=true;if(G.mode==='spider'){tip('Thinking…',0);await new Promise(r=>setTimeout(r,40))}
    const h=solverHint();hinting=false;
    if(h&&h.lost){SND.blocked();tip('I can\'t find a way to win from here. Rewind goes back to the last point where this deal could still be won.',0,'<div class="tb"><button id="tRw" class="pri">Rewind</button><button id="tX">Keep playing</button></div>');return}
    if(h&&h.m&&(h.m.k!=='move'||h.m.cards)){m=h.m;text=h.text||(K.explain(G,m)+(h.extra||''))}
  }
  if(!m)m=K.bestMove(G);
  SND.hint();if(OPT.explain||!m)tip(text||K.explain(G,m),5200);else $('tip').hidden=true;showMove(m);
});
/* light up a move on the table: the cards to move and where they go */
function showMove(m,keep){
  clearHint();
  if(m){
    if(m.k==='draw'||m.k==='deal')hintSlot={p:'s'};
    else if(m.k==='pair'){[m.a,m.b].forEach(r=>{if(!r)return;const c=K.pyRefCard(G,r);if(c){hintIds.add(c.id);hintSrc.add(c.id)}})}
    else{m.cards.forEach(c=>{hintIds.add(c.id);hintSrc.add(c.id)});const dp=m.to.p==='c'?[]:K.pile(G,m.to);if(dp&&dp.length)hintIds.add(K.top(dp).id);else hintSlot=m.to}
    if(m.k==='draw'||m.k==='deal'){const st=G.stock[G.stock.length-1];if(st)hintIds.add(st.id)}
  }
  render();if(!keep)hintT=setTimeout(()=>{clearHint();render()},3200);
}
$('finBtn').addEventListener('click',()=>{
  if(busy)return;busy=true;COACH.act(null);snap();
  const step=()=>{const m=K.finishStep(G);if(!m){busy=false;after();return}K.move(G,m);SND.home();render();setTimeout(step,110)};step();
});
function win(){
  G.over=true;record(G,'won');clearSave(G.mode);
  setTimeout(()=>SND.win(),250);
  const list=sorted(G.mode),s=calc(list);
  $('winSub').textContent=MODES[G.mode].name;$('wT').textContent=fmt(G.t0||0);$('wM').textContent=G.moves;
  $('winNote').innerHTML=s.won===1?'Your first win in '+MODES[G.mode].name+'!':(G.t0===s.best&&list.filter(r=>r.status==='won'&&r.t===G.t0).length===1?'<b>New best time!</b>':`Best time ${fmt(s.best)} · ${s.cur>1?s.cur+' wins in a row':'win rate '+s.rate+'%'}`);
  setTimeout(()=>{$('winModal').hidden=false},700);
}
$('againBtn').addEventListener('click',()=>{$('winModal').hidden=true;deal(G.mode,G.opts||MODES[G.mode].def)});
$('winHome').addEventListener('click',()=>{$('winModal').hidden=true;goHome()});
$('winStats').addEventListener('click',()=>{$('winModal').hidden=true;openStats(G.mode)});

/* ---------- pointer: tap to move, drag to place ---------- */
let P=null;
function refAt(id){const p=L&&L.pos.get(id);return p?{ref:p.ref,k:p.k,c:p.c}:null}
function autoDest(cards,from){
  /* same judgment as the Hint button, so a tap goes where a hint would point */
  const src=from.p==='t'?G.t[from.i]:null,k0=src?src.length-cards.length:0,ds=[];
  if(cards.length===1&&G.mode!=='spider'&&G.mode!=='pyramid')for(let j=0;j<4;j++)ds.push({p:'f',i:j});
  G.t.forEach((_,i)=>{if(!(from.p==='t'&&from.i===i))ds.push({p:'t',i})});
  if(G.mode==='freecell'&&cards.length===1&&from.p!=='c'){const j=G.cells.findIndex(x=>!x);if(j>=0)ds.push({p:'c',i:j})}
  let best=null,bs=-1e9;
  for(const to of ds){if(!K.canPlace(G,cards,to))continue;const m={k:'move',from,n:cards.length,to,k0,cards};let r=K.rateMove(G,m);if(to.p==='f')r+=5;if(r>bs){bs=r;best=to}}
  return best;
}
function shake(id){const e=els.get(id);if(!e)return;e.classList.remove('no');void e.offsetWidth;e.classList.add('no');SND.blocked()}
function tapCard(id){
  const a=refAt(id);if(!a||G.over)return;
  if(a.ref.p==='s'){doDraw();return}
  if(G.mode==='pyramid'){
    const ref=a.ref.p==='py'?{p:'py',i:a.ref.i}:a.ref.p==='w'&&a.k===G.waste.length-1?{p:'w'}:null;
    if(!ref||!K.pyRefCard(G,ref)){shake(id);if(ref&&ref.p==='py')tip('That card is still covered. Clear the two cards below it first.',2600);return}
    if(K.pyCanPair(G,ref,null)){COACH.act({k:'pair',a:ref,b:null});snap();K.pyRemove(G,ref,null);SND.home();after();return}
    if(sel&&sel.id!==id){if(K.pyCanPair(G,sel.ref,ref)){COACH.act({k:'pair',a:sel.ref,b:ref});snap();K.pyRemove(G,sel.ref,ref);SND.home();after();return}
      const x=K.pyRefCard(G,sel.ref),y=a.c;tip(`${K.nm(x)} and ${K.nm(y)} add up to ${x.r+y.r}, not 13.`,2400);SND.blocked();sel={id,ref};render();return}
    sel=sel&&sel.id===id?null:{id,ref};SND.tick();render();return;
  }
  const cards=K.grab(G,a.ref,a.k);if(!cards){shake(id);if(!a.c.u)return;tip(G.mode==='spider'?'Only runs of the same suit move together.':'Those cards aren\'t in order, so they can\'t move together.',2400);return}
  const cm=COACH.tap(a.ref.p==='t'?{p:'t',i:a.ref.i}:a.ref,cards);if(cm){doMove(cm);return} // in a guided game, the lit-up card makes the coach's move
  const to=autoDest(cards,a.ref);
  if(!to){shake(id);tip(`There's no place for the <b>${K.nm(cards[0])}</b> right now.`,2200);return}
  doMove({from:a.ref.p==='t'?{p:'t',i:a.ref.i}:a.ref,n:cards.length,to});
}
$('board').addEventListener('pointerdown',e=>{
  if(!G||busy)return;
  const ce=e.target.closest('.card'),se=e.target.closest('.slot');
  if(!ce){if(se){const r=JSON.parse(se.dataset.ref);if(r.p==='s')doDraw()}return}
  const id=ce.dataset.id,a=refAt(id);if(!a)return;
  let cards=null;
  if(G.mode==='pyramid'){if(a.ref.p==='py'||(a.ref.p==='w'&&a.k===G.waste.length-1))cards=[a.c]}
  else if(a.ref.p!=='s')cards=K.grab(G,a.ref,a.k);
  P={id,x:e.clientX,y:e.clientY,a,cards,drag:false,ids:cards?cards.map(c=>c.id):[]};
  ce.setPointerCapture&&ce.setPointerCapture(e.pointerId);
});
$('board').addEventListener('pointermove',e=>{
  if(!P||!P.cards)return;const dx=e.clientX-P.x,dy=e.clientY-P.y;
  if(!P.drag&&Math.hypot(dx,dy)<8)return;
  if(!P.drag){P.drag=true;P.ids.forEach(id=>{const el=els.get(id);el.classList.add('drag');el.style.zIndex=1000+(+el.style.zIndex||0)})}
  P.ids.forEach(id=>{const p=L.pos.get(id),el=els.get(id);el.style.transform=`translate(${p.x+dx}px,${p.y+dy}px)`});
});
function endDrag(e){
  if(!P)return;const p=P;P=null;
  if(!p.drag){tapCard(p.id);return}
  p.ids.forEach(id=>els.get(id).classList.remove('drag'));
  const br=$('board').getBoundingClientRect(),x=e.clientX-br.left,y=e.clientY-br.top;
  if(G.mode==='pyramid'){
    const from=p.a.ref.p==='py'?{p:'py',i:p.a.ref.i}:{p:'w'};let done=false;
    for(const[id,q]of L.pos){if(id===p.id)continue;const g=L.g;if(x>=q.x&&x<=q.x+g.cw&&y>=q.y&&y<=q.y+g.ch){const to=q.ref.p==='py'?{p:'py',i:q.ref.i}:q.ref.p==='w'&&q.k===G.waste.length-1?{p:'w'}:null;if(to&&K.pyCanPair(G,from,to)){COACH.act({k:'pair',a:from,b:to});snap();K.pyRemove(G,from,to);SND.home();after();done=true;break}}}
    if(!done){SND.blocked();render()}return;
  }
  const from=p.a.ref.p==='t'?{p:'t',i:p.a.ref.i}:p.a.ref;
  const hits=L.drops.filter(d=>x>=d.x-6&&x<=d.x+d.w+6&&y>=d.y-6&&y<=d.y+d.h);
  for(const d of hits){if(d.ref.p===from.p&&d.ref.i===from.i)continue;if(K.canPlace(G,p.cards,d.ref)){doMove({from,n:p.cards.length,to:d.ref});return}}
  if(hits.length)SND.blocked();render();
}
$('board').addEventListener('pointerup',endDrag);
$('board').addEventListener('pointercancel',()=>{P=null;render()});

/* timer */
setInterval(()=>{if(G&&view==='game'&&!G.over&&!document.hidden&&$('tut').hidden&&$('setup').hidden){G.t0=(G.t0||0)+1;$('gSub').textContent=$('gSub').textContent.replace(/\d+:\d\d(:\d\d)?/,fmt(G.t0));if(G.t0%10===0)save()}},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});

/* ---------- sound controls ---------- */
function setSnd(){const on=!SO.mute;$('gSnd').innerHTML=on?'<svg class="i" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>':'<svg class="i" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 6 6M22 9l-6 6"/></svg>';$('gSnd').setAttribute('aria-label',on?'Mute sound':'Turn sound on')}
$('gSnd').addEventListener('click',()=>{SO.mute=!SO.mute;saveSO();setSnd();SND.init();SND.music();if(!SO.mute)SND.tick()});

/* ---------- style sheet ---------- */
const PVC=[{s:1,r:10},{s:0,r:12},{s:2,r:7}];
const pick=(id,list,key,fn)=>Object.entries(list).map(([k,v])=>`<button data-k="${k}" aria-pressed="${OPT[key]===k}" ${id}>${fn(k,v)}</button>`).join('');
function drawStyle(){
  const night=isNight(),felt=t=>`radial-gradient(120% 90% at 50% 35%,${night?t[2]:t[1]},${night?t[4]:t[3]})`;
  $('tbls').innerHTML=pick('class="sty"',TABLES,'table',(k,t)=>`<span class="tpv" style="background:${FLOWFX.kinds[k]?`url(${FLOWFX.snap(k,night)}) center/cover`:felt(t)}"><span class="mini" style="width:96px">${staticCard({s:0,r:1,u:false},0,10,40)}${staticCard({s:1,r:13},28,14,40)}${staticCard({s:0,r:7},56,10,40)}</span></span>${t[0]}`);
  $('modeSet').innerHTML=pick('',MODESET,'mode',(k,n)=>n);
  $('faces').innerHTML=[['big','Large print'],['classic','Classic']].map(([k,n])=>`<button class="sty" data-k="${k}" aria-pressed="${OPT.face===k}"><span class="pv ${k==='classic'?'cls':''}"><span class="mini" style="width:100px">${PVC.map((c,i)=>staticCard(c,i*30,10,40)).join('')}</span></span>${n}</button>`).join('');
  $('cardcSet').innerHTML=pick('class="sty"',CARDC,'cardc',(k,c)=>`<span class="pv" style="${cardVars(k)}"><span class="mini" style="width:54px">${staticCard({s:1,r:9},0,9,32)}${staticCard({s:0,r:13},22,13,32)}</span></span>${c[0]}`);
  $('fontSet').innerHTML=pick('class="sty"',FONTS,'font',(k,f)=>`<span class="pv" style="${fontVars(k)}"><span class="mini" style="width:54px">${staticCard({s:0,r:1},0,9,32)}${staticCard({s:2,r:12},22,13,32)}</span></span>${f[0]}`);
  $('suitSet').innerHTML=[[2,'Red and black'],[4,'Four colors']].map(([v,n])=>`<button data-s="${v}" aria-pressed="${OPT.suits===v}">${n}</button>`).join('');
  const bc=(k,p)=>`<span class="bpv">${staticCard({u:false},0,0,34,'p-'+p,`--bk1:${BACKS[k][1]};--bk2:${BACKS[k][2]}`)}</span>`;
  $('backs').innerHTML=pick('',BACKS,'back',(k,b)=>bc(k,OPT.pat)+b[0]);
  $('pats').innerHTML=pick('',PATS,'pat',(k,n)=>bc(OPT.back,k)+n);
  document.querySelectorAll('#style .sw').forEach(b=>b.setAttribute('aria-checked',!!OPT[b.dataset.o]));
  $('flowRow').hidden=!FLOWFX.kinds[OPT.table];
  $('sfxSet').innerHTML=[['1','On'],['0','Off']].map(([v,n])=>`<button data-sfx="${v}" aria-pressed="${(SO.sfx!==false)===(v==='1')}">${n}</button>`).join('');
  $('musSet').innerHTML=[['1','On'],['0','Off']].map(([v,n])=>`<button data-mus="${v}" aria-pressed="${(SO.music!==false)===(v==='1')}">${n}</button>`).join('');
  $('musVol').value=SO.vol==null?.5:SO.vol;
}
const restyle=()=>{saveOPT();applyStyle();drawStyle();if(view==='game'){els.forEach(e=>e._fk='');render()}else drawHome();SND.tick()};
[['tbls','table'],['modeSet','mode'],['faces','face'],['cardcSet','cardc'],['fontSet','font'],['backs','back'],['pats','pat']].forEach(([id,key])=>
  $(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b){OPT[key]=b.dataset.k;restyle()}}));
$('suitSet').addEventListener('click',e=>{const b=e.target.closest('button');if(b){OPT.suits=+b.dataset.s;restyle()}});
document.querySelectorAll('#style .sw').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.o;OPT[k]=!OPT[k];restyle()}));
$('sfxSet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SO.sfx=b.dataset.sfx==='1';if(SO.sfx)SO.mute=false;saveSO();drawStyle();setSnd();SND.music();SND.tick()});
$('musSet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SO.music=b.dataset.mus==='1';if(SO.music)SO.mute=false;saveSO();drawStyle();setSnd();SND.init();SND.music()});
$('musVol').addEventListener('input',e=>{SO.vol=+e.target.value;saveSO();SND.music()});
const openStyle=()=>{drawStyle();$('style').hidden=false;$('style').querySelector('.sheet').scrollTop=0};
$('hStyle').addEventListener('click',openStyle);$('gStyle').addEventListener('click',openStyle);
$('styDone').addEventListener('click',()=>{$('style').hidden=true});
$('style').addEventListener('click',e=>{if(e.target.id==='style')$('style').hidden=true});

/* ---------- tutorials ---------- */
const C=(s,r,u=true)=>({s,r,u});
const art=(list,cw=40,cap='')=>()=>`${list.map(([c,x,y,cls])=>staticCard(c,x,y,cw,cls||'')).join('')}${cap?`<div class="cap">${cap}</div>`:''}`;
const tutCache={},tutOf=m=>tutCache[m]||(tutCache[m]=MODES[m].tut(C,art));
let tm='klondike',ti=0;
function openTut(m){tm=m;ti=0;drawTut();$('tut').hidden=false}
function drawTut(){
  const S=tutOf(tm),st=S[ti];$('tMode').textContent=MODES[tm].name.toUpperCase()+' · HOW TO PLAY';
  $('tTitle').textContent=st[0];$('tText').textContent=st[1];$('tArt').innerHTML=st[2]();
  $('tDots').innerHTML=S.map((_,i)=>`<i class="${i===ti?'on':''}"></i>`).join('');
  $('tBack').textContent=ti?'Back':'Close';$('tNext').textContent=ti===S.length-1?(view==='game'?'Play':'Done'):'Next';
}
function closeTut(){$('tut').hidden=true;try{localStorage.setItem('sol-tut-'+tm,'1')}catch(e){}}
$('tBack').addEventListener('click',()=>{if(ti){ti--;drawTut()}else closeTut()});
$('tNext').addEventListener('click',()=>{if(ti<tutOf(tm).length-1){ti++;drawTut()}else closeTut()});
$('tRules').addEventListener('click',()=>{closeTut();$('hlTitle').textContent=MODES[tm].name+' rules';$('hlRules').innerHTML=MODES[tm].rules.map(r=>`<li>${esc(r)}</li>`).join('');$('help').hidden=false});
$('hlClose').addEventListener('click',()=>{$('help').hidden=true});
$('gHelp').addEventListener('click',()=>openTut(G.mode));

/* ---------- results ---------- */
const RKEY='sol-results-v1',RES=new Map(),deleting=new Set();
const nz=x=>Math.max(0,Math.round(Number(x)||0));
function clean(r){
  if(!r||typeof r!=='object')return null;const id=String(r.id||'');
  if(!/^[\w.-]{4,60}$/.test(id)||!MODES[r.mode]||!['won','quit'].includes(r.status))return null;
  return{id,mode:r.mode,status:r.status,t:nz(r.t),moves:nz(r.moves),v:String(r.v||'').replace(/[^\w ]/g,'').slice(0,20),at:nz(r.at),synced:!!r.synced};
}
try{const a=JSON.parse(localStorage.getItem(RKEY));if(Array.isArray(a))a.forEach(r=>{const c=clean(r);if(c)RES.set(c.id,c)})}catch(e){}
function saveRes(){try{localStorage.setItem(RKEY,JSON.stringify([...RES.values()]))}catch(e){}}
const variant=g=>[MODES[g.mode].variant(g),g.win?(g.pct!=null?LVL[level(g.pct)].toLowerCase():'winnable'):'',g.coach?'coached':''].filter(Boolean).join(' ');
function record(g,status){
  if(!g||g.recorded)return;g.recorded=true;
  const r={id:g.id||gid(),mode:g.mode,status,t:g.t0||0,moves:g.moves||0,v:variant(g),at:Date.now(),synced:false};
  RES.set(r.id,r);saveRes();queueUp(r);renderStats();
}
const sorted=f=>[...RES.values()].filter(r=>f==='all'||r.mode===f).sort((a,b)=>a.at-b.at);
const when=ms=>new Date(ms).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const dur=t=>t<3600?Math.round(t/60)+'m':Math.floor(t/3600)+'h '+Math.round(t%3600/60)+'m';
const tile=(v,l,s='')=>`<div class="tile"><b>${v}</b><span>${l}</span>${s?`<small>${s}</small>`:''}</div>`;
function calc(list){
  const wins=list.filter(r=>r.status==='won'),ts=wins.map(r=>r.t);
  let cur=0;for(let i=list.length-1;i>=0&&list[i].status==='won';i--)cur++;
  let bs=0,run=0;for(const r of list){run=r.status==='won'?run+1:0;if(run>bs)bs=run}
  return{played:list.length,won:wins.length,rate:list.length?Math.round(wins.length/list.length*100):0,cur,bs,best:ts.length?Math.min(...ts):null,avg:ts.length?Math.round(ts.reduce((a,b)=>a+b,0)/ts.length):null,fewest:wins.length?Math.min(...wins.map(r=>r.moves)):null,total:list.reduce((a,r)=>a+r.t,0)};
}
let filt='all',showN=25;
$('tabs').innerHTML=[['all','All games'],...ME().map(([k,v])=>[k,v.name])].map(([k,n])=>`<button data-f="${k}">${n}</button>`).join('');
function renderStats(){
  if(view!=='stats')return;
  [...$('tabs').children].forEach(b=>b.classList.toggle('on',b.dataset.f===filt));
  const list=sorted(filt),st=calc(list);let h='';
  if(!list.length){$('statsBody').innerHTML=`<div class="ccard"><p class="emptyc">${filt==='all'?'No games yet.':'No '+MODES[filt].name+' games yet.'} Finish a game and your results will show up here.</p></div>`;return}
  h+=`<div class="tiles">${tile(st.won,'Won','of '+st.played+' played')}${tile(st.rate+'%','Win rate')}${tile(st.cur,'Win streak','Best '+st.bs)}${tile(st.best==null?'–':fmt(st.best),'Best time')}${tile(st.avg==null?'–':fmt(st.avg),'Average win')}${tile(st.fewest==null?'–':st.fewest,'Fewest moves')}</div>`;
  if(filt==='all')h+=`<div class="ccard"><h3>By game</h3><table class="btab"><thead><tr><th>Game</th><th>Played</th><th>Won</th><th>Best</th></tr></thead><tbody>`+ME().map(([k,v])=>{const s=calc(sorted(k));return`<tr><td>${v.name}</td><td>${s.played}</td><td>${s.won}</td><td>${s.best==null?'–':fmt(s.best)}</td></tr>`}).join('')+`</tbody></table></div>`;
  const rows=list.slice().reverse();
  h+=`<div class="ccard"><h3>Recent games</h3><ul class="hist">`+rows.slice(0,showN).map(r=>`<li class="${r.status==='quit'?'q':''}"><div><b>${MODES[r.mode].name}${r.status==='won'?'<span class="tag">Won</span>':''}</b><span>${when(r.at)}${r.v?' · '+esc(r.v):''}</span></div><div class="rt"><b>${r.status==='quit'?'Not finished':fmt(r.t)}</b><span>${plural(r.moves,'move')}</span></div></li>`).join('')+`</ul>${rows.length>showN?`<button class="more" id="moreBtn">Show more (${rows.length-showN} left)</button>`:''}</div>`;
  $('statsBody').innerHTML=h;
}
$('statsBody').addEventListener('click',e=>{if(e.target.closest('#moreBtn')){showN+=25;renderStats()}});
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){filt=b.dataset.f;showN=25;renderStats()}});
function openStats(f){if(f)filt=f;view='stats';['home','game','stats'].forEach(s=>$(s).hidden=s!=='stats');$('stats').scrollTop=0;renderStats()}
$('hStats').addEventListener('click',()=>openStats());
$('closeStats').addEventListener('click',()=>{$('csvBox').innerHTML='';goHome()});
$('copyBtn').addEventListener('click',()=>{
  const csv='date,game,variant,result,seconds,time,moves\n'+sorted('all').map(r=>{const d=new Date(r.at),p=x=>String(x).padStart(2,'0');
    return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())},${MODES[r.mode].name},${r.v},${r.status==='won'?'Won':'Not finished'},${r.t},${fmt(r.t)},${r.moves}`}).join('\n');
  const b=$('copyBtn'),fallback=()=>{$('csvBox').innerHTML='<textarea class="csv" readonly></textarea>';const t=$('csvBox').firstChild;t.value=csv;t.focus();t.select();b.textContent='Select all and copy'};
  try{navigator.clipboard.writeText(csv).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy CSV',2000)},fallback)}catch(e){fallback()}
});
$('impBtn').addEventListener('click',()=>{
  $('csvBox').innerHTML='<div class="imp"><p>Paste results copied with Copy CSV from another copy of this app. Games already here are skipped.</p><textarea class="csv" id="impTxt" placeholder="date,game,variant,result,seconds,time,moves"></textarea><button class="lnk" id="impGo">Import these results</button><p id="impMsg"></p></div>';
  $('impGo').addEventListener('click',()=>{const n=importCsv($('impTxt').value);$('impMsg').textContent=n?`Imported ${plural(n,'game')}.`:'Nothing new to import. Check that you pasted the copied results.'});
});
function importCsv(txt){
  const key=r=>Math.floor(r.at/60000)+'|'+r.mode+'|'+r.t+'|'+r.status,have=new Set([...RES.values()].map(key));let n=0;
  for(const line of String(txt).split(/\r?\n/)){
    const f=line.split(',').map(x=>x.trim());if(f.length<7)continue;
    const m=f[0].match(/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)$/),md=ORDER.find(k=>MODES[k].name===f[1]),st={Won:'won','Not finished':'quit'}[f[3]];
    if(!m||!md||!st)continue;const at=new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime();
    const r=clean({id:'imp-'+at.toString(36)+'-'+md+'-'+nz(f[4]),mode:md,status:st,v:f[2],t:f[4],moves:f[6],at});
    if(!r||have.has(key(r))||RES.has(r.id))continue;have.add(key(r));RES.set(r.id,r);queueUp(r);n++;
  }
  saveRes();renderStats();return n;
}
let resetArm=null;
$('resetBtn').addEventListener('click',async()=>{
  const b=$('resetBtn');if(!RES.size)return;
  if(!resetArm){b.textContent=`Clear ${RES.size}?`;resetArm=setTimeout(()=>{resetArm=null;b.textContent='Clear'},4000);return}
  clearTimeout(resetArm);resetArm=null;b.textContent='Clear';
  const ids=[...RES.keys()];ids.forEach(id=>deleting.add(id));RES.clear();up.length=0;saveRes();renderStats();
  if(col)for(const id of ids){try{await col.doc(id).delete()}catch(e){}}
});
/* sync to the Claude account when available */
let col=null,upBusy=false;const up=[];
const SYNC={local:'Results are saved on this device.',loading:'Loading your saved results…',slow:"Can't reach your saved results yet. Showing this device's copy.",synced:'Results sync to your Claude account, so they follow you across devices. The owner of this game page can see results saved in it.',error:'Syncing stopped. Results are still saved on this device.',full:'Your results storage is full. New results are saved on this device only.'};
const setSync=k=>{$('sync').textContent=SYNC[k]};
function queueUp(r){if(col&&!up.includes(r)){up.push(r);pump()}}
async function pump(){if(upBusy)return;upBusy=true;while(up.length){const r=up.shift();if(!RES.has(r.id))continue;const{synced,...body}=r;for(let k=0;k<2;k++){try{await col.doc(r.id).set(body);const c=RES.get(r.id);if(c){c.synced=true;saveRes()}break}catch(e){if(e&&e.code==='unavailable'&&!k){await new Promise(z=>setTimeout(z,800+Math.random()*1200));continue}setSync(e&&e.code==='quota_exceeded'?'full':'error');up.length=0;break}}}upBusy=false}
(async()=>{try{
  if(!window.claude||!window.claude.use)return;
  const db=await window.claude.use('db'),user=await window.claude.use('user');if(!db||!user)return;
  const uid=await user.id();if(!uid)return;col=db.collection('players/'+uid+'/games');setSync('loading');
  const tm2=setTimeout(()=>setSync('slow'),10000);
  col.onSnapshot(snap=>{const ids=new Set();for(const d of snap.docs){if(deleting.has(d.id))continue;const c=clean({...d.data(),id:d.id});if(!c)continue;c.synced=true;ids.add(c.id);RES.set(c.id,c)}
    if(!snap.metadata.fromCache){clearTimeout(tm2);setSync('synced');for(const r of [...RES.values()]){if(ids.has(r.id))continue;if(r.synced&&!snap.metadata.hasPendingWrites)RES.delete(r.id);else if(!r.synced)queueUp(r)}}
    saveRes();renderStats()},()=>{clearTimeout(tm2);setSync('error')});
}catch(e){setSync('local')}})();

/* ---------- start ---------- */
applyStyle();setSnd();drawHome();
/* Open a game straight from a link such as index.html#spider (the Android app's per-game shortcuts use this). */
{const dl=location.hash.slice(1);if(MODES[dl])openSetup(dl)}
addEventListener('hashchange',()=>{const dl=location.hash.slice(1);if(MODES[dl]){if(view==='game')save();openSetup(dl)}});
/* Android back button: close whatever is open, then step back towards the home screen. Returns false at home. */
window.__back=()=>{
  const open=[...document.querySelectorAll('.modal')].filter(m=>!m.hidden);
  if(open.length){const m=open[open.length-1];if(m.id==='tut')closeTut();else m.hidden=true;return true}
  if(view!=='home'){goHome();return true}
  return false;
};
window.__sol={solverHint:()=>solverHint(),rewind:()=>rewind(),get G(){return G},get hist(){return hist},restart:g=>restart(g),staticCard,act:m=>{if(m.k==='draw'||m.k==='deal')doDraw();else if(m.k==='pair'){COACH.act(m);snap();K.pyRemove(G,m.a,m.b);after()}else doMove(m)}};
