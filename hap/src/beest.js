// Het beest beweegt: veren, bek, ogen, lint en gemoed.
import * as THREE from "three";
import { maakLijf } from "./lijf.js";
const klem = THREE.MathUtils.clamp, naar = (a, b, dt, t) => a + (b - a) * (1 - Math.exp(-dt / t));
const veer = (x, v, doel, k, d, h) => { v += ((doel - x) * k - v * d) * h; return [x + v * h, v]; };

// Gemoed: stand van ooglid boven en onder, wenkbrauw (hoek naar binnen, hoogte), pupil, lint.
const GEMOED = {
  gewoon:     { lb: -0.36, lo: 0.0, bh: 0.1, bg: 0.24, pu: 1.0, li: 0.0 },
  jaagt:      { lb: -0.08, lo: 0.16, bh: -0.26, bg: 0.05, pu: 1.05, li: 0.25 },
  verlekkerd: { lb: -0.25, lo: 0.0, bh: 0.28, bg: 0.12, pu: 1.42, li: 0.9 },
  blij:       { lb: -0.2, lo: 0.6, bh: 0.2, bg: 0.12, pu: 1.2, li: 0.5 },
  geschrokken:{ lb: -0.4, lo: -0.1, bh: 0.35, bg: 0.2, pu: 0.55, li: 0.0 },
  perst:      { lb: 0.62, lo: 0.5, bh: -0.5, bg: -0.12, pu: 0.8, li: 0.0 },
  slaperig:   { lb: 0.72, lo: 0.1, bh: 0.12, bg: -0.04, pu: 0.95, li: 0.1 },
  groots:     { lb: -0.3, lo: 0.25, bh: 0.25, bg: 0.16, pu: 1.25, li: 0.8 },
};

export class Beest {
  constructor(lijf) {
    const l = (this.lijf = lijf || maakLijf());
    this.groep = new THREE.Group(); this.romp = new THREE.Group(); this.kaak = new THREE.Group(); const kop = (this.kop = new THREE.Group()); this.praat = 0;
    this.kaak.position.set(0, 0, -0.82); kop.position.z = 0.82; kop.add(...l.boven); this.kaak.add(kop);
    this.romp.add(...l.onder, this.kaak); this.groep.add(this.romp, ...l.voeten);
    this.leeg = new THREE.Group(); this.g = { ...GEMOED.gewoon }; this.stand = "gewoon"; this.nieuw();
  }
  nieuw() { Object.assign(this, { pas: 0, plat: 0, platV: 0, open: 0, openV: 0, maat: 1, maatV: 0, hel: 0, helV: 0, zij: 0, zijV: 0, knip: 1.6, blikX: 0, blikY: 0.1, schrik: 0, trots: 0, stil: 0, vol: 0, druip: 0, vk: null }); }
  hap(kracht) { this.platV += 3 + kracht * 5; this.openV -= 9; this.stil = 0; }
  spring() { this.maatV += 5.5; this.platV -= 7; this.trots = 1.1; }
  bonk() { this.schrik = 0.55; this.platV += 4; this.helV -= 3; }

  _kies(spel, v, jubel) {
    const b = spel.beest, d = spel.doel;
    if (jubel) return "groots";
    if (this.schrik > 0 || this.bang || b.jager || b.staat === "vlucht") return "geschrokken";
    if (this.trots > 0) return "blij";
    if (b.klem > 0.35) return "perst";
    if (this.trek) return "verlekkerd";
    if (this.stil > 5) return "slaperig";
    if (d && d.s.stap >= spel.kan && Math.hypot(d.x - b.x, d.z - b.z) < b.r * 4.5 + d.s.rad) return "verlekkerd";
    return v > 0.45 ? "jaagt" : "gewoon";
  }

  beeld(dt, spel, tijd, rustig, jubel) {
    const b = spel.beest, l = this.lijf, zicht = spel.zicht, v = klem(Math.hypot(b.vx, b.vz) / zicht, 0, 1.2);
    const spreekt = jubel === 2; if (spreekt) jubel = 0; this.praat = spreekt ? this.praat * Math.exp(-dt / 0.13) : 0;
    this.schrik -= dt; this.trots -= dt; this.stil = v > 0.05 || jubel || spreekt ? 0 : this.stil + dt;
    const gaap = this.stil > 7 ? Math.sin(klem(((this.stil - 7) % 6) / 1.6, 0, 1) * Math.PI) : 0;
    // Hellen in de bocht en bij het optrekken: dat geeft gewicht.
    const vx = b.vx / zicht, vz = b.vz / zicht, s = Math.sin(b.koers), c = Math.cos(b.koers), ax = this.vk ? (vx - this.vk[0]) / Math.max(dt, 0.004) : 0, az = this.vk ? (vz - this.vk[1]) / Math.max(dt, 0.004) : 0; this.vk = [vx, vz];
    const naVoor = klem((ax * s + az * c) * 0.045, -0.3, 0.3), opzij = klem((ax * c - az * s) * 0.05, -0.3, 0.3);
    for (let i = 0, n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n; i < n; i++) {
      [this.plat, this.platV] = veer(this.plat, this.platV, 0, 420, 17, h);
      [this.open, this.openV] = veer(this.open, this.openV, jubel ? 0.55 + Math.sin(tijd * 9) * 0.12 : Math.max(b.bek, gaap * 0.8, this.praat * 0.75), 520, 30, h);
      [this.maat, this.maatV] = veer(this.maat, this.maatV, 1, 160, 11, h);
      [this.hel, this.helV] = veer(this.hel, this.helV, naVoor + v * 0.09, 180, 14, h);
      [this.zij, this.zijV] = veer(this.zij, this.zijV, -opzij, 180, 13, h);
    }
    const p = klem(this.plat, -0.35, 0.35) * (rustig ? 0.4 : 1), o = klem(this.open, -0.02, 1.1), kalm = rustig ? 0.3 : 1;
    this.pas += v * dt * 15;
    const hup = Math.abs(Math.sin(this.pas)) * Math.min(1, v) * 0.13 * kalm + (jubel ? Math.abs(Math.sin(tijd * 6)) * 0.16 * kalm : 0), adem = Math.sin(tijd * 2.6) * 0.016, zit = klem(this.stil - 1.5, 0, 1) * 0.1;
    this.groep.position.set(b.x, b.y || 0, b.z); this.groep.rotation.y = b.koers; this.groep.visible = b.staat !== "weg" && !(b.immuun > 0 && !rustig && Math.sin(tijd * 34) > 0.45); this.groep.scale.setScalar(b.r * l.schaal * (rustig ? 1 : this.maat));
    const smal = (0.88 - b.smal) * 0.7;
    this.romp.position.y = 1.1 - p * 0.5 + hup - zit;
    this.romp.scale.set(1 + p * 0.55 - adem - smal, 1 - p + adem + smal, 1 + p * 0.55 - adem);
    this.romp.rotation.set(this.hel * kalm - gaap * 0.12, 0, Math.sin(this.pas) * 0.05 * Math.min(1, v) * kalm + this.zij * kalm + (this.schrik > 0.2 ? Math.sin(tijd * 70) * 0.05 * kalm : 0));
    if (b.staat === "vlucht") this.romp.rotation.x += b.t * Math.PI * 4;
    // Hoe voller het boek, hoe dikker het pak bladzijden tussen de kaften.
    this.vol = naar(this.vol, spel.vol, dt, 0.1); const dik = 1 + this.vol * 0.75;
    if (l.blOnder) l.blOnder.scale.y = l.blBoven.scale.y = dik; this.kaak.position.y = this.vol * 0.13;
    this.kaak.rotation.x = -o * 0.95 - this.vol * 0.05;
    for (let i = 0; i < 2; i++) {
      const f = l.voeten[i], a = l.armen[i] || this.leeg, fase = this.pas + i * Math.PI, w = Math.min(1, v), kant = i ? 1 : -1;
      f.position.z = 0.1 + Math.sin(fase) * 0.42 * w + zit * 3; f.position.y = 0.15 + Math.max(0, Math.cos(fase)) * 0.22 * w; f.rotation.x = -Math.sin(fase) * 0.4 * w - zit * 4;
      a.rotation.x = Math.sin(fase + Math.PI) * 0.9 * w - o * 0.9; a.rotation.z = kant * (0.25 + 0.5 * o * (1 - w * 0.5) + (this.trots > 0 || jubel ? 2.1 + Math.sin(tijd * 16 + i) * 0.35 * kalm : 0));
    }

    // Gemoed
    this.stand = this._kies(spel, v, jubel); const wil = GEMOED[this.stand], g = this.g;
    for (const n in g) g[n] = naar(g[n], wil[n], dt, 0.07);
    this.knip -= dt; if (this.knip < -0.13) this.knip = 1.4 + Math.random() * 3; const dicht = this.knip < 0 || gaap > 0.5;
    // Ogen: naar het eten, en in rust naar de speler.
    let wx = 0, wy = 0.32;
    if (!jubel && this.stil > 0.4 && !spel.doel || this.stil > 1.2) { wx = klem(Math.atan2(Math.sin(-b.koers), Math.cos(-b.koers)), -1, 1); wy = 0.62; }
    else if (jubel || spreekt) wy = 0.45;
    else if (spel.doel) { const d = spel.doel, dx = d.x - b.x, dz = d.z - b.z; let a = Math.atan2(dx, dz) - b.koers; wx = klem(Math.atan2(Math.sin(a), Math.cos(a)), -0.95, 0.95); wy = klem((d.s.h - b.r * 1.6) / (Math.hypot(dx, dz) + b.r), 0.02, 0.7); }
    this.blikX = naar(this.blikX, wx, dt, 0.07); this.blikY = naar(this.blikY, wy, dt, 0.07);
    l.ogen.forEach((q, i) => {
      const kant = i ? 1 : -1;
      q.appel.rotation.set(-this.blikY + o * 0.5, this.blikX - kant * 0.05, 0);
      q.pupil.scale.set(g.pu, g.pu, 1 + (g.pu - 1) * 0.02); q.iris.scale.set(0.92 + g.pu * 0.08, 0.92 + g.pu * 0.08, 1);
      q.glans.forEach((w) => (w.visible = !dicht && q.boven.rotation.x < -0.55));
      q.boven.rotation.x = naar(q.boven.rotation.x, dicht ? 0.45 : -1.15 + g.lb * 1.1, dt, 0.025); q.onder.rotation.x = naar(q.onder.rotation.x, dicht ? -0.3 : 1.05 - g.lo * 1.15, dt, 0.03);
      q.brauw.rotation.z = -kant * g.bh; q.brauw.position.y = g.bg * 0.6; q.brauw.rotation.x = o * 0.2;
    });
    // Lint en druppel
    if (!l.golf) return;
    l.golf(klem(g.li + gaap * 0.6, 0, 1), tijd * (1 + v)); l.tong.position.y = 0.03 + o * 0.03; l.tong.rotation.x = -o * 0.1;
    const kwijl = this.stand === "verlekkerd" && !rustig; this.druip = kwijl ? this.druip + dt * 1.5 : 0; const q = this.druip % 1; l.druppel.visible = kwijl && this.druip > 0.25;
    l.druppel.position.set(0.05, -0.12 - q * q * 0.85, 1.12); l.druppel.scale.setScalar(Math.min(1, q * 4) * (1 - q * 0.3));
  }
}
