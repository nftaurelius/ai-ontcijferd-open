// Alles wat je kunt eten. Pure gegevens: geen three.js, zodat de testspeler ze ook in Node kan lezen.
//
// stap    vanaf welke maat (0 tot 8) het beest dit kan eten
// rad     straal op de grond, in meter        h     hoogte in meter
// doos    [halve breedte, halve diepte] voor wat hoekig is (huizen, wagens)
// gedrag  "duif" (hipt weg), "mens" (wandelt, vlucht, wordt weer uitgespuwd), "dier" (graast)
// kracht  een krachthapje: even snel (koffie), een zuigende bek (magneet) of een maat groter (gistbol). Voor elke maat eetbaar.
// vast    staat stevig: het beest botst ertegen tot het groot genoeg is

export const SOORTEN = {
  // stap 0: het beest is zo groot als een grapefruit
  friet:      { stap: 0, rad: 0.10, h: 0.05, naam: "frietje" },
  koek:       { stap: 0, rad: 0.10, h: 0.06, naam: "koekje" },
  menukaart:  { stap: 0, rad: 0.15, h: 0.24, naam: "menukaart" },
  krant:      { stap: 0, rad: 0.17, h: 0.06, naam: "krant" },
  // stap 1
  puntzak:    { stap: 1, rad: 0.18, h: 0.42, naam: "puntzak friet" },
  glas:       { stap: 1, rad: 0.15, h: 0.36, naam: "glas limonade" },
  bal:        { stap: 1, rad: 0.21, h: 0.42, naam: "voetbal" },
  duif:       { stap: 1, rad: 0.20, h: 0.36, naam: "duif", gedrag: "duif", snel: 1.5 },
  dagboek:    { stap: 1, rad: 0.20, h: 0.12, naam: "geheim dagboek", geheim: ["dagboek", "doelman", "taart", "postbode"] },
  brief:      { stap: 1, rad: 0.20, h: 0.10, naam: "geheim briefje", geheim: ["wachtwoord", "briefje", "pruik", "sleutel"] },
  suikerspin: { stap: 1, rad: 0.18, h: 0.50, naam: "suikerspin" },
  kaas:       { stap: 1, rad: 0.22, h: 0.16, naam: "kaasbol" },
  kikker:     { stap: 1, rad: 0.18, h: 0.20, naam: "kikker", gedrag: "duif", snel: 1.7 },
  kip:        { stap: 1, rad: 0.20, h: 0.40, naam: "kip", gedrag: "duif", snel: 1.6 },
  drinkbus:   { stap: 1, rad: 0.15, h: 0.30, naam: "drinkbus" },
  // stap 2
  ballonnen:  { stap: 2, rad: 0.32, h: 1.70, naam: "tros ballonnen" },
  paraplu:    { stap: 2, rad: 0.38, h: 0.80, naam: "paraplu" },
  lampion:    { stap: 2, rad: 0.32, h: 1.05, naam: "lampion" },
  stoel:      { stap: 2, rad: 0.32, h: 0.92, naam: "caféstoel" },
  krat:       { stap: 2, rad: 0.36, h: 0.48, naam: "krat" },
  bloembak:   { stap: 2, rad: 0.38, h: 0.72, naam: "bloembak" },
  bord:       { stap: 2, rad: 0.32, h: 0.90, naam: "krijtbord" },
  gans:       { stap: 2, rad: 0.34, h: 0.85, naam: "gans", gedrag: "duif", snel: 2.2 },
  // stap 3
  tafel:      { stap: 3, rad: 0.55, h: 0.80, naam: "cafétafel" },
  fiets:      { stap: 3, rad: 0.72, h: 1.10, naam: "fiets" },
  vuilnisbak: { stap: 3, rad: 0.42, h: 1.15, naam: "vuilnisbak" },
  brievenbus: { stap: 3, rad: 0.36, h: 1.45, naam: "brievenbus" },
  bank:       { stap: 3, rad: 0.62, h: 0.95, naam: "zitbank" },
  mens:       { stap: 3, rad: 0.34, h: 1.75, naam: "bewoner", gedrag: "mens", snel: 4.2 },
  // stap 4
  parasol:    { stap: 4, rad: 1.25, h: 2.60, naam: "parasol", voet: 0.3 },
  boompje:    { stap: 4, rad: 0.95, h: 2.70, naam: "boompje", voet: 0.45 },
  lantaarn:   { stap: 4, rad: 0.35, h: 4.40, naam: "lantaarn" },
  hooibaal:   { stap: 4, rad: 0.95, h: 1.50, naam: "hooibaal" },
  koe:        { stap: 4, rad: 1.05, h: 1.60, naam: "koe", gedrag: "dier", snel: 3.2 },
  renner:     { stap: 3, rad: 0.70, h: 1.60, naam: "wielrenner", gedrag: "renner", snel: 7 },
  botsauto:   { stap: 4, rad: 0.95, h: 1.30, naam: "botsauto" },
  // stap 5
  boog:       { stap: 5, rad: 1.80, h: 4.60, doos: [2.6, 0.4], naam: "aankomstboog" },
  draaimolen: { stap: 6, rad: 3.00, h: 5.40, naam: "draaimolen" },
  reuzenrad:  { stap: 7, rad: 4.60, h: 13.0, doos: [5.0, 1.9], naam: "reuzenrad" },
  auto:       { stap: 5, rad: 1.70, h: 1.55, doos: [0.95, 2.0], naam: "auto" },
  kraam:      { stap: 5, rad: 1.70, h: 2.80, doos: [1.6, 1.2], naam: "marktkraam" },
  boom:       { stap: 5, rad: 1.80, h: 5.20, naam: "boom", voet: 0.6 },
  orgel:      { stap: 5, rad: 1.70, h: 3.80, doos: [1.7, 0.8], naam: "draaiorgel" },
  pomp:       { stap: 5, rad: 1.90, h: 4.40, naam: "dorpspomp" },
  doel:       { stap: 4, rad: 1.60, h: 2.40, doos: [2.6, 0.5], naam: "voetbaldoel" },
  duivenhok:  { stap: 5, rad: 1.50, h: 4.20, naam: "duivenhok" },
  // stap 6
  frituur:    { stap: 6, rad: 3.00, h: 3.90, doos: [3.0, 1.9], naam: "frituur" },
  camion:     { stap: 6, rad: 2.80, h: 3.10, doos: [1.3, 3.1], naam: "vrachtwagen" },
  populier:   { stap: 6, rad: 1.70, h: 10.5, naam: "populier", voet: 0.8 },
  tent:       { stap: 6, rad: 2.60, h: 4.60, naam: "feesttent" },
  boot:       { stap: 6, rad: 3.20, h: 2.60, doos: [1.6, 4.6], naam: "binnenschip" },
  kapel:      { stap: 6, rad: 2.40, h: 5.80, doos: [2.0, 2.4], naam: "kapelletje" },
  // stap 7
  huisA:      { stap: 7, rad: 3.80, h: 10.4, doos: [3.2, 4.0], naam: "huis met trapgevel" },
  huisB:      { stap: 7, rad: 3.80, h: 9.20, doos: [3.2, 4.0], naam: "rijhuis" },
  huisC:      { stap: 7, rad: 3.80, h: 8.40, doos: [3.2, 4.0], naam: "winkelhuis" },
  schuur:     { stap: 7, rad: 5.00, h: 7.50, doos: [4.2, 6.0], naam: "schuur" },
  sluis:      { stap: 7, rad: 7.00, h: 7.00, doos: [7.6, 2.4], naam: "sluis" },
  // stap 8
  kasteel:    { stap: 8, rad: 9.00, h: 21.0, doos: [9.0, 6.5], naam: "kasteel" },
  watertoren: { stap: 8, rad: 4.80, h: 26.0, naam: "watertoren" },
  kerk:       { stap: 8, rad: 9.00, h: 17.0, doos: [6.5, 11.0], naam: "kerk" },
  toren:      { stap: 8, rad: 4.50, h: 44.0, doos: [4.2, 4.2], naam: "kerktoren" },
  gemeentehuis:{ stap: 8, rad: 7.50, h: 17.0, doos: [7.5, 5.0], naam: "gemeentehuis" },
  molen:      { stap: 8, rad: 4.60, h: 19.0, naam: "molen" },
  // Nieuw sinds v1.1. Altijd achteraan toevoegen: bij samen spelen reist het volgnummer over het net.
  koffie:     { stap: 0, rad: 0.20, h: 0.30, naam: "kop koffie", kracht: 6 },
  magneet:    { stap: 0, rad: 0.20, h: 0.34, naam: "magneet", kracht: 7 },
  gistbol:    { stap: 0, rad: 0.20, h: 0.30, naam: "gistbol", kracht: 8 },
  peperkoek:  { stap: 0, rad: 0.13, h: 0.05, naam: "peperkoeken mannetje" },
  kerstbal:   { stap: 1, rad: 0.19, h: 0.42, naam: "kerstbal" },
  cadeau:     { stap: 2, rad: 0.34, h: 0.52, naam: "cadeau" },
  sneeuwpop:  { stap: 3, rad: 0.48, h: 1.60, naam: "sneeuwpop" },
  schaatser:  { stap: 3, rad: 0.36, h: 1.75, naam: "schaatser", gedrag: "renner", snel: 4 },
  kerstboom:  { stap: 4, rad: 0.95, h: 2.60, naam: "kerstboom", voet: 0.4 },
  spar:       { stap: 6, rad: 2.60, h: 9.00, naam: "grote kerstboom", voet: 1.1 },
  snoep:      { stap: 0, rad: 0.11, h: 0.08, naam: "snoepje" },
  muzikant:   { stap: 3, rad: 0.40, h: 1.80, naam: "muzikant", gedrag: "renner", snel: 2 },
  wagen:      { stap: 6, rad: 2.60, h: 4.20, doos: [1.5, 2.6], naam: "praalwagen", gedrag: "renner", snel: 2 },
  reus:       { stap: 6, rad: 1.60, h: 6.60, naam: "reus", gedrag: "renner", snel: 2 },
};
export const KRACHT = ["koffie", "magneet", "gistbol"];
for (const [id, s] of Object.entries(SOORTEN)) s.id = id;

// Waaruit wordt bijgevuld als er te weinig eetbaars in de buurt is.
export const AANVULLING = [
  ["friet", "friet", "koek", "krant", "menukaart"],
  ["puntzak", "glas", "bal", "duif"],
  ["krat", "bloembak", "stoel", "gans"],
  ["fiets", "vuilnisbak", "fiets", "mens"],
  ["boompje", "hooibaal", "koe"],
  ["auto", "boom", "boom"],
  ["populier", "tent", "populier"],
  ["huisA", "huisB", "huisC", "schuur"],
];

// Eén ding in het dorp. Altijd dezelfde velden in dezelfde volgorde: dat houdt de spelregels snel, ook op een oude telefoon.
export const maakDing = (nr, s, x, z, draai, zaad, extra) => {
  const d = { nr, s, x, z, y: 0, draai, zaad, staat: "vrij", ht: 0, duur: 0.2, door: null, van: null, uit: null, naar: null, wiebel: 0, wx: 0, wz: 0, rx: 0, rz: 0, rol: 0, vx: 0, vz: 0, vy: 0, wacht: 0, immuun: 0, tuimel: 0, boos: 0, bang: 0, gaat: false, loopt: false, wil: 0, denk: zaad * 3, kijk: 0, liep: false, vr: -1, act: 0, actT: 0 };
  return extra ? Object.assign(d, extra) : d;
};
