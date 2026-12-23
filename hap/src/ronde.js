// Elke ronde is anders: marktdag, kermis, wielerkoers, regen of een nacht met lichtjes. Het zaadje bepaalt welke, dus bij samen spelen ziet iedereen hetzelfde.
export const RONDES = ["markt", "kermis", "koers", "regen", "nacht"];
export const NAAM = { markt: "Marktdag!", kermis: "Kermis!", koers: "De koers komt voorbij!", regen: "Regen!", nacht: "Nacht met lichtjes" };
export const soortVan = (zaad) => RONDES[zaad % RONDES.length];

// Het parcours van de koers: een lus rond het plein, en een grote lus door het dorp. Overal hetzelfde op hetzelfde moment.
const LUS = [
  [[-24, -22.6], [24, -22.6], [26.6, -20], [26.6, 25], [24, 27.6], [-24, 27.6], [-26.6, 25], [-26.6, -20]],
  [[-1.4, 29], [-1.4, 128], [2, 131.4], [45, 131.4], [48.4, 128], [48.4, 5], [45, 2], [30, 2], [27.4, 4], [27.4, 25], [24, 28]],
].map((p) => { let som = 0; const l = p.map((a, i) => { const b = p[(i + 1) % p.length], ver = Math.hypot(b[0] - a[0], b[1] - a[1]), q = { a, b, van: som, ver }; som += ver; return q; }); return { l, som }; });
export function opParcours(zaad, tijd) {
  const lus = LUS[zaad < 0.62 ? 0 : 1], n = (zaad * 7919) % 1, groep = ((zaad * 6151) % 3 | 0) / 3, snel = 7.2, s = (tijd * snel + (groep + n * 0.1) * lus.som) % lus.som;
  const q = lus.l.find((k) => s < k.van + k.ver) || lus.l[0], f = (s - q.van) / q.ver, dx = (q.b[0] - q.a[0]) / q.ver, dz = (q.b[1] - q.a[1]) / q.ver, opzij = (((zaad * 104729) % 1) - 0.5) * 2.4;
  return { x: q.a[0] + (q.b[0] - q.a[0]) * f - dz * opzij, z: q.a[1] + (q.b[1] - q.a[1]) * f + dx * opzij, draai: Math.atan2(dx, dz) };
}
export const naastParcours = (x, z, ruim) => LUS.some(({ l }) => l.some(({ a, b, ver }) => { const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / ver ** 2)); return Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z) < ruim; }));
