// Elke ronde is anders: marktdag, kermis, wielerkoers, regen, een nacht met lichtjes, sneeuw of een reuzenstoet. Het zaadje bepaalt welke, dus bij samen spelen ziet iedereen hetzelfde.
export const RONDES = ["markt", "kermis", "koers", "regen", "nacht", "winter", "stoet"];
export const NAAM = { markt: "Marktdag!", kermis: "Kermis!", koers: "De koers komt voorbij!", regen: "Regen!", nacht: "Nacht met lichtjes", winter: "Het heeft gesneeuwd!", stoet: "De reuzen komen!" };
export const soortVan = (zaad) => RONDES[zaad % RONDES.length];

// Het parcours van de koers: een lus rond het plein, en een grote lus door het dorp. Overal hetzelfde op hetzelfde moment.
const LUS = [
  [[-24, -22.6], [24, -22.6], [26.6, -20], [26.6, 25], [24, 27.6], [-24, 27.6], [-26.6, 25], [-26.6, -20]],
  [[-1.4, 29], [-1.4, 128], [2, 131.4], [45, 131.4], [48.4, 128], [48.4, 5], [45, 2], [30, 2], [27.4, 4], [27.4, 25], [24, 28]],
  [[-10.5, -14.6], [10.5, -14.6], [12.5, -12.6], [12.5, 16.6], [10.5, 18.6], [-10.5, 18.6], [-12.5, 16.6], [-12.5, -12.6]], // alleen de stoet: dwars over het plein, tussen de kramen door
].map((p) => { let som = 0; const l = p.map((a, i) => { const b = p[(i + 1) % p.length], ver = Math.hypot(b[0] - a[0], b[1] - a[1]), q = { a, b, van: som, ver }; som += ver; return q; }); return { l, som }; });
export function opParcours(zaad, tijd) {
  const lus = LUS[zaad < 0.62 ? 0 : 1], n = (zaad * 7919) % 1, groep = ((zaad * 6151) % 3 | 0) / 3, snel = 7.2, s = (tijd * snel + (groep + n * 0.1) * lus.som) % lus.som;
  const q = lus.l.find((k) => s < k.van + k.ver) || lus.l[0], f = (s - q.van) / q.ver, dx = (q.b[0] - q.a[0]) / q.ver, dz = (q.b[1] - q.a[1]) / q.ver, opzij = (((zaad * 104729) % 1) - 0.5) * 2.4;
  return { x: q.a[0] + (q.b[0] - q.a[0]) * f - dz * opzij, z: q.a[1] + (q.b[1] - q.a[1]) * f + dx * opzij, draai: Math.atan2(dx, dz) };
}
// De reuzenstoet: voorop de fanfare, dan de reuzen en de praalwagens. Twee stoeten, elk op hun eigen lus. In het zaadje van een
// ding zit zijn plaats in de rij: [soort, meters achter de kop, meters opzij].
export const STOET = [...[0, 1, 2, 3].flatMap((r) => [-1, 0, 1].map((k) => ["muzikant", r * 1.7, k * 1.25])), ["reus", 9.5, 0], ["reus", 14, 0], ["wagen", 21, 0], ["muzikant", 27, -1], ["muzikant", 27, 1], ["reus", 31, 0], ["wagen", 38, 0], ["reus", 45, 0]];
export const stoetZaad = (lus, i) => (lus * 500 + i) / 1000;
function opStoet(zaad, tijd) {
  const n = Math.round(zaad * 1000), kop = n >= 500 ? 1 : 0, lus = LUS[kop ? 1 : 2], [, na, opzij] = STOET[(n % 500) % STOET.length], s = (((tijd * 2.1 + (kop ? 30 : 84) - na) % lus.som) + lus.som) % lus.som;
  const q = lus.l.find((k) => s < k.van + k.ver) || lus.l[0], f = (s - q.van) / q.ver, dx = (q.b[0] - q.a[0]) / q.ver, dz = (q.b[1] - q.a[1]) / q.ver;
  return { x: q.a[0] + (q.b[0] - q.a[0]) * f - dz * opzij, z: q.a[1] + (q.b[1] - q.a[1]) * f + dx * opzij, draai: Math.atan2(dx, dz) };
}
// De ijsbaan op het plein, alleen als het gesneeuwd heeft. Op ijs glijdt iedereen door, ook op de bevroren vaart.
export const IJS = { x: 11, z: 3, r: 7.6 };
export const opIjs = (x, z) => Math.hypot(x - IJS.x, z - IJS.z) < IJS.r || (Math.abs(x - 72) < 6.2 && Math.abs(z - 2) > 5.2);
function opBaan(zaad, tijd) { const r = IJS.r * (0.4 + 0.45 * ((zaad * 7919) % 1)), w = (tijd * (2.6 + 1.6 * ((zaad * 6151) % 1))) / r + zaad * 6.283; return { x: IJS.x + Math.sin(w) * r, z: IJS.z + Math.cos(w) * r, draai: w + Math.PI / 2 }; }
// Wie een vaste weg volgt, staat op elk toestel op hetzelfde moment op dezelfde plaats.
export const opWeg = (id, zaad, tijd) => (id === "schaatser" ? opBaan : id === "renner" ? opParcours : opStoet)(zaad, tijd);
export const naastParcours = (x, z, ruim, stoet = false) => LUS.slice(stoet ? 1 : 0, stoet ? 3 : 2).some(({ l }) => l.some(({ a, b, ver }) => { const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / ver ** 2)); return Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z) < ruim; }));
