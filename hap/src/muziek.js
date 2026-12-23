// Een eigen deuntje voor een draaiorgel, in F, tweekwartsmaat. Het orkest groeit met het beest mee.
// Noten: [toon, lengte in zestienden]; 0 is rust. Elke maat telt acht zestienden.
const c = 72, cis = 73, d = 74, es = 75, e = 76, f = 77, fis = 78, g = 79, gis = 80, a = 81, bes = 82, b = 83, C = 84, D = 86, F = 89;
const A1 = [[c, 1], [0, 1], [c, 1], [0, 1], [f, 2], [0, 2], [a, 1], [0, 1], [gis, 1], [a, 1], [f, 2], [0, 2], [g, 1], [0, 1], [g, 1], [0, 1], [e, 2], [0, 2], [bes, 1], [0, 1], [a, 1], [bes, 1], [g, 2], [0, 2]];
const A2 = [[c, 1], [0, 1], [c, 1], [0, 1], [e, 2], [0, 2], [g, 1], [0, 1], [fis, 1], [g, 1], [bes, 2], [0, 2], [a, 1], [bes, 1], [a, 1], [g, 1], [f, 1], [e, 1], [d, 1], [cis, 1], [c, 2], [0, 1], [c, 1], [d, 1], [e, 1], [c, 1], [0, 1]];
const A3 = [[D, 1], [0, 1], [D, 1], [0, 1], [bes, 2], [0, 2], [C, 1], [b, 1], [C, 1], [a, 1], [f, 2], [0, 2], [g, 1], [a, 1], [bes, 1], [g, 1], [e, 1], [f, 1], [g, 1], [e, 1], [f, 2], [0, 2], [F, 1], [0, 3]];
const B = [[d, 4], [f, 4], [a, 3], [g, 1], [f, 2], [e, 2], [g, 4], [bes, 4], [a, 3], [g, 1], [f, 4], [d, 4], [f, 4], [bes, 3], [a, 1], [g, 2], [f, 2], [e, 2], [f, 2], [g, 2], [bes, 2], [C, 2], [0, 1], [C, 1], [bes, 1], [g, 1], [e, 1], [0, 1]];
const F_ = [41, 53, 57, 60], Fc = [36, 53, 57, 60], C7 = [36, 52, 55, 58], C7g = [43, 52, 55, 58], Bes = [46, 53, 58, 62], Dm = [38, 53, 57, 62], Gm = [43, 55, 58, 62], Dma = [45, 53, 57, 62];
const DELEN = {
  a: { lijn: [...A1, ...A2], ak: [F_, Fc, C7, C7g, C7, C7g, F_, C7] },
  b: { lijn: [...A1, ...A3], ak: [F_, Fc, C7, C7g, Bes, F_, C7, F_] },
  c: { lijn: B, ak: [Dm, Dma, Gm, Dm, Bes, Gm, C7, C7g] },
};
const VOLG = ["a", "b", "c", "b"];
export const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// Alles vooraf uitgeschreven: per zestiende welke melodienoot begint, en per maat welk akkoord klinkt.
export const PARTITUUR = (() => { const stap = [], ak = []; for (const n of VOLG) { const q = DELEN[n]; for (const [m, l] of q.lijn) { stap.push(m ? { m, l } : null); for (let i = 1; i < l; i++) stap.push(null); } ak.push(...q.ak); } return { stap, ak }; })();

export class Muziek {
  constructor(ctx, uit, ruis) {
    this.c = ctx; this.ruis = ruis; this.uit = ctx.createGain(); this.uit.gain.value = 0; this.uit.connect(uit);
    this.pijp = ctx.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, 0.42, 0.3, 0.1, 0.12, 0.03, 0.05]));
    this.tuba = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, 0.55, 0.25, 0.12, 0.05]));
    this.i = 0; this.t = 0; this.laag = 0; this.bpm = 112; this.speelt = false;
  }
  start(t = this.c.currentTime) { this.i = 0; this.t = t + 0.06; this.speelt = true; this.uit.gain.cancelScheduledValues(t); this.uit.gain.setTargetAtTime(0.5, t, 0.3); }
  // Slot: twee korte akkoorden, en stilte voor de boer.
  slot() { if (!this.speelt) return; this.speelt = false; const t = Math.max(this.c.currentTime + 0.02, this.t); for (const [o, ak, m] of [[0, C7, 79], [0.22, F_, 77]]) { this._noot(t + o, m, 0.16, 0.2); this._noot(t + o, m - 5, 0.16, 0.12); for (const n of ak.slice(1)) this._noot(t + o, n, 0.15, 0.09); this._bas(t + o, ak[0], 0.3, 0.4, true); this._trom(t + o, 1); } this.uit.gain.setTargetAtTime(0, t + 0.7, 0.15); }
  demp(diep = 0.35, duur = 0.5) { const g = this.uit.gain, t = this.c.currentTime; if (!this.speelt) return; g.cancelScheduledValues(t); g.setTargetAtTime(0.5 * diep, t, 0.02); g.setTargetAtTime(0.5, t + duur, 0.25); }
  // Vooruit plannen: alles wat binnen `ver` seconden valt.
  tik(ver = 0.35) {
    if (!this.speelt) return; const nu = this.c.currentTime; if (this.t < nu - 0.2) this.t = nu + 0.05; // na een hapering niet inhalen
    while (this.t < nu + ver) { this._stap(this.i % PARTITUUR.stap.length, this.t); this.t += 15 / this.bpm; this.i++; }
  }
  _stap(i, t) {
    const L = this.laag, n = PARTITUUR.stap[i], ak = PARTITUUR.ak[i >> 3], p = i & 7, zest = 15 / this.bpm;
    if (n) {
      const lang = n.l * zest * (n.l > 2 ? 0.95 : 0.8);
      if (L < 2) this._doos(t, n.m, 0.17); else { this._noot(t, n.m, lang, 0.13); if (L >= 5) this._noot(t, n.m - 12, lang, 0.07); if (L >= 7) this._doos(t, n.m + 12, 0.07); }
      if (L >= 4 && n.l > 1) { const h = [...ak.slice(1), ...ak.slice(1).map((m) => m + 12), ...ak.slice(1).map((m) => m + 24)].filter((m) => m < n.m - 2).pop(); if (h) this._noot(t, h, lang, 0.065); }
    }
    if (p === 0 || p === 4) this._bas(t, p ? (ak[0] >= 41 ? ak[0] - 5 : ak[0] + 7) : ak[0], 0.2, L >= 6 ? 0.42 : 0.34, L >= 5);
    if (L >= 1 && (p === 2 || p === 6)) for (const m of ak.slice(1)) this._noot(t, m, zest * 1.1, L >= 3 ? 0.05 : 0.035);
    if (L >= 3 && (p === 2 || p === 6)) this._ruis(t, 3400, 0.05, 0.1); if (L >= 3 && p % 2 === 1 && L >= 6) this._ruis(t, 7000, 0.025, 0.035);
    if (this.bellen && p % 2 === 0) { this._ruis(t, 9000, 0.05, p ? 0.045 : 0.075); this._ruis(t + 0.02, 11000, 0.04, 0.03); } // arrenbellen
    if (this.stoet > 0.02) { const v = this.stoet; if (p === 0 || p === 4) this._trom(t, 0.9 * v); if (p % 2 === 0 || (i & 15) > 12) this._ruis(t, 2100, 0.045, 0.16 * v * (p === 2 || p === 6 ? 1 : 0.45)); if (n && n.l > 1) this._osc(this.tuba, hz(n.m - 12), t, t + n.l * zest + 0.06, this._env(t, 0.1 * v, 0.02, n.l * zest * 0.8, 0.05)); } // de fanfare komt dichterbij
    if (L >= 4 && p === 0) this._trom(t, 0.6); if (L >= 7 && p === 0 && !(i & 31)) this._ruis(t, 6500, 0.7, 0.1);
  }
  _env(t, vol, op, duur, af) { const g = this.c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + op); g.gain.setValueAtTime(vol, t + Math.max(op, duur)); g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(op, duur) + af); g.connect(this.uit); return g; }
  _osc(golf, f0, t, eind, naar) { const o = this.c.createOscillator(); if (typeof golf === "string") o.type = golf; else o.setPeriodicWave(golf); o.frequency.setValueAtTime(f0, t); o.connect(naar); o.start(t); o.stop(eind); return o; }
  _noot(t, m, duur, vol) { const g = this._env(t, vol, 0.012, duur, 0.05), e = t + duur + 0.1; this._osc(this.pijp, hz(m), t, e, g).detune.value = -4; if (vol > 0.1) { const h = this.c.createGain(); h.gain.value = 0.5; h.connect(g); this._osc(this.pijp, hz(m), t, e, h).detune.value = 7; this._ruis(t, hz(m) * 2.5, 0.02, 0.025); } }
  _doos(t, m, vol) { const g = this._env(t, vol, 0.003, 0.005, 0.55); this._osc("sine", hz(m), t, t + 0.6, g); const h = this._env(t, vol * 0.3, 0.002, 0.004, 0.16); this._osc("sine", hz(m) * 3.01, t, t + 0.2, h); }
  _bas(t, m, duur, vol, vol2) { const g = this._env(t, vol, 0.008, vol2 ? duur * 0.7 : 0.03, vol2 ? 0.1 : 0.22); this._osc(vol2 ? this.tuba : "triangle", hz(m), t, t + duur + 0.25, g); }
  _trom(t, v) { const g = this._env(t, 0.4 * v, 0.003, 0.01, 0.16), o = this._osc("sine", 125, t, t + 0.2, g); o.frequency.exponentialRampToValueAtTime(48, t + 0.11); }
  _ruis(t, f0, duur, vol) { const s = this.c.createBufferSource(), q = this.c.createBiquadFilter(); s.buffer = this.ruis; q.type = "bandpass"; q.frequency.value = Math.min(f0, 12000); q.Q.value = 0.8; const g = this._env(t, vol, 0.002, 0.003, duur); s.connect(q).connect(g); s.start(t, (this.i * 0.037) % 0.8, duur + 0.05); }
}
