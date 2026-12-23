// De spelregels: bewegen, happen, groeien. Geen beeld, geen geluid. Wat er gebeurt, komt in `gebeurd`.
import { SOORTEN, AANVULLING, KRACHT, maakDing } from "./soorten.js";
import { opWeg, opIjs, soortVan } from "./ronde.js";
import { legDorpAan, STARTPLEKKEN, GRENS, VAART, GROND } from "./dorp.js";
import { toeval } from "./toeval.js";
import { telt, mijdt, voorbij } from "./levels.js";

export const RONDE = 120;
export const FINALE = 20;
export const LAATSTE_STAP = 8;
// Elke sprong maakt het beest 1,6 keer zo groot: van een grapefruit tot een half voetbalveld hoog.
export const STRAAL = Array.from({ length: LAATSTE_STAP + 2 }, (_, i) => 0.3 * 1.6 ** i);
// Hoeveel volle happen er nodig zijn voor de volgende sprong.
const NODIG = [6, 15, 26, 38, 50, 46, 48, 42, 1e9];
// Rond deze seconde hoort een gemiddelde speler te springen. Wie achterloopt, groeit ongemerkt wat sneller.
const SCHEMA = [4, 12, 22, 34, 48, 64, 81, 99, 1e9];
// Hoe ver je kijkt, in stralen van het beest. Klein beest, grote wereld; groot beest, vol beeld.
export const blik = (stap) => 9 - 0.48 * stap;

// Wat je opzij kunt duwen als het nog te groot is om te eten.
// Wat er vandaag extra te vinden is, per maat.
const EXTRA = { markt: { 1: "kip" }, kermis: { 1: "suikerspin", 2: "ballonnen", 4: "botsauto" }, koers: { 1: "drinkbus" }, regen: { 1: "kikker", 2: "paraplu" }, nacht: { 2: "lampion" }, winter: { 0: "peperkoek", 1: "kerstbal", 2: "cadeau", 3: "sneeuwpop", 4: "kerstboom" }, stoet: { 0: "snoep" } };
const LOS = new Set(["kerstbal", "cadeau", "sneeuwpop", "kerstboom", "suikerspin", "kaas", "kikker", "kip", "drinkbus", "ballonnen", "paraplu", "lampion", "botsauto", "puntzak", "glas", "bal", "stoel", "krat", "bloembak", "bord", "bank", "tafel", "fiets", "vuilnisbak", "hooibaal", "duif", "gans", "mens", "koe", "parasol", "auto", "kraam", "camion", "boompje"]);

const opVerharding = (x, z) => GROND.some((g) => g.soort !== "water" && g.soort !== "aarde" && g.soort !== "sport" && Math.abs(x - g.x) < g.b / 2 && Math.abs(z - g.z) < g.d / 2);

const klem = (v, a, b) => Math.max(a, Math.min(b, v));

// Een beest is een mens op dit toestel ("ik"), een mens elders ("ver") of de computer ("bot"). Voor de regels maakt dat niets uit.
export function maakBeest(nr, van, x, z, extra) {
  return { nr, van, naam: "", x, z, y: 0, vx: 0, vz: 0, koers: 0, stap: 0, r: STRAAL[0], bek: 0, smal: 0.88, klem: 0, tempo: 0, ox: x, oz: z,
    vol: 0, punten: 0, happen: 0, reeks: 0, besteReeks: 0, sindsHap: 9, gegeten: {}, grootste: null, doel: null,
    staat: "vrij", weg: 0, door: null, immuun: 0, adem: 1, kracht: null, krachtT: 0, geheimen: [], gesnapt: 0, snapte: 0, snapT: -99, stuur: { x: 0, z: 0 }, _vul: 0, _bonk: 0, ...extra };
}

export class Spel {
  // spelers: [{ nr, van, naam, aard }]. Zonder lijst speel je alleen, zoals in de oefenrondes.
  constructor(zaad = 1, { spelers = [{ nr: 0, van: "ik" }], baas = true, straf = 2, leeg = false, level = null } = {}) {
    this.level = level; this.duur = level?.duur ?? RONDE; this.slot = level ? level.slot || 0 : FINALE; // een level heeft zijn eigen klok en doel
    this.zaad = zaad; this.ronde = soortVan(zaad);
    this.t = toeval(zaad);
    this.baas = baas; // één toestel beslist over bewoners, computerbeesten en wie wie opeet
    this.straf = straf; // zo lang zit je in een buik
    this.net = null; // wat de anderen moeten weten, als er samen gespeeld wordt
    this.tijd = 0;
    this.finale = false;
    this.klaar = false;
    this.gebeurd = [];
    this.kijk = { hw: 1.2, hn: 1.35, hz: 0.95 }; // zichtbaar deel in stralen van de blik; het beeld past dit aan
    this.nr = 0;
    this.dingen = leeg ? [] : legDorpAan(this.t, this.ronde);
    for (const d of this.dingen) d.nr = this.nr++;
    // Iedereen begint op het plein, zo ver mogelijk uit elkaar.
    const over = STARTPLEKKEN.filter(([x, z]) => !this.dingen.some((d) => (d.s.id === "reus" || d.s.id === "wagen" || d.s.id === "muzikant") && Math.hypot(d.x - x, d.z - z) < 4)), eerste = this.t.kies(over), plek = [];
    for (let i = 0; i < spelers.length; i++) {
      const p = i ? over.reduce((a, q) => (plek.reduce((m, o) => Math.min(m, Math.hypot(o[0] - q[0], o[1] - q[1])), 99) > plek.reduce((m, o) => Math.min(m, Math.hypot(o[0] - a[0], o[1] - a[1])), 99) ? q : a)) : eerste;
      over.splice(over.indexOf(p), 1); plek.push(p);
    }
    this.beesten = spelers.map((q, i) => maakBeest(q.nr, q.van, ...plek[i], q));
    this.beest = this.beesten.find((b) => b.van === "ik") || this.beesten[0];
    if (level) for (const b of this.beesten) { b.stap = b.van === "ik" ? level.start : level.mstart ?? level.start; b.r = STRAAL[b.stap]; }
    if (!leeg) for (const b of this.beesten) this._welkom(b);
    if (level?.strooi && !leeg) this._strooiRond(level.strooi);
  }

  kanVan(b) { return Math.min(LAATSTE_STAP, b.stap + (this.finale ? 1 : 0)); }
  zichtVan(b) { return STRAAL[b.stap] * blik(b.stap); }
  get kan() { return this.kanVan(this.beest); }
  get zicht() { return this.zichtVan(this.beest); }
  // Alles over jouw eigen beest, voor beeld, geluid en scherm.
  get vol() { return this.beest.vol; }
  get punten() { return this.beest.punten; }
  get happen() { return this.beest.happen; }
  get besteReeks() { return this.beest.besteReeks; }
  get gegeten() { return this.beest.gegeten; }
  get grootste() { return this.beest.grootste; }
  get doel() { return this.beest.doel; }
  get sindsHap() { return this.beest.sindsHap; }
  door(b) { return { beest: b, doel: b.doel, vol: b.vol, kan: this.kanVan(b), zicht: this.zichtVan(b) }; }
  hier(b) { return b.van === "ik" || (b.van === "bot" && this.baas); } // rekent dit toestel voor dit beest?
  stand() { return [...this.beesten].sort((a, b) => b.punten - a.punten || a.nr - b.nr); }

  _meld(wat, extra) { this.gebeurd.push({ wat, b: this.beest, ...extra }); }

  // De eerste seconde: vlak voor het beest ligt een spoor van frietjes.
  _welkom(b) {
    this.dingen = this.dingen.filter((d) => !((d.s.id === "parasol" || d.s.id === "boom") && Math.hypot(d.x - b.x, d.z - b.z) < 3.4) && ((d.s.stap > 2 && d.s.gedrag !== "mens") || Math.hypot(d.x - b.x, d.z - b.z) > (d.s.gedrag === "mens" ? 3.8 : d.s.stap ? 1.3 : 0.7))); // geen benen in het eerste beeld
    if (b.stap) this.dingen = this.dingen.filter((d) => d.s.stap > b.stap || d.s.stap > 5 || Math.hypot(d.x - b.x, d.z - b.z) > b.r + d.s.rad);
    const a = this.t.tussen(-1.15, 1.15); // half naar de speler toe: je ziet meteen een gezicht
    b.koers = a;
    const spoor = [["friet", "koek"], ["bal", "glas"], ["krat", "stoel"]][b.stap] || []; // wie groter begint, heeft geen kruimels nodig
    for (let i = 0; i < (spoor.length && b.stap ? 5 : spoor.length && 9); i++) {
      const w = a + i * 0.13, d = (0.75 + i * 0.36) * (b.stap ? 1.25 * 1.6 ** b.stap : 1);
      this._leg(spoor[i === (b.stap ? 4 : 8) ? 1 : 0], b.x + Math.sin(w) * d, b.z + Math.cos(w) * d);
    }
  }

  _strooiRond({ ids, n, straal }) {
    const t = this.t; for (let i = 0, k = 0; i < n && k < n * 6; k++) { const w = t.tussen(0, 6.28), v = straal * Math.sqrt(t.r()), x = this.beest.x + Math.sin(w) * v, z = this.beest.z + Math.cos(w) * v; if (Math.hypot(x - this.beest.x, z - this.beest.z) < 2.5 || this._bezet(x, z, 0.3)) continue; this._leg(ids[i++ % ids.length], x, z); }
  }

  _leg(id, x, z, extra) {
    const d = maakDing(this.nr++, SOORTEN[id], x, z, this.t.tussen(0, 6.28), this.t.r(), extra);
    this.dingen.push(d); this.net?.gelegd(d);
    return d;
  }

  // stuur: {x, z} met lengte 0 tot 1, voor het beest op dit toestel
  stapje(dt, stuur) {
    if (this.klaar) return;
    this.tijd += dt;
    if (!this.finale && this.slot && this.tijd >= this.duur - this.slot) { this.finale = true; this._meld("finale"); }
    if (this.tijd >= this.duur || (this.level && voorbij(this))) { this.klaar = true; this._meld("einde"); return; }
    this.beest.stuur = stuur;
    for (const b of this.beesten) {
      if (b.van === "bot" && this.baas) b.stuur = b.brein ? b.brein.kies(this, b, dt) : { x: 0, z: 0 };
      if (this.hier(b)) this._beweeg(b, dt); else this._volg(b, dt);
    }
    this._leef(dt);
    if (this.baas) this._bezorg(dt);
    for (const b of this.beesten) if (this.hier(b) && b.staat === "vrij") this._hap(b, dt);
    if (this.net) this._slikAnder(dt);
    if (this.beesten.length > 1) this._elkaar();
    for (const b of this.beesten) {
      if (!this.hier(b)) continue;
      b.tempo += (Math.hypot(b.x - b.ox, b.z - b.oz) / dt - b.tempo) * (1 - Math.exp(-dt / 0.15));
      b.ox = b.x; b.oz = b.z;
      b.sindsHap += dt;
      if (b.reeks && b.sindsHap > 1.15) b.reeks = 0;
      b._vul -= dt;
      if (b._vul <= 0 && b.staat === "vrij") { b._vul = b.van === "bot" ? 0.3 : 0.12; this._vulAan(b); }
    }
    // Opruimen: opgegeten, of zo klein dat niemand het nog ziet.
    this._veeg = (this._veeg || 0) - dt; if (this._veeg > 0) return; this._veeg = 0.2;
    const laagst = Math.min(...this.beesten.map((b) => b.stap)) - 4;
    let n = 0;
    for (const d of this.dingen) if (d.staat !== "weg" && (d.s.stap >= laagst || d.s.kracht || telt(this.level, d.s.id))) this.dingen[n++] = d;
    this.dingen.length = n;
  }

  // Een beest elders: tussen twee berichten in gewoon verder laten lopen.
  _volg(b, dt) {
    if (b.staat === "weg") { b.weg = Math.max(0, b.weg - dt); if (b.door) { b.x = b.door.x; b.z = b.door.z; } return; }
    if (b.naar) {
      b.naar.x += b.vx * dt; b.naar.z += b.vz * dt;
      const ver = Math.hypot(b.naar.x - b.x, b.naar.z - b.z), f = ver > this.zichtVan(b) * 1.5 ? 1 : 1 - Math.exp(-dt / 0.09);
      b.x += (b.naar.x - b.x) * f; b.z += (b.naar.z - b.z) * f; b.y += (b.naar.y - b.y) * f;
      let dh = b.naar.koers - b.koers; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); b.koers += dh * (1 - Math.exp(-dt / 0.06));
      b.bek += (b.naar.bek - b.bek) * (1 - Math.exp(-dt / 0.05));
    }
    b.immuun = Math.max(0, b.immuun - dt); b.krachtT = Math.max(0, b.krachtT - dt); if (!b.krachtT) b.kracht = null;
    b.r += (STRAAL[b.stap] - b.r) * (1 - Math.exp(-dt / 0.12));
  }

  _beweeg(b, dt) {
    if (b.staat !== "vrij") return this._uitBuik(b, dt);
    b.immuun = Math.max(0, b.immuun - dt);
    if (b.kracht && (b.krachtT -= dt) <= 0) this._uitgewerkt(b);
    // Bewegen: meteen reageren, met een beetje gewicht dat meegroeit.
    const zicht = this.zichtVan(b), stuur = b.stuur;
    let top = zicht * (0.98 - 0.045 * b.stap) * (this.finale ? 1.15 : 1) * (b.kracht === "koffie" ? 1.5 : 1);
    // Zit er een grotere achter je aan? Dan geeft de schrik je even vleugels. Lang duurt dat niet.
    const jager = this._jager(b);
    if (jager && b.adem > 0) { b.adem -= dt / 2.6; top = Math.max(top, this.zichtVan(jager) * (0.98 - 0.045 * jager.stap) * 1.02); } else if (!jager) b.adem = Math.min(1, b.adem + dt / 6);
    b.jager = jager;
    const traag = (0.085 + 0.011 * b.stap) * (this.ronde === "winter" && b.stap < 7 && opIjs(b.x, b.z) ? 5 : 1); // op ijs glijd je door
    const f = 1 - Math.exp(-dt / traag);
    const m = Math.min(1, Math.hypot(stuur.x, stuur.z));
    b.vx += (stuur.x * top - b.vx) * f;
    b.vz += (stuur.z * top - b.vz) * f;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    if (m > 0.05) {
      const wil = Math.atan2(stuur.x, stuur.z);
      let dh = wil - b.koers;
      dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      b.koers += dh * (1 - Math.exp(-dt / 0.07));
    }
    const rand = GRENS - b.r * 0.6;
    b.x = klem(b.x, -rand, rand);
    b.z = klem(b.z, -rand, rand);
    b.r += (STRAAL[b.stap] - b.r) * (1 - Math.exp(-dt / 0.12));
    b._bonk -= dt;
    // Klem tussen twee gevels? Dan maakt het beest zich smal en wurmt het zich erdoor.
    const klemvast = m > 0.5 && b.tempo < zicht * 0.2; // tempo = hoe ver het echt vooruitkomt
    b.klem = klemvast ? (b.klem || 0) + dt : Math.max(0, (b.klem || 0) - dt * 0.3);
    if (b.klem > 1.2) b.klem = 1.2;
    b.smal = 0.88 - 0.42 * klem((b.klem - 0.25) / 0.5, 0, 1);
    b._top = top;
  }

  // --- Krachthapjes ---
  // Een gistbol maakt je echt een maat groter, zolang het duurt. Al de rest van het spel hoeft dat niet te weten.
  _kracht(b, id) {
    if (b.kracht) this._uitgewerkt(b, id);
    if (id === "gistbol" && b.stap >= LAATSTE_STAP) id = "magneet";
    b.kracht = id; b.krachtT = SOORTEN[id].kracht; this._meld("kracht", { b, id }); if (id === "gistbol") b.stap++;
  }
  _uitgewerkt(b, na) { if (b.kracht === "gistbol") b.stap = Math.max(0, b.stap - 1); this._meld("op", { b, id: b.kracht, na }); b.kracht = null; b.krachtT = 0; }
  // Om de elf tot zestien tellen valt er een uit de lucht, in de buurt van iemand die speelt: wie achterstaat, het vaakst.
  _bezorg(dt) {
    const eigen = this.level?.kracht; if (eigen === false) return;
    this._post = (this._post ?? (eigen ? 1.5 : 8)) - dt; if (this._post > 0 || this.tijd > this.duur - 6 || !this.dingen.length) return;
    this._post = 1; const t = this.t, wie = this.beesten.filter((b) => b.van !== "bot" && b.staat === "vrij"); if (!wie.length || this.dingen.reduce((n, d) => n + (d.s.kracht && d.staat === "vrij" ? 1 : 0), 0) > 1 + wie.length) return;
    const b = t.kans(0.5) ? wie.reduce((a, q) => (q.punten < a.punten ? q : a)) : t.kies(wie), z = this.zichtVan(b);
    for (let i = 0; i < 12; i++) {
      const w = t.tussen(0, 6.28), ver = z * t.tussen(0.45, 0.62), x = b.x + Math.sin(w) * ver, zz = b.z + Math.cos(w) * ver;
      if (Math.abs(x) > GRENS - 6 || Math.abs(zz) > GRENS - 6 || this._muur(x, zz, b) || this._inHuis(x, zz, b.r)) continue;
      this._leg(t.kies(eigen ? eigen.wat : b.stap >= LAATSTE_STAP ? KRACHT.slice(0, 2) : KRACHT), x, zz); this._post = (eigen ? eigen.elke : t.tussen(11, 16)) / Math.sqrt(wie.length); return;
    }
  }

  // De dichtste grotere die op je afkomt.
  _jager(b) {
    let best = null, kort = 1e9;
    for (const o of this.beesten) {
      if (o === b || o.staat !== "vrij" || o.stap <= b.stap || b.immuun > 0) continue;
      const dx = b.x - o.x, dz = b.z - o.z, a = Math.hypot(dx, dz);
      if (a < o.r * 4.5 && a < kort && dx * Math.sin(o.koers) + dz * Math.cos(o.koers) > 0) { kort = a; best = o; }
    }
    return best;
  }

  // --- Beesten onder elkaar: wie groter is, eet wie kleiner is ---
  // Mag a nu b opeten? Dezelfde regel voor het spel en voor wat je op het scherm ziet.
  magEten(a, b) { return a.stap > b.stap && a.staat === "vrij" && b.staat === "vrij" && a.immuun <= 0 && b.immuun <= 0; }

  _elkaar() {
    for (const a of this.beesten) for (const b of this.beesten) {
      if (a === b || a.staat !== "vrij" || b.staat !== "vrij") continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1e-6;
      if (this.magEten(a, b)) {
        const voor = (dx * Math.sin(a.koers) + dz * Math.cos(a.koers)) / d;
        if (d < a.r * 1.5 && this.hier(a)) a.bek = Math.max(a.bek, 0.9);
        if (a.van === "bot" && b.van !== "bot" && this.tijd - b.snapT < 16) continue; // de computer pakt je geen twee keer na elkaar
        if (this.baas && voor > 0.15 && d < a.r * 1.12 + b.r * 0.25) { this.snap(a, b); this.net?.snap(a, b); continue; }
      }
      // Even groot, of nog even onschendbaar: botsen en wegduwen. Elk toestel duwt zijn eigen beest.
      const ruim = (a.r + b.r) * 0.86;
      if (d < ruim && this.hier(b) && a.stap >= b.stap) {
        const nx = dx / d, nz = dz / d, diep = ruim - d; b.x += nx * diep; b.z += nz * diep;
        const v = b.vx * nx + b.vz * nz, w = a.vx * nx + a.vz * nz; if (w > v) { b.vx += nx * (w - v) * 0.9; b.vz += nz * (w - v) * 0.9; }
        if (b._bonk <= 0 && w - v > this.zichtVan(b) * 0.25) { b._bonk = 0.5; this._meld("bonk", { b, kracht: 1 }); }
      }
    }
  }

  // Gesnapt: het kleine beest zit in de buik van het grote, en komt er na een paar tellen weer uit.
  snap(a, b) {
    if (b.staat !== "vrij") return;
    const buit = Math.round(b.punten * 0.25);
    b.staat = "weg"; b.weg = b.van === "bot" ? 3 : this.straf; b.door = a; b.snapT = this.tijd; b.gesnapt++; a.snapte++; b.vx = b.vz = 0; b.reeks = 0; if (b.kracht) { if (this.hier(b)) this._uitgewerkt(b); else b.kracht = null; }
    if (this.hier(b)) { b.punten -= buit; b.stap = Math.max(0, b.stap - 1); b.vol = 0; }
    if (this.hier(a)) {
      a.punten += buit + 50; a.sindsHap = 0;
      for (const [id, n] of Object.entries(b.gegeten)) a.gegeten[id] = (a.gegeten[id] || 0) + Math.ceil(n / 4); // wat zij aten, zit nu ook in jou
      this._vulMet(a, 0.34);
    }
    this._meld("snap", { b: a, prooi: b });
  }

  _uitBuik(b, dt) {
    if (b.staat === "weg") {
      b.weg -= dt; const a = b.door;
      if (a) { b.x = a.x; b.z = a.z; }
      if (b.weg > 0) return;
      // Uitgespuwd: zo ver dat je kunt weglopen, en even onschendbaar.
      const g = a || b, w0 = g.koers + this.t.tussen(-0.6, 0.6); let w = w0;
      const ver = Math.max(g.r * 5.5, 6);
      for (let i = 0; i < 9; i++) { w = w0 + i * 0.7; const x = g.x + Math.sin(w) * ver, z = g.z + Math.cos(w) * ver; if (Math.abs(x) < GRENS - 4 && Math.abs(z) < GRENS - 4 && !this._inHuis(x, z, STRAAL[b.stap])) break; }
      b.staat = "vlucht"; b.t = 0; b.uitX = g.x; b.uitZ = g.z; b.doelX = klem(g.x + Math.sin(w) * ver, -GRENS + 2, GRENS - 2); b.doelZ = klem(g.z + Math.cos(w) * ver, -GRENS + 2, GRENS - 2); b.hoog = g.r; b.koers = w; b.r = STRAAL[b.stap]; b.door = null;
      this._meld("spuugBeest", { b, uit: g });
      return;
    }
    b.t = Math.min(1, b.t + dt / 0.8);
    b.x = b.uitX + (b.doelX - b.uitX) * b.t; b.z = b.uitZ + (b.doelZ - b.uitZ) * b.t;
    b.y = b.hoog * (1 - b.t) + Math.sin(b.t * Math.PI) * b.hoog * 1.6;
    if (b.t >= 1) { b.staat = "vrij"; b.y = 0; b.immuun = 3; b.ox = b.x; b.oz = b.z; this._meld("land", { b }); }
  }

  // Wat andere toestellen melden dat hun beest at: laten zien, niet meetellen.
  _slikAnder(dt) {
    for (const d of this.dingen) if (d.staat === "hap" && d.door && !this.hier(d.door)) { d.ht += dt / d.duur; if (d.ht >= 1) { d.staat = "weg"; this._meld("kruimel", { b: d.door, ding: d }); } }
  }
  begin(d, b) { // de hap begint
    d.staat = "hap"; d.ht = 0; d.door = b; d.van = { x: d.x, y: d.y, z: d.z }; d.duur = klem(0.12 + 0.2 * (d.s.rad / b.r), 0.13, 0.36);
  }

  _hap(b, dt) {
    const kan = this.kanVan(b), gulp = 1 + klem((b.sindsHap - 1) / 5, 0, 0.45) + (b.van === "bot" ? 0 : klem((b.sindsHap - 1.8) / 1.2, 0, 1.4)); // wie even niets vindt, hapt wat ruimer
    const zuig = b.kracht === "magneet";
    const kx = Math.sin(b.koers), kz = Math.cos(b.koers);
    let bek = 0, doel = null, doelScore = 1e9;
    for (let i = 0; i < this.dingen.length; i++) {
      const d = this.dingen[i], s = d.s;
      if (d.staat === "hap") {
        if (d.door !== b) continue;
        d.ht += dt / d.duur;
        if (d.ht >= 1) { this._slik(b, d); d.staat = "weg"; } else bek = 1;
        continue;
      }
      if (d.staat !== "vrij") continue;
      const dx = d.x - b.x, dz = d.z - b.z;
      const ver = b.r * 6 + s.rad;
      if (dx > ver || dx < -ver || dz > ver || dz < -ver) continue;
      const a = Math.hypot(dx, dz) || 1e-6;
      const voor = (dx * kx + dz * kz) / a; // 1 = recht voor de bek
      if (s.stap <= kan && !(d.immuun > 0)) {
        const bereik = s.kracht ? (d.act > 0.45 ? b.r * 1.9 : 0) : zuig ? b.r * 3.7 + s.rad * 0.55 : b.r * (voor > 0.35 ? 1.7 : 1.15) * gulp + s.rad * 0.55;
        if (a < (this.level && mijdt(this.level, s.id) ? b.r * 0.8 + s.rad : bereik)) { // wat je moet laten liggen, eet je alleen als je er echt over loopt
          this.begin(d, b); this.net?.hap(d, b);
          bek = 1;
          continue;
        }
        const nabij = 1 - klem((a - bereik) / (b.r * 1.7), 0, 1);
        if (voor > 0.1) bek = Math.max(bek, nabij);
        const score = a / b.r - 1.6 * voor - (s.kracht ? 3 : 0.5 * (s.stap - kan));
        if (score < doelScore) { doelScore = score; doel = d; }
      } else {
        // Te groot: ertegen botsen en eromheen glijden.
        let nx, nz, diep;
        if (s.doos) {
          const c = Math.cos(d.draai), q = Math.sin(d.draai);
          const lx = -dx * c + dz * q, lz = -dx * q - dz * c; // beest in de assen van het ding
          const px = klem(lx, -s.doos[0], s.doos[0]), pz = klem(lz, -s.doos[1], s.doos[1]);
          let ex = lx - px, ez = lz - pz, e = Math.hypot(ex, ez);
          if (e < 1e-6) {
            const ox = s.doos[0] - Math.abs(lx), oz = s.doos[1] - Math.abs(lz);
            if (ox < oz) { ex = Math.sign(lx) || 1; ez = 0; e = -ox; } else { ex = 0; ez = Math.sign(lz) || 1; e = -oz; }
          } else { ex /= e; ez /= e; }
          diep = b.r * b.smal - e;
          nx = ex * c + ez * q; nz = -ex * q + ez * c;
        } else {
          diep = b.r * b.smal + (s.voet ?? s.rad) * 0.9 - a;
          nx = -dx / a; nz = -dz / a;
        }
        if (diep > 0) {
          // Losse spullen schuiven mee, zodat je nooit ingesloten raakt. Een bal rolt weg.
          const los = b.klem >= 1.2 && s.stap < 7 ? 0.45 : LOS.has(s.id) ? (s.stap <= kan + 1 ? (s.doos ? 0.45 : 0.75) : s.stap === kan + 2 && !s.doos ? 0.4 : s.doos ? 0 : 0.12) : 0;
          if (los) {
            d.x -= nx * diep * los; d.z -= nz * diep * los; this.net?.schoof(d);
            const duw = Math.max(0, -(b.vx * nx + b.vz * nz));
            if (s.id === "bal") { d.rx = -nx * duw * 2.4; d.rz = -nz * duw * 2.4; }
          }
          b.x += nx * diep * (1 - los); b.z += nz * diep * (1 - los);
          const vn = b.vx * nx + b.vz * nz;
          // Recht tegen een boom of wagen: help de speler eromheen.
          if (vn < 0 && (!s.doos || s.stap < 7)) {
            const lang = b.stuur.x * -nz + b.stuur.z * nx, vt = b.vx * -nz + b.vz * nx, k = (Math.abs(lang) > 0.5 ? lang : vt) < 0 ? -1 : 1, nu = vt * k, wil = b._top * 0.5;
            if (Math.hypot(b.stuur.x, b.stuur.z) > 0.5 && nu < wil) { b.vx += -nz * k * (wil - nu); b.vz += nx * k * (wil - nu); }
          }
          if (vn < 0) {
            b.vx -= nx * vn * (1 - los * 0.7); b.vz -= nz * vn * (1 - los * 0.7);
            if (-vn > this.zichtVan(b) * 0.3 && b._bonk <= 0) {
              b._bonk = 0.35;
              d.wiebel = 1; d.wx = -nx; d.wz = -nz;
              this._meld("bonk", { b, ding: d, kracht: -vn / this.zichtVan(b) });
            }
          }
        }
        // Nét te groot is het lekkerst: daar kijkt het beest ook naar.
        if (s.stap === kan + 1 && voor > 0.5 && a < b.r * 3.5) {
          const score = a / b.r - 0.4;
          if (score < doelScore) { doelScore = score; doel = d; }
        }
      }
    }
    b.doel = doel;
    b.bek += (bek - b.bek) * (1 - Math.exp(-dt / 0.045));
  }

  _slik(b, d) {
    const s = d.s;
    if (s.kracht) { b.gegeten[s.id] = (b.gegeten[s.id] || 0) + 1; b.sindsHap = 0; this._kracht(b, s.id); return; }
    // Kruimels: veel te klein om nog als hap te tellen, het beest veegt ze gewoon mee.
    if (s.stap < b.stap - 2 && s.gedrag !== "mens" && s.gedrag !== "renner" && !(b.van === "ik" && telt(this.level, s.id))) { this._meld("kruimel", { b, ding: d }); return; }
    b.sindsHap = 0;
    b.reeks++;
    b.besteReeks = Math.max(b.besteReeks, b.reeks);
    b.happen++;
    b.gegeten[s.id] = (b.gegeten[s.id] || 0) + 1; if (s.geheim) b.geheimen.push(s.geheim[(d.zaad * s.geheim.length) | 0]);
    if (!b.grootste || s.h * s.rad > b.grootste.h * b.grootste.rad) b.grootste = s;
    b.punten += Math.round(10 * 1.55 ** s.stap * (1 + Math.min(b.reeks, 20) * 0.05));
    this._meld("hap", { b, ding: d, reeks: b.reeks, vers: s.stap >= b.stap });
    if (s.gedrag === "mens" || (s.gedrag === "renner" && s.stap < 6)) this._spuug(b, d);
    const achter = klem((this.tijd - SCHEMA[b.stap]) / (6 + 0.2 * SCHEMA[b.stap]), 0, 1);
    this._vulMet(b, (0.55 ** (b.stap - s.stap) / NODIG[b.stap]) * (1 + 1.4 * achter) * (b.brein ? b.brein.eetlust(this, b) : 1));
  }
  _vulMet(b, hoeveel) {
    b.vol += hoeveel;
    if (b.vol >= 1 && b.stap < LAATSTE_STAP) { b.vol = 0; b.stap++; this._meld("groei", { b, stap: b.stap }); }
  }

  // Bewoners komen meteen weer naar buiten, kletsnat en verontwaardigd.
  _spuug(b, d) {
    const a = b.koers + this.t.tussen(-0.9, 0.9), v = b.r * this.t.tussen(3.6, 5) + 2;
    const n = this._leg("mens", b.x + Math.sin(b.koers) * b.r, b.z + Math.cos(b.koers) * b.r, {
      y: b.r, zaad: d.zaad, staat: "vlucht", vx: Math.sin(a) * v + b.vx * 0.5, vz: Math.cos(a) * v + b.vz * 0.5, vy: 6 + b.r * 1.6, wacht: 0.45, immuun: 6, uit: b,
    });
    this._meld("spuug", { b, ding: n });
  }

  // Bewoners en dieren.
  _leef(dt) {
    for (const d of this.dingen) {
      if (d.wiebel > 0) d.wiebel -= dt * 1.8;
      if (d.s.kracht) { d.act += dt; if (d.act > 24 && d.staat === "vrij") d.staat = "weg"; continue; } // act = hoe lang het er al ligt
      if (d.rx || d.rz) { // een bal die rolt
        d.x += d.rx * dt; d.z += d.rz * dt; d.rol = (d.rol || 0) + Math.hypot(d.rx, d.rz) * dt / d.s.rad;
        d.draai = Math.atan2(d.rx, d.rz); d.rx *= 1 - 1.6 * dt; d.rz *= 1 - 1.6 * dt;
        if (Math.abs(d.rx) + Math.abs(d.rz) < 0.1) d.rx = d.rz = 0;
      }
      const g = d.s.gedrag;
      if (!g) continue;
      if (d.immuun > 0) d.immuun -= dt;
      if (d.staat === "vlucht") { // onderweg door de lucht
        if (d.wacht > 0) { d.wacht -= dt; const b = d.uit || this.beest; d.x = b.x + Math.sin(b.koers) * b.r; d.z = b.z + Math.cos(b.koers) * b.r; d.y = b.r; continue; }
        d.x += d.vx * dt; d.z += d.vz * dt; d.y += d.vy * dt; d.vy -= 20 * dt; d.tuimel = (d.tuimel || 0) + dt * 14;
        if (d.y <= 0) { d.y = 0; d.staat = "vrij"; d.tuimel = 0; d.boos = 1.6; if (!d.uit) d.uit = this.beest; }
        continue;
      }
      if (d.staat !== "vrij") continue;
      if (g === "renner") { if (d.s.id === "reus" && this.baas) this._strooi(d, dt); const p = opWeg(d.s.id, d.zaad, this.tijd), f = 1 - Math.exp(-dt / 0.25); if (Math.abs(p.x - d.x) + Math.abs(p.z - d.z) > 9) { d.x = p.x; d.z = p.z; } d.x += (p.x - d.x) * f; d.z += (p.z - d.z) * f; const w = p.draai - d.draai; d.draai += Math.atan2(Math.sin(w), Math.cos(w)) * f; continue; }
      if (d.kijk > 0) d.kijk -= dt;
      if (d.boos > 0) { d.boos -= dt; d.draai = Math.atan2(d.uit.x - d.x, d.uit.z - d.z); continue; }
      if (!this.baas) { if (d.naar) { const f = 1 - Math.exp(-dt / 0.12), w = d.naar[2] - d.draai; d.x += (d.naar[0] - d.x) * f; d.z += (d.naar[1] - d.z) * f; d.draai += Math.atan2(Math.sin(w), Math.cos(w)) * f; } continue; }
      // Wie is het gevaarlijkst dichtbij?
      let b = null, a = 1e9, kort = 1e9;
      for (const o of this.beesten) { if (o.staat !== "vrij") continue; const e = Math.hypot(d.x - o.x, d.z - o.z), m = d.s.stap <= this.kanVan(o) ? e / o.r : e / o.r + 40; if (m < kort) { kort = m; b = o; a = e || 1; } }
      if (!b || a > this.zichtVan(b) * 3) { d.gaat = false; continue; }
      const dx = d.x - b.x, dz = d.z - b.z;
      const bang = d.s.stap <= this.kanVan(b) && a < b.r * 4.2 + 1;
      let v = 0;
      if (bang) {
        d.bang = 1; d.kijk = 0;
        const w = Math.atan2(dx, dz) + Math.sin(this.tijd * 3 + d.zaad * 20) * 0.5;
        d.draai = w;
        v = Math.min(d.s.snel, this.zichtVan(b) * 0.5);
      } else {
        d.bang = 0;
        // Wie veilig staat, blijft kijken: wijzen, of een foto nemen.
        if (g === "mens" && d.denk < 0.05 && d.kijk <= 0 && a < b.r * 9 + 2.5 && this.t.kans(0.55)) { d.kijk = this.t.tussen(1.6, 3); d.denk = d.kijk + 1; d.loopt = false; }
        if (d.kijk > 0) { d.draai = Math.atan2(-dx, -dz); d.gaat = false; if (this.t.kans(dt * 0.5)) this._meld("foto", { b, ding: d }); continue; }
        d.denk -= dt;
        if (d.denk <= 0) { d.denk = this.t.tussen(1, 4); d.loopt = this.t.kans(g === "mens" ? 0.7 : 0.35); d.wil = this.t.tussen(0, 6.28); }
        if (d.loopt) { d.draai = d.wil; v = d.s.snel * (g === "mens" ? 0.28 : 0.14); }
      }
      d.gaat = v > 0;
      if (v) {
        const nx = d.x + Math.sin(d.draai) * v * dt, nz = d.z + Math.cos(d.draai) * v * dt;
        if (Math.abs(nx) < GRENS && Math.abs(nz) < GRENS && !this._inHuis(nx, nz)) { d.x = nx; d.z = nz; } else d.denk = 0;
      }
    }
  }

  // De reuzen gooien snoep. Wie klein is, loopt dus best een eindje mee.
  _strooi(d, dt) {
    if ((d.actT -= dt) > 0) return; d.actT = this.t.tussen(0.7, 1.6); if (!this.beesten.some((b) => b.van !== "bot" && b.stap < 4 && Math.hypot(b.x - d.x, b.z - d.z) < 26)) return;
    for (let i = 0; i < 3; i++) { const w = this.t.tussen(0, 6.28), v = this.t.tussen(1.6, 4); this._leg("snoep", d.x + Math.sin(w) * v, d.z + Math.cos(w) * v); }
  }

  _inHuis(x, z, rad = 0.4) {
    this._muren();
    for (const d of this._huizen) {
      const dx = x - d.x, dz = z - d.z, m = d.s.doos[0] + d.s.doos[1] + rad;
      if (dx > m || dx < -m || dz > m || dz < -m) continue;
      const c = Math.cos(d.draai), q = Math.sin(d.draai);
      if (Math.abs(dx * c - dz * q) < d.s.doos[0] + rad && Math.abs(dx * q + dz * c) < d.s.doos[1] + rad) return true;
    }
    return false;
  }

  // Er is altijd iets eetbaars dichtbij: is er te weinig, dan leggen we net buiten beeld iets klaar.
  _vulAan(b) {
    const kan = this.kanVan(b), z = this.zichtVan(b), kijk = b.van === "ik" ? this.kijk : { hw: 1.2, hn: 1.35, hz: 0.95 };
    let n = 0, vers = 0;
    // Zoekt een level fietsen, dan zijn er altijd fietsen in de buurt. Wat een vaste weg volgt of te groot is om uit het niets te komen, niet.
    let zoek = null; if (b.van === "ik" && this.level?.doel.ids) { const l = this.level.doel.ids.filter((id) => SOORTEN[id].stap <= Math.min(kan, 4) && SOORTEN[id].gedrag !== "renner"); if (l.length && this.dingen.reduce((q, d) => q + (d.staat === "vrij" && l.includes(d.s.id) && Math.hypot(d.x - b.x, d.z - b.z) < z * 1.6 ? 1 : 0), 0) < 3) zoek = this.t.kies(l); }
    const ruim = kan >= 4 && kan <= 6, honger = b.sindsHap > 1.2 ? 4 : 0, wilN = (ruim ? 17 : 11) + honger, wilV = (ruim ? 9 : 5) + honger / 2; // buiten het plein is er meer plaats
    for (const d of this.dingen) {
      if (d.staat !== "vrij" || d.s.stap > kan || d.s.stap < kan - 2) continue;
      if (Math.hypot(d.x - b.x, d.z - b.z) < z * 1.5) {
        if (this._muur(d.x, d.z, b)) continue; // achter een huis telt niet
        n += d.s.stap === kan ? 1 : 0.5; if (d.s.stap === kan) vers++;
        if (n >= wilN && vers >= wilV && !zoek) return;
      }
    }
    const t = this.t;
    if (kan >= 7 && vers >= 2 && !zoek) return; // grote gebouwen: alleen als er echt niets meer staat
    const stap = Math.min(vers < wilV ? kan : kan - (t.kans(0.4) ? 1 : 0), AANVULLING.length - 1);
    if (stap < 0) return;
    let id = t.kies(AANVULLING[stap]); if (t.kans(0.4)) id = EXTRA[this.ronde][stap] || id;
    if (zoek) id = zoek;
    const s0 = SOORTEN[id];
    // Vooral in de looprichting, net buiten het zichtbare deel.
    let cx, cz, goed = false;
    for (let i = 0; i < 7 && !goed; i++) {
      const w = b.koers + t.tussen(-0.5 - i * 0.45, 0.5 + i * 0.45);
      const sx = Math.sin(w), sz = Math.cos(w);
      const rand = Math.min(kijk.hw / Math.max(0.01, Math.abs(sx)), (sz < 0 ? kijk.hn : kijk.hz) / Math.max(0.01, Math.abs(sz)));
      const ver = z * rand * t.tussen(1.02, 1.25) + s0.rad * 1.5;
      cx = b.x + sx * ver; cz = b.z + sz * ver;
      goed = Math.abs(cx) < GRENS - 2 && Math.abs(cz) < GRENS - 2 && !this._muur(cx, cz, b) && !this._ziet(cx, cz, b);
    }
    if (!goed) return;
    // Wagens horen op de weg of op het plein, niet in de wei.
    if (id === "auto" && !opVerharding(cx, cz)) id = "boom";
    const s = SOORTEN[id];
    // Klein spul ligt in sporen: dat geeft een reeks, en een spoor wijst ergens naartoe.
    const spoor = zoek ? (s0.stap <= 2 ? 3 : 1) : stap <= 2 ? 6 : stap <= 4 ? 3 : 1;
    const richting = Math.atan2(b.x - cx, b.z - cz) + t.tussen(-0.8, 0.8), bocht = t.tussen(-0.2, 0.2);
    for (let i = 0; i < spoor; i++) {
      const a = richting + Math.PI + bocht * i, d = i * Math.max(s.rad * 2.6, STRAAL[stap] * 1.1);
      const x = cx + Math.sin(a) * d, zz = cz + Math.cos(a) * d;
      if (Math.abs(x) > GRENS - 2 || Math.abs(zz) > GRENS - 2 || this._bezet(x, zz, s.rad)) continue;
      if (Math.abs(x - VAART.x) < VAART.half + s.rad && Math.abs(zz - 2) > 5) continue;
      this._leg(id, x, zz, s.stap >= 7 ? { draai: (t.kies([0, 1, 2, 3]) * Math.PI) / 2 } : undefined);
    }
  }

  // Kijkt iemand anders hiernaar? Dan mag er niets uit het niets verschijnen.
  _ziet(x, z, b) {
    for (const o of this.beesten) {
      if (o === b || o.van === "bot") continue;
      const v = this.zichtVan(o), k = o.van === "ik" ? this.kijk : { hw: 1.2, hn: 1.5, hz: 1.4 };
      if (Math.abs(x - o.x) < v * k.hw && z - o.z < v * k.hz && o.z - z < v * k.hn) return true;
    }
    return false;
  }

  // Staat er een muur tussen het beest en deze plek die het nog niet kan eten?
  _muur(x, z, b = this.beest) {
    const kan = this.kanVan(b);
    if (kan >= 7) return false;
    const dx = x - b.x, dz = z - b.z, l2 = dx * dx + dz * dz || 1;
    for (const d of this._muren()) {
      const w = klem(((d.x - b.x) * dx + (d.z - b.z) * dz) / l2, 0, 1);
      const m = Math.min(d.s.doos[0], d.s.doos[1]) + b.r * 0.6;
      const ex = b.x + dx * w - d.x, ez = b.z + dz * w - d.z;
      if (ex * ex + ez * ez < m * m) return true;
    }
    return false;
  }

  _muren() {
    if (!this._huizen || this.tijd > this._huizenOp + 0.25) { this._huizen = this.dingen.filter((d) => d.s.doos && d.s.stap >= 5 && d.staat === "vrij"); this._grote = this._huizen.filter((d) => d.s.stap >= 7); this._huizenOp = this.tijd; }
    return this._grote;
  }

  _bezet(x, z, rad) {
    if (this._inHuis(x, z, rad)) return true;
    for (const d of this.dingen) {
      const m = (d.s.voet ?? d.s.rad) + rad, dx = d.x - x, dz = d.z - z;
      if (dx < m && dx > -m && dz < m && dz > -m) return true;
    }
    return false;
  }
}
