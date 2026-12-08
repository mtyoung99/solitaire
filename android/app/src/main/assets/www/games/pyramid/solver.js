/* pyramid solver: finds a winning line when it can see every card. Used for winnable deals, Hint and Rewind. */
SOLV.pyramid=(()=>{const module={};const require=()=>K;
/* Pyramid solver: all pyramid cards are visible; the solver also knows the stock order. */
const K0 = require('../core.js');
function solve(G, limit = 500000) {
  const py = G.py.map(c => c ? c.r : 0), T = G.waste.map(c => c.r).concat(G.stock.slice().reverse().map(c => c.r)), maxP = G.maxPasses;
  let mask0 = 0; G.py.forEach((c, i) => { if (!c) mask0 |= 1 << i });
  const kids = []; for (let i = 0; i < 28; i++) kids.push(K0.pyKids(i));
  const free = (mask, i) => !(mask >> i & 1) && kids[i].every(k => mask >> k & 1);
  const FULL = (1 << 28) - 1, seen = new Set(); let nodes = 0, result = null;
  // talon state: tm = bitmask of removed talon cards (by original index), p = original index of waste top or -1
  const live = (tm) => { const a = []; for (let i = 0; i < T.length; i++) if (!(tm >> i & 1)) a.push(i); return a };
  function dfs(mask, tm, p, passes, path) {
    if (mask === FULL) { result = path; return true }
    if (++nodes > limit) return false;
    const k = mask + ',' + tm + ',' + p + ',' + passes; if (seen.has(k)) return false; seen.add(k);
    const fr = []; for (let i = 0; i < 28; i++) if (free(mask, i)) fr.push(i);
    const L = live(tm), wi = p >= 0 ? p : -1, w = wi >= 0 ? T[wi] : 0;
    const prevOf = (tm2, idx) => { let q = -1; for (let i = 0; i < idx; i++) if (!(tm2 >> i & 1)) q = i; return q };
    const ms = [];
    // kings first (always safe), then pyramid pairs, then pairs with the waste, then draw
    for (const i of fr) if (py[i] === 13) ms.push({ a: i, b: null });
    if (w === 13) ms.push({ a: 'w', b: null });
    for (let x = 0; x < fr.length; x++) for (let y = x + 1; y < fr.length; y++) if (py[fr[x]] + py[fr[y]] === 13) ms.push({ a: fr[x], b: fr[y] });
    if (wi >= 0) for (const i of fr) if (py[i] + w === 13) ms.push({ a: i, b: 'w' });
    if (ms.length && ms[0].b === null) { // a king can always be removed straight away
      const m = ms[0];
      if (m.a === 'w') return dfs(mask, tm | 1 << wi, prevOf(tm, wi), passes, path.concat([{ k: 'pair', a: 'w', b: null }]));
      return dfs(mask | 1 << m.a, tm, p, passes, path.concat([{ k: 'pair', a: m.a, b: null }]));
    }
    for (const m of ms) {
      let nm = mask, ntm = tm, np = p;
      if (m.a !== 'w') nm |= 1 << m.a;
      if (m.b === 'w') { ntm |= 1 << wi; np = prevOf(tm, wi) } else nm |= 1 << m.b;
      if (dfs(nm, ntm, np, passes, path.concat([{ k: 'pair', a: m.a, b: m.b }]))) return true;
      if (nodes > limit) return false;
    }
    // draw
    const pos = L.indexOf(p); // -1 if waste empty
    if (pos < L.length - 1) { if (dfs(mask, tm, L[pos + 1], passes, path.concat([{ k: 'draw' }]))) return true }
    else if (L.length && passes < maxP) { if (dfs(mask, tm, -1, passes + 1, path.concat([{ k: 'draw' }]))) return true }
    return false;
  }
  dfs(mask0, 0, G.waste.length - 1, G.passes || 0, []);
  return { ok: !!result, path: result, nodes };
}
function replay(K, G, path) {
  for (const m of path) {
    if (m.k === 'draw') { if (!K.pyCanDraw(G)) return false; K.draw(G); continue }
    const ref = x => x === 'w' ? { p: 'w' } : { p: 'py', i: x };
    const a = ref(m.a), b = m.b == null ? null : ref(m.b);
    if (!K.pyCanPair(G, a, b)) return false;
    K.pyRemove(G, a, b);
  }
  return K.won(G);
}
module.exports = { solve, replay };

return module.exports})();
