/* freecell solver: finds a winning line when it can see every card. Used for winnable deals, Hint and Rewind. */
SOLV.freecell=(()=>{const module={};const require=()=>K;
/* FreeCell solver. Applies the app's automatic "safe" foundation moves after every move. */
const RK = c => c % 13 + 1, SU = c => (c / 13) | 0, RED = c => { const s = SU(c); return s === 1 || s === 2 };
const code = c => c.s * 13 + c.r - 1;
const fits = (c, onto) => RED(c) !== RED(onto) && RK(onto) === RK(c) + 1;
const clone = S => ({ t: S.t.map(c => c.slice()), cells: S.cells.slice(), f: S.f.slice() });

function auto(S) {
  let moved = true;
  while (moved) {
    moved = false;
    const ok = c => { const r = RK(c); if (S.f[SU(c)] !== r - 1) return false; const opp = RED(c) ? [0, 3] : [1, 2]; return r <= 2 || opp.every(o => S.f[o] >= r - 1) };
    for (const t of S.t) if (t.length && ok(t[t.length - 1])) { S.f[SU(t.pop())]++; moved = true }
    for (let i = 0; i < 4; i++) if (S.cells[i] >= 0 && ok(S.cells[i])) { S.f[SU(S.cells[i])]++; S.cells[i] = -1; moved = true }
  }
}
const maxMove = (S, toEmpty) => { const fc = S.cells.filter(x => x < 0).length, ec = S.t.filter(t => !t.length).length - (toEmpty ? 1 : 0); return (fc + 1) * Math.pow(2, Math.max(0, ec)) };
function runLen(t) { let n = 1; while (n < t.length && fits(t[t.length - n], t[t.length - n - 1])) n++; return t.length ? n : 0 }

function moves(S) {
  const out = [];
  const fe = S.cells.indexOf(-1), ee = S.t.findIndex(t => !t.length);
  for (let i = 0; i < 8; i++) {
    const t = S.t[i]; if (!t.length) continue;
    const c = t[t.length - 1];
    if (S.f[SU(c)] === RK(c) - 1) out.push({ k: 'tf', i });
    const rl = runLen(t);
    for (let j = 0; j < 8; j++) {
      if (j === i) continue; const d = S.t[j];
      if (d.length) {
        const top = d[d.length - 1];
        for (let n = 1; n <= rl; n++) if (fits(t[t.length - n], top)) { if (n <= maxMove(S, false)) out.push({ k: 'tt', i, j, n }); break }
      } else if (j === ee) {
        const mx = Math.min(rl, maxMove(S, true));
        if (mx === t.length) continue; // whole column into an empty one: pointless
        out.push({ k: 'tt', i, j, n: mx }); if (mx > 1) out.push({ k: 'tt', i, j, n: 1 });
      }
    }
    if (fe >= 0) out.push({ k: 'tc', i, j: fe });
  }
  for (let ci = 0; ci < 4; ci++) {
    const c = S.cells[ci]; if (c < 0) continue;
    if (S.f[SU(c)] === RK(c) - 1) out.push({ k: 'cf', ci });
    for (let j = 0; j < 8; j++) { const d = S.t[j]; if (d.length ? fits(c, d[d.length - 1]) : j === ee) out.push({ k: 'ct', ci, j }) }
  }
  return out;
}
function apply(S, m) {
  if (m.k === 'tf') { S.f[SU(S.t[m.i].pop())]++ }
  else if (m.k === 'tt') { S.t[m.j].push(...S.t[m.i].splice(S.t[m.i].length - m.n, m.n)) }
  else if (m.k === 'tc') { S.cells[m.j] = S.t[m.i].pop() }
  else if (m.k === 'cf') { S.f[SU(S.cells[m.ci])]++; S.cells[m.ci] = -1 }
  else if (m.k === 'ct') { S.t[m.j].push(S.cells[m.ci]); S.cells[m.ci] = -1 }
  auto(S);
}
function score(S) {
  let s = S.f.reduce((a, b) => a + b, 0) * 10;
  s += S.cells.filter(x => x < 0).length * 4 + S.t.filter(t => !t.length).length * 8;
  for (const t of S.t) { // penalise low cards buried under higher ones
    for (let k = 0; k < t.length; k++) { const c = t[k]; const need = RK(c) - S.f[SU(c)]; if (need <= 3) s -= (t.length - 1 - k) * (4 - need) }
    s += runLen(t);
  }
  return s;
}
const key = S => S.t.map(t => String.fromCharCode(...t.map(x => x + 48))).sort().join('|') + '/' + S.cells.filter(x => x >= 0).sort((a, b) => a - b).join(',') + '/' + S.f.join(',');

/* A "swap": moving a card (or run) off one card onto its twin, e.g. a black Jack from the Q♥ to the Q♦.
   It only helps if the card it uncovers moves straight away, so the search insists on that.
   Without this rule the winning lines (and so the hints) shuffled Jacks between Queens for no reason. */
function swapFrom(S, m) {
  if (m.k !== 'tt') return -1;
  const t = S.t[m.i], u = t[t.length - m.n - 1], d = S.t[m.j];
  return u != null && d.length && RK(u) === RK(d[d.length - 1]) && RED(u) === RED(d[d.length - 1]) ? m.i : -1;
}
function search(G, limit, tidy) {
  const S0 = { t: G.t.map(t => t.map(code)), cells: G.cells.map(c => c ? code(c) : -1), f: [0, 1, 2, 3].map(s => { const f = G.f.find(f => f.length && f[0].s === s); return f ? f.length : 0 }) };

  const seen = new Set(); let nodes = 0, result = null;
  const path = [];
  function dfs(S, must) {
    if (S.f.every(x => x === 13)) { result = path.slice(); return true }
    if (++nodes > limit || path.length > 220) return false;
    const k = key(S); if (seen.has(k)) return false; seen.add(k); // each position once, so a line never comes back to where it was
    let ms = moves(S);
    if (tidy && must >= 0) ms = ms.filter(m => m.i === must && m.k !== 'cf' && m.k !== 'ct');
    const kids = ms.map(m => { const S2 = clone(S); const w = tidy ? swapFrom(S, m) : -1; apply(S2, m); return { m, S2, w, sc: score(S2) - (w >= 0 ? 3 : 0) } }).sort((a, b) => b.sc - a.sc);
    for (const c of kids) { path.push(c.m); if (dfs(c.S2, c.w)) return true; path.pop(); if (nodes > limit) return false }
    return false;
  }
  dfs(S0, -1);
  return { ok: !!result, path: result, nodes };
}
/* Look for a tidy line first; if that fails, any winning line will do. */
function solve(G, limit = 100000) {
  const a = search(G, limit, true); if (a.ok) return a;
  const b = search(G, limit, false); b.nodes = Math.max(a.nodes, b.nodes); return b;
}
function replay(K, G, path) {

  const fslot = c => { for (let j = 0; j < 4; j++) if (K.canPlace(G, [c], { p: 'f', i: j })) return j; return -1 };
  for (const m of path) {
    let from, n = 1, to;
    if (m.k === 'tf') { from = { p: 't', i: m.i }; const t = G.t[m.i]; to = { p: 'f', i: fslot(t[t.length - 1]) } }
    else if (m.k === 'tt') { from = { p: 't', i: m.i }; n = m.n; to = { p: 't', i: m.j } }
    else if (m.k === 'tc') { from = { p: 't', i: m.i }; to = { p: 'c', i: m.j } }
    else if (m.k === 'cf') { from = { p: 'c', i: m.ci }; to = { p: 'f', i: fslot(G.cells[m.ci]) } }
    else { from = { p: 'c', i: m.ci }; to = { p: 't', i: m.j } }
    const g = from.p === 't' ? K.grab(G, from, G.t[from.i].length - n) : K.grab(G, from);
    if (!g || g.length !== n || to.i < 0 || !K.canPlace(G, g, to)) return false;
    K.move(G, { from, n, to });
  }
  return K.won(G);
}
module.exports = { solve, replay };

return module.exports})();
