/* Pyramid rules: the deal, which cards are free, pairing to 13, and the stock. */
(()=>{const {shuf,deck52,top,red,grab,canPlace,removeCards,flipTop,seqOK,same,pile}=K;
const PY_ROW=i=>{let r=0;while((r+1)*(r+2)/2<=i)r++;return r};
const pyKids=i=>{const r=PY_ROW(i),c=i-r*(r+1)/2;if(r===6)return[];const b=(r+1)*(r+2)/2;return[b+c,b+c+1]};
function pyramid(o){
  const d=shuf(deck52()),G={mode:'pyramid',py:d.splice(0,28).map(c=>(c.u=true,c)),stock:d,waste:[],out:[],passes:0,maxPasses:o.recycles==null?2:o.recycles,moves:0,idle:0};
  return G;
}
const pyFree=(G,i)=>!!G.py[i]&&pyKids(i).every(k=>!G.py[k]);
const val=c=>c.r;
function pyRefCard(G,ref){if(ref.p==='py')return pyFree(G,ref.i)?G.py[ref.i]:null;if(ref.p==='w')return top(G.waste)||null;return null}
function pyCanPair(G,a,b){
  const x=pyRefCard(G,a);if(!x)return false;
  if(!b)return x.r===13;
  if(same(a,b))return false;const y=pyRefCard(G,b);if(!y)return false;
  if(a.p==='py'&&b.p==='py'&&(pyKids(a.i).includes(b.i)||pyKids(b.i).includes(a.i)))return false;
  return x.r+y.r===13;
}
function pyRemove(G,a,b){
  const take=r=>{if(r.p==='py'){const c=G.py[r.i];G.py[r.i]=null;return c}return G.waste.pop()};
  const cs=[take(a)];if(b)cs.push(take(b));G.out.push(...cs);G.moves++;G.idle=0;return cs;
}
function pyDraw(G){
  if(G.stock.length){const c=G.stock.pop();c.u=true;G.waste.push(c);G.moves++;return{drew:1}}
  if(G.waste.length&&G.passes<G.maxPasses){G.stock=G.waste.reverse().map(c=>(c.u=false,c));G.waste=[];G.passes++;G.idle++;G.moves++;return{recycled:true}}
  return null;
}
const pyCanDraw=G=>G.stock.length>0||(G.waste.length>0&&G.passes<G.maxPasses);

K.DEAL.pyramid=pyramid;Object.assign(K,{PY_ROW,pyKids,pyFree,pyRefCard,pyCanPair,pyRemove,pyDraw,pyCanDraw});
})();
