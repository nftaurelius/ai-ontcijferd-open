// De tocht: vierentwintig korte levels in vier streken, elk met één eigen doel. Pure gegevens en regels, zonder beeld, zodat de testspeler ze ook in Node speelt.
//
// ronde    soort ronde (zie ronde.js)            duur    hoeveel seconden je hebt
// start    de maat waarmee je begint             slot    de laatste tellen waarin je alles net iets groter aankunt (standaard geen)
// met      welke computerbeesten meedoen         mstart  hun maat bij het begin
// kracht   { wat, elke }: andere krachthapjes, of false voor geen
// doel     { soort, n, ids }                     strooi  { ids, n, straal }: extra dingen in het dorp
// mijd     wat je niet mag eten, of "snap": je mag niet opgegeten worden. Drie keer is mislukt.
// ster     [twee sterren, drie sterren]: binnen zoveel seconden, of met zo'n deel van het dieet, of met zoveel keer de punten van de tweede
import { dieet } from "./taal.js";
import { SOORTEN } from "./soorten.js";
import { INHOUD } from "./teksten.js";

const GROOT = ["kerk", "toren", "gemeentehuis", "kasteel", "molen", "watertoren"];
export const LEVELS = [
  { id: "eerste-hap", naam: "Eerste hap", ronde: "markt", duur: 70, start: 0, met: [], doel: { soort: "maat", n: 3 }, zeg: "Eet en groei drie keer", ster: [30, 20] },
  { id: "friet", naam: "Frietjes!", ronde: "markt", duur: 60, start: 1, met: [], doel: { soort: "eet", n: 25, ids: ["puntzak"] }, zeg: "Eet 25 puntzakken friet", kort: "Friet", ster: [30, 20] },
  { id: "reeks", naam: "Niet stoppen", ronde: "markt", duur: 60, start: 1, met: [], doel: { soort: "reeks", n: 40 }, zeg: "Eet 40 dingen na elkaar, zonder pauze", kort: "Na elkaar", ster: [30, 20] },
  { id: "fietsen", naam: "Fietsenrek", ronde: "markt", duur: 70, start: 2, met: ["bibber"], doel: { soort: "eet", n: 16, ids: ["fiets"] }, zeg: "Eet 16 fietsen", kort: "Fietsen", ster: [36, 26] },
  { id: "bibber", naam: "Vang Bibber", ronde: "markt", duur: 80, start: 4, mstart: 2, met: ["bibber"], doel: { soort: "snap", n: 2 }, zeg: "Eet Bibber twee keer op", kort: "Bibber", ster: [40, 25] },
  { id: "toren", naam: "Hoog bezoek", ronde: "markt", duur: 110, start: 3, met: ["slokop", "bibber", "loer"], slot: 20, doel: { soort: "eet", n: 1, ids: GROOT }, zeg: "Eet een reus van een gebouw:\nde kerktoren, de molen of het kasteel", kort: "Groot gebouw", ster: [95, 80] },

  { id: "suikerspin", naam: "Zoete tand", ronde: "kermis", duur: 60, start: 1, met: ["slokop"], doel: { soort: "eet", n: 25, ids: ["suikerspin"] }, zeg: "Eet 25 suikerspinnen", kort: "Suikerspin", ster: [32, 22] },
  { id: "koffie", naam: "Koffiepauze", ronde: "kermis", duur: 70, start: 1, met: ["bibber"], kracht: { wat: ["koffie"], elke: 3 }, doel: { soort: "maat", n: 5 }, zeg: "Groei tot maat 6.\nEr valt koffie uit de lucht!", ster: [50, 38] },
  { id: "peloton", naam: "Achter het peloton", ronde: "koers", duur: 70, start: 3, met: ["slokop"], doel: { soort: "eet", n: 15, ids: ["renner"] }, zeg: "Eet 15 wielrenners", kort: "Renners", ster: [32, 22] },
  { id: "botsen", naam: "Botsauto's", ronde: "kermis", duur: 70, start: 4, met: ["loer"], doel: { soort: "eet", n: 14, ids: ["botsauto"] }, zeg: "Eet 14 botsauto's", kort: "Botsauto's", ster: [32, 22] },
  { id: "renner", naam: "Word een Renner", ronde: "koers", duur: 60, start: 1, met: ["bibber"], doel: { soort: "dieet", id: "koers" }, zeg: "Word een Renner: eet vooral drinkbussen,\nfietsen en wielrenners", kort: "Renner", ster: [0.5, 0.75] },
  { id: "molen", naam: "De laatste rit", ronde: "kermis", duur: 100, start: 5, met: ["slokop", "bibber", "loer"], doel: { soort: "eet", n: 2, ids: ["draaimolen", "reuzenrad"] }, zeg: "Eet de draaimolen en het reuzenrad", kort: "Attracties", ster: [60, 42] },

  { id: "kikkers", naam: "Kikkersprong", ronde: "regen", duur: 60, start: 1, met: ["bibber"], doel: { soort: "eet", n: 18, ids: ["kikker"] }, zeg: "Eet 18 kikkers", kort: "Kikkers", ster: [36, 26] },
  { id: "loer", naam: "Loer in je nek", ronde: "regen", duur: 80, start: 2, mstart: 3, met: ["loer"], mijd: "snap", doel: { soort: "maat", n: 5 }, zeg: "Groei tot maat 6.\nLaat je niet opeten door Loer!" },
  { id: "geheimen", naam: "Niet voor jou bestemd", ronde: "nacht", duur: 70, start: 1, met: ["slokop"], mijd: ["dagboek", "brief"], strooi: { ids: ["dagboek", "brief"], n: 26, straal: 34 }, doel: { soort: "maat", n: 4 }, zeg: "Groei tot maat 5.\nLaat geheime dagboeken en briefjes liggen!" },
  { id: "lampions", naam: "Lampjes uit", ronde: "nacht", duur: 60, start: 2, met: ["bibber"], doel: { soort: "eet", n: 25, ids: ["lampion"] }, zeg: "Eet 25 lampionnen", kort: "Lampionnen", ster: [32, 22] },
  { id: "allerlei", naam: "Van alles wat", ronde: "regen", duur: 80, start: 0, met: ["slokop"], doel: { soort: "soorten", n: 24 }, zeg: "Eet 24 verschillende dingen", kort: "Verschillend", ster: [60, 48] },
  { id: "drie", naam: "Drie tegen één", ronde: "nacht", duur: 100, start: 1, met: ["slokop", "bibber", "loer"], slot: 20, doel: { soort: "eerste" }, zeg: "Eet meer dan Slokop, Bibber en Loer", kort: "Word eerste", ster: [1.4, 2] },

  { id: "cadeaus", naam: "Pakjes", ronde: "winter", duur: 60, start: 2, met: ["slokop"], doel: { soort: "eet", n: 25, ids: ["cadeau"] }, zeg: "Eet 25 cadeaus", kort: "Cadeaus", ster: [32, 22] },
  { id: "ijs", naam: "Glad ijs", ronde: "winter", duur: 80, start: 4, met: ["bibber"], doel: { soort: "eet", n: 7, ids: ["schaatser"] }, zeg: "Eet 7 schaatsers", kort: "Schaatsers", ster: [18, 10] },
  { id: "snoep", naam: "Snoep uit de lucht", ronde: "stoet", duur: 60, start: 0, met: ["bibber"], doel: { soort: "eet", n: 50, ids: ["snoep"] }, zeg: "Eet 50 snoepjes.\nDe reuzen gooien er nog bij!", kort: "Snoepjes", ster: [40, 28] },
  { id: "magneet", naam: "Aantrekkelijk", ronde: "winter", duur: 60, start: 4, met: ["loer"], kracht: { wat: ["magneet"], elke: 5 }, doel: { soort: "punten", n: 20000 }, zeg: "Haal 20.000 punten.\nZoek de magneten!", kort: "Punten", ster: [40, 30] },
  { id: "fanfare", naam: "Stilte graag", ronde: "stoet", duur: 70, start: 4, met: ["slokop", "loer"], doel: { soort: "eet", n: 14, ids: ["muzikant"] }, zeg: "Eet 14 muzikanten", kort: "Muzikanten", ster: [40, 25] },
  { id: "reuzen", naam: "Reuzenhonger", ronde: "stoet", duur: 110, start: 3, met: ["slokop", "bibber", "loer"], doel: { soort: "eet", n: 4, ids: ["reus"] }, zeg: "Eet 4 reuzen.\nZorg dat je eerst groot genoeg bent", kort: "Reuzen", ster: [85, 70] },
];
export const STREKEN = [
  { naam: "Het marktplein", kleur: "#f4d58a" }, { naam: "Feest in het dorp", kleur: "#f3b79c" }, { naam: "Regen en nacht", kleur: "#b4c5de" }, { naam: "Sneeuw en reuzen", kleur: "#cfe6ea" },
].map((s, i) => ({ ...s, levels: LEVELS.slice(i * 6, i * 6 + 6) }));

// Een gistbol maakt je maar even groter: dat telt niet voor je maat.
const maat = (b) => b.stap - (b.kracht === "gistbol" ? 1 : 0);
export const mijdt = (l, id) => Array.isArray(l.mijd) && l.mijd.includes(id);
export const telt = (l, id) => !!l && (!!l.doel.ids?.includes(id) || mijdt(l, id));

// Hoe ver sta je? { nu, wil, deel (0 tot 1), goed, fout }. "Goed" telt voor een dieet of een eerste plaats pas op het einde.
export function voortgang(s) {
  const l = s.level, d = l.doel, b = s.beest, som = (ids) => ids.reduce((n, id) => n + (b.gegeten[id] || 0), 0), fout = !l.mijd ? 0 : l.mijd === "snap" ? b.gesnapt : som(l.mijd);
  const uit = (nu, wil, deel = nu / wil) => ({ nu: Math.min(nu, wil), wil, deel: Math.max(0, Math.min(1, deel)), goed: nu >= wil, fout });
  if (d.soort === "maat") return uit(maat(b), d.n, (maat(b) - l.start + Math.min(0.99, b.vol)) / (d.n - l.start));
  if (d.soort === "eet") return uit(som(d.ids), d.n);
  if (d.soort === "snap") return uit(b.snapte, d.n);
  if (d.soort === "reeks") { const r = b.besteReeks >= d.n ? d.n : b.reeks; return uit(r, d.n); }
  if (d.soort === "punten") return uit(b.punten, d.n);
  if (d.soort === "soorten") return uit(Object.keys(b.gegeten).filter((id) => !SOORTEN[id].kracht).length, d.n);
  if (d.soort === "dieet") { const q = dieet(b.gegeten, SOORTEN), e = q[0]?.id === d.id && b.happen > 5; return { nu: e ? 1 : 0, wil: 1, deel: Math.min(1, (q.find((o) => o.id === d.id)?.deel || 0) * 1.6), goed: e, fout }; }
  const st = s.stand(), pl = st.indexOf(b); return { nu: pl + 1, wil: 1, deel: st.length < 2 ? 1 : (st.length - 1 - pl) / (st.length - 1), goed: pl === 0 && b.punten > 0, fout };
}
const pasLater = (l) => l.doel.soort === "dieet" || l.doel.soort === "eerste";
// Is het level voorbij voor de klok op nul staat?
export function voorbij(s) { const v = voortgang(s); return v.fout >= 3 || (v.goed && !pasLater(s.level)); }
// Nul sterren is niet gehaald.
export function sterren(s) {
  const l = s.level, v = voortgang(s); if (!v.goed || v.fout >= 3) return 0;
  if (l.mijd) return 3 - v.fout;
  if (l.doel.soort === "dieet") { const q = dieet(s.beest.gegeten, SOORTEN)[0].deel; return q >= l.ster[1] ? 3 : q >= l.ster[0] ? 2 : 1; }
  if (l.doel.soort === "eerste") { const st = s.stand(), k = st[0].punten / Math.max(1, st[1]?.punten || 1); return k >= l.ster[1] ? 3 : k >= l.ster[0] ? 2 : 1; }
  return s.tijd <= l.ster[1] ? 3 : s.tijd <= l.ster[0] ? 2 : 1;
}
// Wat er open is: een level gaat open als het vorige gehaald is, of als je dat vorige twee keer geprobeerd hebt. Niemand blijft vastzitten.
export const isOpen = (i, stand) => i === 0 || !!stand[LEVELS[i - 1].id]?.s || (stand[LEVELS[i - 1].id]?.n || 0) >= 2 || !!stand[LEVELS[i].id]?.s;
// Waar ga je verder? Bij het verste open level dat nog niet gehaald is, anders bij wat je onderweg oversloeg.
export const eerstvolgende = (stand) => { let v = -1; LEVELS.forEach((l, k) => { if (!stand[l.id]?.s && isOpen(k, stand)) v = k; }); return Math.max(0, v); };
// Waar is het dichtstbijzijnde doel dat je al aankunt? Daar wijst de pijl naar.
export function doelwit(s) {
  const d = s.level?.doel, b = s.beest; if (!d || b.staat !== "vrij") return null; let best = null, kort = 1e9;
  const kijk = (o) => { const a = Math.hypot(o.x - b.x, o.z - b.z); if (a < kort) { kort = a; best = o; } };
  if (d.soort === "snap") { for (const o of s.beesten) if (s.magEten(b, o)) kijk(o); } else if (d.ids) for (const o of s.dingen) if (o.staat === "vrij" && d.ids.includes(o.s.id) && o.s.stap <= s.kan) kijk(o);
  return best;
}
// Voor de testspeler: hoort dit bij het doel?
export const hoortBij = (l) => (id) => !!l.doel.ids?.includes(id) || (l.doel.soort === "dieet" && INHOUD[id] === l.doel.id);

// --- Tekst bij het doel ---
const getal = (n) => n.toLocaleString("nl-BE");
// Kort, voor in beeld: hoe ver sta je? Is het doel nog te groot voor je, dan staat er hoe groot je moet worden.
export function doelTekst(s) {
  const l = s.level, d = l.doel, v = voortgang(s), k = `${l.kort} ${getal(v.nu)} van ${getal(v.wil)}`;
  if (d.soort === "maat") return { tekst: `Maat ${Math.min(maat(s.beest), d.n) + 1} van ${d.n + 1}`, deel: v.deel };
  if (d.soort === "dieet") return { tekst: `${v.goed ? "✓ " : ""}Word een ${l.kort}`, deel: v.deel };
  if (d.soort === "eerste") return { tekst: v.goed ? "✓ Jij bent eerste" : `Je bent ${v.nu}e`, deel: v.deel };
  const nodig = d.ids && !v.nu ? Math.min(...d.ids.map((id) => SOORTEN[id].stap)) : 0;
  return nodig > s.kan ? { tekst: `Groei eerst: maat ${maat(s.beest) + 1} van ${nodig + (l.slot ? 0 : 1)}`, deel: maat(s.beest) / nodig } : { tekst: k, deel: v.deel };
}
// Wat kun je nog beter doen?
export function tip(l, n) {
  if (n >= 3) return ""; const q = l.ster?.[n - 1];
  if (l.mijd) return l.mijd === "snap" ? "Drie sterren als je nooit opgegeten wordt." : "Drie sterren als je geen enkel geheim eet.";
  if (l.doel.soort === "dieet") return `Nog een ster vanaf ${Math.round(q * 100)}% van je dieet.`;
  if (l.doel.soort === "eerste") return `Nog een ster met ${getal(q)} keer de punten van de tweede.`;
  return `Nog een ster als het binnen ${q} seconden lukt.`;
}
