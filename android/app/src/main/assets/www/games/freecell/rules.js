/* FreeCell rules: the deal and the automatic safe moves to the foundations. */
(()=>{const {shuf,deck52,top,red,grab,canPlace,removeCards,flipTop,seqOK,same,pile}=K;
function freecell(o){
  const d=shuf(deck52()).map(c=>(c.u=true,c));
  const G={mode:'freecell',t:[[],[],[],[],[],[],[],[]],cells:[null,null,null,null],f:[[],[],[],[]],moves:0,idle:0};
  d.forEach((c,k)=>G.t[k%8].push(c));return G;
}
function autoSafe(G){ // move cards to foundations when nothing could ever need them
  let moved=true;const out=[];
  while(moved){
    moved=false;
    const fr=s=>G.f.find(f=>f.length&&f[0].s===s);const lvl=s=>{const f=fr(s);return f?f.length:0};
    const srcs=[...G.t.map((t,i)=>({p:'t',i})),...G.cells.map((c,i)=>({p:'c',i}))];
    for(const r of srcs){
      const g=grab(G,r);if(!g||g.length!==1)continue;const c=g[0];
      const opp=red(c)?[0,3]:[1,2],safe=c.r<=2||opp.every(s=>lvl(s)>=c.r-1);
      if(!safe)continue;
      for(let j=0;j<4;j++)if(canPlace(G,g,{p:'f',i:j})){const cs=removeCards(G,r,1);G.f[j].push(...cs);out.push(cs[0]);moved=true;break}
      if(moved)break;
    }
  }
  return out;
}

K.DEAL.freecell=freecell;Object.assign(K,{autoSafe});
})();
