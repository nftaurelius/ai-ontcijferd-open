// Geluid in code, met Web Audio. Start pas na de eerste aanraking.
// Elke hap is een plop (hoger bij een reeks, altijd in de toonaard van het orgel) plus de klank van wat je eet.
import { Muziek, hz } from "./muziek.js";
const LADDER = [0, 2, 4, 7, 9]; // pentatonisch: een reeks klinkt altijd goed
const KLANK = {
  krokant: ["friet", "suikerspin", "kaas", "koek", "puntzak"], papier: ["krant", "dagboek", "brief", "menukaart", "bord"], glas: ["glas", "lantaarn"], bel: ["fiets"],
  hout: ["draaimolen", "stoel", "krat", "bloembak", "tafel", "bank", "kraam", "orgel", "duivenhok", "boot"], blik: ["drinkbus", "botsauto", "reuzenrad", "vuilnisbak", "brievenbus", "auto", "camion", "doel"],
  blad: ["boompje", "boom", "populier", "hooibaal"], doek: ["ballonnen", "paraplu", "lampion", "boog", "bal", "parasol", "tent"], duif: ["duif", "kikker", "kip"], gans: ["gans"], koe: ["koe"], mens: ["mens", "renner"],
  steen: ["pomp", "frituur", "kapel", "huisA", "huisB", "huisC", "schuur", "kerk", "toren", "gemeentehuis", "molen", "kasteel", "watertoren", "sluis"],
};
const SOORTKLANK = Object.fromEntries(Object.entries(KLANK).flatMap(([k, l]) => l.map((id) => [id, k])));

export class Geluid {
  constructor() { this.aan = true; this.muziekAan = true; this.c = null; }
  wek(eigen) { // `eigen`: een andere audiocontext, voor de geluidstest
    if (this.c) { if (this.c.state === "suspended" && this.aan) this.c.resume?.().catch?.(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!eigen && !A) return;
    try { this.c = eigen || new A(); } catch { return; }
    const c = this.c, sr = c.sampleRate; this.uit = c.createGain(); this.uit.gain.value = this.aan ? 0.8 : 0;
    const k = c.createDynamicsCompressor(); k.threshold.value = -12; k.ratio.value = 6; k.attack.value = 0.003; k.release.value = 0.16; const na = c.createGain(); na.gain.value = 0.8; this.uit.connect(k).connect(na).connect(c.destination);
    const n = sr, bf = c.createBuffer(1, n, sr), d = bf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.ruis = bf;
    // Een pleintje met gevels: korte, warme galm.
    const m = (sr * 1.1) | 0, ir = c.createBuffer(2, m, sr); for (let q = 0; q < 2; q++) { const e = ir.getChannelData(q); let lp = 0; for (let i = 0; i < m; i++) { const v = (Math.random() * 2 - 1) * Math.exp((-i / sr) * 6.5) * (i < sr * 0.012 ? 0 : 1); lp += (v - lp) * 0.35; e[i] = lp; } }
    this.galm = c.createConvolver(); this.galm.buffer = ir; const gg = c.createGain(); gg.gain.value = 0.55; this.galm.connect(gg).connect(this.uit);
    this.fx = c.createGain(); this.fx.gain.value = 2.1; this.fx.connect(this.uit); const zend = c.createGain(); zend.gain.value = 0.3; this.fx.connect(zend).connect(this.galm);
    this.mz = c.createGain(); this.mz.gain.value = this.muziekAan ? 1 : 0; this.buik = c.createBiquadFilter(); this.buik.type = "lowpass"; this.buik.frequency.value = 9000; this.buik.Q.value = 0.8; this.mz.connect(this.buik).connect(this.uit); const zm = c.createGain(); zm.gain.value = 0.18; this.buik.connect(zm).connect(this.galm);
    this.muziek = new Muziek(c, this.mz, this.ruis); this.laatst = -1; this.vogelT = 2; this.sfeer = {};
    // Sfeer op het plein: het geroezemoes, het water van de pomp en het vet van de frituur.
    for (const [naam, type, f, q] of [["regen", "highpass", 2600, 0.2], ["volk", "bandpass", 420, 0.7], ["pomp", "highpass", 1700, 0.3], ["vet", "bandpass", 5200, 0.6]]) { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = bf; s.loop = true; s.playbackRate.value = naam === "volk" ? 0.6 : 0.93; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl).connect(g).connect(this.uit); s.start(0, Math.random()); this.sfeer[naam] = g.gain; }
  }
  zet(aan) { this.aan = aan; if (this.c) this.uit.gain.setTargetAtTime(aan ? 0.8 : 0, this.c.currentTime, 0.02); }
  zetMuziek(aan) { this.muziekAan = aan; if (this.c) this.mz.gain.setTargetAtTime(aan ? 1 : 0, this.c.currentTime, 0.05); }
  _ok() { return this.c && this.aan && this.c.state !== "suspended"; }
  stil(ja) { if (!this.c) return; if (ja) this.c.suspend?.().catch?.(() => {}); else if (this.aan) this.c.resume?.().catch?.(() => {}); }

  // Elke beeldstap: muziek vooruit plannen, en luisteren wat er in de buurt is.
  tik(dt, spel) {
    if (!this._ok()) return; const c = this.c, b = spel.beest, mu = this.muziek;
    if (!mu.speelt && !spel.klaar) mu.start();
    mu.laag = spel.finale ? 8 : b.stap; mu.bpm = 110 + b.stap * 1.5 + (spel.finale ? 14 + (spel.tijd - spel.duur + spel.slot) * 0.9 : 0); if (!spel.klaar) mu.tik();
    const bij = (x, z, ver, v) => v * Math.max(0, 1 - Math.hypot(b.x - x, b.z - z) / (ver + b.r * 3)) ** 2, zet = (n, v) => this.sfeer[n].setTargetAtTime(v, c.currentTime, 0.3), staat = (id) => spel.dingen.find((d) => d.s.id === id);
    this.sfeerT = (this.sfeerT ?? 0) - dt; if (this.sfeerT < 0) { this.sfeerT = 0.4; const p = staat("pomp"), v = staat("frituur"); zet("pomp", p ? bij(p.x, p.z, 11, 0.05) : 0); zet("vet", v ? bij(v.x, v.z, 13, 0.07) : 0); zet("volk", bij(0, 2, 45, 0.03)); zet("regen", spel.ronde === "regen" ? 0.045 : spel.ronde === "winter" ? 0.008 : 0);
      mu.bellen = spel.ronde === "winter"; let n = 0; if (spel.ronde === "stoet") for (const d of spel.dingen) if (d.s.id === "muzikant" && d.staat === "vrij") n = Math.max(n, bij(d.x, d.z, 24, 1)); mu.stoet = n; }
    // Het draaiorgel opgegeten? Dan speelt het voort in de buik, en hoor je het pas goed als de bek opengaat.
    this.buik.frequency.setTargetAtTime(spel.gegeten.orgel && !spel.klaar ? 420 + b.bek ** 1.5 * 7000 : 9000, c.currentTime, 0.04);
    this.vogelT -= dt; if (this.vogelT < 0 && b.stap < 6) { this.vogelT = 2.5 + Math.random() * 6; spel.ronde === "nacht" ? this._krekel() : spel.ronde !== "winter" && this._vogel(); }
  }
  _krekel() { const t = this.c.currentTime + 0.02, p = Math.random() * 1.6 - 0.8; for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) this._toon(t + k * 0.42 + i * 0.045, 4300, 4250, 0.03, 0.02, "sine", 0.004, p); }
  _vogel() { const t = this.c.currentTime + 0.02, p = Math.random() * 1.6 - 0.8, f = 2600 + Math.random() * 1400, n = 2 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) this._toon(t + i * 0.11, f * (1 + 0.12 * (i % 2)), f * 0.82, 0.07, 0.022, "sine", 0.01, p); }

  _naar(pan) { if (!pan || !this.c.createStereoPanner) return this.fx; const p = this.c.createStereoPanner(); p.pan.value = pan; p.connect(this.fx); return p; }
  _toon(t, f0, f1, duur, vol, soort = "sine", piek = 0.004, pan = 0) {
    const o = this.c.createOscillator(), g = this.c.createGain(); o.type = soort;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + duur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + piek); g.gain.exponentialRampToValueAtTime(0.0008, t + duur);
    o.connect(g).connect(this._naar(pan)); o.start(t); o.stop(t + duur + 0.02); return o;
  }
  _ruis(t, f, q, duur, vol, soort = "bandpass", pan = 0, f1 = f) {
    const s = this.c.createBufferSource(), b = this.c.createBiquadFilter(), g = this.c.createGain(); s.buffer = this.ruis; b.type = soort; b.frequency.setValueAtTime(f, t); if (f1 !== f) b.frequency.exponentialRampToValueAtTime(f1, t + duur); b.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0008, t + duur); s.connect(b).connect(g).connect(this._naar(pan)); s.start(t, Math.random() * 0.4, duur + 0.02);
  }
  // Een stemmetje: zaagtand door twee klinkerfilters.
  _stem(t, f0, f1, duur, vol, k1, k2, tril = 0) {
    const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + duur);
    if (tril) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = tril; lg.gain.value = f0 * 0.16; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + duur + 0.05); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol, t + duur * 0.6); g.gain.exponentialRampToValueAtTime(0.0008, t + duur);
    for (const [f, q] of [[k1, 5], [k2, 7]]) { const b = c.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; o.connect(b).connect(g); } g.connect(this.fx); o.start(t); o.stop(t + duur + 0.05);
  }

  hap(id, reeks, rel, stap, pan = 0) {
    if (!this._ok()) return; const t = this.c.currentTime + 0.003, snel = t - this.laatst < 0.05; if (snel && rel < 0.5) return; this.laatst = t;
    const n = Math.min(reeks - 1, 14), f = hz(65 + 12 * Math.floor(n / 5) + LADDER[n % 5] - (stap > 5 ? 12 : 0)), v = 0.75 + rel * 0.25, r = Math.random;
    this._toon(t, f * 0.5, f * 1.5, 0.1, 0.3 * v, "sine", 0.004, pan); this._toon(t + 0.012, f, f, 0.16, 0.13 * v, "triangle", 0.004, pan); // de plop
    this._ruis(t, 900, 1.4, 0.045, 0.16, "bandpass", pan, 380); // de kaft die dichtklapt
    if (rel > 0.35) this._toon(t + 0.015, 135 - stap * 5, 44, 0.2, 0.42 * rel, "sine", 0.004); // de buik
    const s = SOORTKLANK[id];
    if (s === "krokant") for (let i = 0; i < 3; i++) this._ruis(t + 0.015 + i * 0.028 + r() * 0.01, 2600 + r() * 2600, 2.2, 0.022, 0.2, "bandpass", pan);
    else if (s === "papier") { this._ruis(t, 2300, 0.8, 0.09, 0.13, "bandpass", pan, 5200); this._ruis(t + 0.06, 3600, 1.2, 0.05, 0.1, "bandpass", pan); }
    else if (s === "glas") for (const [m, d] of [[1, 0.4], [2.76, 0.25], [4.1, 0.15]]) this._toon(t + 0.02, 1568 * m, 1568 * m, d, 0.07 / m, "sine", 0.002, pan);
    else if (s === "bel") for (const o of [0, 0.09, 0.18]) for (const m of [1, 2.32]) this._toon(t + o, 2093 * m, 2093 * m, 0.25, 0.055 / m, "sine", 0.002, pan);
    else if (s === "hout") { this._toon(t, 320 - stap * 14, 170, 0.07, 0.24 * v, "triangle", 0.002, pan); this._ruis(t + 0.03, 1100, 3, 0.05, 0.22 * v, "bandpass", pan); this._ruis(t + 0.08, 800, 3, 0.05, 0.15 * v, "bandpass", pan); }
    else if (s === "blik") { for (const m of [1, 1.51, 2.27, 3.4]) this._toon(t, (430 - stap * 22) * m, (415 - stap * 22) * m, 0.26 / m ** 0.5, 0.07, "square", 0.002, pan); this._ruis(t, 2100, 1, 0.09, 0.18, "bandpass", pan); }
    else if (s === "blad") { this._ruis(t, 3200, 0.6, 0.2, 0.17, "bandpass", pan, 1500); this._toon(t + 0.05, 210, 120, 0.06, 0.2, "triangle"); }
    else if (s === "doek") this._toon(t + 0.01, 160, 420, 0.18, 0.18, "triangle", 0.01, pan);
    else if (s === "duif") this._stem(t, 520, 380, 0.2, 0.3, 700, 1100, 24);
    else if (s === "gans") this._stem(t, 330, 440, 0.18, 0.5, 900, 1500);
    else if (s === "koe") this._stem(t, 150, 105, 0.55, 0.6, 420, 850);
    else if (s === "mens") this._stem(t, 300 + r() * 180, 520 + r() * 160, 0.2, 0.42, r() < 0.5 ? 750 : 480, r() < 0.5 ? 1250 : 1900);
    else if (s === "steen") { this._ruis(t, 420, 0.5, 0.55, 0.5 * v, "lowpass", 0, 110); for (let i = 0; i < 7; i++) this._ruis(t + 0.05 + i * 0.05 + r() * 0.03, 500 + r() * 1100, 3, 0.05, 0.16, "bandpass", r() * 1.2 - 0.6); this._toon(t, 82, 32, 0.5, 0.55, "sine"); }
  }
  bonk() { if (!this._ok()) return; const t = this.c.currentTime; this._toon(t, 190, 80, 0.15, 0.5, "triangle"); this._ruis(t, 500, 1.5, 0.07, 0.5); this._stem(t + 0.06, 330, 230, 0.14, 0.4, 480, 1000); }
  groei(stap) {
    if (!this._ok()) return; const t = this.c.currentTime + 0.01; this.muziek.demp(0.4, 0.7);
    this._toon(t, 58, 175, 0.35, 0.42, "sine", 0.05); this._ruis(t, 500, 0.7, 0.4, 0.16, "bandpass", 0, 3500);
    [65, 69, 72, 77, 81, 84].forEach((m, i) => { for (const [k, v] of [[1, 0.13], [2, 0.05], [3, 0.03]]) this._toon(t + 0.05 + i * 0.05, hz(m) * k, hz(m) * k, 0.5, v, "triangle", 0.006, (i - 2.5) * 0.15); });
    if (stap > 3) this._toon(t, 66, 30, 0.6, 0.45);
  }
  // Een ander beest in je bek, of jij in die van een ander.
  // Een krachthapje: slurpen, een zoem die aanzwelt, of deeg dat rijst.
  kracht(id) {
    if (!this._ok()) return; const t = this.c.currentTime; this.muziek.demp(0.5, 0.4);
    if (id === "koffie") { this._ruis(t, 900, 3, 0.28, 0.4, "bandpass", 0, 3400); [0, 1, 2, 3, 4].forEach((i) => this._toon(t + 0.24 + i * 0.05, 523 * 1.189 ** i, 523 * 1.189 ** i, 0.09, 0.2, "triangle")); }
    else if (id === "magneet") { this._toon(t, 90, 420, 0.5, 0.28, "sawtooth", 0.2); this._toon(t, 181, 846, 0.5, 0.18, "square", 0.25); this._toon(t + 0.48, 1568, 1560, 0.35, 0.2); }
    else { this._stem(t, 150, 420, 0.5, 0.5, 420, 1100, 9); this._toon(t, 70, 240, 0.5, 0.5, "triangle", 0.1); this._ruis(t + 0.48, 500, 1, 0.12, 0.5); }
  }
  op() { if (!this._ok()) return; const t = this.c.currentTime; this._toon(t, 620, 190, 0.32, 0.25, "triangle"); this._ruis(t, 1600, 1.5, 0.3, 0.12, "bandpass", 0, 400); }
  lust() { if (!this._ok()) return; const t = this.c.currentTime; [523, 659, 784].forEach((f, i) => this._toon(t + i * 0.09, f, f, 0.13, 0.22, "triangle")); }
  snap(ik) { if (!this._ok()) return; const t = this.c.currentTime; this._toon(t, ik ? 140 : 420, ik ? 520 : 60, 0.35, 0.5, "triangle"); this._ruis(t, 700, 1, 0.12, 0.4, "bandpass", 0, 260); this._stem(t + 0.05, ik ? 520 : 620, ik ? 300 : 170, 0.35, 0.4, 650, 1300, 11); if (ik) this.boer(0.5); }
  // De brabbelstem: per lettergreep één klank, laag voor een groot beest en hoog voor een klein.
  brabbel(r, woord, stap) {
    if (!this._ok()) return; const n = Math.max(1, (woord.match(/[aeiouy]+/gi) || []).length), f = 430 * 0.84 ** stap, K = { a: [800, 1300], e: [500, 1800], i: [330, 2200], o: [480, 900], u: [340, 760], y: [330, 2000] }, v = woord.toLowerCase().match(/[aeiouy]/g) || ["e"], vraag = /\?$/.test(woord) ? 1.5 : 1;
    for (let i = 0; i < Math.min(n, 5); i++) { const t = this.c.currentTime + i * 0.085, k = K[v[i % v.length]], g = f * (0.88 + Math.random() * 0.3); this._stem(t, g, g * (0.85 + Math.random() * 0.25) * vraag, 0.085, 0.5, k[0], k[1]); if (i === 0) this._ruis(t, 1800 + Math.random() * 1500, 2, 0.03, 0.1); }
  }
  lach() { if (!this._ok()) return; for (let k = 0; k < 7; k++) { const f = 210 + Math.random() * 330, t0 = this.c.currentTime + Math.random() * 0.35, n = 3 + ((Math.random() * 3) | 0); for (let i = 0; i < n; i++) this._stem(t0 + i * 0.13, f * (1.1 - i * 0.05), f * (0.95 - i * 0.05), 0.09, 0.13, 760, 1250); } for (let i = 0; i < 26; i++) this._ruis(this.c.currentTime + 0.25 + Math.random() * 1.1, 1100 + Math.random() * 900, 1.4, 0.035, 0.1); }
  kuch() { if (!this._ok()) return; const t = this.c.currentTime + 0.9; this._ruis(t, 900, 1.2, 0.09, 0.3, "bandpass", 0.3, 500); this._ruis(t + 0.17, 800, 1.2, 0.11, 0.25, "bandpass", 0.3, 400); }
  klik() { if (!this._ok()) return; const t = this.c.currentTime; this._ruis(t, 3200, 3, 0.02, 0.18); this._ruis(t + 0.05, 2300, 3, 0.03, 0.14); }
  fanfare() { if (!this._ok()) return; const t = this.c.currentTime; [[0, 392], [0.13, 392], [0.26, 392], [0.39, 523], [0.62, 659]].forEach(([d, f], i) => { this._toon(t + d, f, f, i > 2 ? 0.34 : 0.12, 0.22, "sawtooth"); this._toon(t + d, f * 0.75, f * 0.75, i > 2 ? 0.34 : 0.12, 0.13, "triangle"); }); }
  spuug() { if (!this._ok()) return; const t = this.c.currentTime; this._ruis(t, 700, 1.6, 0.12, 0.32, "bandpass", 0, 2200); this._toon(t, 220, 640, 0.11, 0.2, "triangle"); this._stem(t + 0.12, 420, 300, 0.24, 0.3, 560, 1500); }
  voet(stap, kant) { if (!this._ok() || stap < 5) return; this._toon(this.c.currentTime, 74, 36, 0.12, 0.05 + 0.035 * (stap - 4), "sine", 0.003, kant * 0.15); }
  // Een klok op re: de kleine terts die elke klok zingt, valt zo in de toonaard van het orgel.
  klok(zacht = 1) { if (!this._ok()) return; const t = this.c.currentTime; for (const [m, v, d] of [[0.5, 0.12, 2.6], [1, 0.2, 2], [1.19, 0.11, 1.6], [1.5, 0.05, 1.2], [2, 0.13, 1.1], [2.98, 0.05, 0.6]]) this._toon(t, 293.7 * m, 293.4 * m, d, v * zacht, "sine", 0.003); this._ruis(t, 2400, 1, 0.03, 0.12 * zacht); }
  einde() { if (this.c) this.muziek.slot(); }
  boer(na = 0.75) { if (!this._ok()) return; const t = this.c.currentTime + na, c = this.c, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(), fl = c.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(62, t + 0.9); l.frequency.value = 27; lg.gain.value = 26; l.connect(lg).connect(o.frequency); fl.type = "lowpass"; fl.Q.value = 3; fl.frequency.setValueAtTime(500, t); fl.frequency.linearRampToValueAtTime(900, t + 0.3); fl.frequency.linearRampToValueAtTime(260, t + 0.95); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.24, t + 0.05); g.gain.setValueAtTime(0.24, t + 0.7); g.gain.linearRampToValueAtTime(0, t + 1); o.connect(fl).connect(g).connect(this.fx); o.start(t); l.start(t); o.stop(t + 1.05); l.stop(t + 1.05); }
}
