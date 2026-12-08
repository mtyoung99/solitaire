/* klondike solver: finds a winning line when it can see every card. Used for winnable deals, Hint and Rewind. */
SOLV.klondike=(()=>{const module={};const require=()=>K;
/* Klondike solver ("thoughtful": knows every hidden card). Finds a winning line or gives up.
   A found line is only made of moves the app allows, so the deal is genuinely winnable. */
const RK = c => c % 13 + 1, SU = c => (c / 13) | 0, RED = c => { const s = SU(c); return s === 1 || s === 2 };
const code = c => c.s * 13 + c.r - 1;

function fromGame(G) {
  return {
    cols: G.t.map(t => t.map(code)),
    down: G.t.map(t => t.filter(c => !c.u).length),
    f: [0, 1, 2, 3].map(s => { const f = G.f.find(f => f.length && f[0].s === s); return f ? f.length : 0 }),
    L: G.waste.map(code).concat(G.stock.slice().reverse().map(code)), // dealing order: waste, then stock
    p: G.waste.length - 1,
    draw: G.draw
  };
}
const clone = S => ({ cols: S.cols.map(c => c.slice()), down: S.down.slice(), f: S.f.slice(), L: S.L.slice(), p: S.p, draw: S.draw });

function reach(S) { // talon positions whose card can be brought to the top of the waste
  const n = S.L.length, out = new Set();
  if (!n) return [];
  if (S.draw === 1) { const a = []; for (let i = 0; i < n; i++) a.push(i); return a }
  let q = S.p, guard = 0;
  do {
    if (q >= 0) out.add(q);
    q = q === n - 1 ? -1 : Math.min(q + S.draw, n - 1);
  } while (q !== S.p && guard++ < 200);
  return [...out];
}
const fits = (c, onto) => RED(c) !== RED(onto) && RK(onto) === RK(c) + 1;

function key(S) {
  const cols = S.cols.map((c, i) => S.down[i] + ':' + String.fromCharCode(...c.map(x => x + 48))).sort().join('|');
  return cols + '/' + S.f.join(',') + '/' + String.fromCharCode(...S.L.map(x => x + 48)) + (S.draw === 3 ? '/' + S.p : '');
}

function flip(S, i) { if (S.down[i] && S.down[i] === S.cols[i].length) S.down[i]--; }

// safe auto moves to foundations (from tableau tops only)
function autoMoves(S, path) {
  let again = true;
  while (again) {
    again = false;
    for (let i = 0; i < 7; i++) {
      const col = S.cols[i]; if (!col.length) continue;
      const c = col[col.length - 1], r = RK(c), s = SU(c);
      if (S.f[s] !== r - 1) continue;
      const opp = RED(c) ? [0, 3] : [1, 2];
      if (r <= 2 || opp.every(o => S.f[o] >= r - 1)) {
        col.pop(); S.f[s]++; flip(S, i); path.push({ k: 'tf', i, c }); again = true;
      }
    }
  }
}

function moves(S) {
  const out = [], tops = S.cols.map(c => c.length ? c[c.length - 1] : -1);
  const emptyCol = S.cols.findIndex(c => !c.length);
  // tableau -> foundation
  for (let i = 0; i < 7; i++) { const c = tops[i]; if (c >= 0 && S.f[SU(c)] === RK(c) - 1) out.push({ k: 'tf', i, c, sc: 100 + (S.down[i] && S.cols[i].length - 1 === S.down[i] ? 50 + S.down[i] : 0) }) }
  // talon
  const R = reach(S);
  for (const q of R) {
    const c = S.L[q];
    if (S.f[SU(c)] === RK(c) - 1) out.push({ k: 'wf', q, c, sc: 60 });
    for (let j = 0; j < 7; j++) {
      if (tops[j] >= 0 ? fits(c, tops[j]) : (RK(c) === 13 && j === emptyCol)) out.push({ k: 'wt', q, c, j, sc: 40 + (RK(c) === 13 ? 5 : 0) });
    }
  }
  // tableau -> tableau
  for (let i = 0; i < 7; i++) {
    const col = S.cols[i], d = S.down[i];
    for (let k = Math.max(d, 0); k < col.length; k++) {
      const c = col[k], whole = k === d, under = k > 0 ? col[k - 1] : -1;
      let useful;
      if (whole) useful = true;
      else useful = S.f[SU(under)] === RK(under) - 1; // partial move to free a card for its foundation
      if (!useful) continue;
      for (let j = 0; j < 7; j++) {
        if (j === i) continue;
        if (tops[j] >= 0) { if (!fits(c, tops[j])) continue }
        else { if (RK(c) !== 13 || j !== emptyCol || (whole && d === 0)) continue }
        out.push({ k: 'tt', i, n: col.length - k, j, c, sc: whole ? (d ? 70 + d : 20) : 55 });
      }
    }
  }
  // foundation -> tableau, only when it lets something else land on it
  for (let s = 0; s < 4; s++) {
    const r = S.f[s]; if (r < 3) continue;
    const c = s * 13 + r - 1;
    for (let j = 0; j < 7; j++) {
      if (tops[j] < 0 || !fits(c, tops[j])) continue;
      const helps = R.some(q => fits(S.L[q], c)) || S.cols.some((col, i) => i !== j && col.slice(S.down[i]).some(x => fits(x, c)));
      if (helps) out.push({ k: 'ft', s, c, j, sc: 0 });
    }
  }
  out.sort((a, b) => b.sc - a.sc);
  return out;
}

function apply(S, m) {
  if (m.k === 'tf') { S.cols[m.i].pop(); S.f[SU(m.c)]++; flip(S, m.i) }
  else if (m.k === 'wf' || m.k === 'wt') {
    S.L.splice(m.q, 1); S.p = m.q - 1;
    if (m.k === 'wf') S.f[SU(m.c)]++; else S.cols[m.j].push(m.c);
  } else if (m.k === 'tt') {
    const run = S.cols[m.i].splice(S.cols[m.i].length - m.n, m.n); S.cols[m.j].push(...run); flip(S, m.i);
  } else if (m.k === 'ft') { S.f[SU(m.c)]--; S.cols[m.j].push(m.c) }
}

const done = S => S.f.every(x => x === 13);
const allOpen = S => !S.L.length && S.down.every(d => d === 0);

function finishPath(S, path) { // everything face up, talon empty: play out lowest first
  while (!done(S)) {
    let best = -1;
    for (let i = 0; i < 7; i++) { const col = S.cols[i]; if (!col.length) continue; const c = col[col.length - 1]; if (S.f[SU(c)] === RK(c) - 1 && (best < 0 || RK(c) < RK(S.cols[best][S.cols[best].length - 1]))) best = i }
    if (best < 0) return false;
    const c = S.cols[best].pop(); S.f[SU(c)]++; path.push({ k: 'tf', i: best, c });
  }
  return true;
}

function solve(G, limit = 200000) {
  const S0 = fromGame(G), seen = new Set(); let nodes = 0, result = null;
  const path0 = []; autoMoves(S0, path0);
  function dfs(S, path) {
    if (done(S)) { result = path; return true }
    if (allOpen(S)) { const p = path.slice(), S2 = clone(S); if (finishPath(S2, p)) { result = p; return true } }
    if (++nodes > limit) return false;
    const k = key(S); if (seen.has(k)) return false; seen.add(k);
    for (const m of moves(S)) {
      const S2 = clone(S), p = path.concat([m]); apply(S2, m); autoMoves(S2, p);
      if (dfs(S2, p)) return true;
      if (nodes > limit) return false;
    }
    return false;
  }
  dfs(S0, path0);
  return { ok: !!result, path: result, nodes };
}

/* replay a solver line through the real game engine; returns true only if the app shows a win */
function replay(K, G, path) {
  const fslot = (c) => { const s = SU(c), r = RK(c); for (let j = 0; j < 4; j++) { const f = G.f[j]; if (r === 1 ? !f.length : (f.length && f[f.length - 1].s === s)) return j } return -1 };
  const colOf = (c) => G.t.findIndex(t => t.length && code(t[t.length - 1]) === c);
  for (const m of path) {
    if (m.k === 'wf' || m.k === 'wt') {
      let g = 0; while (!(G.waste.length && code(G.waste[G.waste.length - 1]) === m.c)) { if (!K.draw(G) || ++g > 200) return false }
      const to = m.k === 'wf' ? { p: 'f', i: fslot(m.c) } : { p: 't', i: m.j };
      if (!K.canPlace(G, [G.waste[G.waste.length - 1]], to)) return false;
      K.move(G, { from: { p: 'w' }, n: 1, to });
    } else if (m.k === 'tf') {
      const to = { p: 'f', i: fslot(m.c) }, t = G.t[m.i];
      if (!t.length || code(t[t.length - 1]) !== m.c || !K.canPlace(G, [t[t.length - 1]], to)) return false;
      K.move(G, { from: { p: 't', i: m.i }, n: 1, to });
    } else if (m.k === 'tt') {
      const g = K.grab(G, { p: 't', i: m.i }, G.t[m.i].length - m.n);
      if (!g || code(g[0]) !== m.c || !K.canPlace(G, g, { p: 't', i: m.j })) return false;
      K.move(G, { from: { p: 't', i: m.i }, n: m.n, to: { p: 't', i: m.j } });
    } else if (m.k === 'ft') {
      const fi = G.f.findIndex(f => f.length && code(f[f.length - 1]) === m.c);
      if (fi < 0 || !K.canPlace(G, [G.f[fi][G.f[fi].length - 1]], { p: 't', i: m.j })) return false;
      K.move(G, { from: { p: 'f', i: fi }, n: 1, to: { p: 't', i: m.j } });
    }
  }
  return K.won(G);
}
module.exports = { solve, replay };

return module.exports})();
