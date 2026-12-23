// Samen spelen: elk toestel rekent zijn eigen beest uit en vertelt de rest wat het deed. Zo voelt sturen nooit traag.
// Eén toestel, de baas, beslist over bewoners, computerbeesten, de klok en wie wie opeet. Valt het weg, dan neemt het volgende over.
import { SOORTEN, KRACHT, maakDing } from "./soorten.js";
import { Spel, maakBeest } from "./spel.js";
import { rivalen, Rivaal } from "./rivalen.js";
import { SERVER } from "./adres.js";

const IDS = Object.keys(SOORTEN), NR = Object.fromEntries(IDS.map((id, i) => [id, i]));
const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;
const RITME = 1 / 12, STIL = 2500;
export const NAMEN = ["Kroket", "Wafel", "Praline", "Garnaal", "Rabarber", "Pompoen", "Speculaas", "Radijs", "Spruitje", "Mossel", "Kervel", "Tomaat", "Pannenkoek", "Soepkip", "Peperkoek", "Asperge", "Prei", "Komkommer", "Pudding", "Rozijn", "Wortel", "Beschuit", "Mosterd", "Augurk", "Kastanje", "Appelmoes", "Witloof", "Gehaktbal", "Croissant", "Boterham"];
export const kies = (l) => l[(Math.random() * l.length) | 0];
export const nieuweCode = () => { const a = new Uint8Array(10); crypto.getRandomValues(a); return [...a].map((v) => "abcdefghjkmnpqrstuvwxyz23456789"[v % 31]).join(""); };

export class Samen {
  // op: { lijst(), start(spel), status(tekst), fout(tekst) }
  constructor(code, naam, op) {
    this.code = code; this.naam = naam; this.op = op; this.nr = -1; this.leden = new Map(); this.spel = null; this.uit = []; this.dicht = false; this.poging = 0; this.wacht = 0; this.geschoven = new Map(); this.opNr = new Map();
    let id; try { id = sessionStorage.getItem("hap-samen"); if (!id) sessionStorage.setItem("hap-samen", (id = nieuweCode())); } catch { id = nieuweCode(); } this.id = id;
    this._zicht = () => { if (this.nr >= 0) this._stuur({ k: document.hidden ? "slaap" : "wakker" }); this.slaapt = document.hidden; };
    document.addEventListener("visibilitychange", this._zicht); this._bel();
  }
  _bel() {
    const ws = (this.ws = new WebSocket(`${SERVER}/kamer/${this.code}?id=${this.id}`));
    ws.onmessage = (e) => { if (this.ws === ws) this._bericht(e.data); };
    ws.onclose = (e) => { if (this.ws !== ws || this.dicht) return;
      if (e.code === 4001) return this.op.fout("Deze kamer zit vol: er spelen al zes beesten mee.");
      if (e.code === 4002) return this.op.fout("Je speelt al mee in een ander venster.");
      if (this.poging++ > 6) return this.op.fout("De verbinding lukt niet. Kijk of je internet hebt en probeer het opnieuw.");
      this.op.status("Verbinding zoeken…"); setTimeout(() => { if (!this.dicht) this._bel(); }, 400 * this.poging); };
  }
  sluit() { this.dicht = true; document.removeEventListener("visibilitychange", this._zicht); try { this.ws.close(); } catch { /* al dicht */ } if (this.spel) this.spel.net = null; }
  _stuur(o, naar) { if (this.ws.readyState === 1) this.ws.send((naar === undefined ? "" : `>${naar}|`) + JSON.stringify(o)); }

  // De baas is de laagste speler die wakker is. Tijdens een ronde telt alleen wie de ronde ook echt aan het spelen is.
  get baasNr() { const nu = performance.now(); let b = this.nr; for (const [nr, l] of this.leden) if (nr < b && !l.slaapt && (!this.loopt || (l.speelt && nu - l.gezien < STIL))) b = nr; return b; }
  get baas() { return this.nr >= 0 && this.baasNr === this.nr; }
  get loopt() { return this.spel && !this.spel.klaar; }
  lijst() { return [[this.nr, { naam: this.naam, ik: true }], ...this.leden].filter(([nr]) => nr >= 0).sort((a, b) => a[0] - b[0]).map(([nr, l]) => ({ nr, naam: l.naam || "…", ik: !!l.ik, baas: nr === this.baasNr })); }
  hernoem(naam) { this.naam = naam; this._stuur({ k: "lid", naam }); this.op.lijst(); }

  _bericht(t) {
    if (typeof t !== "string") return;
    if (t[0] === "!") {
      const m = JSON.parse(t.slice(1));
      if (m.nr !== undefined) { this.nr = m.nr; this.poging = 0; const oud = this.leden; this.leden = new Map(m.nrs.map((n) => [n, oud.get(n) || { gezien: performance.now() }])); this._stuur({ k: "lid", naam: this.naam, vraag: 1 }); this.op.status(""); this.op.lijst(); }
      else if (m.bij !== undefined) { this.leden.set(m.bij, { gezien: performance.now() }); this.op.lijst(); }
      else if (m.weg !== undefined) { const l = this.leden.get(m.weg); this.leden.delete(m.weg); this._vertrok(m.weg, l); this.op.lijst(); }
      return;
    }
    const i = t.indexOf("|"), van = +t.slice(0, i); let m; try { m = JSON.parse(t.slice(i + 1)); } catch { return; }
    let l = this.leden.get(van); if (!l) this.leden.set(van, (l = {})); l.gezien = performance.now();
    if (m.k === "s") { l.speelt = true; return this._stand(m, van); }
    if (m.k === "lid") {
      l.naam = String(m.naam).slice(0, 14); l.slaapt = false; if (m.vraag) l.speelt = false;
      if (l.naam === this.naam && van < this.nr) this.hernoem(kies(NAMEN.filter((n) => n !== this.naam && ![...this.leden.values()].some((q) => q.naam === n)))); // geen twee dezelfde namen
      if (m.vraag) this._stuur({ k: "lid", naam: this.naam }, van); this.op.lijst();
      const b = this.spel?.beesten.find((q) => q.nr === van); if (b) b.naam = l.naam;
      if (m.vraag && this.loopt && this.baas) { if (!b) this._erbij(van, l.naam, true); this._stuur({ ...this._alles(), mee: 1 }, van); }
    }
    else if (m.k === "slaap") l.slaapt = true; else if (m.k === "wakker") l.slaapt = false;
    else if (m.k === "start") this._begin(m);
    else if (m.k === "weer") { if (this.baas && !this.loopt) this.start(); }
    else if (m.k === "erbij") this._erbij(m.nr, m.naam);
  }

  // --- Een ronde beginnen ---
  start() {
    if (!this.baas) return this._stuur({ k: "weer" });
    const leden = this.lijst().map(({ nr, naam, ik }) => ({ nr, naam, kleur: nr, van: ik ? "ik" : "ver" })), zaad = (Math.random() * 1e9) | 0;
    const bots = Math.max(0, 4 - leden.length); // altijd minstens vier beesten in het dorp
    this.spel = new Spel(zaad, { spelers: [...leden, ...rivalen(bots, zaad, 10)], baas: true, straf: 5 });
    this._stuur({ ...this._alles() }); this._klaarzetten();
  }
  _alles() {
    const s = this.spel;
    return { k: "start", zaad: s.zaad, tijd: r2(s.tijd), bots: s.beesten.filter((b) => b.aard).length, b: s.beesten.map((b) => ({ nr: b.nr, naam: b.naam, x: r2(b.x), z: r2(b.z), koers: r2(b.koers), stap: b.stap, vol: r2(b.vol), punten: b.punten, gegeten: b.gegeten, happen: b.happen })),
      d: s.dingen.filter((d) => d.staat !== "weg" && d.staat !== "hap").map((d) => [d.nr, NR[d.s.id], r2(d.x), r2(d.z), r2(d.draai), r3(d.zaad)]) };
  }
  _begin(m) {
    const bots = Object.fromEntries(rivalen(3, m.zaad, 10).map((q) => [q.nr, q]));
    const s = (this.spel = new Spel(m.zaad, { baas: false, straf: 5, leeg: true, spelers: [{ nr: this.nr, van: "ik" }] }));
    s.tijd = m.tijd; s.finale = m.tijd >= 100;
    s.beesten = m.b.map((q) => { const b = maakBeest(q.nr, q.nr === this.nr ? "ik" : q.nr >= 10 ? "bot" : "ver", q.x, q.z, { ...q, ...(q.nr >= 10 ? bots[q.nr] : { kleur: q.nr }) }); b.x = q.x; b.z = q.z; b.r = 0.3 * 1.6 ** b.stap; return b; });
    s.beest = s.beesten.find((b) => b.nr === this.nr) || s.beesten[0];
    s.dingen = m.d.map(([nr, i, x, z, draai, zaad]) => maakDing(nr, SOORTEN[IDS[i]], x, z, draai, zaad));
    if (m.mee) s.beest.immuun = 3;
    this._klaarzetten();
  }
  _klaarzetten() {
    const s = this.spel; s.nr = (this.nr + 1) * 1e6 + ((Math.random() * 9e5) | 0); s.net = this; this.uit = []; this.geschoven.clear(); this.opNr = new Map(s.dingen.map((d) => [d.nr, d])); this.wacht = 0;
    for (const l of this.leden.values()) { l.gezien = performance.now(); l.speelt = true; }
    this.op.start(s);
  }
  _erbij(nr, naam, meld) {
    const s = this.spel; if (!s || s.beesten.some((b) => b.nr === nr)) return;
    const b = maakBeest(nr, nr === this.nr ? "ik" : "ver", s.t.tussen(-18, 18), s.t.tussen(-14, 18), { naam, kleur: nr, immuun: 3 }); s.beesten.push(b); this.op.erbij?.(b, s); if (meld) this._stuur({ k: "erbij", nr, naam });
  }
  // Iemand valt weg: de computer neemt het beest over, tot die speler terugkomt.
  _vertrok(nr, l) { const b = this.spel?.beesten.find((q) => q.nr === nr); if (b && this.loopt) { b.van = "bot"; b.brein = new Rivaal("bibber", nr + 3); b.naam = `${l?.naam || b.naam} (computer)`; b.naar = null; if (b.staat !== "vrij") { b.staat = "vrij"; b.y = 0; } } }

  // --- Wat het spel ons vertelt ---
  hap(d, b) { this.uit.push(["h", d.nr, b.nr]); }
  gelegd(d) { this.opNr.set(d.nr, d); const l = ["l", d.nr, NR[d.s.id], r2(d.x), r2(d.z), r2(d.draai), r3(d.zaad)]; if (d.staat === "vlucht") l.push(r2(d.y), r2(d.vx), r2(d.vz), r2(d.vy), d.uit?.nr); this.uit.push(l); }
  schoof(d) { this.geschoven.set(d.nr, d); }
  snap(a, b) { this.uit.push(["o", a.nr, b.nr]); }

  // Elke beeldstap; twaalf keer per seconde vertrekt er een bericht.
  tik(dt) {
    const s = this.spel; if (!s || this.nr < 0) return; const baas = this.baas;
    if (baas !== s.baas) { s.baas = baas; for (const b of s.beesten) if (b.van === "bot") b.naar = null; }
    this.wacht -= dt; if (this.wacht > 0 || (s.klaar && this.slot)) return; this.wacht = RITME; this.slot = s.klaar;
    const o = { k: "s", b: s.beesten.filter((b) => s.hier(b)).map((b) => [b.nr, r2(b.x), r2(b.z), r2(b.koers), r2(b.vx), r2(b.vz), b.stap, r2(b.vol), b.punten, r2(b.bek), b.staat === "vrij" ? 0 : b.staat === "weg" ? 1 : 2, r2(b.y), r2(b.immuun), b.happen, b.kracht ? KRACHT.indexOf(b.kracht) + 1 : 0, r2(b.krachtT)]) };
    for (const d of this.geschoven.values()) this.uit.push(["v", d.nr, r2(d.x), r2(d.z), r2(d.rx || 0), r2(d.rz || 0)]); this.geschoven.clear();
    if (this.uit.length) { o.e = this.uit; this.uit = []; }
    if (baas) { o.t = r3(s.tijd);
      if ((this.tel = (this.tel || 0) + 1) % 3 === 0) { const m = []; for (const d of s.dingen) if (d.s.gedrag && d.staat === "vrij" && (d.gaat || d.boos > 0 || d.liep)) { d.liep = d.gaat; m.push(d.nr, r2(d.x), r2(d.z), r2(d.draai), (d.gaat ? 1 : 0) + (d.bang ? 2 : 0)); } if (m.length) o.m = m; } }
    this._stuur(o);
  }

  // --- Wat de anderen ons vertellen ---
  _stand(m, van) {
    const s = this.spel; if (!s) return; const wie = (nr) => s.beesten.find((b) => b.nr === nr);
    if (m.t !== undefined && !this.baas && van === this.baasNr) { const v = m.t + 0.04 - s.tijd; s.tijd += Math.abs(v) > 0.8 ? v : v * 0.1; }
    for (const [nr, x, z, koers, vx, vz, stap, vol, punten, bek, staat, y, immuun, happen, kracht, krachtT] of m.b || []) {
      let b = wie(nr); if (!b) { if (nr < 10) this._erbij(nr, this.leden.get(nr)?.naam || ""); b = wie(nr); if (!b) continue; }
      if (b.van === "bot" && nr < 10 && nr === van) { b.van = "ver"; b.brein = null; b.naam = this.leden.get(nr)?.naam || b.naam; } // de speler is terug
      if (s.hier(b)) continue;
      b.naar = { x, z, y, koers, bek }; b.vx = vx; b.vz = vz; b.vol = vol; b.punten = punten; b.happen = happen; { const w = KRACHT[kracht - 1] || null; if (w && w !== b.kracht) s._meld("kracht", { b, id: w }); b.kracht = w; b.krachtT = krachtT || 0; } if (!(b.snapT > s.tijd - 0.8)) b.immuun = immuun;
      if (stap > b.stap) { b.stap = stap; s._meld("groei", { b, stap }); } else b.stap = stap;
      if (staat === 1) { if (b.staat === "vrij") b.staat = "weg"; } else if (staat === 2) { if (b.staat !== "vlucht") { b.staat = "vlucht"; b.t = 0; b.r = 0.3 * 1.6 ** stap; const uit = b.door || b; b.x = uit.x; b.z = uit.z; b.door = null; s._meld("spuugBeest", { b, uit }); } b.t = Math.min(1, (b.t || 0) + 0.1); }
      else if (b.staat !== "vrij" && !(b.snapT > s.tijd - 0.8)) { b.staat = "vrij"; b.door = null; s._meld("land", { b }); }
    }
    for (const e of m.e || []) {
      if (e[0] === "h") { const d = this.opNr.get(e[1]), b = wie(e[2]); if (d && b && d.staat === "vrij") s.begin(d, b); }
      else if (e[0] === "l") { const [, nr, i, x, z, draai, zaad, y, vx, vz, vy, uit] = e; if (this.opNr.has(nr)) continue; const d = maakDing(nr, SOORTEN[IDS[i]], x, z, draai, zaad, { y: y || 0 }); if (vx !== undefined) Object.assign(d, { staat: "vlucht", vx, vz, vy, wacht: 0.3, immuun: 6, uit: wie(uit) }); s.dingen.push(d); this.opNr.set(nr, d); }
      else if (e[0] === "v") { const d = this.opNr.get(e[1]); if (d && d.staat === "vrij") { d.x = e[2]; d.z = e[3]; if (e[4] || e[5]) { d.rx = e[4]; d.rz = e[5]; } } }
      else if (e[0] === "o" && van !== this.nr) { const a = wie(e[1]), b = wie(e[2]); if (a && b) { if (b.staat !== "vrij") b.staat = "vrij"; s.snap(a, b); b.snapT = s.tijd; } }
    }
    if (m.m && !this.baas) for (let i = 0; i < m.m.length; i += 5) { const d = this.opNr.get(m.m[i]); if (!d || d.staat !== "vrij") continue; d.naar = [m.m[i + 1], m.m[i + 2], m.m[i + 3]]; d.gaat = !!(m.m[i + 4] & 1); d.bang = m.m[i + 4] & 2; }
  }
}
