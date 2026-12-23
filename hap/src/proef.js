// De controles achter het testpaneel (#test). Een test slaagt als hij true teruggeeft.
import { Spel, RONDE, LAATSTE_STAP } from "./spel.js";
import { SOORTEN } from "./soorten.js";
import { SOORT, GEHEIM, INHOUD } from "./teksten.js";
import { Taalmodel, dieet, titel, MAAT } from "./taal.js";
import { RONDES } from "./ronde.js";
import { Speler } from "./speler.js";
import { rivalen } from "./rivalen.js";
import { SERVER } from "./adres.js";

// Woorden die in een ongelukkige combinatie niet voor kinderen geschikt zijn, of geen standaardtaal zijn.
export const NIET = /\b(dood|doden|sterf\w*|bloed\w*|bier|wijn|jenever|dronken|snijd?\w*|mes|oven|schiet\w*|geweer|moord\w*|naakt|bloot|lichaam|broek|bed|seks\w*|kus|kusse?n?t?e?|kinderen|baby|leerling\w*|haat|dik|lelijk|idioot|god|sigaret\w*|nonkel|goesting|plezant|amai|ge|gij|uwen)\b/i;
export const magNiet = (z) => NIET.test(z) && !/onder het kussen|verloor een kussen/.test(z);
const woorden = (t) => t.toLowerCase().match(/[\p{L}\d'’-]+/gu) || [];
const vast = (z) => { let t = z; return () => (t = (t * 48271) % 2147483647) / 2147483647; };
const doe = (s, sec) => { for (let i = 0; i < sec * 60 && !s.klaar; i++) s.stapje(1 / 60, { x: 0, z: 0 }); };

export function draaiTests() {
  const uit = [], test = (naam, fn) => { let g; try { g = fn(); } catch (f) { g = f.message; } uit.push({ naam, goed: g }); };
  const cfg = JSON.parse(document.getElementById("ao-config").textContent), csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]').content, zinnen = Object.values(SOORT).flatMap((s) => s.zinnen);
  test("De configuratie heeft een versie, een datum en een geldige status voor de regels", () => !!cfg.meta.versie && /^\d{4}-\d{2}-\d{2}$/.test(cfg.meta.configBijgewerktOp) && cfg.meta.toegestaneStatussen.includes(cfg.regels.status));
  test("De pagina laadt niets van buiten", () => /default-src 'none'/.test(csp) && !document.querySelector('script[src],link[rel="stylesheet"],img[src^="http"]'));
  test(SERVER ? "De pagina mag alleen verbinden met het doorgeefluik voor samen spelen" : "De pagina kan geen enkele verbinding maken", () => (SERVER ? csp.includes(`connect-src ${SERVER};`) && (csp.match(/connect-src/g) || []).length === 1 : !csp.includes("connect-src")));
  test("Zestien soorten tekst, elk met minstens zestig verschillende zinnen", () => Object.keys(SOORT).length === 16 && Object.values(SOORT).every((s) => new Set(s.zinnen).size >= 60));
  test("Geen woord dat in een ongelukkige combinatie niet voor kinderen past", () => { const f = [...zinnen, ...Object.values(GEHEIM).flat()].filter(magNiet); return !f.length || f[0]; });
  test("Alles wat eetbaar is, bevat tekst", () => { const f = Object.keys(SOORTEN).filter((id) => !SOORT[INHOUD[id]] && !SOORTEN[id].geheim); return !f.length || f.join(", "); });
  test("Elke soort tekst telt mee in het dieet", () => Object.keys(SOORT).every((id) => MAAT[id] > 0));
  test("Een dieet telt op tot 100 procent en begint met het grootste deel", () => { const d = dieet({ frietje: 9, duif: 4, fiets: 2, krijtbord: 3 }, SOORTEN); return Math.abs(d.reduce((a, q) => a + q.deel, 0) - 1) < 1e-9 && d.every((q, i) => !i || q.deel <= d[i - 1].deel); });
  test("Het taalmodel gebruikt alleen woorden uit wat het at", () => { const d = [{ id: "frituur", deel: 0.6 }, { id: "sprookje", deel: 0.4 }], ken = new Set(woorden([...SOORT.frituur.zinnen, ...SOORT.sprookje.zinnen].join(" "))), u = new Taalmodel(d, [], vast(11)).kies(12); const f = u.flatMap((q) => woorden(q.tekst)).filter((w) => !ken.has(w)); return u.length >= 3 && (!f.length || f.join(", ")); });
  test("Geen uitspraak staat letterlijk in de teksten", () => { const ken = new Set(zinnen), u = new Taalmodel([{ id: "weer", deel: 0.5 }, { id: "roddel", deel: 0.5 }], [], vast(5)).kies(12); return u.length >= 3 && u.every((q) => !ken.has(q.tekst)); });
  test("Een geheim hapje klinkt door in wat het beest zegt", () => { const g = Object.keys(GEHEIM)[0]; let n = 0; for (let i = 1; i <= 6; i++) n += new Taalmodel([{ id: "weer", deel: 0.6 }, { id: "boer", deel: 0.4 }], [g], vast(i * 97)).kies(3).some((q) => q.geheim); return n >= 4 || `${n} van 6`; });
  test("Elke soort is een titel waard", () => { const l = Object.keys(SOORT); return new Set(l.map((id, i) => titel([{ id }, { id: l[(i + 1) % l.length] }]))).size === l.length; });
  test("Dezelfde ronde geeft op elk toestel hetzelfde dorp", () => { const a = new Spel(1234), b = new Spel(1234); return a.dingen.length === b.dingen.length && a.dingen.every((d, i) => d.s.id === b.dingen[i].s.id && d.x === b.dingen[i].x && d.z === b.dingen[i].z); });
  for (const [i, n] of RONDES.entries()) test(`De ronde "${n}" heeft voor elke maat iets te eten`, () => { const s = new Spel(500 + i), tel = Array(LAATSTE_STAP + 1).fill(0); for (const d of s.dingen) if (d.s.stap <= LAATSTE_STAP) tel[d.s.stap]++; return s.ronde === n && (tel.every((q) => q > 0) || tel.join(" ")); });
  const duel = (a, b, extra = {}) => { const s = new Spel(1, { leeg: true, spelers: [{ nr: 0, van: "ik", naam: "a" }, { nr: 1, van: "bot", naam: "b" }] }), [p, q] = s.beesten; Object.assign(p, { stap: a, x: 0, z: 0 }); Object.assign(q, { stap: b, x: 1, z: 0, ...extra }); return s.magEten(p, q); };
  test("Alleen wie groter is, eet een ander beest op, en nooit wie net uitgespuwd is", () => duel(3, 2) && !duel(2, 2) && !duel(2, 3) && !duel(3, 2, { immuun: 2 }));
  test("Wie opgegeten wordt, is na enkele tellen terug, een maat kleiner en met driekwart van zijn punten", () => { const s = new Spel(3, { spelers: [{ nr: 0, van: "ik", naam: "a" }, { nr: 1, van: "ver", naam: "b" }] }), [a, b] = s.beesten; Object.assign(a, { stap: 3, punten: 400 }); b.stap = 5; s.snap(b, a); const weg = a.staat === "weg"; doe(s, 4); return weg && a.staat !== "weg" && a.stap === 2 && Math.abs(a.punten - 300) < 60 || `${a.staat} ${a.stap} ${a.punten}`; });
  test(`Een ronde duurt ${RONDE} seconden, en een gewone speler eet en groeit`, () => { const s = new Spel(77, { spelers: [{ nr: 0, van: "ik", naam: "Jij" }, ...rivalen(3, 77)] }), p = new Speler("gewoon", 3); for (let i = 0; i < 130 * 30 && !s.klaar; i++) { s.stapje(1 / 30, p.kies(s, 1 / 30)); s.gebeurd.length = 0; } return s.klaar && s.tijd >= RONDE - 0.1 && s.beest.happen > 60 && s.beest.stap >= 3 || `${s.tijd.toFixed(1)} s, ${s.beest.happen} happen, maat ${s.beest.stap}`; });
  return uit;
}
