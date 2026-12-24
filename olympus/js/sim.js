// ============================================================
// Simulatie. Kent geen beeld of geluid: alles wat zichtbaar moet worden,
// gaat als gebeurtenis in S.ev. Draait daardoor ook in Node voor balanstests.
// ============================================================
const N = 128, V = N + 1, MID = N / 2;
const YEAR = 45; // seconden per seizoen

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, s) { return vnoise(x, y, s) * .55 + vnoise(x * 2.1, y * 2.1, s + 7) * .28 + vnoise(x * 4.3, y * 4.3, s + 13) * .17; }

// ---------- Terrein ----------
const hAt = (S, i, j) => S.h[clamp(j, 0, N) * V + clamp(i, 0, N)];
function ht(S, x, y) { x = clamp(x, 0, N - .001); y = clamp(y, 0, N - .001); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * V + i, h = S.h; return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + V] * (1 - u) + h[k + V + 1] * u) * v; }
function span(S, i, j, s) { let lo = 99, hi = -99, sum = 0; for (let b = j; b <= j + s; b++) for (let a = i; a <= i + s; a++) { const v = hAt(S, a, b); if (v < lo) lo = v; if (v > hi) hi = v; sum += v; } return [lo, hi, sum / ((s + 1) * (s + 1))]; }
const wet = (S, x, y) => ht(S, x, y) < S.sea;
function fert(S, x, y) { const h = ht(S, x, y); return clamp(.65 + fbm(x * .09, y * .09, S.seed + 50) * .95 - Math.max(0, h - 2.2) * .16, .45, 1.45); }

function terra(S, x, y, r, fn, protect) {
  const i0 = Math.max(0, Math.floor(x - r)), i1 = Math.min(N, Math.ceil(x + r)), j0 = Math.max(0, Math.floor(y - r)), j1 = Math.min(N, Math.ceil(y + r));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const d = dist(i, j, x, y); if (d > r) continue;
    if (dist(i, j, MID, MID) < 14.5) continue; // de berg zelf is heilig
    if (protect && locked(S, i, j)) continue;
    const k = j * V + i; S.h[k] = clamp(fn(S.h[k], 1 - (d / r) ** 2, d), -3, 11);
  }
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const m = span(S, i, j, 1); if (S.tree[j * N + i] && (m[0] < S.sea + .1)) S.tree[j * N + i] = 0; }
  S.ev.push({ t: 'terrain', x0: i0, y0: j0, x1: i1, y1: j1 });
  if (!protect) checkBld(S, x, y, r);
}
function locked(S, i, j) { for (let b = -1; b <= 0; b++) for (let a = -1; a <= 0; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < N && y < N && S.occ[y * N + x]) return true; } return false; }
function checkBld(S, x, y, r) {
  for (const c of S.cities) { if (dist(c.x, c.y, x, y) > r + 14) continue;
    for (const b of c.b.slice()) { const s = BLD[b.k].s; if (dist(b.x + s / 2, b.y + s / 2, x, y) > r + 2) continue; const m = span(S, b.x, b.y, s); if (m[2] < S.sea - .05 || m[1] - m[0] > 1.9 + s * .4) wreck(S, c, b); }
    if (ht(S, c.x, c.y) < S.sea + .15) terra(S, c.x, c.y, 2.2, h => Math.max(h, S.sea + .5), false);
  }
}
function wreck(S, c, b) { c.b.splice(c.b.indexOf(b), 1); setOcc(S, b, 0); S.ev.push({ t: 'wreck', x: b.x + BLD[b.k].s / 2, y: b.y + BLD[b.k].s / 2, k: b.k }, { t: 'city', c: c.id }); if (b.k === 'wonder' && c.g >= 0) S.gods[c.g].won = 0; }
function setOcc(S, b, v) { const s = BLD[b.k].s; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) S.occ[(b.y + j) * N + b.x + i] = v; }
function setPlaza(S, c, v) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) S.occ[((c.y | 0) + j) * N + (c.x | 0) + i] = v; }

function genWorld(S, nG, type) {
  const R = S.rnd = mulberry(S.seed), blobs = [], land = type === 'vast' ? 1.2 : type === 'eilanden' ? .8 : .93;
  const a0 = R() * 6.28, starts = [], vill = [];
  for (let i = 0; i < nG; i++) { const a = a0 + i / nG * Math.PI * 2, d = 44 + R() * 2; const x = MID + Math.cos(a) * d, y = MID + Math.sin(a) * d; starts.push([clamp(x, 15, N - 15), clamp(y, 15, N - 15)]); blobs.push([starts[i][0], starts[i][1], 17 * land, 1.5]); }
  const nV = nG === 2 ? 8 : nG === 3 ? 8 : 9;
  let tries = 0;
  while (vill.length < nV && tries++ < 4000) { const x = 12 + R() * (N - 24), y = 12 + R() * (N - 24), dm = dist(x, y, MID, MID); if (dm < 24 || starts.some(s => dist(x, y, s[0], s[1]) < 19) || vill.some(s => dist(x, y, s[0], s[1]) < 17)) continue; vill.push([x, y]); blobs.push([x, y, (10 + R() * 3) * land, 1.25]); }
  for (let i = 0; i < 9; i++) blobs.push([10 + R() * (N - 20), 10 + R() * (N - 20), (5 + R() * 5) * land, 1.2]);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const w = fbm(i * .07, j * .07, S.seed), w2 = fbm(i * .16 + 40, j * .16, S.seed + 3);
    let v = -2.6 + w2 * .7; if (type === 'vast') v += .9 + w * 1.4;
    for (const b of blobs) { const d = dist(i, j, b[0], b[1]) / b[2] * (1 + (w - .5) * 1.5); if (d < 1.25) { const f = clamp(1 - (d / 1.18) ** 3.2, 0, 1); v = Math.max(v, -2.4 + (b[3] + 2.4) * Math.sqrt(f)); } }
    let near = 99; for (const s of starts.concat(vill)) near = Math.min(near, dist(i, j, s[0], s[1]));
    if (v > 0) { v = .35 + v * .45 + (w2 - .5) * .5; const hill = fbm(i * .11 + 9, j * .11 + 5, S.seed + 21); if (near > 4.5 && hill > .54) v += (hill - .54) * 16 * clamp((near - 4.5) / 4, 0, 1); }
    const dm = dist(i, j, MID, MID), ang = Math.atan2(j - MID, i - MID), rid = 1 + .16 * Math.sin(ang * 5 + w * 6) + .1 * Math.sin(ang * 11);
    if (dm < 21) { const o = clamp(1 - dm / (18.5 * rid), 0, 1); v = Math.max(v, -2.2 + Math.pow(o, .62) * 5.2 + Math.pow(o, 2.3) * 16 + (w2 - .5) * 1.6 * o); if (dm < 2.4) v = Math.max(v, 15.5); }
    const e = Math.min(i, j, N - i, N - j); if (e < 7) v = Math.min(v, -2.6 + e * .42);
    S.h[j * V + i] = v;
  }
  const flat = (x, y, r) => { const h = Math.max(.75, Math.min(1.3, ht(S, x, y))); for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) { const d = dist(i, j, x, y); if (d < r) { const k = j * V + i, t = clamp((r - d) / 3, 0, 1); S.h[k] += (h - S.h[k]) * t; } } };
  starts.forEach(s => flat(s[0], s[1], 8)); vill.forEach(s => flat(s[0], s[1], 5.5));
  // aders
  const ores = (x, y, ks, r0, r1) => { for (const k of ks) for (let t = 0; t < 90; t++) { const a = R() * 6.28, d = r0 + R() * (r1 - r0), i = Math.floor(x + Math.cos(a) * d), j = Math.floor(y + Math.sin(a) * d), m = span(S, i, j, 1); if (m[0] > .25 && m[1] < 6 && !S.dep.some(q => dist(q.x, q.y, i, j) < 3.4)) { S.dep.push({ x: i, y: j, k }); S.occ[j * N + i] = -1; break; } } };
  starts.forEach(s => ores(s[0], s[1], ['marble', 'ore', 'marble', 'ore'], 4, 7.2));
  vill.forEach((s, i) => ores(s[0], s[1], i % 2 ? ['marble', 'ore'] : ['ore', 'marble'], 3.2, 6.5));
  // bos
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const m = span(S, i, j, 1), f = fbm(i * .13 + 70, j * .13, S.seed + 31); if (m[0] > .3 && m[1] < 6.5 && m[1] - m[0] < 1.6 && f > .52 && !S.occ[j * N + i] && starts.concat(vill).every(s => dist(i, j, s[0], s[1]) > 4) && hash2(i, j, S.seed) < .3 + (f - .52) * 4) S.tree[j * N + i] = 1 + (m[2] > 2.6 ? 2 : hash2(i, j, 9) < .5 ? 0 : 1); }
  return { starts, vill };
}

// ---------- Nieuw spel ----------
function newGame(o) {
  const S = { v: 1, seed: o.seed || 1, sea: 0, t: 0, h: new Float32Array(V * V), tree: new Uint8Array(N * N), occ: new Int16Array(N * N), dep: [], gods: [], cities: [], units: [], lairs: [], zones: [], ev: [], ask: [], pray: [], hist: [], id: 1,
    diff: o.diff ?? 1, peace: 150, season: 0, ban: 0, flood: 0, boost: [], nextCouncil: 230, nextPray: 40, throne: null, over: null, quest: 0, speed: 1, type: o.type || 'archipel', usedNames: [], stat: {} };
  const list = o.gods, nG = list.length; const { starts, vill } = genWorld(S, nG, S.type);
  list.forEach((id, i) => { const d = GODS.findIndex(g => g.id === id); S.gods.push({ i, d, id, human: i === (o.human ?? 0), ai: i !== (o.human ?? 0), food: 110, marble: 130, bronze: 60, faith: 70, fame: 0, rank: 0, boons: [], rel: [], pact: [], relics: [], cd: [0, 0, 0, 0], sil: 0, tol: 0, dom: 0, alive: 1, won: 0, hero: 0, inc: {}, think: 2 + i * .4, kills: 0, casts: 0, conv: 0, conq: 0, lost: 0 }); });
  const G = S.gods;
  for (const a of G) for (const b of G) { const k = a.id + ',' + b.id, k2 = b.id + ',' + a.id; a.rel[b.i] = a === b ? 100 : (BONDS[k] ?? BONDS[k2] ?? 0) + (GODS[a.d].m.rel || 0) + (GODS[b.d].m.rel || 0); a.pact[b.i] = { k: 'neutraal', t: 0 }; }
  starts.forEach((s, i) => { const c = mkCity(S, i, Math.floor(s[0]) + .5, Math.floor(s[1]) + .5, GODS[G[i].d].city, 22); c.cap0 = 1; c.loy = 70; });
  vill.forEach(s => mkCity(S, -1, Math.floor(s[0]) + .5, Math.floor(s[1]) + .5, null, 20 + S.rnd() * 14));
  for (const c of S.cities) for (let k = 0; k < (c.g < 0 ? 4 : 4); k++) addHouse(S, c, 1);
  G.forEach(g => mods(S, g));
  // monsters op en rond de flanken van de Olympos
  const ms = MONSTERS.slice().sort(() => S.rnd() - .5);
  for (let i = 0, t = 0; i < Math.min(5, nG + 1) && t < 900; t++) { const a = S.rnd() * 6.28, d = 15 + S.rnd() * (t > 400 ? 40 : 14), x = MID + Math.cos(a) * d, y = MID + Math.sin(a) * d; if (ht(S, x, y) < .5 || ht(S, x, y) > 4.5 || S.cities.some(c => dist(c.x, c.y, x, y) < 12) || S.lairs.some(l => dist(l.x, l.y, x, y) < 12)) continue; const m = ms[i++]; const u = mkUnit(S, -1, 'monster', x, y); u.n = m.n; u.mk = m.k; u.home = [x, y]; S.lairs.push({ x, y, u: u.id, rel: m.rel, n: m.n }); }
  if (o.human !== -1) startGuide(S, o.guide); dominance(S); return S;
}
function mkCity(S, g, x, y, name, pop) {
  if (!name) { const f = NAMES.filter(n => !S.usedNames.includes(n)); name = f.length ? f[Math.floor(S.rnd() * f.length)] : 'Nea ' + NAMES[S.id % NAMES.length]; } S.usedNames.push(name);
  const c = { id: S.id++, g, n: name, x, y, pop, loy: g < 0 ? 50 : 60, bel: S.gods.map(() => 0), fat: S.gods.map(() => 0), lvl: 0, hp: 0, wall: 0, wl: 0, b: [], foc: 'balans', focT: 0, q: [], fx: [], atk: -99, cd: 0, cap: 24, eff: 1, sh: 0, reb: 0 };
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = Math.floor(x) + i, b = Math.floor(y) + j; if (S.tree[b * N + a]) S.tree[b * N + a] = 0; }
  c.hp = cityMax(S, c); S.cities.push(c); setPlaza(S, c, c.id); S.ev.push({ t: 'city', c: c.id }); return c;
}

// ---------- Eigenschappen van goden ----------
const ADD = { loy: 1, cap: 1, rel: 1, wise: 1, blood: 1, souls: 1, wood: 1, trade: 1, dual: 1 };
function mods(S, g) { const m = {}; const put = o => { for (const k in o) m[k] = ADD[k] ? (m[k] || 0) + o[k] : (m[k] ?? 1) * o[k]; }; put(GODS[g.d].m); g.boons.forEach(b => put(BOONS.find(q => q.id === b).m || {})); g.relics.forEach(r => put(RELICS[r].m)); if (g.human && S.way) put(WAYS[S.way].m); g.m = m; }
const M = (g, k) => g?.m[k] ?? (ADD[k] ? 0 : 1);
const fxm = (o, k) => { let v = 1; for (const f of o.fx) if (f[0] === k) v *= f[1]; return v; };
const has = (o, k) => o.fx.some(f => f[0] === k);
const boost = (S, k) => { let v = 1; for (const b of S.boost) if (b[0] === k) v *= b[1]; return v; };
const cityMax = (S, c) => ((c.g < 0 ? 640 + S.t * .35 : 420) + Math.min(c.pop, 220) * 3.5) * (c.weak || 1);
const wallMax = c => c.wl * 450;
const cityR = c => CITY_R[c.lvl];
const byId = (S, id) => S.cities.find(c => c.id === id);
const unitById = (S, id) => S.units.find(u => u.id === id);
const mine = (S, g) => S.cities.filter(c => c.g === g);
const count = (c, k) => { let n = 0; for (const b of c.b) if (b.k === k && b.p >= 1) n++; return n; };
const countAll = (c, k) => c.b.filter(b => b.k === k).length;
const msg = (S, g, txt, x, y, k) => S.ev.push({ t: 'msg', g, txt, x, y, k });
const say = (S, txt, x, y, k) => msg(S, -1, txt, x, y, k);
const gname = g => GODS[g.d].n;
function pay(g, cost, mul = 1) { for (const r in cost) if (g[r] < cost[r] * mul - .001) return false; for (const r in cost) g[r] -= cost[r] * mul; return true; }
const can = (g, cost, mul = 1) => { for (const r in cost) if (g[r] < cost[r] * mul - .001) return false; return true; };
function gain(g, o) { for (const r in o) g[r] = Math.max(0, g[r] + o[r]); }

// ---------- Bouwen ----------
function bldCost(S, g, k) { const o = {}, m = M(g, 'build'); for (const r in BLD[k].cost) o[r] = Math.round(BLD[k].cost[r] * (r === 'faith' ? 1 : m)); return o; }
const wallCost = (S, g, c) => ({ marble: Math.round((70 + c.wl * 50) * M(g, 'build')), bronze: 20 + c.wl * 20 });
function canPlace(S, c, k, i, j) {
  const B = BLD[k], s = B.s; if (i < 1 || j < 1 || i + s >= N || j + s >= N) return { ok: 0, why: 'Buiten de wereld' };
  if (dist(i + s / 2, j + s / 2, c.x, c.y) > cityR(c) + .5) return { ok: 0, why: 'Te ver van de stad' };
  for (let b = 0; b < s; b++) for (let a = 0; a < s; a++) if (S.occ[(j + b) * N + i + a]) return { ok: 0, why: 'Hier staat al iets' };
  const m = span(S, i, j, s); if (m[0] < S.sea + .08) return { ok: 0, why: 'Te laag, het water komt erin' };
  if (m[1] - m[0] > (k === 'huis' ? .8 : 1.1 + s * .22)) return { ok: 0, why: 'Te steil, effen de grond eerst' };
  const cx = i + s / 2, cy = j + s / 2; let eff = 1, info = '';
  if (B.need === 'marble' || B.need === 'ore') { const d = S.dep.find(q => q.k === B.need && dist(q.x + .5, q.y + .5, cx, cy) < 3); if (!d) return { ok: 0, why: B.need === 'ore' ? 'Zet de mijn naast een koperkleurige ertsader' : 'Zet de groeve naast een witte marmerader' }; }
  if (B.need === 'coast') { let w = 0; for (let b = -2; b <= s + 2; b++) for (let a = -2; a <= s + 2; a++) if (hAt(S, i + a, j + b) < S.sea - .1) w++; if (w < 3) return { ok: 0, why: 'Een haven moet aan zee liggen' }; }
  if (k === 'boerderij') { eff = fert(S, cx, cy); info = `Vruchtbaarheid ${Math.round(eff * 100)}%`; }
  if (k === 'tempel') { eff = clamp(1 + (m[2] - 1) * .22, .85, 2); info = `Hoogte: ${Math.round(eff * 100)}% devotie`; }
  return { ok: 1, eff, info };
}
function build(S, c, k, i, j) {
  const g = S.gods[c.g], B = BLD[k]; if (!g) return 'Niet jouw stad';
  if ((B.lvl || 1) - 1 > c.lvl) return `Vereist ${CITY_LVL[B.lvl - 1]}`;
  if (countAll(c, k) >= B.max[c.lvl]) return 'Maximum voor deze stad bereikt';
  if (B.one && g.won) return 'Je hebt al een wereldwonder';
  const p = canPlace(S, c, k, i, j); if (!p.ok) return p.why;
  if (!pay(g, bldCost(S, g, k))) return 'Niet genoeg voorraad';
  place(S, c, k, i, j, p.eff, 0); if (k === 'wonder') { g.won = c.id; say(S, `${gname(g)} begint aan het ${GODS[g.d].won} in ${c.n}.`, c.x, c.y, 'warn'); }
  S.ev.push({ t: 'sfx', k: 'build', x: i, y: j, g: c.g }); return null;
}
function place(S, c, k, i, j, eff, p) {
  const s = BLD[k].s, m = span(S, i, j, s); for (let b = j; b <= j + s; b++) for (let a = i; a <= i + s; a++) { const q = b * V + a; if (!lockedOther(S, a, b, i, j, s)) S.h[q] = m[2]; }
  for (let b = 0; b < s; b++) for (let a = 0; a < s; a++) S.tree[(j + b) * N + i + a] = 0;
  const B = { k, x: i, y: j, p, e: eff, r: hash2(i, j, 5) }; c.b.push(B); setOcc(S, B, c.id);
  S.ev.push({ t: 'terrain', x0: i - 1, y0: j - 1, x1: i + s + 1, y1: j + s + 1 }, { t: 'city', c: c.id }); return B;
}
function lockedOther(S, a, b) { return locked(S, a, b); }
function addHouse(S, c, p = 0) {
  const R = Math.ceil(cityR(c)); let best = null, bs = 1e9;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const x = Math.floor(c.x) + i, y = Math.floor(c.y) + j; if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1 || S.occ[y * N + x]) continue; const d = Math.hypot(i, j); const sc = d + hash2(x, y, 77) * 2.6 + ((x + y * 2) % 5 === 0 ? 2.5 : 0); if (sc < bs && canPlace(S, c, 'huis', x, y).ok) { bs = sc; best = [x, y]; } }
  if (!best) return false; place(S, c, 'huis', best[0], best[1], 1, p); return true;
}
function razeBld(S, c, b) { const cost = bldCost(S, S.gods[c.g], b.k); for (const r in cost) S.gods[c.g][r] += cost[r] * .5; wreck(S, c, b); }

function settleCost(S, g) { const n = Math.max(1, mine(S, g.i).length), m = M(g, 'settle'); return { food: Math.round(70 * m * (.7 + n * .3)), marble: Math.round(75 * m * (.7 + n * .3)) }; }
function canSettle(S, x, y) { x = Math.floor(x) + .5; y = Math.floor(y) + .5; if (x < 8 || y < 8 || x > N - 8 || y > N - 8) return 'Te dicht bij de rand van de wereld'; const i = Math.floor(x), j = Math.floor(y), m = span(S, i - 1, j - 1, 3); if (m[0] < S.sea + .15) return 'Hier is niet genoeg droog land'; if (m[1] - m[0] > 1.7) return 'Te steil voor een stad'; if (dist(x, y, MID, MID) < 19) return 'De berg van de goden is verboden terrein'; if (S.cities.some(c => dist(c.x, c.y, x, y) < 13)) return 'Te dicht bij een andere stad'; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (S.occ[(j + b) * N + i + a]) return 'Hier ligt een ader'; return null; }
function settle(S, c, x, y) { const g = S.gods[c.g], e = canSettle(S, x, y); if (e) return e; if (c.pop < 28) return 'De stad heeft minstens 28 inwoners nodig'; if (S.units.some(u => u.k === 'kolonist' && u.set && dist(u.set[0], u.set[1], x, y) < 13)) return 'Er zijn al kolonisten onderweg'; if (!pay(g, settleCost(S, g))) return 'Niet genoeg voorraad'; c.pop -= 14; const u = mkUnit(S, c.g, 'kolonist', c.x, c.y + 1.6); u.set = [Math.floor(x) + .5, Math.floor(y) + .5]; go(S, u, u.set[0], u.set[1]); return null; }

// ---------- Legers ----------
UNIT.kolonist = { n: 'Kolonisten', men: 6, hp: 14, atk: 0, rng: 0, spd: 1.35 };
const armyCap = (S, g) => 3 + M(g, 'cap') + mine(S, g.i).reduce((a, c) => a + count(c, 'kazerne') * 2, 0);
const army = (S, g) => S.units.filter(u => u.g === g && !UNIT[u.k].sum && u.k !== 'kolonist');
const queued = (S, g) => mine(S, g).reduce((a, c) => a + c.q.length, 0);
function unitCost(S, g, k) { const o = {}, m = M(g, 'train'); for (const r in UNIT[k].cost) o[r] = Math.round(UNIT[k].cost[r] * m); return o; }
function canTrain(S, c, k) { const g = S.gods[c.g], U = UNIT[k]; if (!count(c, 'kazerne')) return 'Bouw eerst een kazerne'; if ((U.rank || 0) > g.rank) return `Vanaf rang ${RANKS[U.rank]}`; if ((k === 'held' || k === 'myth') && !count(c, 'tempel')) return 'Vereist een tempel in deze stad'; if (U.one && (S.units.some(u => u.g === c.g && u.k === k) || S.cities.some(q => q.g === c.g && q.q.some(z => z.k === k)))) return 'Je hebt al een held'; if (army(S, c.g).length + queued(S, c.g) >= armyCap(S, g)) return 'Geen plaats: bouw meer kazernes'; if (c.pop < U.pop + 12) return 'Te weinig inwoners'; return null; }
function train(S, c, k) { const g = S.gods[c.g], e = canTrain(S, c, k); if (e) return e; if (!pay(g, unitCost(S, g, k))) return 'Niet genoeg voorraad'; c.pop -= UNIT[k].pop; c.q.push({ k, t: 0 }); return null; }
function mkUnit(S, g, k, x, y, ttl) {
  const U = UNIT[k], G = S.gods[g]; const u = { id: S.id++, g, k, x, y, a: 0, hp: U.men * U.hp, mhp: U.men * U.hp, path: null, tg: null, ord: 'idle', fx: [], cd: S.rnd() * .5, xp: 0, lv: 1, f: 1, w: 0, cb: -9 };
  if (ttl) u.ttl = ttl; if (k === 'held') u.n = GODS[G.d].hero; if (k === 'myth') u.n = GODS[G.d].myth[0]; S.units.push(u); return u;
}
const uname = u => u.n || UNIT[u.k].n;
const menOf = u => Math.max(1, Math.ceil(u.hp / UNIT[u.k].hp - .01));
function uAtk(S, u) { const g = S.gods[u.g]; let a = UNIT[u.k].atk * menOf(u) * u.f * fxm(u, 'atk') * (1 + (u.lv - 1) * .12); if (g) { a *= M(g, 'atk'); if (u.k === 'boog') a *= M(g, 'bow'); if (u.k === 'ruiter') a *= M(g, 'cav'); if (u.k === 'ram') a *= M(g, 'siege'); if (u.w) a *= M(g, 'navalAtk'); if (M(g, 'dual') && S.season > 1) a *= 1.25; } if (has(u, 'pig')) a *= .1; return a; }
function uDef(S, u) { const g = S.gods[u.g]; let d = u.f * fxm(u, 'hp') * (1 + (u.lv - 1) * .1); if (g) { d *= M(g, 'hp'); if (u.k === 'hoplet' || u.k === 'ruiter') d *= M(g, 'melee'); } if (has(u, 'pig')) d *= .6; return d; }
function uSpd(S, u) { const g = S.gods[u.g]; if (has(u, 'stun')) return 0; let v = UNIT[u.k].spd * fxm(u, 'spd') * (g ? M(g, 'spd') : 1); if (u.w) v = 1.5 * (g ? M(g, 'naval') * (g.port ? 1.35 : .7) * Math.sqrt(M(g, 'spd')) : 1) * fxm(u, 'spd'); return v; }
const pw = u => Math.sqrt(u.hp * Math.max(1, UNIT[u.k].atk * menOf(u))) * u.f;

const atWar = (S, a, b) => a !== b && (a < 0 || b < 0 || S.gods[a].pact[b].k === 'oorlog');
const friend = (S, a, b) => a === b || (a >= 0 && b >= 0 && (S.gods[a].pact[b].k === 'bond' || S.gods[a].pact[b].k === 'vrede'));
function setPact(S, a, b, k, t = 0) { S.gods[a].pact[b] = { k, t }; S.gods[b].pact[a] = { k, t }; }
function declare(S, a, b) { if (a < 0 || b < 0 || a === b || atWar(S, a, b)) return; const A = S.gods[a], B = S.gods[b], broke = A.pact[b].k === 'vrede' || A.pact[b].k === 'bond'; setPact(S, a, b, 'oorlog'); A.rel[b] -= 25; B.rel[a] -= 35; if (broke) S.gods.forEach(g => { if (g.i !== a) g.rel[a] -= 18; }); say(S, `${gname(A)} verklaart ${gname(B)} de oorlog${broke ? ' en breekt een eed' : ''}.`, null, null, 'war'); S.ev.push({ t: 'sfx', k: 'horn' }); }

// A* over het tegelraster; water mag, bergwanden niet
const PG = new Float32Array(N * N), PF = new Int32Array(N * N), PC = new Uint32Array(N * N); let PStamp = 0;
function tileCost(S, i, j) { const k = j * V + i, h = S.h, a = h[k], b = h[k + 1], c = h[k + V], d = h[k + V + 1], hi = Math.max(a, b, c, d), lo = Math.min(a, b, c, d); if (hi > 7.2) return 0; if ((a + b + c + d) / 4 < S.sea) return 1.05; const sl = hi - lo; if (sl > 2.6) return 0; return 1 + sl * .9 + (S.tree[j * N + i] ? .3 : 0); }
function findPath(S, x0, y0, x1, y1) {
  const si = clamp(x0 | 0, 0, N - 1), sj = clamp(y0 | 0, 0, N - 1); let ti = clamp(x1 | 0, 0, N - 1), tj = clamp(y1 | 0, 0, N - 1);
  if (!tileCost(S, ti, tj)) { let bd = 1e9, bi = ti, bj = tj; for (let b = -7; b <= 7; b++) for (let a = -7; a <= 7; a++) { const p = ti + a, q = tj + b; if (p < 0 || q < 0 || p >= N || q >= N || !tileCost(S, p, q)) continue; const d = a * a + b * b; if (d < bd) { bd = d; bi = p; bj = q; } } ti = bi; tj = bj; x1 = ti + .5; y1 = tj + .5; }
  const start = sj * N + si, goal = tj * N + ti; if (start === goal) return [[x1, y1]];
  const st = ++PStamp, heap = [], hk = []; const push = (n, f) => { let i = heap.length; heap.push(n); hk.push(f); while (i) { const p = i - 1 >> 1; if (hk[p] <= f) break; heap[i] = heap[p]; hk[i] = hk[p]; i = p; } heap[i] = n; hk[i] = f; };
  const pop = () => { const r = heap[0], n = heap.pop(), f = hk.pop(), L = heap.length; if (L) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= L) break; if (c + 1 < L && hk[c + 1] < hk[c]) c++; if (hk[c] >= f) break; heap[i] = heap[c]; hk[i] = hk[c]; i = c; } heap[i] = n; hk[i] = f; } return r; };
  PC[start] = st; PG[start] = 0; PF[start] = -1; push(start, 0); let found = false, it = 0;
  while (heap.length && it++ < 14000) { const n = pop(); if (n === goal) { found = true; break; } const i = n % N, j = n / N | 0, g = PG[n];
    for (let d = 0; d < 8; d++) { const di = d < 4 ? [1, -1, 0, 0][d] : [1, 1, -1, -1][d - 4], dj = d < 4 ? [0, 0, 1, -1][d] : [1, -1, 1, -1][d - 4], a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N || b >= N) continue; const c = tileCost(S, a, b); if (!c) continue; const m = b * N + a, ng = g + c * (d < 4 ? 1 : 1.414); if (PC[m] !== st || ng < PG[m] - 1e-4) { PC[m] = st; PG[m] = ng; PF[m] = n; const dx = Math.abs(a - ti), dy = Math.abs(b - tj); push(m, ng + (Math.max(dx, dy) + .41 * Math.min(dx, dy)) * 1.15); } } }
  if (!found) return null; const out = [[x1, y1]]; let n = PF[goal], k = 0; while (n !== start && n >= 0) { if (k++ % 2) out.push([n % N + .5, (n / N | 0) + .5]); n = PF[n]; } return out.reverse();
}
function go(S, u, x, y) { u.path = findPath(S, u.x, u.y, x, y); u.dest = [x, y]; return !!u.path; }
// doel: {x,y} of {u:id} of {c:id}
function order(S, units, t) {
  const n = units.length; let any = false;
  units.forEach((u, i) => { if (u.k === 'kolonist') return; u.tg = null;
    if (t.u) { const e = unitById(S, t.u); if (!e) return; if (e.g >= 0) declare(S, u.g, e.g); u.tg = { u: t.u }; u.ord = 'atk'; go(S, u, e.x, e.y); any = true; }
    else if (t.c) { const c = byId(S, t.c); if (c.g === u.g || friend(S, u.g, c.g) && c.g >= 0) { u.ord = 'mov'; const a = i / n * 6.28; go(S, u, c.x + Math.cos(a) * 2.6, c.y + Math.sin(a) * 2.6); } else { if (c.g >= 0) { if (S.peace > 0) return; declare(S, u.g, c.g); } u.tg = { c: t.c }; u.ord = 'atk'; const a = i / n * 6.28; go(S, u, c.x + Math.cos(a) * 1.8, c.y + Math.sin(a) * 1.8); } any = true; }
    else { const q = Math.ceil(Math.sqrt(n)), ox = (i % q - (q - 1) / 2) * 1.9, oy = ((i / q | 0) - (q - 1) / 2) * 1.9; u.ord = 'mov'; any = go(S, u, t.x + (n > 1 ? ox : 0), t.y + (n > 1 ? oy : 0)) || any; } });
  return any;
}

// ---------- Schade ----------
function kill(S, u, by) {
  const i = S.units.indexOf(u); if (i < 0) return; S.units.splice(i, 1); S.ev.push({ t: 'die', x: u.x, y: u.y, k: u.k, g: u.g });
  const G = S.gods[by]; if (G) { G.kills++; if (u.g !== by) fame(S, G, UNIT[u.k].sum && u.k !== 'monster' && u.k !== 'typhon' ? 4 : u.k === 'held' || u.k === 'myth' ? 30 : 12); }
  if (u.g >= 0) S.gods[u.g].lost++;
  const l = S.lairs.find(l => l.u === u.id); if (l && !l.done) { l.done = 1; if (G) { if (!G.relics.includes(l.rel)) G.relics.push(l.rel); mods(S, G); fame(S, G, 90); gain(G, { faith: 50 }); say(S, `${gname(G)} verslaat ${l.n} en neemt ${RELICS[l.rel].n}.`, l.x, l.y, 'relic'); S.ev.push({ t: 'relic', g: by, r: l.rel, x: l.x, y: l.y }); } }
  if (u.k === 'typhon') { say(S, G ? `${gname(G)} velt Typhon. De Olympos juicht.` : 'Typhon is geveld.', u.x, u.y, 'relic'); if (G) { fame(S, G, 220); gain(G, { faith: 120 }); } }
}
function hurt(S, u, n, by, raw) {
  if (u.hp <= 0) return; const m0 = menOf(u); u.hp -= raw ? n : n / uDef(S, u); u.cb = S.t; const dead = m0 - (u.hp > 0 ? menOf(u) : 0);
  if (dead > 0) { const big = UNIT[u.k].men === 1 ? 6 : 1; const O = S.gods[u.g], B = S.gods[by]; if (B && M(B, 'blood') && by !== u.g) B.faith += .7 * dead * big; for (const g of S.gods) if (g.alive && M(g, 'souls') && (g === O || g === B)) g.faith += .75 * dead * big; S.ev.push({ t: 'hit', x: u.x, y: u.y, n: dead, g: u.g }); }
  if (u.hp <= 0) kill(S, u, by);
}
function hurtCity(S, c, n, by, siege) {
  if (c.sh > 0 || (S.ban > 0 && c.g >= 0) || (S.peace > 0 && c.g >= 0)) return 0; const g = S.gods[c.g]; n /= (g ? M(g, 'wall') : .8) * (FOCUS[c.foc].m.wall || 1); c.atk = S.t; c.by = by;
  if (c.wall > 0) { c.wall -= n * (siege > 3 ? 1.1 : .42); if (c.wall <= 0) { c.wall = 0; S.ev.push({ t: 'wreck', x: c.x, y: c.y, k: 'muur' }, { t: 'city', c: c.id }); say(S, `De muren van ${c.n} zijn gebroken.`, c.x, c.y, 'war'); } } else c.hp -= n; return n;
}
function capture(S, c, by) {
  const G = S.gods[by], old = c.g; if (!G) { c.hp = cityMax(S, c) * .3; c.pop *= .7; while (c.b.length > 3 && S.rnd() < .7) wreck(S, c, c.b[Math.floor(S.rnd() * c.b.length)]); return; }
  G.conq++; fame(S, G, old >= 0 ? 110 : 45); if (old >= 0) S.gods[old].lost += 2;
  if (G.human) S.ask.push({ k: 'conquest', c: c.id, from: old }); else { const p = GODS[G.d].ai; conquest(S, c, by, mine(S, by).length > 3 && S.rnd() < p.war * .4 && c.pop < 60 ? 'plunder' : p.war < .5 && G.food > 90 && G.faith > 60 ? 'genade' : 'bekeer'); }
}
function takeCity(S, c, g, loy) { const old = c.g; delete c.weak; c.g = g; c.loy = loy; c.hp = cityMax(S, c) * .45; c.q = []; c.fx = []; c.bel = c.bel.map(() => 0); c.bel[g] = 60; c.foc = 'balans'; c.reb = S.t; c.atk = -99; S.ev.push({ t: 'city', c: c.id }, { t: 'own', c: c.id, g }); checkAlive(S, old, g); dominance(S); }
function conquest(S, c, by, how) {
  const G = S.gods[by], old = c.g;
  if (how === 'genade' && !pay(G, { food: 60, faith: 40 })) how = 'bekeer';
  if (how === 'plunder') { const n = c.pop; gain(G, { food: 40 + n, marble: 30 + n * .6, bronze: 30 + n * .7 }); fame(S, G, 40); say(S, `${gname(G)} plundert ${c.n}. Alleen as blijft over.`, c.x, c.y, 'war'); S.gods.forEach(g => { if (g !== G) g.rel[by] -= 12; }); S.ev.push({ t: 'burn', x: c.x, y: c.y }); for (const q of S.cities) if (q !== c && q.g !== by && dist(q.x, q.y, c.x, c.y) < 32) { if (q.g < 0) q.bel[by] += 14; else q.loy -= 8; } for (const b of c.b) setOcc(S, b, 0); setPlaza(S, c, 0); S.cities.splice(S.cities.indexOf(c), 1); S.ev.push({ t: 'gone', c: c.id }); checkAlive(S, old, by); dominance(S); return; }
  c.pop = Math.max(10, c.pop * .75); takeCity(S, c, by, how === 'genade' ? 58 : 34); if (how === 'genade') S.gods.forEach(g => { if (g !== G) g.rel[by] += 8; });
  say(S, `${gname(G)} verovert ${c.n}${how === 'genade' ? ' en toont genade' : ''}.`, c.x, c.y, 'war');
}
function checkAlive(S, i, by) { const g = S.gods[i]; if (!g || !g.alive || S.cities.some(c => c.g === i)) return; g.alive = 0; g.dom = 0; S.units = S.units.filter(u => u.g !== i); say(S, `${gname(g)} is vergeten. Geen sterveling spreekt die naam nog uit.`, null, null, 'warn'); S.ev.push({ t: 'fall', g: i }); if (S.gods[by]) fame(S, S.gods[by], 200); if (S.throne?.g === i) S.throne = null; const L = S.gods.filter(q => q.alive); if (g.human && !S.over) S.over = { win: 0, how: 'vergeten', g: by ?? -1 }; else if (L.length === 1 && !S.over) S.over = { win: L[0].human ? 1 : 0, how: 'laatste', g: L[0].i }; }

// ---------- Roem en rang ----------
function fame(S, g, n) { if (!g || !g.alive) return; g.fame += n; while (g.rank < 5 && g.fame >= RANK_AT[g.rank + 1]) { g.rank++; S.ev.push({ t: 'rank', g: g.i, r: g.rank }); const n = M(g, 'wise') ? 4 : 3, pool = BOONS.filter(b => !g.boons.includes(b.id)), o = []; while (o.length < n && pool.length) o.push(pool.splice(Math.floor(S.rnd() * pool.length), 1)[0].id); if (g.human) S.ask.push({ k: 'boon', o, r: g.rank }); else takeBoon(S, g, aiBoon(S, g, o)); } }
function takeBoon(S, g, id) { g.boons.push(id); const b = BOONS.find(q => q.id === id); if (b.give) gain(g, b.give); mods(S, g); }
const POWER_RANK = [0, 1, 2, 4];

// ---------- Ontzag en geloof ----------
function awe(S, g, x, y, r, n) {
  const G = S.gods[g]; if (!n) return; n *= M(G, 'awe');
  for (const c of S.cities) { if (c.g === g) continue; const d = dist(c.x, c.y, x, y); if (d > r + 9) continue; const f = (d < r ? 1 : 1 - (d - r) / 9) * n / (1 + c.fat[g]), b0 = c.bel[g]; c.fat[g] += .45; c.bel[g] += f * (c.g < 0 ? 1.35 : .5); if (chOf(S) < 3 && G.human && S.res?.[0] === c.id) c.bel[g] = Math.max(c.bel[g], b0 + 24); if (c.g >= 0) c.loy -= f * .2; S.ev.push({ t: 'awe', x: c.x, y: c.y, g, n: f }); checkFaith(S, c); }
}
function checkFaith(S, c) {
  if (chOf(S) < 3 && S.res?.includes(c.id)) c.bel.forEach((v, i) => { if (!S.gods[i].human) c.bel[i] = 0; });
  let b = -1; c.bel.forEach((v, i) => { if (i !== c.g && S.gods[i].alive && v > (b < 0 ? 0 : c.bel[b])) b = i; });
  if (c.g < 0) { if (b >= 0 && c.bel[b] >= 100) { takeCity(S, c, b, 72); S.gods[b].conv++; fame(S, S.gods[b], 70); say(S, `${c.n} knielt voor ${gname(S.gods[b])}.`, c.x, c.y, 'faith'); S.ev.push({ t: 'convert', x: c.x, y: c.y, g: b }); } return; }
  if (S.t - c.reb < 40) { c.loy = Math.max(c.loy, 3); return; }
  if (c.loy <= 6 && b >= 0 && c.bel[b] >= 45) { const o = gname(S.gods[c.g]); takeCity(S, c, b, 60); S.gods[b].conv++; fame(S, S.gods[b], 100); say(S, `${c.n} verlaat ${o} en kiest voor ${gname(S.gods[b])}.`, c.x, c.y, 'faith'); S.ev.push({ t: 'convert', x: c.x, y: c.y, g: b }); }
  else if (c.loy <= 0) { const old = c.g; if (mine(S, old).length < 2) { c.loy = 6; return; } say(S, `Opstand! ${c.n} verstoot ${gname(S.gods[old])}.`, c.x, c.y, 'warn'); c.g = -1; c.loy = 50; c.bel[old] = 0; c.q = []; S.ev.push({ t: 'city', c: c.id }, { t: 'own', c: c.id, g: -1 }); checkAlive(S, old, -1); }
}

// ---------- Wonderen ----------
const powerCost = (S, g, i) => Math.round(GODS[g.d].p[i].cost * M(g, 'cost') * (g.tol > 0 ? 1.6 : 1));
function powerWhy(S, g, i) { const p = GODS[g.d].p[i]; if (g.rank < POWER_RANK[i]) return `Vanaf rang ${RANKS[POWER_RANK[i]]}`; if (g.sil > 0) return 'Hekate legt je het zwijgen op'; if (g.cd[i] > 0) return `Nog ${Math.ceil(g.cd[i])} seconden`; if (g.faith < powerCost(S, g, i)) return 'Niet genoeg devotie'; return null; }
function targetOk(S, g, p, x, y, sel) {
  const nu = (own) => S.units.some(u => (own ? u.g === g : u.g !== g && !friend(S, g, u.g)) && dist(u.x, u.y, x, y) < p.r + .8 && !has(u, own ? '-' : 'inv')), nc = own => S.cities.some(c => (own ? c.g === g : c.g !== g) && dist(c.x, c.y, x, y) < p.r + 2);
  switch (p.tgt) { case 'enemy': return nu(0) || nc(0) || (p.ops.some(o => o[0] === 'summon' || o[0] === 'zone')) ? null : 'Richt op een vijandig leger of een vreemde stad'; case 'eunit': return nu(0) ? null : 'Richt op een vijandig leger'; case 'ecity': return nc(0) ? null : 'Richt op een vreemde stad'; case 'ocity': return nc(1) ? null : 'Richt op een eigen stad'; case 'ounit': return nu(1) || nc(1) ? null : 'Richt op je eigen legers'; }
  if (p.id === 'sandalen' && !(sel?.length)) return 'Selecteer eerst een leger'; return null;
}
function cast(S, gi, i, x, y, sel) {
  const g = S.gods[gi], p = GODS[g.d].p[i], w = powerWhy(S, g, i) || targetOk(S, gi, p, x, y, sel); if (w) return w;
  g.faith -= powerCost(S, g, i); g.cd[i] = p.cd * M(g, 'cd'); g.casts++; if (g.human) S.didCast = 1;
  if (p.tgt === 'self') { const c = mine(S, gi)[0]; x = c.x; y = c.y; }
  S.ev.push({ t: 'cast', g: gi, p: p.id, i, x, y, r: p.r });
  const mir = M(g, 'mir'), r = p.r, eu = S.units.filter(u => u.g !== gi && !friend(S, gi, u.g) && dist(u.x, u.y, x, y) < r + .6), ou = S.units.filter(u => u.g === gi && dist(u.x, u.y, x, y) < r + .6), ec = S.cities.filter(c => c.g !== gi && dist(c.x, c.y, x, y) < r + 2), oc = S.cities.filter(c => c.g === gi && dist(c.x, c.y, x, y) < r + 2), hc = ec.filter(c => !friend(S, gi, c.g));
  const mad = c => { if (c.g >= 0) { c.by = gi; if (S.gods[c.g].rel[gi] > -90) S.gods[c.g].rel[gi] -= 5; } };
  for (const o of p.ops) { const [k, a, b, d] = o; switch (k) {
    case 'bolt': S.ev.push({ t: 'bolt', x, y }); area(S, gi, x, y, r, a * mir, b * mir); break;
    case 'dmg': area(S, gi, x, y, r, a * mir, b * mir); break;
    case 'zone': S.zones.push({ ...a, x, y, r, g: gi, t0: a.t, n0: 0, mir }); break;
    case 'res': g[a] += b * mir; break;
    case 'cbuff': oc.forEach(c => c.fx.push([a, b, d])); break;
    case 'ccurse': ec.forEach(c => { c.fx.push([a, b, d]); mad(c); }); break;
    case 'loyal': oc.forEach(c => c.loy = Math.min(100, c.loy + a)); break;
    case 'eloyal': ec.forEach(c => { if (c.g >= 0 && !friend(S, gi, c.g)) c.loy -= a * mir * .7 / (1 + (c.nag || 0)); c.nag = (c.nag || 0) + .5; c.bel[gi] += a * .32 * M(g, 'awe'); mad(c); checkFaith(S, c); }); break;
    case 'kill': hc.forEach(c => { c.pop = Math.max(8, c.pop * (1 - a)); }); break;
    case 'shield': oc.forEach(c => { c.sh = Math.max(c.sh, a * mir); }); break;
    case 'heal': ou.forEach(u => u.hp = Math.min(u.mhp, u.hp + a * mir)); oc.forEach(c => c.hp = Math.min(cityMax(S, c), c.hp + a * mir)); break;
    case 'ubuff': ou.forEach(u => u.fx.push([a, b, d])); break;
    case 'allubuff': S.units.forEach(u => u.g === gi && u.fx.push([a, b, d])); break;
    case 'forge': ou.forEach(u => u.f = Math.min(1.7, u.f + a * mir)); break;
    case 'stun': eu.forEach(u => u.fx.push(['stun', 1, big(u) ? a * .5 : a])); break;
    case 'fear': eu.forEach(u => { if (big(u) && u.g < 0) return; u.fx.push(['fear', 1, a]); const an = Math.atan2(u.y - y, u.x - x); u.tg = null; u.ord = 'mov'; go(S, u, clamp(u.x + Math.cos(an) * 13, 3, N - 3), clamp(u.y + Math.sin(an) * 13, 3, N - 3)); }); break;
    case 'confuse': eu.forEach(u => u.fx.push(['conf', 1, a])); break;
    case 'pig': eu.forEach(u => { if (!big(u)) { u.fx.push(['pig', 1, a]); u.fx.push(['spd', .6, a]); } else u.fx.push(['stun', 1, 5]); S.ev.push({ t: 'poof', x: u.x, y: u.y }); }); break;
    case 'charm': eu.filter(u => u.k !== 'monster' && u.k !== 'typhon' && u.k !== 'kolonist' && u.k !== 'held').sort((q, z) => pw(z) - pw(q)).slice(0, a).forEach(u => { if (u.g >= 0) S.gods[u.g].rel[gi] -= 10; u.g = gi; u.tg = null; u.path = null; u.ord = 'idle'; if (u.k === 'myth') u.n = u.n; u.fx = []; S.ev.push({ t: 'charm', x: u.x, y: u.y, g: gi }); }); break;
    case 'summon': for (let q = 0; q < b; q++) { const an = q / b * 6.28 + .7, q2 = b > 1 ? 1.6 : 0; let px = x + Math.cos(an) * q2, py = y + Math.sin(an) * q2; const u = mkUnit(S, gi, a, px, py, d); u.f = Math.sqrt(mir) * (1 + g.rank * .05); if (a === 'shade' || a === 'spartoi') u.f *= 1.05; S.ev.push({ t: 'summon', x: px, y: py, k: a, g: gi }); } break;
    case 'raise': terra(S, x, y, r, (h, f) => h < 1.15 ? Math.min(1.15, h + a * Math.sqrt(f) * 1.25) : h, true); break;
    case 'lower': terra(S, x, y, r, (h, f) => h - a * f, false); S.ev.push({ t: 'shake', n: .8 }); break;
    case 'volcano': terra(S, x, y, r * .8, (h, f, dd) => h + a * Math.pow(f, 1.6) - (dd < 1 ? 1.4 : 0), false); for (let q = 0; q < 2; q++) { const an = S.rnd() * 6.28, i2 = Math.floor(x + Math.cos(an) * r * .75), j2 = Math.floor(y + Math.sin(an) * r * .75); if (i2 > 1 && j2 > 1 && i2 < N - 2 && j2 < N - 2 && !S.occ[j2 * N + i2] && ht(S, i2 + .5, j2 + .5) > .2) { S.dep.push({ x: i2, y: j2, k: 'ore' }); S.occ[j2 * N + i2] = -1; S.tree[j2 * N + i2] = 0; } } S.ev.push({ t: 'dep' }, { t: 'shake', n: 1 }); break;
    case 'wave': S.ev.push({ t: 'wave', x, y, r }); area(S, gi, x, y, r, a * mir, b * mir); S.units.forEach(u => { if (u.g !== gi && dist(u.x, u.y, x, y) < r) { const an = Math.atan2(u.y - y, u.x - x); u.x = clamp(u.x + Math.cos(an) * 2.5, 2, N - 2); u.y = clamp(u.y + Math.sin(an) * 2.5, 2, N - 2); u.path = null; } }); hc.forEach(c => smash(S, c, x, y, r, 2)); break;
    case 'quake': S.ev.push({ t: 'quake', x, y, r }, { t: 'shake', n: 1.2 }); area(S, gi, x, y, r, a * mir, b * mir); hc.forEach(c => smash(S, c, x, y, r, Math.round(d * mir))); terra(S, x, y, r, (h) => h + (S.rnd() - .5) * .35, true); break;
    case 'forest': for (let q = 0; q < 70; q++) { const an = S.rnd() * 6.28, dd = Math.sqrt(S.rnd()) * r, i2 = Math.floor(x + Math.cos(an) * dd), j2 = Math.floor(y + Math.sin(an) * dd); if (i2 > 0 && j2 > 0 && i2 < N && j2 < N && !S.occ[j2 * N + i2] && ht(S, i2 + .5, j2 + .5) > .15) S.tree[j2 * N + i2] = 1 + q % 3; } S.ev.push({ t: 'trees' }); break;
    case 'wallup': oc.forEach(c => { c.wl = Math.max(c.wl, Math.min(3, c.wl + 1)); c.wall = wallMax(c); S.ev.push({ t: 'city', c: c.id }); }); break;
    case 'steal': { const v = hc.find(c => c.g >= 0) || ec.find(c => c.g >= 0); if (v) { const q = S.gods[v.g]; for (const rr of ['food', 'marble', 'bronze', 'faith']) { const n = Math.min(90, q[rr] * a * mir); q[rr] -= n; g[rr] += n; } mad(v); if (q.human) msg(S, q.i, `${gname(g)} besteelt je schatkist.`, v.x, v.y, 'warn'); } else { gain(g, { food: 30, marble: 25, bronze: 30 }); } break; }
    case 'silence': ec.forEach(c => { if (c.g >= 0) { S.gods[c.g].sil = Math.max(S.gods[c.g].sil, a); mad(c); } }); break;
    case 'soulgain': g.faith += Math.min(30, eu.length * a + hc.length * 6); break;
    case 'teleport': (sel || []).forEach((id, q) => { const u = unitById(S, id); if (!u || u.g !== gi) return; S.ev.push({ t: 'poof', x: u.x, y: u.y }); const an = q / sel.length * 6.28; u.x = clamp(x + Math.cos(an) * 1.6, 2, N - 2); u.y = clamp(y + Math.sin(an) * 1.6, 2, N - 2); u.path = null; if (!u.tg) u.ord = 'idle'; u.fx.push(['atk', 1.25, 12]); S.ev.push({ t: 'poof', x: u.x, y: u.y }); }); break;
    case 'resetcd': g.cd = g.cd.map((v, q) => q === i ? v : 0); break;
    case 'allcurse': S.cities.forEach(c => { if (c.g >= 0 && !friend(S, gi, c.g)) c.fx.push([a, b, d]); }); S.gods.forEach(q => q !== g && (q.rel[gi] -= 6)); break;
    case 'allslow': S.units.forEach(u => u.g >= 0 && !friend(S, gi, u.g) && u.fx.push(['spd', a, b])); break;
    case 'allbuff': mine(S, gi).forEach(c => c.fx.push([a, b, d])); break;
    case 'allshield': mine(S, gi).forEach(c => c.sh = Math.max(c.sh, a)); break;
    case 'allloyal': mine(S, gi).forEach(c => c.loy = Math.min(100, c.loy + a)); break;
    case 'allshock': S.cities.forEach(c => { if (c.g >= 0 && !friend(S, gi, c.g)) c.loy -= a; }); break;
    case 'stealfaith': S.gods.forEach(q => { if (q !== g && q.alive && !friend(S, gi, q.i)) { const n = Math.min(80, q.faith * a); q.faith -= n; g.faith += n * .7; } }); break;
    case 'awe': S.cities.forEach(c => { if (c.g !== gi) { c.bel[gi] += a * M(g, 'awe') * (c.g < 0 ? 1.4 : .7); checkFaith(S, c); } }); break;
  } }
  if (p.awe) { const e = p.tgt === 'ocity' || p.tgt === 'ounit' ? echo(S, gi, x, y, r) : null; awe(S, gi, x, y, r, p.awe); if (e) awe(S, gi, e.x, e.y, .1, Math.max(7, p.awe)); } hc.forEach(c => { if (c.g >= 0 && p.tgt === 'enemy' && atWar(S, gi, c.g) === false && S.peace <= 0) declare(S, gi, c.g); });
  return null;
}
const big = u => UNIT[u.k].men === 1;
function smash(S, c, x, y, r, n) { if (c.sh > 0 || (S.ban > 0 || S.peace > 0) && c.g >= 0) return; const l = c.b.filter(b => b.k !== 'wonder' && dist(b.x, b.y, x, y) < r); while (n-- > 0 && l.length) wreck(S, c, l.splice(Math.floor(S.rnd() * l.length), 1)[0]); c.pop = Math.max(8, c.pop * .92); }
function area(S, g, x, y, r, n, m) { for (const u of S.units.slice()) if (u.g !== g && !friend(S, g, u.g) && dist(u.x, u.y, x, y) < r + .5) hurt(S, u, n * (1 - .4 * dist(u.x, u.y, x, y) / (r + .5)), g); if (m) for (const c of S.cities) if (c.g !== g && !friend(S, g, c.g) && dist(c.x, c.y, x, y) < r + 2.5) { hurtCity(S, c, m, g, 5); c.hp = Math.max(c.hp, 1); } }
function zones(S, dt) {
  for (const z of S.zones) { z.t -= dt; z.n0 -= dt; const D = (fn) => S.units.slice().forEach(u => { if (dist(u.x, u.y, z.x, z.y) < z.r) fn(u); });
    if (z.k === 'storm') { while (z.n0 <= 0) { z.n0 += z.rate; const tg = S.units.filter(u => u.g !== z.g && !friend(S, z.g, u.g) && dist(u.x, u.y, z.x, z.y) < z.r); const a = S.rnd() * 6.28, d = Math.sqrt(S.rnd()) * z.r; let x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d; if (tg.length && S.rnd() < .65) { const u = tg[Math.floor(S.rnd() * tg.length)]; x = u.x; y = u.y; } S.ev.push({ t: 'bolt', x, y }); area(S, z.g, x, y, 1.8, z.n * z.mir, z.m * z.mir * .7); } continue; }
    if (z.n0 > 0) continue; z.n0 = .5; D(u => { const foe = u.g !== z.g && !friend(S, z.g, u.g); if (foe && z.dps) hurt(S, u, z.dps * .5 * z.mir, z.g); if (foe && z.slow) u.fx.push(['spd', z.slow, .55]); if (!foe && z.heal) u.hp = Math.min(u.mhp, u.hp + z.heal * .5 * z.mir); });
    for (const c of S.cities) if (c.g !== z.g && !friend(S, z.g, c.g) && dist(c.x, c.y, z.x, z.y) < z.r + 2) { if (z.cdps) { hurtCity(S, c, z.cdps * .5 * z.mir, z.g, 5); c.hp = Math.max(1, c.hp); } if (z.popk && c.sh <= 0) c.pop = Math.max(8, c.pop * (1 - z.popk * .5)); }
    if (z.spawn) { z.sp = (z.sp || 0) - .5; if (z.sp <= 0) { z.sp = z.every; const a = S.rnd() * 6.28, u = mkUnit(S, z.g, z.spawn, z.x + Math.cos(a) * 1.5, z.y + Math.sin(a) * 1.5, 40); S.ev.push({ t: 'summon', x: u.x, y: u.y, k: z.spawn, g: z.g }); } } }
  S.zones = S.zones.filter(z => z.t > 0);
}
const inReach = (S, g, x, y) => S.cities.some(c => c.g === g && dist(c.x, c.y, x, y) < cityR(c) + 5) && !S.cities.some(c => c.g >= 0 && c.g !== g && dist(c.x, c.y, x, y) < cityR(c));
// Land vormen: mode 'raise' | 'lower' | 'level'
function shape(S, gi, x, y, mode, base) {
  const g = S.gods[gi], cost = .75 * M(g, 'terra'); if (!inReach(S, gi, x, y)) return 'Alleen rond je eigen steden'; if (dist(x, y, MID, MID) < 15) return 'De Olympos zelf buigt niet'; const now = ht(S, x, y); if (mode === 'raise' && now > Math.min(7, base + 1.8) - .03 || mode === 'lower' && now < base - 1.77) return null; if (g.faith < cost) return 'Niet genoeg devotie'; g.faith -= cost;
  const top = Math.min(7, base + 1.8), low = base - 1.8; // per streek een trap omhoog of omlaag
  terra(S, x, y, 2.7, (h, f) => mode === 'raise' ? Math.max(h, Math.min(top, h + .3 * f)) : mode === 'lower' ? Math.min(h, Math.max(low, h - .3 * f)) : h + (base - h) * .4 * Math.min(1, f * 1.6), true); if (g.human) S.didShape = (S.didShape || 0) + 1; return null;
}

// ---------- Tikken ----------
function step(S, dt) {
  if (S.over) return; S.t += dt; const s0 = S.season; S.season = Math.floor(S.t / YEAR) % 4; if (s0 !== S.season) S.ev.push({ t: 'season', s: S.season });
  if (S.peace > 0) { S.peace -= dt; if (S.peace <= 0) say(S, 'De godsvrede is voorbij. Steden van andere goden kunnen nu worden aangevallen.', null, null, 'warn'); }
  if (S.ban > 0) S.ban -= dt; if (S.flood > 0) { S.flood -= dt; const tg = S.flood > 0 ? .62 : 0; if (S.flood <= 0) { S.sea = 0; S.ev.push({ t: 'sea' }); } else if (S.sea < tg) { S.sea = Math.min(tg, S.sea + dt * .08); S.ev.push({ t: 'sea' }); } }
  S.boost.forEach(b => b[2] -= dt); S.boost = S.boost.filter(b => b[2] > 0);
  units(S, dt); zones(S, dt); cityFight(S, dt);
  for (const g of S.gods) if (g.alive) { for (let i = 0; i < 4; i++) if (g.cd[i] > 0) g.cd[i] -= dt; if (g.sil > 0) g.sil -= dt; if (g.tol > 0) g.tol -= dt; }
  S.acc = (S.acc || 0) + dt; if (S.acc >= .5) { S.acc -= .5; econ(S, .5); }
  for (const g of S.gods) if (g.ai && g.alive) { g.think -= dt; if (g.think <= 0) { g.think = ([4, 2.5, 1.6][S.diff] + S.rnd() * .6) * (chOf(S) < 3 ? 2 : 1); aiThink(S, g); } }
  worldEvents(S, dt);
}
function units(S, dt) {
  for (const u of S.units.slice()) { if (u.hp <= 0) continue; const U = UNIT[u.k];
    if (u.fx.length) { for (const f of u.fx) f[2] -= dt; u.fx = u.fx.filter(f => f[2] > 0); }
    if (u.ttl) { u.ttl -= dt; if (u.ttl <= 0) { S.units.splice(S.units.indexOf(u), 1); S.ev.push({ t: 'poof', x: u.x, y: u.y }); continue; } }
    u.w = wet(S, u.x, u.y) ? 1 : 0; const stun = has(u, 'stun'), fear = has(u, 'fear'), conf = has(u, 'conf'); u.cd -= dt;
    if (u.k === 'kolonist') { if (!u.path || !u.path.length) { if (dist(u.x, u.y, u.set[0], u.set[1]) < 2.2) { S.units.splice(S.units.indexOf(u), 1); if (canSettle(S, u.set[0], u.set[1])) { gain(S.gods[u.g], { food: 50, marble: 50 }); msg(S, u.g, 'Je kolonisten konden hier niet meer bouwen en keerden terug.', u.x, u.y, 'warn'); } else { const c = mkCity(S, u.g, u.set[0], u.set[1], null, 16); c.loy = 75; terra(S, c.x, c.y, 2, (h, f) => { const b = Math.max(.6, ht(S, c.x, c.y)); return h + (b - h) * .7; }, false); setPlaza(S, c, c.id); addHouse(S, c, .4); addHouse(S, c, .2); fame(S, S.gods[u.g], 40); say(S, `${gname(S.gods[u.g])} sticht ${c.n}.`, c.x, c.y, 'faith'); } continue; } if (u.cd <= 0) { u.cd = 3; go(S, u, u.set[0], u.set[1]); } } move(S, u, dt); continue; }
    // doel zoeken
    let foe = null; const R = Math.max(U.rng, u.ord === 'idle' ? 6.5 : 3.2);
    if (!fear && !stun) { if (u.tg?.u) { foe = unitById(S, u.tg.u); if (!foe) { u.tg = null; if (u.ord === 'atk') { u.ord = 'idle'; u.path = null; } } }
      if (!foe && (u.scan = (u.scan || 0) - dt) <= 0 || conf) { u.scan = .4; let bd = R; for (const e of S.units) { if (e === u || (e.g === u.g && !conf) || e.hp <= 0) continue; if (!conf && !(atWar(S, u.g, e.g))) continue; if (has(e, 'inv')) continue; if (u.g < 0 && e.g < 0) continue; if (u.k === 'monster' && dist(e.x, e.y, u.home[0], u.home[1]) > 9) continue; const d = dist(u.x, u.y, e.x, e.y) - (UNIT[U.beats] && e.k === U.beats ? .8 : 0); if (d < bd) { bd = d; foe = e; } } u.foe = foe ? foe.id : 0; } else if (!foe && u.foe) { foe = unitById(S, u.foe) || null; if (foe && (foe.g === u.g && !conf || dist(foe.x, foe.y, u.x, u.y) > R + 1.5)) foe = null; } }
    const cT = u.tg?.c ? byId(S, u.tg.c) : null; if (u.tg?.c && (!cT || cT.g === u.g || friend(S, u.g, cT.g) && cT.g >= 0)) { u.tg = null; u.ord = 'idle'; u.path = null; }
    let acted = false;
    if (foe && !stun) { const d = dist(u.x, u.y, foe.x, foe.y); if (d <= U.rng + .3) { acted = true; u.a = Math.atan2(foe.y - u.y, foe.x - u.x); if (u.cd <= 0) { u.cd = .5; let n = uAtk(S, u) * .5; if (UNIT[u.k].beats === foe.k) n *= 1.6; if (u.k === 'ram') n *= .6; const dh = ht(S, u.x, u.y) - ht(S, foe.x, foe.y); if (!u.w && !foe.w) n *= clamp(1 + dh * .09, .8, 1.3); const hp0 = foe.hp; hurt(S, foe, n, u.g); if (foe.hp <= 0 && hp0 > 0) { u.xp++; if (u.xp >= u.lv * 2 && u.lv < 6) { u.xp = 0; u.lv++; u.hp = Math.min(u.mhp, u.hp + u.mhp * .25); S.ev.push({ t: 'lvl', x: u.x, y: u.y, g: u.g, n: uname(u) }); } } else if (!foe.tg && foe.ord === 'idle' && !foe.foe) foe.foe = u.id; if (U.rng > 3) S.ev.push({ t: 'shot', x: u.x, y: u.y, x2: foe.x, y2: foe.y, k: u.k }); else S.ev.push({ t: 'clash', x: (u.x + foe.x) / 2, y: (u.y + foe.y) / 2 }); u.cb = S.t; } }
      else if ((u.ord === 'idle' || u.tg?.u) && !fear) { u.rp = (u.rp || 0) - dt; if (d < 4) { step1(S, u, foe.x, foe.y, dt); acted = true; } else if (u.rp <= 0 || !u.path) { u.rp = 1.4; go(S, u, foe.x, foe.y); } } }
    if (!acted && cT && !stun && !fear) { const d = dist(u.x, u.y, cT.x, cT.y), rg = Math.max(3, U.rng + 1.5); if (d < rg) { acted = true; u.path = null; u.a = Math.atan2(cT.y - u.y, cT.x - u.x); if (u.cd <= 0) { u.cd = .5; hurtCity(S, cT, uAtk(S, u) * .5 * (U.siege || .55), u.g, U.siege || 1); u.cb = S.t; S.ev.push(U.rng > 3 ? { t: 'shot', x: u.x, y: u.y, x2: cT.x, y2: cT.y, k: u.k } : { t: 'clash', x: u.x + Math.cos(u.a), y: u.y + Math.sin(u.a) }); if (cT.hp <= 0) capture(S, cT, u.g); } } else if (!u.path || !u.path.length) { u.rp = (u.rp || 0) - dt; if (u.rp <= 0) { u.rp = 2; go(S, u, cT.x + (S.rnd() - .5) * 2, cT.y + (S.rnd() - .5) * 2); } } }
    if (!acted && !stun) { if (u.path && u.path.length) move(S, u, dt); else if (u.ord === 'mov') { u.ord = 'idle'; u.path = null; } if (u.k === 'monster' && !foe && u.home && dist(u.x, u.y, u.home[0], u.home[1]) > 2 && !u.path) go(S, u, u.home[0], u.home[1]); }
    // herstel in eigen stad, en uit elkaar schuiven
    if (S.t - u.cb > 5 && u.hp < u.mhp) { if (u.g < 0) { if (u.k !== 'typhon') u.hp = Math.min(u.mhp, u.hp + u.mhp * .02 * dt); } else if (S.cities.some(c => c.g === u.g && dist(c.x, c.y, u.x, u.y) < cityR(c))) u.hp = Math.min(u.mhp, u.hp + u.mhp * .022 * dt); }
    if (!u.path || acted) for (const e of S.units) if (e !== u && e.g === u.g) { const dx = u.x - e.x, dy = u.y - e.y, d = dx * dx + dy * dy; if (d < 2.4) { const q = Math.sqrt(d) || .1, f = (1.55 - q) * dt * .9; if (f > 0) { const nx = clamp(u.x + (dx || .1 * (u.id % 2 ? 1 : -1)) / q * f, 1, N - 1), ny = clamp(u.y + (dy || .05) / q * f, 1, N - 1); if (tileCost(S, nx | 0, ny | 0)) { u.x = nx; u.y = ny; } } } }
  }
}
function step1(S, u, x, y, dt) { const d = dist(u.x, u.y, x, y); if (d < .05) return; const v = uSpd(S, u) * dt, nx = u.x + (x - u.x) / d * Math.min(v, d), ny = u.y + (y - u.y) / d * Math.min(v, d); u.a = Math.atan2(y - u.y, x - u.x); if (tileCost(S, nx | 0, ny | 0)) { u.x = nx; u.y = ny; u.mv = S.t; } }
function move(S, u, dt) { let v = uSpd(S, u) * dt; while (v > 0 && u.path && u.path.length) { const [x, y] = u.path[0], d = dist(u.x, u.y, x, y); if (d > .02) u.a = Math.atan2(y - u.y, x - u.x); if (d <= v) { u.x = x; u.y = y; u.path.shift(); v -= d; } else { u.x += (x - u.x) / d * v; u.y += (y - u.y) / d * v; v = 0; } u.mv = S.t; } }
function cityFight(S, dt) {
  for (const c of S.cities) { if (c.sh > 0) c.sh -= dt; c.cd -= dt; if (c.cd > 0) continue; c.cd = 1; const tw = count(c, 'toren'); let T = null, bd = 5.5 + (tw ? 2 : 0);
    for (const u of S.units) { if (u.g === c.g || u.g >= 0 && c.g >= 0 && !atWar(S, c.g, u.g) || has(u, 'inv')) continue; if (c.g < 0 && u.g >= 0 && u.tg?.c !== c.id) continue; const d = dist(u.x, u.y, c.x, c.y); if (d < bd) { bd = d; T = u; } }
    if (T) { hurt(S, T, (5 + Math.min(c.pop, 160) * .055 + tw * 9) * (c.g >= 0 ? 1 : .8), c.g); S.ev.push({ t: 'shot', x: c.x, y: c.y, x2: T.x, y2: T.y, k: 'boog' }); } }
}
function econ(S, dt) {
  const win = S.season === 3;
  for (const g of S.gods) if (g.alive) { g.inc = { food: 0, marble: 0, bronze: 0, faith: 0 }; g.port = S.cities.some(c => c.g === g.i && count(c, 'haven')); }
  for (const c of S.cities) {
    if (c.fx.length) { for (const f of c.fx) f[2] -= dt; c.fx = c.fx.filter(f => f[2] > 0); }
    const g = S.gods[c.g], F = FOCUS[c.foc].m; if (c.focT > 0) c.focT -= dt; if (c.nag) c.nag = Math.max(0, c.nag - .012 * dt); c.fat.forEach((v, i) => { c.fat[i] = Math.max(0, v - .012 * dt); });
    // bouwen
    let hs = 0, W = 0, pend = 0; for (const b of c.b) { if (b.p < 1) { b.p = Math.min(1, b.p + dt / BLD[b.k].t * fxm(c, 'prod')); if (b.p >= 1) { S.ev.push({ t: 'city', c: c.id }); if (b.k !== 'huis') { S.ev.push({ t: 'done', x: b.x + BLD[b.k].s / 2, y: b.y + BLD[b.k].s / 2, g: c.g, k: b.k }); if (b.k === 'wonder' && g) { fame(S, g, 350); awe(S, c.g, c.x, c.y, 40, 30); say(S, `Het ${GODS[g.d].won} staat in ${c.n}. De wereld houdt de adem in.`, c.x, c.y, 'faith'); } } } else pend++; } else { if (b.k === 'huis') hs++; W += BLD[b.k].w || 0; } }
    c.cap = 14 + hs * HOUSE_CAP[c.lvl]; c.work = W; c.eff = W ? Math.min(1, c.pop * .8 / W) : 1; if (S.flood > 0) for (const b of c.b.slice()) if (span(S, b.x, b.y, BLD[b.k].s)[2] < S.sea - .1 && S.rnd() < .04) wreck(S, c, b);
    const mx = cityMax(S, c); if (S.t - c.atk > 8) { c.hp = Math.min(mx, c.hp + mx * .015 * dt); if (c.wl) { const w0 = c.wall; c.wall = Math.min(wallMax(c), c.wall + 5 * dt); if (!w0) S.ev.push({ t: 'city', c: c.id }); } } c.hp = Math.min(c.hp, mx);
    // groei
    const starving = g && g.food <= 0; let gr = .0125 * c.pop * (1 - c.pop / c.cap) + (c.pop < c.cap ? .035 : 0); if (c.pop > c.cap) gr = -.01 * (c.pop - c.cap);
    if (g && gr > 0) { gr *= M(g, 'growth') * (F.growth || 1) * fxm(c, 'growth') * boost(S, 'growth') * (.55 + c.loy * .0075); if (M(g, 'dual') && S.season < 2) gr *= 1.45; if (starving) gr = -.006 * c.pop; } else if (!g) gr *= .35;
    c.pop = Math.max(6, c.pop + gr * dt); while (c.lvl < 3 && c.pop >= CITY_POP[c.lvl + 1]) { c.lvl++; S.ev.push({ t: 'city', c: c.id }, { t: 'grow', c: c.id }); if (g) { fame(S, g, 30 * c.lvl); msg(S, c.g, `${c.n} groeit uit tot ${CITY_LVL[c.lvl]}.`, c.x, c.y, 'good'); } }
    c.ht = (c.ht || 0) - dt; if (c.ht <= 0) { c.ht = c.g < 0 ? 14 : 3.2; c.full = 0; if (c.pop > c.cap * .72 && !pend && hs < HOUSE_MAX[c.lvl]) { if (!addHouse(S, c)) c.full = 1; } }
    if (!g) { c.hp = Math.min(mx, c.hp); c.bel.forEach((v, i) => { if (v > 0) c.bel[i] = Math.max(0, v - .015 * dt); }); checkFaith(S, c); continue; }
    // productie
    const pr = c.eff * fxm(c, 'prod') * boost(S, 'prod') * (.65 + c.loy * .0055), hum = g.human ? [1.15, 1, .95][S.diff] : [.48, .76, .99][S.diff] * (chOf(S) < 3 ? .6 : 1), I = g.inc;
    let fo = .55, ma = .32, br = .1, fa = c.pop * .0085; const sf = SEASON_FOOD[S.season] * (win && M(g, 'dual') ? 0 : 1);
    for (const b of c.b) { if (b.p < 1) continue; switch (b.k) { case 'boerderij': fo += 1.7 * b.e * sf * pr * fxm(c, 'food') * M(g, 'food') * (F.food || 1); break; case 'groeve': ma += .8 * pr * M(g, 'ore') * (F.ore || 1); break; case 'mijn': br += .62 * pr * M(g, 'ore') * (F.ore || 1); break; case 'tempel': fa += .62 * b.e * pr; break; case 'agora': br += (.3 + .07 * Math.min(6, mine(S, c.g).length)) * pr; break; case 'haven': fo += .9 * pr * M(g, 'port'); br += .12 * pr * M(g, 'port'); break; case 'orakel': fa += .45 * pr * M(g, 'culture'); break; case 'theater': fa += .18 * pr * M(g, 'culture'); break; case 'wonder': fa += 2.4 * pr; break; } }
    if (M(g, 'trade')) br += .22; if (M(g, 'wood')) { let tr = 0; const R = cityR(c); for (let j = -R | 0; j <= R; j++) for (let i = -R | 0; i <= R; i++) if (i * i + j * j < R * R && S.tree[clamp((c.y | 0) + j, 0, N - 1) * N + clamp((c.x | 0) + i, 0, N - 1)]) tr++; fo += Math.min(1.8, tr * .03); }
    fa *= M(g, 'faith') * (F.faith || 1) * fxm(c, 'faith') * (.6 + c.loy * .006); fo *= hum; ma *= hum; br *= hum; fa *= hum; fo -= c.pop * .021; c.y1 = { food: fo, marble: ma, bronze: br, faith: fa };
    I.food += fo; I.marble += ma; I.bronze += br; I.faith += fa;
    // training
    if (c.q.length) { const q = c.q[0]; q.t += dt / (UNIT[q.k].t * M(g, 'trainT') * (F.trainT || 1)); if (q.t >= 1) { c.q.shift(); const b = c.b.find(b => b.k === 'kazerne'), u = mkUnit(S, c.g, q.k, b ? b.x + 1 : c.x, b ? b.y + 2.4 : c.y + 2); S.ev.push({ t: 'trained', x: u.x, y: u.y, g: c.g, n: uname(u), k: q.k, u: u.id }); if (c.rally) { u.ord = 'mov'; go(S, u, c.rally[0], c.rally[1]); } } }
    // trouw
    const nC = mine(S, c.g).length; let tg = 62 + M(g, 'loy') + (F.loy || 0) + (count(c, 'tempel') ? 6 : 0) + count(c, 'theater') * 14 - Math.max(0, nC - 2) * 3.5 + (c.cap0 ? 12 : 0) - (starving ? 45 : 0); c.loyT = clamp(tg, 0, 100); c.loy += clamp(tg - c.loy, -.35, .22) * dt; c.loy = Math.min(100, c.loy); c.bel.forEach((v, i) => { if (i !== c.g && v > 0) c.bel[i] = Math.max(0, v - .05 * dt); });
    // uitstraling
    const pul = (count(c, 'tempel') * .09 + count(c, 'standbeeld') * .5 + count(c, 'theater') * .12 * M(g, 'culture') + (g.won === c.id && count(c, 'wonder') ? .5 : 0) + g.rank * .02) * M(g, 'awe'); if (pul) for (const o of S.cities) if (o.g !== c.g) { const d = dist(o.x, o.y, c.x, c.y); if (d < 34) { const v = pul * (1 - d / 36) * dt; o.bel[c.g] += v * (o.g < 0 ? 1 : .6); if (o.g >= 0 && !friend(S, o.g, c.g)) o.loy -= v * .25; } }
    checkFaith(S, c);
  }
  for (const g of S.gods) { if (!g.alive) continue; const up = S.units.reduce((a, u) => a + (u.g === g.i && !UNIT[u.k].sum && u.k !== 'kolonist' ? .24 : 0), 0); g.inc.food -= up; const cap = 400 + mine(S, g.i).length * 150; for (const r of ['food', 'marble', 'bronze', 'faith']) { if (g[r] < cap || g.inc[r] < 0) g[r] = Math.max(0, g[r] + g.inc[r] * dt); } g.cap = cap; fame(S, g, Math.max(0, g.inc.faith) * .24 * dt);
    for (const o of S.gods) { const p = g.pact[o.i]; if (p.t > 0) { p.t -= dt; if (p.t <= 0 && p.k === 'vrede') { p.k = 'neutraal'; if (g.human) msg(S, g.i, `De vrede met ${gname(o)} is afgelopen.`, null, null, 'warn'); } } if (o !== g) g.rel[o.i] += clamp((0 - g.rel[o.i]) * .0008, -.02, .02) * dt; } }
  S.dT = (S.dT || 0) + dt; if (S.dT >= 1) { S.dT = 0; dominance(S); }
}

// ---------- Heerschappij en troon ----------
// één doel: genoeg heerschappij. Op Sterveling en Held heb jij minder nodig dan je rivalen.
const threshold = (S, g) => ([0, 0, .7, .6, .54, .5, .47][S.gods.length] ?? .5) * (g?.human ? [.9, .92, 1][S.diff] : [1.1, 1.02, 1][S.diff]), holdT = (S, g) => g.human ? [90, 120, 150][S.diff] : 150;
function dominance(S) {
  let tot = 0; const sc = S.gods.map(() => 0); for (const c of S.cities) { const v = c.pop + 22; tot += c.g < 0 ? v * .6 : 0; if (c.g >= 0) sc[c.g] += v + count(c, 'tempel') * 10 + count(c, 'standbeeld') * 8 + count(c, 'wonder') * 70; }
  S.gods.forEach((g, i) => { if (g.alive) sc[i] += g.rank * 14 + g.relics.length * 8; else sc[i] = 0; tot += sc[i]; }); S.tot = tot; S.gods.forEach((g, i) => g.dom = sc[i] / tot);
  if (S.t - (S.hT ?? -99) >= 10) { S.hT = S.t; S.hist.push(S.gods.map(g => Math.round(g.dom * 1000) / 1000)); }
}
const leader = S => S.gods.filter(g => g.alive).sort((a, b) => b.dom - a.dom)[0];
function throneWhy(S, g) { if (S.throne) return S.throne.g === g.i ? 'Je zit al op de troon' : `${gname(S.gods[S.throne.g])} eist de troon al op`; if (g.dom < threshold(S, g)) return `Je hebt ${Math.round(threshold(S, g) * 100)}% heerschappij nodig`; return null; }
function claim(S, g) { const w = throneWhy(S, g); if (w) return w; const D = holdT(S, g); S.throne = { g: g.i, t: D, dur: D }; say(S, `${gname(g)} eist de troon van Olympus. Alle andere goden keren zich tegen ${GODS[g.d].fem ? 'haar' : 'hem'}.`, MID, MID, 'throne'); S.ev.push({ t: 'throne', g: g.i }); S.gods.forEach(o => { if (o !== g && o.alive) { if (o.human) { if (o.pact[g.i].k === 'vrede') setPact(S, g.i, o.i, 'neutraal'); return; } if (o.pact[g.i].k === 'bond' && o.rel[g.i] > 75) return; setPact(S, g.i, o.i, 'oorlog'); o.rel[g.i] = Math.min(o.rel[g.i], -40); } }); return null; }
function worldEvents(S, dt) {
  if (S.throne) { const g = S.gods[S.throne.g]; S.throne.t -= dt; if (g.dom < threshold(S, g) - .08) { say(S, `${gname(g)} valt van de troon. De berg blijft zonder heer.`, MID, MID, 'warn'); S.ev.push({ t: 'fallthrone', g: g.i }); S.throne = null; g.fame -= 0; } else if (S.throne.t <= 0) S.over = { win: g.human ? 1 : 0, how: 'troon', g: g.i }; }
  if (S.t > S.nextCouncil) { S.nextCouncil = S.t + 270 + S.rnd() * 60; startCouncil(S); }
  guideStep(S); const H = S.gods.find(g => g.human && g.alive); if (H) { S.nextPray -= dt; if (S.nextPray <= 0) { S.nextPray = 80 + S.rnd() * 45; const cs = mine(S, H.i); if (S.pray.length < 2 && cs.length) { const c = cs[Math.floor(S.rnd() * cs.length)], last = S.lastP || [], pool = PRAYERS.filter(p => !last.includes(p.id)), p = pool[Math.floor(S.rnd() * pool.length)]; S.lastP = [p.id, ...last].slice(0, 7); S.pray.push({ id: S.id++, k: p.id, c: c.id, t: 55 }); S.ev.push({ t: 'pray', c: c.id }); } } for (const p of S.pray.slice()) { p.t -= dt; if (p.t <= 0) { const c = byId(S, p.c); if (c) c.loy -= 5; S.pray.splice(S.pray.indexOf(p), 1); if (c) msg(S, H.i, `Een gebed uit ${c.n} bleef onbeantwoord.`, c.x, c.y, 'warn'); } } }
}
function answer(S, p, i) {
  const P = PRAYERS.find(q => q.id === p.k), g = S.gods.find(q => q.human), c = byId(S, p.c), ch = P.ch[i]; S.pray.splice(S.pray.indexOf(p), 1); if (!c || c.g !== g.i) return null; const m = 1 + g.rank * .25, cost = {}; for (const r in ch[1]) cost[r] = Math.round(ch[1][r]); if (!pay(g, cost)) { S.pray.push(p); return 'Niet genoeg voorraad'; }
  const e = ch[2]; let out = []; if (e.loy) { c.loy = clamp(c.loy + e.loy, 1, 100); out.push(`trouw ${e.loy > 0 ? '+' : ''}${e.loy}`); } if (e.fame) { fame(S, g, e.fame * m); out.push(`roem +${Math.round(e.fame * m)}`); } if (e.res) for (const r in e.res) { const n = Math.round(e.res[r] * m); g[r] += n; out.push(`${RES[r].toLowerCase()} +${n}`); } if (e.pop) { c.pop *= e.pop; out.push(e.pop > 1 ? 'meer inwoners' : 'minder inwoners'); } if (e.awe) { awe(S, g.i, c.x, c.y, 16, e.awe); out.push('ontzag bij de buren'); } if (e.unit) { const u = mkUnit(S, g.i, e.unit, c.x + 2, c.y + 2); out.push('nieuw leger'); }
  if (e.gamble) { const r = S.rnd(); if (r < .6) { g.bronze += 90; g.marble += 60; out.push('brons +90, marmer +60'); } else if (r < .85) { g.faith += 80; out.push('devotie +80'); } else { c.pop *= .82; c.loy -= 10; out.push('een vloek ontsnapt: doden in de stad'); } } S.answered = (S.answered || 0) + 1; return { c, txt: out.join(', ') };
}

// ---------- Raad van Olympus ----------
function startCouncil(S) { const last = S.lastC || []; const L = leader(S); const pool = COUNCIL.filter(c => !last.includes(c.id) && !(S.t < 420 && (c.id === 'typhon' || c.id === 'moirai'))); const k = pool[Math.floor(S.rnd() * pool.length)]; S.lastC = [k.id, ...last].slice(0, 4); const lean = S.gods.map(g => g.alive && !g.human ? aiLean(S, g, k.id, L) : 0); if (S.gods.some(g => g.human && g.alive)) S.ask.push({ k: 'council', id: k.id, lean, L: L.i }); else councilEnd(S, k.id, lean, 0, 0); }
function aiLean(S, g, k, L) { const p = GODS[g.d].ai, me = L === g, w = S.gods.some((o, i) => atWar(S, g.i, i) && o !== g); let v = 0; switch (k) { case 'spelen': v = mine(S, g.i).reduce((a, c) => a + c.loy, 0) / mine(S, g.i).length / 50 - 1.35; break; case 'bestand': v = .35 - p.war + (w ? .1 : 0); break; case 'vloed': v = g.id === 'poseidon' ? 1 : -.4; break; case 'typhon': case 'tol': case 'moirai': v = me ? -1 : .5 - g.rel[L.i] * .012; break; case 'prometheus': v = GODS[g.d].id === 'zeus' ? -.9 : .15 + M(g, 'loy') * .03; break; case 'goud': v = p.grow - .35; break; } return clamp(v + (S.rnd() - .5) * .5, -1, 1); }
function councilEnd(S, k, lean, my, lobby) {
  let y = 0, n = 0; const votes = S.gods.map((g, i) => { if (!g.alive) return 0; const v = g.human ? my : Math.abs(lean[i]) < .12 ? 0 : Math.sign(lean[i]), w = (.12 + g.dom) * (g.human && lobby ? 2 : 1); if (v > 0) y += w; else if (v < 0) n += w; return v; }); const H = S.gods.find(g => g.human); if (H && my) S.gods.forEach((g, i) => { if (g !== H && votes[i]) g.rel[H.i] += votes[i] === my ? 7 : -5; });
  const pass = y > n, C = COUNCIL.find(c => c.id === k), L = leader(S); if (pass) { say(S, `De raad neemt aan: ${C.n}.`, null, null, 'council'); switch (k) {
    case 'spelen': { let best = null, bl = -1; for (const g of S.gods) if (g.alive) { g.bronze = Math.max(0, g.bronze - 40); const c = mine(S, g.i), l = c.reduce((a, q) => a + q.loy, 0) / c.length; if (l > bl) { bl = l; best = g; } } fame(S, best, 160); best.faith += 100; say(S, `${gname(best)} wint de Olympische Spelen.`, null, null, 'good'); break; }
    case 'bestand': S.ban = 75; break; case 'vloed': S.flood = 60; break; case 'tol': L.tol = 120; break; case 'goud': S.boost.push(['growth', 2, 90]); break; case 'prometheus': S.boost.push(['prod', 1.4, 90]); S.cities.forEach(c => { if (c.g >= 0) c.loy = Math.max(12, c.loy - 15); }); break;
    case 'moirai': { const u = army(S, L.i).sort((a, b) => pw(b) - pw(a))[0]; if (u) { u.hp *= .5; S.ev.push({ t: 'poof', x: u.x, y: u.y }); } break; }
    case 'typhon': { const c = mine(S, L.i).sort((a, b) => b.pop - a.pop)[0], a = Math.atan2(MID - c.y, MID - c.x), u = mkUnit(S, -1, 'typhon', c.x + Math.cos(a) * 17, c.y + Math.sin(a) * 17); u.f = .7 + Math.min(.6, S.t / 2400); u.tg = { c: c.id }; u.ord = 'atk'; u.home = [c.x, c.y]; go(S, u, c.x, c.y); S.ev.push({ t: 'summon', x: u.x, y: u.y, k: 'typhon', g: -1 }, { t: 'shake', n: 1.2 }); break; } } }
  else say(S, `De raad verwerpt: ${C.n}.`, null, null, 'council'); S.ev.push({ t: 'council', k, pass, votes }); return { pass, votes, y, n };
}

// ---------- Diplomatie van de speler (en van AI met AI) ----------
function gift(S, a, b) { const g = S.gods[a]; if (!pay(g, { bronze: 50 })) return 'Je hebt 50 brons nodig'; S.gods[b].bronze += 50; S.gods[b].rel[a] += 16; return null; }
function askPeace(S, a, b) { const o = S.gods[b], w = S.units.filter(u => u.g === a).reduce((q, u) => q + pw(u), 0), v = S.units.filter(u => u.g === b).reduce((q, u) => q + pw(u), 0); if (S.throne?.g === a) return `${gname(o)} wijst je af: eerst van die troon af.`; if (o.rel[a] > 5 || (o.rel[a] > -60 && w > v * 1.5 && S.rnd() < .7)) { setPact(S, a, b, 'vrede', 240); o.rel[a] += 6; say(S, `${gname(S.gods[a])} en ${gname(o)} sluiten vrede voor vier minuten.`, null, null, 'good'); return null; } o.rel[a] -= 2; return `${gname(o)} weigert. De verhouding is te slecht.`; }
function askAlly(S, a, b) { const o = S.gods[b]; if (o.rel[a] < 50) return `${gname(o)} vertrouwt je niet genoeg. Verhouding 50 is nodig.`; if (S.gods.some(g => g.i !== a && g.pact[b].k === 'bond')) return `${gname(o)} heeft al een bondgenoot.`; setPact(S, a, b, 'bond'); say(S, `${gname(S.gods[a])} en ${gname(o)} zweren een bondgenootschap bij de Styx.`, null, null, 'good'); return null; }

// ============================================================
// Rivalen
// ============================================================
function aiBoon(S, g, o) { const p = GODS[g.d].ai, w = { zaad: 1 + p.grow, wieg: 1.2 + p.grow, steen: 1, ader: 1.3, koor: 1.2 + p.pious, mare: 1 + p.pious, brons: .8 + p.war, falanx: .9 + p.war, cyclo: .8, nectar: 1 + p.pious, echo: .8, macht: 1, wind: .6, strat: .5 + p.war, soldij: .6 + p.war, wet: 1.1, gaia: .2, offer: .9, hybris: .3 + p.war * .6, pact: .7, schat: .8 }; return o.slice().sort((a, b) => (w[b] || 1) + S.rnd() * .6 - (w[a] || 1) - S.rnd() * .6)[0]; }
function findSpot(S, c, k) {
  const s = BLD[k].s, R = Math.ceil(cityR(c)); let best = null, bs = -1e9; const cx = Math.floor(c.x), cy = Math.floor(c.y);
  for (let t = 0; t < 150; t++) { let i, j; if (BLD[k].need === 'marble' || BLD[k].need === 'ore') { const d = S.dep.filter(q => q.k === BLD[k].need && dist(q.x, q.y, c.x, c.y) < R + 2); if (!d.length) return null; const q = d[Math.floor(S.rnd() * d.length)]; i = q.x + Math.floor(S.rnd() * 5) - 3; j = q.y + Math.floor(S.rnd() * 5) - 3; } else { i = cx + Math.floor((S.rnd() * 2 - 1) * R); j = cy + Math.floor((S.rnd() * 2 - 1) * R); }
    const p = canPlace(S, c, k, i, j); if (!p.ok) continue; const d = dist(i + s / 2, j + s / 2, c.x, c.y); const sc = (k === 'boerderij' ? p.eff * 6 + d * .25 : k === 'tempel' ? p.eff * 8 : k === 'toren' ? d * .5 : -d * .5) + S.rnd(); if (sc > bs) { bs = sc; best = [i, j]; } } return best;
}
function aiThink(S, g) {
  const p = GODS[g.d].ai, cs = mine(S, g.i), I = g.inc, my = army(S, g.i), cap = armyCap(S, g), R = S.rnd; if (!cs.length) return;
  const threat = c => S.units.some(u => u.g !== g.i && atWar(S, g.i, u.g) && u.g >= -1 && dist(u.x, u.y, c.x, c.y) < 9 && (u.g >= 0 || u.k === 'typhon'));
  // economie: per beurt één stad
  for (const c of cs.slice().sort(() => R() - .5).slice(0, 2)) { const want = [], has1 = k => countAll(c, k), add = (k, w) => { const B = BLD[k]; if ((B.lvl || 1) - 1 <= c.lvl && has1(k) < B.max[c.lvl] && !(B.one && g.won)) want.push([k, w]); }; const bus = c.b.some(b => b.p < 1 && b.k !== 'huis') ? 1 : 0; if (bus && cs.length < 3 && R() < .5) continue; const staff = c.work / Math.max(1, c.pop * .8);
    if (I.food < .9 + cs.length * .3 || g.food < 60) add('boerderij', 10); if (staff < .95) { add('groeve', has1('groeve') ? 4 : 8); add('mijn', has1('mijn') ? 4 : 6.5); add('tempel', has1('tempel') ? 4 + p.pious * 2 : 7 + p.pious * 2); add('kazerne', has1('kazerne') ? 2 + p.war * 2 : cs.some(q => countAll(q, 'kazerne')) ? 3 : 6 + p.war * 2); add('haven', cs.some(q => countAll(q, 'haven')) ? 1.5 : 4); add('agora', 4); add('theater', c.loy < 60 ? 7 : 4); add('orakel', 3 + p.pious); add('standbeeld', 4 + p.pious * 2); add('toren', threat(c) ? 6 : 1.5); add('wonder', 9); add('boerderij', 2 + p.grow * 2); }
    want.sort((a, b) => b[1] + R() - a[1] - R()); for (const [k] of want.slice(0, 2)) { if (!can(g, bldCost(S, g, k))) break; const s = findSpot(S, c, k); if (s) { build(S, c, k, s[0], s[1]); break; } }
    if (c.wl < 3 && c.pop > 45 + c.wl * 40 && R() < .12 + (threat(c) ? .1 : 0) && pay(g, wallCost(S, g, c))) wall(S, c);
    if (c.full && g.faith > 45 && R() < .8) { for (let t = 0; t < 14; t++) { const a = R() * 6.28, d = R() * cityR(c), x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d, m = span(S, x | 0, y | 0, 1); if (S.occ[(y | 0) * N + (x | 0)]) continue; if (m[0] < .3 || m[1] - m[0] > .8) { for (let q = 0; q < 6; q++) shape(S, g.i, x, y, 'level', 1); break; } } }
    if (c.focT <= 0 && R() < .06) { c.foc = threat(c) ? 'oorlog' : g.food < 40 ? 'oogst' : c.loy < 40 ? 'vroomheid' : p.pious > .65 && R() < .5 ? 'vroomheid' : R() < .5 ? 'ambacht' : 'oogst'; c.focT = 45; }
  }
  // uitbreiden
  if (cs.length + S.units.filter(u => u.g === g.i && u.k === 'kolonist').length < 3 + Math.round(p.grow * 3) + (S.t > 900 ? 1 : 0) && can(g, settleCost(S, g)) && R() < .22 + p.grow * .2) { const c = cs.slice().sort((a, b) => b.pop - a.pop)[0]; if (c.pop > 42) { let best = null, bs = 1e9; for (let t = 0; t < 60; t++) { const a = R() * 6.28, d = 14 + R() * 26, x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d; if (canSettle(S, x, y)) continue; const near = S.dep.filter(q => dist(q.x, q.y, x, y) < 8).length; const sc = d - near * 4 + S.cities.filter(o => o.g >= 0 && o.g !== g.i && dist(o.x, o.y, x, y) < 22).length * 9; if (sc < bs) { bs = sc; best = [x, y]; } } if (best) settle(S, c, best[0], best[1]); } }
  // trainen
  const wantA = Math.round(1 + (S.t / 150) * (.6 + p.war)), at = cs.some(threat); if (my.length + queued(S, g.i) < Math.min(cap, at ? cap : wantA + 1) && (at || g.food > 60)) { const c = cs.filter(c => count(c, 'kazerne')).sort((a, b) => a.q.length - b.q.length || b.pop - a.pop)[0]; if (c && c.q.length < 2) { const n = k => my.filter(u => u.k === k).length; const o = [['held', 9], ['myth', 7 - n('myth') * 1.5], ['hoplet', 5 - n('hoplet')], ['boog', 4.6 - n('boog') + (M(g, 'bow') - 1) * 5], ['ruiter', 4.4 - n('ruiter') + (M(g, 'cav') - 1) * 5], ['ram', (my.length > 3 ? 4 : 0) - n('ram') * 2.5]].sort((a, b) => b[1] + R() - a[1] - R()); for (const [k] of o) if (!canTrain(S, c, k) && can(g, unitCost(S, g, k))) { train(S, c, k); break; } } }
  // oorlog
  aiWar(S, g, p, cs, my, threat); aiCast(S, g, p, cs, my); aiTalk(S, g, p);
  if (chOf(S) > 2 && S.t - (S.t0 || 0) > [1800, 1080, 720][S.diff] && !throneWhy(S, g) && R() < .3) claim(S, g); // rivalen wachten tot jij ook een kans had
}
function wall(S, c) { c.wl++; c.wall = Math.max(c.wall, 0) + 300; S.ev.push({ t: 'city', c: c.id }, { t: 'sfx', k: 'build', x: c.x, y: c.y, g: c.g }); }
// beginners krijgen bedenktijd, tenzij ze zelf de oorlog zoeken
const young = (S, g, i) => i >= 0 && S.gods[i].human && (chOf(S) < 3 || S.t - (S.t0 || 0) < [780, 360, 0][S.diff]) && !atWar(S, g.i, i);
function aiWar(S, g, p, cs, my, threat) {
  const R = S.rnd, all = S.units.filter(u => u.g === g.i && u.k !== 'kolonist'); if (!all.length) return; const P = all.reduce((a, u) => a + pw(u), 0);
  const th = cs.filter(threat).sort((a, b) => a.hp - b.hp)[0]; if (th) { const e = S.units.filter(u => atWar(S, g.i, u.g) && dist(u.x, u.y, th.x, th.y) < 10).sort((a, b) => dist(a.x, a.y, th.x, th.y) - dist(b.x, b.y, th.x, th.y))[0]; const f = all.filter(u => dist(u.x, u.y, th.x, th.y) < 34 && !(u.tg?.u === e?.id)); if (e && f.length) order(S, f, { u: e.id }); g.war = null; return; }
  if (g.war) { const c = byId(S, g.war), hp = all.reduce((a, u) => a + u.hp / u.mhp, 0) / all.length; if (!c || c.g === g.i || friend(S, g.i, c.g) && c.g >= 0) g.war = null; else if (hp < .38 && all.length < 5 && c.hp > 120) { g.war = null; const h = cs.slice().sort((a, b) => dist(a.x, a.y, all[0].x, all[0].y) - dist(b.x, b.y, all[0].x, all[0].y))[0]; all.forEach(u => { if (!u.ttl) order(S, [u], { c: h.id }); }); g.rest = S.t + 35; } else { const f = all.filter(u => u.tg?.c !== c.id && !u.tg?.u && S.t - u.cb > 3); if (f.length) order(S, f, { c: c.id }); } return; }
  if (S.t < (g.rest || 0) || my.length < 2) return; const fit = my.filter(u => u.hp > u.mhp * .7); if (fit.length < Math.max(2, my.length * .6)) return;
  // monster?
  if (P > 330 && R() < .1) { const l = S.lairs.find(l => !l.done && cs.some(c => dist(c.x, c.y, l.x, l.y) < 42)); if (l) { order(S, all, { u: l.u }); g.rest = S.t + 40; return; } }
  let best = null, bs = 0; const T = S.throne; for (const c of S.cities) { if (c.g === g.i || c.g < 0 && chOf(S) < 3 && S.res?.includes(c.id) || c.g >= 0 && (friend(S, g.i, c.g) || S.peace > 0 || S.ban > 0 || young(S, g, c.g))) continue; const d = Math.min(...cs.map(q => dist(q.x, q.y, c.x, c.y))); const def = S.units.filter(u => u.g === c.g && c.g >= 0 && dist(u.x, u.y, c.x, c.y) < 14).reduce((a, u) => a + pw(u), 0) + Math.sqrt(c.hp + c.wall * 1.8) * 3 + count(c, 'toren') * 25; const ratio = P / def; if (ratio < (c.g < 0 ? 1.15 : 1.3 - p.war * .25) && !(T && T.g === c.g && T.g !== g.i)) continue; let v = (c.pop + 40) / (d + 14) * Math.min(2, ratio); if (c.g < 0) v *= .9 + p.war * .5 - c.bel[g.i] * .008; else { v *= 1 - g.rel[c.g] * .008; if (atWar(S, g.i, c.g)) v *= 1.6; else v *= .2 + p.war * .75; if (T && T.g === c.g) v *= 6; if (S.gods[c.g] === leader(S) && S.gods[c.g].dom > .3) v *= 1.4; } if (v > bs) { bs = v; best = c; } }
  if (best && (best.g < 0 ? R() < .4 : R() < .18 + p.war * .25)) { g.war = best.id; order(S, all, { c: best.id }); if (best.g >= 0 && S.gods[best.g].human) msg(S, best.g, `De legers van ${gname(g)} marcheren naar ${best.n}.`, best.x, best.y, 'war'); }
}
function aiCast(S, g, p, cs, my) {
  if (S.rnd() < [.55, .25, .1][S.diff]) return; const R = S.rnd, D = GODS[g.d], us = S.units.filter(u => u.g === g.i), fighting = us.filter(u => S.t - u.cb < 3);
  for (const i of [3, 2, 1, 0]) { if (powerWhy(S, g, i)) continue; const P = D.p[i]; let x, y, sel = null; const foes = S.units.filter(u => u.g !== g.i && (atWar(S, g.i, u.g)) && (u.g >= 0 || u.k === 'typhon' || S.t - u.cb < 3) && (cs.some(c => dist(c.x, c.y, u.x, u.y) < 11) || us.some(o => dist(o.x, o.y, u.x, u.y) < 7))); const war = g.war && byId(S, g.war), sieging = war && us.some(u => dist(u.x, u.y, war.x, war.y) < 6);
    const best = () => { let b = null, bn = 0; for (const f of foes) { const n = foes.filter(o => dist(o.x, o.y, f.x, f.y) < P.r).reduce((a, u) => a + pw(u), 0); if (n > bn) { bn = n; b = f; } } return bn > (i > 1 ? 90 : 35) ? b : null; };
    switch (P.tgt) { case 'enemy': case 'any': { const f = best(); if (f) { x = f.x; y = f.y; } else if (sieging && (war.g >= 0 || i < 2)) { x = war.x; y = war.y; } else if (i < 2 && P.tgt === 'enemy' && g.faith > 130 && !S.peace) { const c = S.cities.find(c => c.g >= 0 && atWar(S, g.i, c.g) && cs.some(q => dist(q.x, q.y, c.x, c.y) < 45)); if (c && R() < .3) { x = c.x; y = c.y; } } break; } case 'eunit': { const f = best(); if (f && f.k !== 'monster') { x = f.x; y = f.y; } break; }
      case 'ecity': { let b = null, bv = 0; for (const c of S.cities) { if (c.g === g.i || c.g >= 0 && friend(S, g.i, c.g) || young(S, g, c.g)) continue; const d = Math.min(...cs.map(q => dist(q.x, q.y, c.x, c.y))); if (d > 50) continue; let v = (c.g < 0 ? 24 + c.bel[g.i] : (atWar(S, g.i, c.g) ? 55 : 8) + (100 - c.loy) * .4) - d * .6; if (P.id === 'kruispunt' || P.id === 'dief' || P.id === 'honger' || P.id === 'jaloezie') { if (c.g < 0) continue; } if (P.ops.some(o => o[0] === 'summon' || o[0] === 'quake') && (c.g < 0 || !atWar(S, g.i, c.g))) continue; if (v > bv) { bv = v; b = c; } } if (b && (b.g < 0 || atWar(S, g.i, b.g) || g.faith > 150)) { x = b.x; y = b.y; } break; }
      case 'ocity': { const c = i === 3 ? cs.find(c => S.t - c.atk < 4) || (g.faith > 330 ? cs[0] : null) : P.ops.some(o => o[0] === 'shield') ? cs.find(c => S.t - c.atk < 4) : cs.slice().sort((a, b) => a.loy - b.loy)[g.faith > 90 || cs.some(c => c.loy < 45) ? 0 : 9]; if (c) { x = c.x; y = c.y; } break; } case 'ounit': if (fighting.length > 1 || fighting.some(u => pw(u) > 90)) { x = fighting[0].x; y = fighting[0].y; } break; case 'land': if (P.id === 'eiland') { const c = cs.find(c => c.full); if (c) { const a = R() * 6.28; x = c.x + Math.cos(a) * 8; y = c.y + Math.sin(a) * 8; } } else if (war && !sieging) { const m = us.filter(u => u.tg?.c === war.id); if (m.length > 1 && dist(m[0].x, m[0].y, war.x, war.y) > 14) { sel = m.slice(0, 6).map(u => u.id); x = war.x + 3; y = war.y + 3; } } break; case 'self': if (S.gods.some((o, j) => j !== g.i && atWar(S, g.i, j) && o.alive) || g.faith > 320) { x = cs[0].x; y = cs[0].y; } break; }
    if (x != null) { cast(S, g.i, i, x, y, sel); if (S.gods.length) return; } }
}
function aiTalk(S, g, p) {
  if (S.rnd() > .05) return; const o = S.gods[Math.floor(S.rnd() * S.gods.length)]; if (o === g || !o.alive) return; const pc = g.pact[o.i], r = g.rel[o.i];
  if (pc.k === 'oorlog' && (S.throne?.g !== o.i) && S.rnd() < .25 && r > -45 - 10 * p.war) { if (o.human) { if (!S.ask.some(a => a.k === 'peace') && (S.lastPeace || 0) < S.t - 120) { S.lastPeace = S.t; S.ask.push({ k: 'peace', g: g.i }); } } else askPeace(S, g.i, o.i); } else if (pc.k === 'neutraal' && r > 50 && !o.human) askAlly(S, g.i, o.i); else if (pc.k === 'neutraal' && r > 35 && !o.human) askPeace(S, g.i, o.i);
}

// ---------- Opslaan ----------
const b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
const unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
function save(S) { const h = new Int16Array(V * V); for (let i = 0; i < h.length; i++) h[i] = Math.round(S.h[i] * 1000); const o = {}; for (const k in S) if (!['h', 'tree', 'occ', 'ev', 'rnd'].includes(k)) o[k] = S[k]; o.h = b64(h); o.tree = b64(S.tree); return JSON.stringify(o); }
function load(str) { const S = JSON.parse(str), h = new Int16Array(unb64(S.h).buffer); S.h = new Float32Array(V * V); for (let i = 0; i < h.length; i++) S.h[i] = h[i] / 1000; S.tree = unb64(S.tree); S.occ = new Int16Array(N * N); S.ev = []; S.rnd = mulberry(S.seed + Math.floor(S.t * 100)); for (const d of S.dep) S.occ[d.y * N + d.x] = -1; for (const c of S.cities) { setPlaza(S, c, c.id); for (const b of c.b) setOcc(S, b, c.id); } return S; }
