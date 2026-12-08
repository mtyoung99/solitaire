/* spider solver: finds a winning line when it can see every card. Used for winnable deals, Hint and Rewind. */
SOLV.spider=(()=>{const module={};const require=()=>K;
/* Spider solver ("thoughtful": knows hidden cards and the stock). Best-first DFS with a node limit. */
const RK = c => c % 13 + 1, SU = c => (c / 13) | 0;
const code = c => c.s * 13 + c.r - 1;
const clone = S => ({ t: S.t.map(c => c.slice()), down: S.down.slice(), stock: S.stock.slice(), done: S.done });

function fromGame(G) {
  const st = G.stock.map(code), deals = [];
  // the app deals by popping 10 cards from the end of the stock, onto columns 0..9 in turn
  let a = st.slice();
  while (a.length) { deals.push(a.splice(a.length - 10, 10).reverse()); }
  return { t: G.t.map(t => t.map(code)), down: G.t.map(t => t.filter(c => !c.u).length), stock: deals, done: G.done || 0 };
}
function runStart(S, i) { // index where the movable same-suit run at the bottom of column i starts
  const t = S.t[i]; if (!t.length) return -1;
  let k = t.length - 1;
  while (k > S.down[i] && SU(t[k - 1]) === SU(t[k]) && RK(t[k - 1]) === RK(t[k]) + 1) k--;
  return k;
}
function check(S, i) { // remove a finished King-to-Ace run
  const t = S.t[i]; if (t.length < 13) return false;
  const k = t.length - 13; if (k < S.down[i]) return false;
  for (let x = k; x < t.length; x++) if (SU(t[x]) !== SU(t[k]) || RK(t[x]) !== 13 - (x - k)) return false;
  t.splice(k, 13); S.done++; flip(S, i); return true;
}
function flip(S, i) { if (S.down[i] && S.down[i] >= S.t[i].length) S.down[i] = S.t[i].length - 1; if (S.down[i] < 0) S.down[i] = 0 }

function moves(S) {
  const out = [], ee = S.t.findIndex(t => !t.length);
  for (let i = 0; i < 10; i++) {
    const t = S.t[i]; if (!t.length) continue;
    const rs = runStart(S, i);
    for (let k = rs; k < t.length; k++) {
      const c = t[k], under = k > 0 ? t[k - 1] : -1, underUp = k > S.down[i];
      const sitsWell = underUp && RK(under) === RK(c) + 1, sitsSuited = sitsWell && SU(under) === SU(c);
      if (sitsSuited) { /* partial move from inside a suited run: only onto same suit */ }
      for (let j = 0; j < 10; j++) {
        if (j === i) continue; const d = S.t[j];
        if (d.length) {
          const top = d[d.length - 1]; if (RK(top) !== RK(c) + 1) continue;
          const suited = SU(top) === SU(c);
          if (sitsSuited && !suited) continue;
          if (sitsWell && !suited) continue; // sideways move with no gain
          if (k !== rs && !suited) continue;
          let sc = 10 + (suited ? 30 : 0) + (k === S.down[i] && S.down[i] > 0 ? 40 : 0) + (k === 0 ? 25 : 0) + (sitsWell ? -5 : 0);
          out.push({ k: 'm', i, j, n: t.length - k, sc });
        } else if (j === ee) {
          if (k === 0) continue; // whole column to empty: pointless
          if (sitsSuited) continue;
          if (k !== rs) continue;
          out.push({ k: 'm', i, j, n: t.length - k, sc: (k === S.down[i] ? 30 : sitsWell ? -30 : 0) });
        }
      }
    }
  }
  if (S.stock.length && ee < 0) out.push({ k: 'd', sc: -20 });
  out.sort((a, b) => b.sc - a.sc);
  return out;
}
function apply(S, m) {
  if (m.k === 'm') {
    const run = S.t[m.i].splice(S.t[m.i].length - m.n, m.n); S.t[m.j].push(...run); flip(S, m.i); check(S, m.j);
  } else {
    const deal = S.stock.shift(); for (let i = 0; i < 10; i++) S.t[i].push(deal[i]);
    for (let i = 0; i < 10; i++) check(S, i);
  }
}
const key = S => S.t.map((t, i) => S.down[i] + ':' + String.fromCharCode(...t.map(x => x + 48))).join('|') + '/' + S.stock.length;
function score(S) {
  let s = S.done * 200 + (S.t.filter(t => !t.length).length) * 25;
  for (let i = 0; i < 10; i++) {
    const t = S.t[i]; s -= S.down[i] * 12;
    for (let k = S.down[i] + 1; k < t.length; k++) { if (RK(t[k - 1]) === RK(t[k]) + 1) s += SU(t[k - 1]) === SU(t[k]) ? 6 : 2 }
  }
  return s;
}
function solve(G, limit = 150000) {
  const S0 = fromGame(G), seen = new Set([key(S0)]);
  // binary max-heap on score
  const heap = [], push = x => { heap.push(x); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].sc >= heap[i].sc) break;[heap[p], heap[i]] = [heap[i], heap[p]]; i = p } },
    pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l].sc > heap[m].sc) m = l; if (r < heap.length && heap[r].sc > heap[m].sc) m = r; if (m === i) break;[heap[m], heap[i]] = [heap[i], heap[m]]; i = m } } return top };
  push({ S: S0, sc: score(S0), par: null, m: null, d: 0 });
  let nodes = 0;
  while (heap.length && nodes < limit) {
    const n = pop(); nodes++;
    if (n.S.done === 8) { const path = []; for (let x = n; x.par; x = x.par) path.push(x.m); return { ok: true, path: path.reverse(), nodes } }
    for (const m of moves(n.S)) {
      const S2 = clone(n.S); apply(S2, m); const k = key(S2); if (seen.has(k)) continue; seen.add(k);
      push({ S: S2, sc: score(S2) + m.sc * 0.1 - n.d * 0.05, par: n, m, d: n.d + 1 });
    }
  }
  return { ok: false, path: null, nodes: limit + 1 };
}
function replay(K, G, path) {
  for (const m of path) {
    if (m.k === 'd') { const r = K.spiderDeal(G); if (r.err) return false; continue }
    const g = K.grab(G, { p: 't', i: m.i }, G.t[m.i].length - m.n);
    if (!g || g.length !== m.n || !K.canPlace(G, g, { p: 't', i: m.j })) return false;
    K.move(G, { from: { p: 't', i: m.i }, n: m.n, to: { p: 't', i: m.j } });
  }
  return K.won(G);
}
module.exports = { solve, replay };

return module.exports})();
