/* Klondike rules: the deal. (Moves and drawing use the shared engine.) */
(()=>{const {shuf,deck52,top,red,grab,canPlace,removeCards,flipTop,seqOK,same,pile}=K;
function klondike(o){
  const d=shuf(deck52()),G={mode:'klondike',draw:o.draw===3?3:1,t:[],f:[[],[],[],[]],stock:[],waste:[],moves:0,passes:0,idle:0};
  for(let i=0;i<7;i++){G.t.push(d.splice(0,i+1));top(G.t[i]).u=true}
  G.stock=d;return G;
}
K.DEAL.klondike=klondike;
})();
