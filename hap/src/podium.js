// De apotheose: je beest klimt op het marktplein en praat, met een taalmodel dat alleen leerde van wat het at.
import * as THREE from "three";
import { SOORTEN, maakDing } from "./soorten.js";
import { Taalmodel, dieet, titel } from "./taal.js";
import { kleed } from "./tooi.js";
const klem = THREE.MathUtils.clamp, PX = 0, PZ = 12;

export class Podium {
  constructor(beeld, geluid, ballon, iris, over, meld) {
    over.onclick = () => this.sla();
    Object.assign(this, { beeld, geluid, ballon, iris, over, meld, bezig: false });
    const g = (this.groep = new THREE.Group()), hout = new THREE.MeshLambertMaterial({ color: "#a8683c" }), rood = new THREE.MeshLambertMaterial({ color: "#cf4530" }), room = new THREE.MeshLambertMaterial({ color: "#fbf0d8" }), M = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); };
    M(new THREE.CylinderGeometry(1.75, 1.8, 0.36, 40), hout, 0, 0.18, 0); M(new THREE.CylinderGeometry(1.83, 1.83, 0.07, 40), room, 0, 0.36, 0);
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, v = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.26, 3).rotateX(Math.PI).scale(1, 1, 0.12), i % 2 ? rood : room); v.position.set(Math.sin(a) * 1.82, 0.22, Math.cos(a) * 1.82); v.rotation.y = a; g.add(v); }
    g.visible = false; beeld.sc.add(g);
  }
  stop() { this.bezig = false; this.knop(false); this.ballon.hidden = true; this.groep.visible = false; this.iris.className = ""; }
  start(spel) {
    this.spel = spel; this.bezig = true; this.t = 0; this.fase = "dicht"; this.publiek = []; this.nr = -1; this.lach = 0; this.klaar = false;
    this.dieet = dieet(spel.gegeten, SOORTEN); this.titel = titel(this.dieet); this.spreuken = [];
    this.leer = () => { this.leer = null; if (!this.dieet.length || this.kort === "stil") return; const m = new Taalmodel(this.dieet, spel.beest.geheimen || []); this.spreuken = m.kies(3); const i = this.spreuken.findIndex((q) => q.geheim); if (i >= 0) this.spreuken.push(...this.spreuken.splice(i, 1)); if (this.kort) this.spreuken = i >= 0 ? this.spreuken.slice(-1) : this.spreuken.slice(0, 1); }; // een geheim komt als laatste
    setTimeout(() => { if (this.spel === spel) this.leer?.(); }, 60);
  }
  _opbouw() {
    this.leer?.();
    const s = this.spel, b = s.beest, w = this.beeld; const r = 1.35 + b.stap * 0.13; this.r = r;
    s.dingen = s.dingen.filter((d) => d.s.stap > 4 && Math.hypot(d.x - PX, d.z - PZ) > r * 3.2 + d.s.rad && !(d.z > PZ && Math.abs(d.x) < 16 && d.z < PZ + 26));
    Object.assign(b, { x: PX, z: PZ, y: r * 0.38, r, koers: 0, vx: 0, vz: 0, staat: "vrij", immuun: 0, bek: 0, smal: 0.88 });
    this.groep.visible = true; this.groep.position.set(PX, 0, PZ); this.groep.scale.setScalar(r);
    // Publiek in een halve kring. De andere beesten kijken mee vanaf de zijkant.
    const t = s.t; for (let i = 0; i < 64; i++) { const rij = i % 4, a = -2.1 + (4.2 * ((i * 0.618) % 1)) + t.tussen(-0.04, 0.04), v = r * 2.1 + 0.25 + rij * 0.95 + t.tussen(0, 0.3), d = maakDing(-1 - i, SOORTEN.mens, PX + Math.sin(a) * v, PZ + Math.cos(a) * v * 0.92, 0, t.r()); d.draai = Math.atan2(PX - d.x, PZ - d.z); this.publiek.push(d); s.dingen.push(d); }
    s.beesten.filter((o) => o !== b).forEach((o, i) => { const a = [2.15, -2.15, 2.75, -2.75, 3.14][i % 5], v = r * 2.75; Object.assign(o, { x: PX + Math.sin(a) * v, z: PZ + Math.cos(a) * v, y: 0, r: r * 0.55, vx: 0, vz: 0, staat: "vrij", immuun: 0, bek: 0 }); o.koers = Math.atan2(PX - o.x, PZ - o.z); });
    w.kx = PX; w.kz = PZ; w.kijkV = r * 7; w.eind = 1; w.beest.vk = null; w.schuif = [0, 0.12]; w.kruimels.length = 0;
    if (this.dieet.length) kleed(w.beest, this.dieet[0].id, (this.dieet[1] || this.dieet[0]).id, 0.92);
    w.beest.spring();
  }
  _zeg(i) { const q = this.spreuken[i]; this.nr = i; this.fase = "praat"; this.woord = 0; this.wacht = 0.12; this.woorden = q.tekst.split(" "); this.ballon.replaceChildren(...this.woorden.map((w) => { const s = document.createElement("span"); s.textContent = w + " "; return s; })); this.ballon.hidden = false; this.ballon.classList.remove("in"); void this.ballon.offsetWidth; this.ballon.classList.add("in"); this.meld(q.tekst); this.beeld.eind = 2; }
  // Meteen naar de uitslag.
  sla() { if (!this.bezig || this.klaar) return; if (this.fase === "dicht") { this._opbouw(); this.iris.className = ""; } this._uit(); }
  // Tikken of Enter: eerst de zin afmaken, dan naar de volgende.
  verder() { if (this.fase === "praat") { for (const s of this.ballon.children) s.className = "op"; this.woord = this.woorden.length; this.wacht = 0; } else if (this.fase === "reactie") this.wacht = 0; }
  tik(dt) {
    if (!this.bezig) return; this.t += dt; const w = this.beeld, g = this.geluid, spel = this.spel;
    if (this.fase === "dicht") { if (this.t > 0.85) this.iris.className = "dicht"; if (this.t > 1.25) { this._opbouw(); this.iris.className = "open"; this.knop(true); this.fase = "aan"; this.wacht = 1.15; g.fanfare(); this.applaus = this.gevraagd?.() === this.dieet[0]?.id && !!this.dieet.length; if (this.applaus) { for (const k of [0, 1]) setTimeout(() => { if (this.bezig) { w.confetti(PX + (k ? 1 : -1) * this.r, this.r * 3, PZ, this.r); g.lach(); } }, 350 + k * 450); } } }
    else if (this.fase === "aan") { this.lach = this.applaus ? 1 : 0.6; if ((this.wacht -= dt) <= 0) { if (this.spreuken.length) this._zeg(0); else this._uit(); } }
    else if (this.fase === "praat") {
      if ((this.wacht -= dt) <= 0) {
        if (this.woord < this.woorden.length) { const q = this.woorden[this.woord]; this.ballon.children[this.woord++].className = "op"; this.wacht = 0.09 + q.length * 0.028 + (/[.,!?:]$/.test(q) ? 0.18 : 0); w.beest.praat = 0.5 + Math.random() * 0.5; g.brabbel(this.r, q, spel.beest.stap); }
        else { const geheim = this.spreuken[this.nr].geheim; this.fase = "reactie"; this.wacht = geheim ? 2.3 : 1.5; this.stil = geheim; this.lach = geheim ? 0 : 1; w.eind = 1; if (geheim) g.kuch(); else { g.lach(); w.confetti(PX, this.r * 3.1, PZ - this.r, this.r); } for (let i = 0; i < 2; i++) { const d = this.publiek[(Math.random() * this.publiek.length) | 0]; if (d) setTimeout(() => { if (this.bezig) { w.flits(d.x, d.s.h * 0.9, d.z, 0.9); g.klik(); } }, 200 + i * 450); } }
      }
    } else if (this.fase === "reactie") { if ((this.wacht -= dt) <= 0) { if (this.nr + 1 < this.spreuken.length) this._zeg(this.nr + 1); else this._uit(); } }
    this.lach = Math.max(this.fase === "aan" ? 0.6 : 0, this.lach - dt * 0.45);
    const kalm = w.rustig ? 0.25 : 1; for (const d of this.publiek) { d.y = Math.abs(Math.sin(w.klok * (7 + d.zaad * 3) + d.zaad * 20)) * d.s.h * 0.32 * this.lach * kalm; }
    // Waar staat het beest in beeld: laag als het praat, naast of boven het blad als de uitslag er is.
    const breed = w.cam.aspect > 1.15, uit = this.klaar; const [x, y] = uit ? (breed ? [0.42, 0] : [0, -0.36]) : [0, breed ? 0.2 : 0.1], f = 1 - Math.exp(-dt / 0.28); if (w.schuif) { w.schuif[0] += (x - w.schuif[0]) * f; w.schuif[1] += (y - w.schuif[1]) * f; }
  }
  knop(aan) { this.over.hidden = !aan; }
  _uit() { this.knop(false); this.fase = "uit"; this.klaar = true; this.ballon.hidden = true; this.beeld.eind = 1; this.lach = 1; this.af?.(); }
}
