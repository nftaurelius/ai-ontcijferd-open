// Een heel klein taalmodel. Het telt welk woord op de vorige een, twee of drie woorden volgt, in de teksten die het beest at.
// Hoe meer je van een soort eet, hoe zwaarder die telt. Meer is het niet: geen regels, geen klaarstaande antwoorden.
import { SOORT, GEHEIM, INHOUD } from "./teksten.js";

const NAMEN = new Set(["Lea", "Willem", "Gerda", "Van", "Pannenkoek", "Plein", "Dorpsstraat", "Volharding", "Zondag", "Franse"]);
const EIND = new Set([".", "!", "?"]), BEGIN = "^";
const knip = (z) => (z.match(/[\p{L}\d'’-]+|[.,!?:]/gu) || []).map((w, i) => (i === 0 && !NAMEN.has(w) ? w.toLowerCase() : w));
const LES = Object.fromEntries(Object.values(SOORT).map((s) => [s.id, s.zinnen.map(knip)]));
const LES_G = Object.fromEntries(Object.entries(GEHEIM).map(([id, l]) => [id, l.map(knip)]));
const LETTERLIJK = new Set(Object.values(LES).flat().map((w) => w.join(" ")));

// Voor het kiezen: woorden die in de teksten vaak op de plaats van het werkwoord staan, en woorden die een nieuw zinsdeel openen.
const VOEG = new Set([",", ":", "en", "want", "maar", "als", "dat", "die", "tot", "omdat", "waar", "of", "wie", "toen", "wat", "alsof", "hoe", "tenzij", "waarin", "waarop", "terwijl", "zodra", "dan"]), GEEN = new Set("van in op aan bij met zonder voor achter naar uit tussen over onder is niet vrij de het een en die dat uitgang nieuwe".split(" ").filter((w) => w !== "is"));
const WERK = new Set(); for (const z of Object.values(LES).flat()) { const w = /^(de|het|een|mijn|zijn|haar|uw|elke|wie)$/.test(z[0]) ? z[2] : /^(ik|hij|zij|ze|er|je|dit|wij|dat)$/.test(z[0]) ? z[1] : null; if (w && !GEEN.has(w) && !VOEG.has(w) && w.length > 1) WERK.add(w); }
for (const w of "is was zijn waren heeft had hebben wordt werd worden werden gaat kan mag moet wil zegt staat ligt komt".split(" ")) WERK.add(w);
WERK.delete("zijn"); // vaker "van hem" dan het werkwoord
const vloeit = (w) => { let t = 1, n = 0; for (const q of w) { if (VOEG.has(q)) t++; else if (WERK.has(q)) n++; } return n > 0 && n <= t; };

// Hoeveel tekst er per hap in een soort zit. Zo gewogen dat elke soort beest haalbaar is (gemeten met test/beesten.mjs).
export const MAAT = { frituur: 2.1, voetbal: 4.99, weer: 0.44, reglement: 1.22, liefde: 1.77, recept: 1.08, roddel: 0.54, handleiding: 1.6, koers: 1.13, sprookje: 0.74, klacht: 0.74, boer: 0.68, krant: 8.02, parochie: 5.36, vaart: 2.74, kermis: 0.79 };
// Van happen naar een dieet: grote dingen bevatten meer tekst, en van tien dezelfde leer je niet tien keer zoveel.
export function dieet(gegeten, soorten) {
  const g = {}; let som = 0;
  for (const [id, n] of Object.entries(gegeten)) { const s = INHOUD[id]; if (!s || !n) continue; g[s] = (g[s] || 0) + n ** 0.7 * (1 + (soorten[id]?.stap || 0) * 0.35) * (MAAT[s] || 1); }
  for (const s in g) som += g[s] **= 4.2; // wat je veel at, blijft beter hangen dan wat je af en toe at
  return Object.entries(g).map(([id, v]) => ({ id, deel: v / som })).sort((a, b) => b.deel - a.deel);
}

// Welke soorten beest in dit dorp echt haalbaar zijn: het dorp vraagt nooit iets wat er nauwelijks ligt.
export function haalbaar(dingen, soorten) {
  const n = {}, g = {}; for (const { s } of dingen) if (INHOUD[s.id] && !s.kracht) n[s.id] = (n[s.id] || 0) + 1;
  for (const q in n) { const s = INHOUD[q]; g[s] = (g[s] || 0) + (n[q] * 0.35) ** 0.7 * (1 + soorten[q].stap * 0.35) * (MAAT[s] || 1); }
  return Object.keys(g).filter((s) => g[s] >= 22 && Object.keys(n).filter((q) => INHOUD[q] === s).length > 1);
}

export class Taalmodel {
  // dieet: [{ id, deel }], geheimen: ["dagboek", ...]
  constructor(dieet, geheimen = [], kans = Math.random) {
    this.kans = kans; this.drie = new Map(); this.twee = new Map(); this.een = new Map(); this.vaak = new Map();
    for (const { id, deel } of dieet) if (LES[id] && deel > 0.015) for (const z of LES[id]) this.leer(z, deel, id);
    for (const id of geheimen) for (const z of LES_G[id] || []) this.leer(z, 1.6, "geheim");
  }
  leer(z, gewicht, bron) {
    const w = [BEGIN, BEGIN, BEGIN, ...z];
    for (let i = 3; i < w.length; i++) { const [a, b, c] = [w[i - 3], w[i - 2], w[i - 1]]; this.tel(this.drie, a + " " + b + " " + c, w[i], gewicht, bron); this.tel(this.twee, b + " " + c, w[i], gewicht, bron); this.tel(this.een, c, w[i], gewicht, bron); this.vaak.set(c, (this.vaak.get(c) || 0) + 1); }
  }
  tel(kaart, voor, woord, gewicht, bron) {
    let v = kaart.get(voor); if (!v) kaart.set(voor, (v = new Map()));
    let q = v.get(woord); if (!q) v.set(woord, (q = { n: 0, bron: {} })); q.n += gewicht; q.bron[bron] = (q.bron[bron] || 0) + gewicht;
  }
  trek(v) { let som = 0; for (const q of v.values()) som += q.n; let r = this.kans() * som; for (const [w, q] of v) if ((r -= q.n) <= 0) return [w, q]; return [...v][v.size - 1]; }
  // Eén zin. Het model kijkt eerst drie woorden terug. Volgt het al even dezelfde tekst, dan valt het terug op twee woorden,
  // en soms op één, als dat een woord is dat vaak voorkomt. Daar springt het van de ene soort tekst naar de andere.
  zin(max = 26) {
    let a = BEGIN, b = BEGIN, c = BEGIN, vast = 0, los = 0; const uit = [];
    while (uit.length < max) {
      const d = this.drie.get(a + " " + b + " " + c), t = this.twee.get(b + " " + c), e = this.een.get(c), moe = c !== BEGIN && vast > 2;
      let v = d;
      if (moe && t && t.size > (d?.size || 0) && this.kans() < 0.75) v = t;
      else if (moe && !los && e && (this.vaak.get(c) || 0) > 14 && this.kans() < Math.min(0.6, (vast - 2) * 0.13)) { v = e; los++; }
      v ||= t || e; if (!v) return null;
      const [w, q] = this.trek(v); vast = d && d.has(w) ? vast + 1 : 0;
      uit.push({ w, bron: q.bron, sprong: !(d && d.has(w)) }); if (EIND.has(w)) return uit; a = b; b = c; c = w;
    }
    return null;
  }
  // Tientallen zinnen maken en de levendigste kiezen. Aan de zinnen zelf verandert niets.
  kies(aantal, pogingen = 220) {
    const l = [], gezien = new Set();
    for (let i = 0; i < pogingen; i++) {
      const z = this.zin(); if (!z) continue; const kaal = z.map((q) => q.w).join(" "), n = z.length; if (gezien.has(kaal) || LETTERLIJK.has(kaal) || n < 7 || n > 23) continue; gezien.add(kaal);
      const woorden = z.map((q) => q.w).filter((w) => w.length > 4); if (new Set(woorden).size < woorden.length) continue; // niet in een lus
      if ((kaal.match(/,/g) || []).length > 3 || !vloeit(z.map((q) => q.w))) continue;
      const naad = z.flatMap((q, k) => (q.sprong ? [k] : [])); if (!naad.length || naad.length > 3 || naad.some((k, i) => k - (naad[i - 1] ?? 0) < 3) || n - naad[naad.length - 1] < 4) continue; // stukken van minstens drie woorden
      const bron = bronnen(z), sprongen = naad.length, soorten = new Set(bron).size, geheim = bron.includes("geheim");
      l.push({ z, tekst: plak(z), bron, geheim, punt: [0, 2, 1.6, 0.4][sprongen] + Math.min(3, soorten) * 0.5 - Math.abs(n - 13) * 0.09 + (geheim ? 3 : 0) + this.kans() });
    }
    l.sort((p, q) => q.punt - p.punt);
    const uit = []; for (const q of l) { if (uit.length >= aantal) break; if (uit.some((o) => o.z[0].w === q.z[0].w || o.tekst.slice(-14) === q.tekst.slice(-14) || (o.geheim && q.geheim))) continue; uit.push(q); } return uit;
  }
}
// Uit welke tekst komt elk stuk? Per woord de soort die het best aansluit bij de vorige.
function bronnen(z) {
  const uit = []; let nu = null;
  for (let i = 0; i < z.length; i++) { const b = z[i].bron; if (!nu || !b[nu]) { let best = null, ver = -1; for (const id of Object.keys(b)) { let k = i; while (k < z.length && z[k].bron[id]) k++; if (k - i > ver) { ver = k - i; best = id; } } nu = best; } uit.push(nu); }
  return uit;
}
export function plak(z) { let t = ""; for (const { w } of z) t += /^[.,!?:]$/.test(w) || !t ? w : " " + w; return t[0].toUpperCase() + t.slice(1); }
export const titel = (d) => { const a = SOORT[d[0]?.id || "frituur"], b = SOORT[d[1]?.id || (a.id === "liefde" ? "frituur" : "liefde")]; return `De ${b.bij} ${a.kop}`; };
