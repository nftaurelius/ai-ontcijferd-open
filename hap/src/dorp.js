// Legt het dorp aan: welke dingen staan waar. Meters, x = oost, z = zuid (naar de camera toe).
// Het plein ligt in het midden, de kerk erboven, de straten lopen naar buiten, de vaart ligt in het oosten.
import { SOORTEN, maakDing } from "./soorten.js";
import { naastParcours, opWeg, STOET, stoetZaad, IJS } from "./ronde.js";

export const GRENS = 150; // zo ver kan het beest van het midden
export const PLEIN = { x: 24, zn: -20, zz: 24 };
export const VAART = { x: 72, half: 6.5 };

// Vlakken op de grond, van onder naar boven getekend.
export const GROND = [
  { soort: "straat", x: 0, z: 88, b: 9, d: 128 },
  { soort: "straat", x: -88, z: 2, b: 128, d: 9 },
  { soort: "straat", x: 87, z: 2, b: 126, d: 9 },
  { soort: "straat", x: 48, z: 0, b: 7, d: 268 },
  { soort: "straat", x: 0, z: 131, b: 262, d: 7 },
  { soort: "straat", x: -4, z: -132, b: 254, d: 7 },
  { soort: "straat", x: -10, z: -112, b: 7, d: 40 },
  { soort: "water", x: VAART.x, z: 0, b: VAART.half * 2, d: 308 },
  { soort: "brug", x: VAART.x, z: 131, b: 17, d: 8 },
  { soort: "brug", x: VAART.x, z: -132, b: 17, d: 8 },
  { soort: "brug", x: VAART.x, z: 2, b: 17, d: 10 },
  { soort: "straat", x: 4, z: -90, b: 88, d: 8 },
  { soort: "tegels", x: 0, z: 2, b: 60, d: 56 },
  { soort: "tegels", x: 0, z: -44, b: 34, d: 40 },
  { soort: "kassei", x: 0, z: 2, b: 48, d: 44 },
  { soort: "ster", x: 0, z: 2, b: 11, d: 11 },
  { soort: "kassei", x: -14, z: -122, b: 40, d: 26 },
  { soort: "kassei", x: 116, z: 4, b: 32, d: 36 },
  { soort: "tegels", x: 0, z: 118, b: 40, d: 24 },
  { soort: "tegels", x: -124, z: 4, b: 34, d: 34 },
  { soort: "aarde", x: -72, z: -58, b: 44, d: 40 },
  { soort: "sport", x: -62, z: 62, b: 52, d: 34 },
];

export function legDorpAan(t, ronde = "markt") {
  const dingen = [];
  const zet = (id, x, z, draai = 0, extra) => {
    const s = SOORTEN[id];
    const d = maakDing(0, s, x, z, draai, t.r(), extra);
    dingen.push(d);
    return d;
  };
  // Staat hier al iets? (alleen tegenover alles wat er al ligt; het aanleggen gebeurt één keer)
  const vrij = (x, z, rad) => dingen.every((d) => {
    const ruim = d.s.doos ? Math.hypot(...d.s.doos) * 0.85 : d.s.voet ?? d.s.rad;
    return Math.hypot(d.x - x, d.z - z) > ruim + rad;
  });
  const probeer = (id, x, z, draai, ruimte = 0.05) =>
    !((ronde === "koers" || ronde === "stoet") && SOORTEN[id].stap > 1 && id !== "mens" && naastParcours(x, z, SOORTEN[id].rad * 0.6 + 1.6, ronde === "stoet")) && vrij(x, z, SOORTEN[id].rad + ruimte) ? zet(id, x, z, draai ?? t.tussen(0, 6.28)) : null;

  // --- De grote stukken staan vast, zodat je het dorp leert kennen ---
  zet("kerk", 0, -47, 0);
  zet("toren", 0, -31.5, 0);
  // Vier wijken aan de rand, elk met een eigen pleintje en een groot gebouw.
  zet("kasteel", -14, -140, 0);
  zet("sluis", VAART.x, -34, 0);
  zet("watertoren", -139, -14, 0);
  zet("molen", 138, 34, -0.8);
  zet("gemeentehuis", 26, 143, Math.PI);
  zet("doel", -84.5, 62, Math.PI / 2); zet("doel", -39.5, 62, -Math.PI / 2);
  const huis = () => t.kies(["huisA", "huisB", "huisC", "huisB"]);
  // Rijen rond het plein. Een huis kijkt met zijn gevel (+z) naar het plein.
  for (let z = -16.5; z <= 22; z += 6.6) {
    if (Math.abs(z - 2) < 6.5) continue;
    zet(huis(), -33, z, Math.PI / 2);
    zet(huis(), 33, z, -Math.PI / 2);
  }
  zet("gemeentehuis", 19.5, 35.5, Math.PI);
  for (const x of [-26, -19.4, -12.8]) zet(huis(), x, 34.5, Math.PI);
  for (const x of [-24.6, -18, 18, 24.6]) zet(huis(), x, -29, 0);
  // Langs de straten naar buiten: huizen, met hier en daar een tuin.
  for (let x = 44; x < 98; x += 7.4) {
    for (const kant of [-1, 1]) {
      if (t.kans(0.86)) zet(huis(), -x, 2 + kant * 11.5, kant > 0 ? Math.PI : 0);
      else zet("boom", -x, 2 + kant * 11, 0);
      if (x > 82 && t.kans(0.7)) zet(huis(), x + 4, 2 + kant * 11.5, kant > 0 ? Math.PI : 0);
    }
  }
  for (let z = 52; z < 100; z += 7.4) {
    for (const kant of [-1, 1]) if (t.kans(0.82)) zet(huis(), kant * 11.5, z, kant > 0 ? -Math.PI / 2 : Math.PI / 2);
  }
  // Een rij langs de oostelijke weg, en een gehucht in het noorden.
  for (const [a, e] of [[-98, -40], [54, 98]]) for (let z = a; z < e; z += 7.4) if (t.kans(0.75)) zet(huis(), 38.5, z, Math.PI / 2);
  for (let x = -34; x < 32; x += 7.4) if (t.kans(0.8)) zet(huis(), x, -99, 0);
  zet("molen", -86, -84, 0.4);
  zet("schuur", -48, -76, 0.2);
  zet("schuur", -34, 88, -0.3);
  for (const [x, z] of [[-78, 86], [-24, 62], [24, 70], [-22, -72], [96, 60], [94, -66], [16, -70]]) probeer("tent", x + t.tussen(-3, 3), z + t.tussen(-3, 3));
  zet("kapel", 22, -78, 0.2);
  zet("kapel", -92, 34, 1.2);
  zet("duivenhok", 28, 52, 0.4);
  zet("duivenhok", -44, -46, -0.5);
  zet("duivenhok", 94, -32, 0.8);
  for (const z of [-104, -66, 44, 78, 112]) zet("boot", VAART.x + t.tussen(-1.5, 1.5), z + t.tussen(-6, 6), t.tussen(-0.1, 0.1));

  // --- Het plein: frituur, markt, terrassen ---
  zet("frituur", 18, -13.5, -0.35);
  zet("orgel", 2.6, -5.8, -0.12);
  for (const [x, z] of [[-21, 21.5], [21, 21.5], [-21, -18], [-13, 21.8], [13.5, 21.8]]) zet("boom", x, z, x);
  // Wat er vandaag te doen is, krijgt de beste plek.
  if (ronde === "kermis") {
    zet("draaimolen", -13, -8, 0); zet("reuzenrad", -3, 118, 0); zet("draaimolen", 113, 6, 0); zet("reuzenrad", -62, 62, 0.2); zet("tent", 11.5, 3, 0.2);
    for (let i = 0; i < 9; i++) probeer("botsauto", 116 + t.tussen(-10, 10), 4 + t.tussen(-13, 13)); for (let i = 0; i < 9; i++) probeer("botsauto", -7 + t.tussen(-6, 6), 15 + t.tussen(-4, 5));
    for (let i = 0; i < 16; i++) probeer("ballonnen", t.tussen(-22, 22), t.tussen(-18, 22)); for (let i = 0; i < 44; i++) probeer("suikerspin", t.tussen(-21, 21), t.tussen(-18, 21));
  }
  if (ronde === "koers") {
    zet("boog", 0, 27.6, Math.PI / 2); zet("boog", 0, -22.6, Math.PI / 2); for (let i = 0; i < 60; i++) { const d = zet("renner", 0, 0, 0); Object.assign(d, opWeg("renner", d.zaad, 0)); }
    for (let i = 0; i < 34; i++) probeer("drinkbus", t.tussen(-23, 23), t.tussen(-20, 25)); for (let i = 0; i < 46; i++) { const k = i % 4, a = t.tussen(-22, 24); k < 2 ? probeer("mens", a, k ? 25.2 : -20.2, k ? 0 : Math.PI) : probeer("mens", k === 2 ? 24.4 : -24.4, a, k === 2 ? 1.57 : -1.57); }
  }
  if (ronde === "stoet") {
    for (const lus of [0, 1]) STOET.forEach(([id], i) => { const zaad = stoetZaad(lus, i), p = opWeg(id, zaad, 0); zet(id, p.x, p.z, p.draai, { zaad }); });
    for (let i = 0; i < 52; i++) { const k = i % 4, a = t.tussen(-12, 14), b = t.kies([-1, 1]) * t.tussen(2.4, 3.4); k < 2 ? probeer("mens", a, (k ? 18.6 : -14.6) + b, b > 0 ? Math.PI : 0) : probeer("mens", (k === 2 ? 12.5 : -12.5) + b, a, b > 0 ? -1.57 : 1.57); } // het volk staat langs de kant
    for (let i = 0; i < 60; i++) { const p = opWeg("reus", stoetZaad(0, i % 20), t.tussen(0, 60)); probeer("snoep", p.x + t.tussen(-2.5, 2.5), p.z + t.tussen(-2.5, 2.5)); } for (let i = 0; i < 10; i++) probeer("ballonnen", t.tussen(-22, 22), t.tussen(-18, 22));
  }
  if (ronde === "winter") {
    zet("spar", -10.5, -6.5, 0); zet("spar", 0, 118, 0); zet("spar", 116, 4, 0); for (let i = 0; i < 9; i++) { const d = zet("schaatser", IJS.x, IJS.z, 0); Object.assign(d, opWeg("schaatser", d.zaad, 0)); }
    for (let i = 0; i < 13; i++) probeer("sneeuwpop", t.tussen(-23, 23), t.tussen(-19, 23)); for (let i = 0; i < 26; i++) probeer("sneeuwpop", t.tussen(-100, 100), t.tussen(-100, 100));
    for (let i = 0; i < 22; i++) { const w = t.tussen(0, 6.28), v = t.tussen(2.4, 5); probeer("cadeau", -10.5 + Math.sin(w) * v, -6.5 + Math.cos(w) * v); }
    for (let i = 0; i < 26; i++) probeer("kerstbal", t.tussen(-22, 22), t.tussen(-18, 22)); for (let i = 0; i < 44; i++) probeer("peperkoek", t.tussen(-22, 22), t.tussen(-18, 22));
    for (let i = 0; i < 26; i++) probeer("kerstboom", t.tussen(-26, 26), t.tussen(-21, 27));
  }
  if (ronde === "regen") { for (let i = 0; i < 40; i++) probeer("kikker", t.tussen(-23, 23), t.tussen(-19, 23)); for (let i = 0; i < 26; i++) probeer("paraplu", t.tussen(-23, 23), t.tussen(-19, 23)); for (let i = 0; i < 3; i++) { const x = t.tussen(-16, 16), z = t.tussen(-10, 18); for (let k = 0; k < 4; k++) probeer("gans", x + t.tussen(-1.6, 1.6), z + t.tussen(-1.6, 1.6)); } }
  if (ronde === "nacht") { for (let i = 0; i < 40; i++) probeer("lampion", t.tussen(-24, 24), t.tussen(-20, 24)); for (const [px, pz] of [[-14, -122], [116, 4], [0, 118], [-124, 4]]) for (let i = 0; i < 9; i++) probeer("lampion", px + t.tussen(-14, 14), pz + t.tussen(-9, 9)); }
  if (ronde === "markt") { for (const [x, z] of [[4, 8], [-3, 9], [15, 7]]) zet("kraam", x, z, t.tussen(-0.3, 0.3)); for (let i = 0; i < 26; i++) probeer("kaas", t.tussen(-20, 20), t.tussen(-13, 14)); for (let i = 0; i < 24; i++) probeer("kip", t.tussen(-20, 20), t.tussen(-13, 18)); }
  const kramen = [[-15, -10], [-8, -11], [-1, -10], [-16, -1], [-8, -1], [9, 0], [16, 1], [9, -8]];
  for (const [x, z] of kramen) if (t.kans(0.85)) probeer("kraam", x + t.tussen(-1, 1), z + t.tussen(-0.8, 0.8), t.tussen(-0.25, 0.25), -0.4);
  const terras = (cx, cz, nx, nz) => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = cx + i * 3.1 + t.tussen(-0.3, 0.3), z = cz + j * 3.1 + t.tussen(-0.3, 0.3);
      if (!vrij(x, z, 1.1)) continue;
      zet((i + j) % 2 ? "tafel" : "parasol", x, z, t.tussen(0, 6));
      const n = 3 + (t.kans(0.5) ? 1 : 0), a0 = t.tussen(0, 6);
      for (let k = 0; k < n; k++) {
        const a = a0 + (k * 6.28) / n;
        zet("stoel", x + Math.sin(a) * 1.05, z + Math.cos(a) * 1.05, a + Math.PI + t.tussen(-0.3, 0.3));
      }
    }
  };
  terras(-20.5, 9, 3, 4);
  terras(10, 10, 4, 3);
  terras(-7, 14, 2, 2);

  // De pleintjes in de wijken: kramen, terras, bomen, volk en klein spul.
  for (const [px, pz, b, d] of [[-14, -122, 18, 10], [116, 4, 14, 16], [0, 118, 18, 10], [-124, 4, 15, 15]]) {
    for (let i = 0; i < 4; i++) probeer("kraam", px + t.tussen(-b, b) * 0.8, pz + t.tussen(-d, d) * 0.8, t.tussen(-0.3, 0.3), 0.6);
    terras(px - b * 0.6, pz - 1, 2, 2);
    for (const [kx, kz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { zet("lantaarn", px + kx * b, pz + kz * d); probeer("boom", px + kx * (b - 3), pz + kz * (d - 2.5)); }
    for (const [id, n] of [["mens", 7], ["fiets", 6], ["vuilnisbak", 3], ["bank", 3], ["boompje", 5], ["krat", 7], ["bloembak", 7], ["bal", 4], ["auto", 2]]) for (let i = 0; i < n; i++) probeer(id, px + t.tussen(-b, b), pz + t.tussen(-d, d));
  }
  // Huizen langs de buitenste straten.
  for (let x = -128; x < 132; x += 7.4) {
    if (Math.abs(x - VAART.x) < 13 || Math.abs(x - 48) < 7) continue;
    if (Math.abs(x) > 24 && t.kans(0.6)) zet(huis(), x, 142, Math.PI);
    if ((x < -44 || x > 16) && t.kans(0.55)) zet(huis(), x, -143, 0);
  }
  for (let z = -112; z < 112; z += 7.4) { if (Math.abs(z - 4) > 24 && t.kans(0.5)) zet(huis(), 141, z, -Math.PI / 2); if (Math.abs(z - 4) > 24 && t.kans(0.4)) zet(huis(), -141, z, Math.PI / 2); }

  // --- Straatmeubilair en wagens ---
  for (const [x, z] of [[-23, -17], [23, -18], [-23, 23], [23, 23], [0, 23], [-23, 2], [23, 2], [-9, -19], [9, -19]]) zet("lantaarn", x, z);
  zet("pomp", 0, 2, 0.4);
  for (const [x, z, d] of [[-3.4, -1.4, -2.2], [3.4, 5.2, 0.8], [-22.4, -13, 1.57], [22.4, -6, -1.57], [-6, 22.2, Math.PI], [6, 22.2, Math.PI]]) zet("bank", x, z, d);
  for (const [x, z, d] of [[14.2, -10.6, -0.2], [-12.6, 6.6, 0.3], [6.8, 11.5, -0.4], [-25.6, 17, 1.4], [25.6, 9, -1.4], [-9.5, 24.6, 2.9]]) zet("bord", x, z, d);
  for (let x = -98; x < 100; x += 15) if (Math.abs(x) > 40 && Math.abs(x - VAART.x) > 9) { zet("lantaarn", x, -3.2); zet("lantaarn", x + 7, 7.2); }
  for (let z = 48; z < 100; z += 13) { zet("lantaarn", -5.2, z); zet("lantaarn", 5.2, z + 6); }
  const wagen = (x, z, d) => probeer(t.kans(0.84) ? "auto" : "camion", x, z, d + (t.kans(0.5) ? Math.PI : 0), -0.2);
  for (let x = 42; x < 100; x += 6.4) {
    if (t.kans(0.6)) wagen(-x, -0.6, Math.PI / 2);
    if (t.kans(0.6)) wagen(-x - 2, 4.8, Math.PI / 2);
    if (x > 82) wagen(x, 4.8, Math.PI / 2);
  }
  for (let z = 32; z < 102; z += 6.4) { if (t.kans(0.6)) wagen(-2.6, z, 0); if (t.kans(0.6)) wagen(2.6, z + 2, 0); }
  for (let z = -92; z < 92; z += 7.5) if (Math.abs(z - 2) > 7 && t.kans(0.6)) wagen(48 + (t.kans(0.5) ? 1.8 : -1.8), z, 0);
  for (const [x, z] of [[-22, -8], [21, 6], [-4, 21.5], [26.5, -22], [-27, 26], [-13, -17], [6, -17]]) probeer("brievenbus", x, z, 0);
  for (let i = 0; i < 26; i++) probeer("vuilnisbak", t.tussen(-27, 27), t.tussen(-21, 27));
  // Fietsen: in rekken, en losse langs de straten.
  for (const [x, z, n] of [[-6, -17.5, 6], [12, 21, 7], [-21, 5, 4], [27.5, -4, 5], [-3, 27.5, 5]])
    for (let i = 0; i < n; i++) probeer("fiets", x + i * 0.95, z, t.tussen(-0.12, 0.12), -0.35);
  for (let i = 0; i < 26; i++) { const a = t.tussen(-95, 95); t.kans(0.5) ? probeer("fiets", a, t.kies([-2.8, 7]), t.tussen(0, 6)) : probeer("fiets", t.kies([-4.6, 4.6]), 34 + Math.abs(a) * 0.65, t.tussen(0, 6)); }

  // --- Groen: bomen, velden, boerderij ---
  for (const kant of [-1, 1]) for (let z = -60; z < -26; z += 6) if (z < -34) zet("boom", kant * 13.5 + t.tussen(-0.7, 0.7), z, t.tussen(0, 6));
  for (let z = -100; z < 104; z += 9) for (const x of [61.5, 82.5]) if (Math.abs(z - 2) > 8) zet("populier", x + t.tussen(-0.6, 0.6), z + t.tussen(-1.5, 1.5));
  for (let i = 0; i < 130; i++) {
    const x = t.tussen(-104, 104), z = t.tussen(-104, 104);
    if (Math.abs(x) < 38 && z > -62 && z < 42) continue;
    if (Math.abs(z - 2) < 18 || Math.abs(x) < 17 || Math.abs(x - 48) < 6 || Math.abs(x - VAART.x) < 12) continue;
    if (Math.abs(x + 62) < 27 && Math.abs(z - 62) < 18) continue;
    probeer(t.kies(["boom", "boom", "boompje", "populier"]), x, z);
  }
  for (let i = 0; i < 16; i++) probeer("koe", t.tussen(-92, -54), t.tussen(-75, -42));
  for (let i = 0; i < 18; i++) probeer("hooibaal", t.tussen(-100, -40), t.tussen(-100, -30));
  for (let i = 0; i < 12; i++) probeer("koe", t.tussen(86, 104), t.tussen(20, 90));
  for (let i = 0; i < 22; i++) probeer("boompje", t.tussen(-36, 36), t.kies([-24, 28.3, -23]));

  for (let i = 0; i < 150; i++) {
    const x = t.tussen(-146, 146), z = t.tussen(-146, 146);
    if (Math.abs(x) < 106 && Math.abs(z) < 106) continue;
    if (Math.abs(Math.abs(z) - 131.5) < 7 || Math.abs(z - 2) < 24 || Math.abs(x) < 26 || Math.abs(x - 48) < 6 || Math.abs(x - VAART.x) < 12) continue;
    probeer(t.kies(["boom", "boom", "populier", "hooibaal", "boompje", "koe"]), x, z);
  }
  for (let i = 0; i < 24; i++) { const a = t.tussen(-128, 128); if (Math.abs(a - VAART.x) > 10) probeer("auto", a, t.kies([129.6, 132.6, -133.6, -130.6]), Math.PI / 2, -0.2); }

  // --- Bewoners en dieren ---
  for (let i = 0; i < 26; i++) probeer("mens", t.tussen(-23, 23), t.tussen(-19, 23));
  for (let i = 0; i < 26; i++) t.kans(0.6) ? probeer("mens", t.tussen(-95, 95), t.tussen(-2, 6)) : probeer("mens", t.tussen(-4, 4), t.tussen(30, 98));
  for (let i = 0; i < 18; i++) probeer("mens", t.tussen(-84, -40), t.tussen(48, 76));
  for (let i = 0; i < 7; i++) { const x = t.tussen(-20, 20), z = t.tussen(-16, 20); for (let k = 0; k < 5; k++) probeer("duif", x + t.tussen(-1.3, 1.3), z + t.tussen(-1.3, 1.3)); }
  for (let i = 0; i < 3; i++) { const x = t.tussen(58, 63), z = t.tussen(-60, 60); for (let k = 0; k < 5; k++) probeer("gans", x + t.tussen(-2, 2), z + t.tussen(-2, 2)); }

  // --- Klein spul op het plein: de eerste happen ---
  const klein = (id, n, x0, x1, z0, z1) => { for (let i = 0; i < n; i++) probeer(id, t.tussen(x0, x1), t.tussen(z0, z1), undefined, 0.02); };
  klein("krat", 34, -23, 23, -19, 22);
  klein("bloembak", 30, -27, 27, -22, 27);
  klein("puntzak", 40, -20, 23, -18, 20);
  klein("glas", 46, -22, 22, -8, 22);
  klein("bal", 12, -22, 22, -18, 22);
  klein("bal", 8, -84, -40, 48, 76);
  klein("menukaart", 60, -22, 22, -8, 22);
  klein("krant", 46, -22, 22, -18, 22);
  if (t.kans(0.7)) klein("dagboek", 1, -24, 24, -14, 26); if (t.kans(0.7)) klein("brief", 1, -24, 24, -14, 26); // zeldzaam: wie ze eet, praat ze straks na
  klein("koek", 60, -22, 22, -18, 22);
  klein("friet", 130, -20, 23, -18, 20);
  if (ronde === "winter") return dingen.filter((d) => d.s.stap < 3 || d.s.id === "schaatser" || Math.hypot(d.x - IJS.x, d.z - IJS.z) > IJS.r + (d.s.voet ?? d.s.rad) * 0.8); // de ijsbaan blijft vrij
  if (ronde === "stoet") return dingen.filter((d) => d.s.stap < 3 || d.s.stap > 6 || d.s.gedrag || d.s.id === "orgel" || !naastParcours(d.x, d.z, (d.s.voet ?? d.s.rad) * 0.7 + 1.5, true)); // de weg moet vrij zijn
  return dingen;
}

// Waar de ronde begint. Altijd op het plein, telkens op een andere plek.
export const STARTPLEKKEN = [[-13.4, 8.4], [2.5, 6], [6.5, 14.2], [12.5, -4.4], [-4.5, -5.6], [-12, -5.5], [1.5, 17.5], [-18.5, 15.5], [19.5, 16], [-19, -14.5]];
