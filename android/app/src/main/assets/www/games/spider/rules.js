/* Spider rules: the deal, finished runs clearing, and dealing a new row. */
(()=>{const {shuf,deck52,top,red,grab,canPlace,removeCards,flipTop,seqOK,same,pile}=K;
function spider(o){
  const suits=o.suits===1?[0]:o.suits===2?[0,1]:[0,1,2,3],d=[];let k=0;
  while(d.length<104){for(const s of suits)for(let r=1;r<=13;r++)if(d.length<104)d.push({id:'c'+(k++),s,r,u:false})}
  shuf(d);
  const G={mode:'spider',suits:suits.length,t:[],f:[],stock:[],done:0,moves:0,idle:0};
  for(let i=0;i<10;i++){G.t.push(d.splice(0,i<4?6:5));top(G.t[i]).u=true}
  G.stock=d;return G;
}
function spiderCheck(G,i){
  const t=G.t[i];if(t.length<13)return null;
  const run=t.slice(-13);if(run[0].r!==13||!seqOK(G,run))return null;
  t.splice(-13,13);G.f.push(run);G.done++;flipTop(G,{p:'t',i});return run;
}
function spiderDeal(G){
  if(!G.stock.length)return{err:'The stock is empty'};
  if(G.t.some(t=>!t.length))return{err:'Fill every empty column before dealing'};
  const runs=[];for(let i=0;i<10;i++){const c=G.stock.pop();c.u=true;G.t[i].push(c)}
  for(let i=0;i<10;i++){const r=spiderCheck(G,i);if(r)runs.push(r)}
  G.moves++;return{dealt:true,runs};
}

K.DEAL.spider=spider;Object.assign(K,{spiderCheck,spiderDeal});
})();
