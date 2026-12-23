// Start, besturing, schermen. Het spel begint meteen; de klok loopt vanaf de eerste beweging.
import { Spel } from "./spel.js";
import { LEVELS, STREKEN, voortgang, sterren, isOpen, eerstvolgende, doelwit, doelTekst, tip } from "./levels.js";
import { Weergave } from "./weergave.js";
import { Geluid } from "./geluid.js";
import { Speler } from "./speler.js";
import { SOORTEN } from "./soorten.js";
import { rivalen } from "./rivalen.js";
import { kleurVan } from "./anderen.js";
import { Samen, NAMEN, kies, nieuweCode } from "./samen.js";
import { SERVER } from "./adres.js";
import { NAAM, RONDES } from "./ronde.js";
import { Podium } from "./podium.js";
import { maakKaart } from "./kaart.js";
import { kleed } from "./tooi.js";
import { dieet, haalbaar } from "./taal.js";
import { SOORT, INHOUD } from "./teksten.js";
import { draaiTests } from "./proef.js";

const $ = (id) => document.getElementById(id);
const doek = $("doek"), hash = location.hash;
// Opslag is een extraatje: lukt het niet, dan speelt alles gewoon door.
const kast = { lees() { try { return JSON.parse(localStorage.getItem("hap") || "{}"); } catch { return {}; } }, zet(o) { try { localStorage.setItem("hap", JSON.stringify({ ...kast.lees(), ...o })); } catch { /* geen opslag */ } } };
const bewaard = kast.lees();

let beeld; const geluid = new Geluid();
try { beeld = new Weergave(doek); } catch { document.body.insertAdjacentHTML("beforeend", '<section class="blad" style="top:30%"><h2>Dit lukt hier niet</h2><p>Hap tekent in 3D en dat kan deze browser niet. Probeer een andere browser of een ander toestel.</p></section>'); throw new Error("geen WebGL"); }

const podium = new Podium(beeld, geluid, $("ballon"), $("iris"), $("over"), (t) => ($("melding").textContent = t)); podium.af = uitslag; podium.gevraagd = () => (spel.level ? gehaald && podium.dieet[0]?.id : wens?.id);
let bron = "", anker = null, los = null, muis = null; const toets = new Set();
let uit = { x: 0, z: 0 };
let samen = null, getoond = "";
let spel, bezig = false, pauze = false, eindT = 0, traagT = 0, bots = null, gelui = 0, tel = 99, puntenBeeld = 0, best = bewaard.best || 0;
const stuur = { x: 0, z: 0 };

// Nooit twee keer na elkaar dezelfde soort ronde, en de allereerste is marktdag.
let zak = [];
function volgende() { const eerst = !spel; if (!zak.length) { zak = RONDES.map((_, i) => i).filter((i) => !spel || RONDES[i] !== spel.ronde).sort(() => Math.random() - 0.5); if (eerst && !bewaard.best) zak = RONDES.map((_, i) => i).slice(1).sort(() => Math.random() - 0.5).concat(0); } return ((Math.random() * 1e8) | 0) * RONDES.length + zak.pop(); }
function nieuw(zaad = volgende()) {
  klaarzetten(new Spel(zaad, { spelers: [{ nr: 0, van: "ik", naam: "Jij", kleur: 0 }, ...rivalen(3, zaad)] })); kiesWens(); setTimeout(() => roep(NAAM[spel.ronde]), 350);
}
// --- De tocht: levels ---
// tocht: { id: { s: beste aantal sterren, n: pogingen, p: portret } }. Wie voor het eerst komt, begint met het eerste level.
let tocht = bewaard.tocht || {}, gehaald = 0, doelT = 0, doelOud = "", foutOud = 0;
function level(i) {
  const l = LEVELS[i], zaad = ((Math.random() * 1e7) | 0) * RONDES.length + RONDES.indexOf(l.ronde); kast.zet({ modus: "tocht" });
  klaarzetten(new Spel(zaad, { level: l, spelers: [{ nr: 0, van: "ik", naam: "Jij", kleur: 0 }, ...rivalen(l.met, zaad)] }));
  roep(`Level ${i + 1}: ${l.naam}\n${l.zeg}`, 1e6, true); clearTimeout(roepT); $("roep").classList.add("vast"); // de opdracht blijft staan tot je beweegt
}
function vrij() { kast.zet({ modus: "vrij" }); nieuw(); }
function toonDoel() {
  const w = $("doel"), l = spel.level; if (w.hidden === !!l) w.hidden = !l; if (!l) return;
  const { tekst, deel } = doelTekst(spel), v = voortgang(spel); if (tekst !== doelOud) { doelOud = w.firstChild.textContent = tekst; if (spel.tijd > 0.2 && !beeld.rustig) w.animate([{ transform: "scale(1.12)" }, { transform: "none" }], 220); }
  w.querySelector("i b").style.transform = `scaleX(${deel})`; w.classList.toggle("goed", v.goed);
  w.lastChild.textContent = l.mijd ? `Fouten: ${v.fout} van 3` : "";
  if (v.fout > foutOud) { foutOud = v.fout; if (l.mijd !== "snap") { geluid.bonk(); roep(v.fout < 3 ? "Oei, dat was een geheim!" : "Te veel geheimen gegeten!"); } }
}
// Een pijl naar het dichtstbijzijnde doel: aan de rand als het buiten beeld ligt, en de eerste keren ook erboven.
function wijsDoel() {
  const d = $("doelpijl"), o = bezig && !eindT && spel.level?.doel.ids ? doelwit(spel) : null; if (!o) { d.hidden = true; return; }
  const p = beeld.opScherm(o.x, (o.s.h || 0) * 1.1, o.z), W = innerWidth, H = innerHeight, binnen = !p.achter && p.x > 0 && p.x < W && p.y > 60 && p.y < H; let hoek = 180;
  if (binnen && voortgang(spel).nu > 4) { d.hidden = true; return; }
  if (!binnen) { const w = Math.atan2(o.z - spel.beest.z, o.x - spel.beest.x), c = Math.cos(w), s = Math.sin(w), k = Math.min((W / 2 - 40) / Math.max(0.01, Math.abs(c)), (H / 2 - 96) / Math.max(0.01, Math.abs(s))); p.x = W / 2 + c * k; p.y = H / 2 + s * k + 20; if (p.x < 190 && p.y < 200) p.y = 200; hoek = (w * 180) / Math.PI + 90; } else p.y -= 22;
  d.hidden = false; d.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`; d.firstChild.style.transform = `rotate(${hoek}deg)`;
}
const STER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z"/></svg>';
const rijSterren = (n) => [0, 1, 2].map((i) => STER.replace("<svg", `<svg class="${i < n ? "vol" : "leeg"}"`)).join("");
let uitKaart = null;
function toonKaart(van) {
  uitKaart = van; $(van).hidden = true; const k = innerWidth > 720 ? 6 : 3, nu = eerstvolgende(tocht), som = LEVELS.reduce((n, l) => n + (tocht[l.id]?.s || 0), 0), af = LEVELS.filter((l) => tocht[l.id]?.s).length;
  $("t-tel").textContent = af === LEVELS.length ? `Je bent rond! ${som} van ${LEVELS.length * 3} sterren.` : `${af} van ${LEVELS.length} levels gehaald, ${som} van ${LEVELS.length * 3} sterren.`;
  // Zoals op een ganzenbord loopt de weg heen en weer.
  $("t-lijst").replaceChildren(...STREKEN.flatMap((st, si) => {
    const ol = el("ol"); ol.style.setProperty("--k", st.kleur); ol.style.setProperty("--n", k);
    ol.append(...st.levels.map((l, j) => {
      const i = si * 6 + j, rij = (j / k) | 0, terug = (k === 6 ? si : rij) % 2, kol = terug ? k - (j % k) : (j % k) + 1, open = isOpen(i, tocht), q = tocht[l.id], li = el("li"), b = el("button"); li.style.gridArea = `${rij + 1} / ${kol}`; li.className = j === 5 ? "" : (j + 1) % k ? (terug ? "links" : "rechts") : "onder";
      b.className = `vak${i === nu ? " nu" : ""}${q?.s ? " af" : ""}`; b.disabled = !open; b.setAttribute("aria-label", `Level ${i + 1}: ${l.naam}. ${open ? (q?.s ? `${q.s} van 3 sterren` : "Nog niet gehaald") : "Nog op slot"}`); if (i === nu) b.setAttribute("aria-current", "step");
      if (q?.s && q.p) { const f = el("img"); f.src = q.p; f.alt = ""; b.append(f); } b.append(el("b", String(i + 1)));
      if (!open) b.insertAdjacentHTML("beforeend", '<svg class="slotje" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.500a5 5 0 0 1 10 0V10h2v11H5V10zm2.600 0h4.800V7.500a2.400 2.400 0 0 0-4.800 0z"/></svg>'); else { const r = el("span", undefined, "sterren"); r.innerHTML = rijSterren(q?.s || 0); b.append(r); }
      b.onclick = () => { geluid.wek(); $("kaart").hidden = true; level(i); }; const n = el("span", l.naam, "naam"); n.setAttribute("aria-hidden", "true"); li.append(b, n); return li;
    })); return [el("h3", st.naam), ol];
  }));
  $("kaart").hidden = false; const h = document.querySelector("#t-lijst .nu"); h?.focus({ preventScroll: true }); h?.scrollIntoView({ block: "center" });
}
const sluitKaart = () => { $("kaart").hidden = true; $(uitKaart).hidden = false; };
function uitslagLevel() {
  const l = spel.level, i = LEVELS.indexOf(l), v = voortgang(spel), q = tocht[l.id] || { s: 0, n: 0 }, laatste = i === LEVELS.length - 1, beter = gehaald > q.s, rond = LEVELS.every((o) => tocht[o.id]?.s);
  q.n++; if (beter) { q.s = gehaald; if (podium.dieet.length) try { beeld.portret(120, 120, (doek) => (q.p = doek.toDataURL("image/jpeg", 0.72))); } catch { /* dan zonder portret */ } } tocht[l.id] = q; kast.zet({ tocht });
  $("l-kop").textContent = gehaald ? (!rond && LEVELS.every((o) => tocht[o.id]?.s) ? "Je hebt alle levels gehaald!" : `Level ${i + 1} gehaald!`) : v.fout >= 3 ? "Drie fouten: nog eens!" : `Level ${i + 1}: net niet`;
  $("l-sterren").innerHTML = rijSterren(gehaald); $("l-sterren").setAttribute("aria-label", `${gehaald} van 3 sterren`);
  const { tekst } = doelTekst(spel); $("l-tekst").textContent = gehaald ? `${l.duur - spel.tijd > 0.2 ? `Klaar in ${Math.ceil(spel.tijd)} seconden. ` : ""}${tip(l, gehaald)}` : `${l.zeg.split("\n")[0].replace(/[.:]$/, "")}. ${v.fout >= 3 ? "" : l.doel.soort === "reeks" ? `Je langste reeks: ${spel.beest.besteReeks}.` : `Je stand: ${tekst[0].toLowerCase()}${tekst.slice(1)}.`}`;
  const door = !laatste && isOpen(i + 1, tocht); $("e-weer").textContent = gehaald ? (laatste ? "Naar de kaart" : "Volgend level") : "Nog een keer"; $("e-weer").naar = gehaald ? (laatste ? "kaart" : i + 1) : i;
  $("e-anders").hidden = !gehaald && !door; $("e-anders").textContent = gehaald ? "Nog een keer" : "Toch naar het volgende level"; $("e-anders").naar = gehaald ? i : i + 1;
  if (gehaald && !beeld.rustig) [...$("l-sterren").children].forEach((e, k) => e.animate([{ transform: "scale(0) rotate(-90deg)" }, { transform: "scale(1.35)", offset: 0.7 }, { transform: "none" }], { duration: 420, delay: 250 + k * 230, fill: "backwards" }));
}
const ga = (naar) => { geluid.wek(); if (naar === "kaart") toonKaart("einde"); else level(naar); };

function klaarzetten(s) {
  podium.stop(); document.documentElement.classList.remove("slot"); $("album").hidden = true; spel = s; spel.kijk = beeld.kijk(); beeld.nieuw(spel); getoond = ""; wens = null; toonWens(); toonKracht(); gehaald = 0; doelOud = ""; foutOud = 0; doelT = 0; toonDoel(); $("roep").classList.remove("op", "vast"); $("kaart").hidden = true; document.documentElement.classList.toggle("tocht", !!s.level);
  bezig = !!samen; bron = ""; muis = null; anker = null; los = null; duim(); toets.clear(); eindT = 0; traagT = 0; gelui = 0; tel = 99; puntenBeeld = 0;
  $("einde").hidden = $("kamer").hidden = $("pauze").hidden = true; pauze = false; $("buik").hidden = true; document.documentElement.classList.toggle("samen", !!samen); $("klok").classList.remove("haast"); doek.focus({ preventScroll: true });
}

// --- Wat het dorp vandaag wil horen ---
// Geen opdracht en geen punten: wie het verzoek inwilligt, krijgt applaus en een ster in de verzameling. De eerste ronde is er geen.
let wens = null, wensT = 0;
const eetNamen = (id) => { const er = new Set(spel.dingen.map((d) => d.s.id)); return Object.keys(INHOUD).filter((q) => INHOUD[q] === id && er.has(q) && !SOORTEN[q].kracht).sort((a, b) => SOORTEN[a].stap - SOORTEN[b].stap).map((q) => SOORTEN[q].naam); };
function kiesWens() {
  if (!best) return; const l = haalbaar(spel.dingen, SOORTEN), nieuwe = l.filter((id) => !album[id]), zonder = l.filter((id) => !album[id]?.ster), uit = nieuwe.length && Math.random() < 0.7 ? nieuwe : zonder.length ? zonder : l;
  const eet = eetNamen((wens = { id: uit[(Math.random() * uit.length) | 0], gezegd: false, goed: false }).id), n = Math.min(4, eet.length); wens.eet = Array.from({ length: n }, (_, i) => eet[Math.floor((i * (eet.length - 1)) / Math.max(1, n - 1))]);
  toonWens();
}
function toonWens() {
  const w = $("wens"); w.hidden = !wens; if (!wens) return; const d = dieet(spel.gegeten, SOORTEN), q = d.find((o) => o.id === wens.id)?.deel || 0, goed = d[0]?.id === wens.id && spel.happen > 5;
  if (goed && !wens.goed && spel.tijd > 12) geluid.lust(); wens.goed = goed; w.classList.toggle("goed", goed); w.style.setProperty("--k", SOORT[wens.id].kleur); w.querySelector("em").textContent = `${goed ? "✓ " : ""}${SOORT[wens.id].kop}`; w.querySelector("i b").style.transform = `scaleX(${Math.min(1, q * 1.6)})`;
}
const KREET = { koffie: "Koffie! Rennen maar!", magneet: "Een magneet! Alles komt naar je toe!", gistbol: "Een gistbol! Even een maat groter!" };
function toonKracht() { const b = spel.beest, k = $("kracht"), aan = b.kracht && b.staat === "vrij"; if (k.hidden === !!aan) k.hidden = !aan; if (!aan) return; if (k.dataset.k !== b.kracht) k.dataset.k = b.kracht; k.querySelector("i b").style.transform = `scaleX(${Math.max(0, b.krachtT / SOORTEN[b.kracht].kracht)})`; }

// --- Besturing: vinger, muis of toetsen; wat je het laatst gebruikte, telt ---
const RICHTING = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
// Op toetsenborden zonder code (of azerty: ZQSD zit op dezelfde plaats als WASD) werkt e.code goed.
addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  if (podium.bezig && !podium.klaar && (e.key === "Enter" || e.key === " ") && e.target !== $("over")) { podium.verder(); e.preventDefault(); return; }
  if (e.key === "Escape" && !$("kaart").hidden) return sluitKaart();
  if (RICHTING[e.code] && !pauze && $("einde").hidden && $("kamer").hidden && $("kaart").hidden && $("album").hidden) { toets.add(e.code); bron = "toets"; geluid.wek(); e.preventDefault(); }
  else if (e.repeat) return;
  else if (e.code === "KeyP" || e.code === "Escape") zetPauze($("pauze").hidden);
  else if (e.key.toLowerCase() === "m") zetGeluid(!geluid.aan);
});
addEventListener("keyup", (e) => toets.delete(e.code));
doek.addEventListener("pointerdown", (e) => {
  if (podium.bezig) { podium.verder(); return; }
  geluid.wek(); if (e.pointerType === "mouse") { bron = "muis"; muis = [e.clientX, e.clientY]; return; }
  if (anker) return; anker = { id: e.pointerId, x: e.clientX, y: e.clientY, nx: e.clientX, ny: e.clientY }; bron = "vinger"; los = null; doek.setPointerCapture?.(e.pointerId); duim();
});
addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 0) { if (bron !== "toets" || !toets.size) bron = "muis"; muis = [e.clientX, e.clientY]; } return; }
  if (!anker || e.pointerId !== anker.id) return;
  anker.nx = e.clientX; anker.ny = e.clientY;
  // Het anker sleept mee: omkeren werkt meteen, waar je duim ook is.
  const dx = anker.nx - anker.x, dy = anker.ny - anker.y, l = Math.hypot(dx, dy), max = 54;
  if (l > max) { anker.x += dx * (1 - max / l); anker.y += dy * (1 - max / l); }
  duim();
});
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, (e) => { if (anker && e.pointerId === anker.id) { anker = null; los = { x: stuur.x, z: stuur.z, t: 0 }; duim(); } });
doek.addEventListener("contextmenu", (e) => e.preventDefault());

// Onder je duim: waar je begon en waar je nu bent.
function duim() { const d = $("duim"); d.hidden = !anker; if (anker) { d.style.transform = `translate(${anker.x}px,${anker.y}px)`; $("knop").style.transform = `translate(${anker.nx - anker.x}px,${anker.ny - anker.y}px)`; } }
// Wie ongeveer goed mikt, krijgt een duwtje in de juiste richting. Alleen voor de vinger: een duim is geen muis.
function mikhulp(x, z) {
  const d = spel.doel, m = Math.hypot(x, z); if (!d || m < 0.3 || d.s.stap > spel.kan) return [x, z];
  const dx = d.x - spel.beest.x, dz = d.z - spel.beest.z, w = Math.atan2(x, z); let h = Math.atan2(dx, dz) - w; h = Math.atan2(Math.sin(h), Math.cos(h));
  if (Math.abs(h) > 0.6 || Math.hypot(dx, dz) > spel.beest.r * 5) return [x, z];
  const n = w + h * 0.45; return [Math.sin(n) * m, Math.cos(n) * m];
}

function leesStuur(dt) {
  let x = 0, z = 0;
  if (bron === "toets") { for (const k of toets) { x += RICHTING[k][0]; z += RICHTING[k][1]; } const l = Math.hypot(x, z) || 1; x /= l; z /= l; }
  else if (bron === "vinger" && anker) { const dx = anker.nx - anker.x, dy = anker.ny - anker.y, l = Math.hypot(dx, dy); if (l > 4) { const s = Math.min(1, 0.25 + l / 34) / l; [x, z] = mikhulp(dx * s, dy * s); } }
  else if (bron === "vinger" && los) { los.t += dt; const k = Math.max(0, 1 - Math.max(0, los.t - 0.18) / 0.3); x = los.x * k; z = los.z * k; if (!k) los = null; } // even je duim verzetten mag
  else if (bron === "muis" && muis) { const p = beeld.beestOpScherm(spel), dx = muis[0] - p.x, dy = (muis[1] - p.y) * 1.2, l = Math.hypot(dx, dy), vrij = p.r * 0.55; if (l > vrij) { const s = Math.min(1, (l - vrij) / (p.r * 1.3)) / l; x = dx * s; z = dy * s; } }
  stuur.x = x; stuur.z = z;
}

// --- Pauze, geluid, minder beweging ---
function zetPauze(aan) { if (eindT || !$("kamer").hidden) return; pauze = aan && !samen; $("p-kop").textContent = samen ? "Het spel loopt door" : "Pauze"; toets.clear(); anker = null; los = null; duim(); $("pauze").hidden = !aan; if (aan) $("p-verder").focus(); else doek.focus({ preventScroll: true }); geluid.stil(pauze); }
function zetMuziek(aan, bewaar = true) { geluid.zetMuziek(aan); $("p-muziek").checked = aan; if (bewaar) kast.zet({ muziek: aan }); }
function zetGeluid(aan, bewaar = true) { geluid.zet(aan); $("k-geluid").setAttribute("aria-pressed", aan); $("p-geluid").checked = aan; if (aan && bewaar) geluid.wek(); if (bewaar) kast.zet({ geluid: aan }); }
function zetRustig(aan, bewaar = true) { beeld.rustig = aan; $("p-rustig").checked = aan; document.documentElement.classList.toggle("rustig", aan); if (bewaar) kast.zet({ rustig: aan }); }
$("k-geluid").onclick = () => { zetGeluid(!geluid.aan); doek.focus({ preventScroll: true }); }; $("k-pauze").onclick = () => zetPauze(true); $("p-verder").onclick = () => zetPauze(false);
$("p-muziek").onchange = (e) => zetMuziek(e.target.checked); $("p-geluid").onchange = (e) => zetGeluid(e.target.checked); $("p-rustig").onchange = (e) => zetRustig(e.target.checked);
$("p-opnieuw").onclick = () => { zetPauze(false); if (samen) stopSamen(); else if (spel.level) level(LEVELS.indexOf(spel.level)); else nieuw(); }; $("e-weer").onclick = () => { geluid.wek(); if (samen) samen.start(); else if (spel.level) ga($("e-weer").naar); else nieuw(); };
$("e-anders").onclick = () => ga($("e-anders").naar); $("e-kaart").onclick = () => toonKaart("einde"); $("p-kaart").onclick = () => toonKaart("pauze"); $("t-terug").onclick = sluitKaart; $("t-vrij").onclick = () => { geluid.wek(); $("kaart").hidden = true; vrij(); };
$("k-kaart").onclick = () => { if (eindT) { if (!$("einde").hidden) toonKaart("einde"); return; } zetPauze(true); toonKaart("pauze"); };
document.addEventListener("visibilitychange", () => { if (document.hidden && bezig && !eindT && !samen) zetPauze(true); });
addEventListener("blur", () => toets.clear());

function maat() { beeld.maat(innerWidth, innerHeight); if (spel) spel.kijk = beeld.kijk(); }
addEventListener("resize", maat);

// --- Gebeurtenissen: beeld en geluid ---
function verwerk() {
  for (const g of spel.gebeurd.splice(0)) {
    beeld.meld(g, spel);
    const b = spel.beest, ik = g.b === b;
    if (g.wat === "foto") { if (Math.hypot(g.ding.x - b.x, g.ding.z - b.z) < spel.zicht * 1.3) { beeld.flits(g.ding.x, g.ding.s.h * 0.86, g.ding.z, 0.4 + b.r * 0.25); geluid.klik(); } continue; }
    if (g.wat === "snap") { const p = g.prooi; if (ik) { geluid.snap(false); traagT = 0.25; roep(`Je at ${p.naam} op!`); } else if (p === b) { geluid.snap(true); roep(`${g.b.naam} at jou op!`); } else if (Math.hypot(g.b.x - b.x, g.b.z - b.z) < spel.zicht * 2) geluid.bonk(); continue; }
    if (g.wat === "kracht") { if (ik) { geluid.kracht(g.id); roep(KREET[g.id]); traagT = 0.2; } continue; }
    if (g.wat === "op") { if (ik && !g.na) geluid.op(); continue; }
    if (g.wat === "spuugBeest") { if (ik) geluid.spuug(); continue; }
    if (g.wat === "land") { if (ik) geluid.bonk(); continue; }
    if (!ik) continue; // wat de anderen eten, zie je maar hoor je niet
    if (g.wat === "hap") { const rel = Math.min(1, g.ding.s.rad / b.r); geluid.hap(g.ding.s.id, g.reeks, rel, b.stap, Math.max(-0.7, Math.min(0.7, (g.ding.van.x - b.x) / (b.r * 5)))); if (rel > 0.5 && g.vers && b.stap > 1) traagT = Math.max(traagT, 0.05); flard(g); }
    else if (g.wat === "groei") { geluid.groei(g.stap); traagT = 0.22; if (!samen && g.stap > 2) { const d = dieet(b.gegeten, SOORTEN); if (d.length) kleed(beeld.beest, d[0].id, g.stap > 4 ? (d[1] || d[0]).id : null, 0.92); } $("melding").textContent = `Je beest groeit. Maat ${g.stap + 1} van 9.`; }
    else if (g.wat === "bonk") geluid.bonk();
    else if (g.wat === "spuug") setTimeout(() => geluid.spuug(), 450);
    else if (g.wat === "finale") { $("klok").classList.add("haast"); $("melding").textContent = "Nog twintig seconden."; }
    else if (g.wat === "einde") einde();
  }
}
const el = (soort, tekst, klas) => { const q = document.createElement(soort); if (tekst !== undefined) q.textContent = tekst; if (klas) q.className = klas; return q; };
function einde() {
  if (spel.level) { gehaald = sterren(spel); podium.kort = !gehaald && tocht[spel.level.id]?.n ? "stil" : true; toonDoel(); roep(gehaald ? "Gelukt!" : voortgang(spel).fout >= 3 ? "Drie fouten!" : "De tijd is om!"); if (gehaald) geluid.lust(); } else podium.kort = false;
  eindT = 0.001; $("tel").classList.remove("op"); beeld.eind = 1; spel.beest.vx = spel.beest.vz = 0; if (spel.beest.staat !== "vrij") Object.assign(spel.beest, { staat: "vrij", y: 0 }); geluid.einde(); beeld.beest.spring(); podium.start(spel); document.documentElement.classList.add("slot");
}
// Na het praten: titel, dieet in beeld, drie uitspraken en één grote knop.
function uitslag() {
  geluid.boer(0.2); const st = spel.stand(), ikke = st.indexOf(spel.beest), d = podium.dieet, record = !spel.level && spel.punten > best; if (record) { best = spel.punten; kast.zet({ best }); }
  $("e-kop").textContent = d.length ? podium.titel : "Niets gegeten, niets te zeggen"; $("e-punten").textContent = `${spel.punten.toLocaleString("nl-BE")} punten${record && d.length ? ", je beste ronde" : ""}`;
  $("e-level").hidden = !spel.level; $("e-plaats").hidden = $("e-punten").hidden = !!spel.level; $("e-anders").hidden = true; $("e-weer").textContent = "Nog een keer"; if (spel.level) uitslagLevel();
  $("e-plaats").textContent = ikke === 0 ? "Jij at het meest!" : `${st[0].naam} at het meest. Jij werd ${ikke + 1}e.`;
  $("e-stand").hidden = !samen; $("e-stand").replaceChildren(...st.map((b, i) => { const li = el("li"), k = el("i"); k.style.background = kleurVan(b); if (b === spel.beest) li.className = "ik"; li.append(k, el("span", `${i + 1}. ${b === spel.beest ? `${b.naam} (jij)` : b.naam}`), el("b", b.punten.toLocaleString("nl-BE"))); return li; }));
  $("e-dieet").replaceChildren(...d.filter((q) => q.deel >= 0.005).slice(0, spel.level ? 3 : 4).map((q) => { const rij = el("div"), balk = el("i"), p = Math.round(q.deel * 100); balk.style.cssText = `background:${SOORT[q.id].kleur};width:${Math.max(4, (q.deel / d[0].deel) * 100)}%`; const s = el("span"); s.append(balk); rij.append(el("b", `${p}% ${SOORT[q.id].naam}`), s); return rij; }));
  $("e-spreuken").replaceChildren(...podium.spreuken.map((q) => el("li", `“${q.tekst}”`)));
  $("e-nieuw").hidden = true; $("e-beeld").hidden = !d.length;
  const gelukt = !!wens && d[0]?.id === wens.id; $("e-wens").hidden = !wens || !d.length;
  if (wens && d.length) $("e-wens").textContent = gelukt ? `Het dorp vroeg een ${SOORT[wens.id].kop} en kreeg er een! Je beest krijgt een ster.` : `Het dorp vroeg een ${SOORT[wens.id].kop}. Het kreeg een ${SOORT[d[0].id].kop}.`;
  if (d.length && (!spel.level || spel.happen >= 15)) { const v = kast.lees().verzameling || {}, id = d[0].id, nieuw = !v[id]; try { beeld.portret(132, 132, (doek) => { v[id] = { ...v[id], titel: podium.titel, beeld: doek.toDataURL("image/jpeg", 0.8) }; }); } catch { v[id] = { ...v[id], titel: podium.titel }; } if (gelukt) v[id].ster = true; album = v; kast.zet({ verzameling: v }); $("e-nieuw").hidden = !nieuw; }
  $("melding").textContent = `${spel.level ? `${$("l-kop").textContent}. ${gehaald} van 3 sterren. ` : ""}${$("e-kop").textContent}. ${$("e-punten").textContent}. ${$("e-plaats").textContent}`; $("einde").hidden = false; $("einde").scrollTop = 0; $("e-weer").focus({ preventScroll: true });
}
// De verzameling: zestien soorten beesten, één per soort eten.
let album = bewaard.verzameling || {}, uitAlbum = null;
function toonAlbum(van) {
  uitAlbum = van; $(van).hidden = true; $("a-wis").textContent = "Wis alles wat ik bewaarde"; const n = Object.keys(SOORT).filter((id) => album[id]).length; $("a-tel").textContent = `${n} van 16. Wat je het meest eet, bepaalt wie je wordt.${Object.values(album).some((q) => q.ster) ? " Een ster: op verzoek van het dorp." : ""}`;
  $("a-lijst").replaceChildren(...Object.values(SOORT).map((s) => { const li = el("li"), q = album[s.id], eet = Object.keys(INHOUD).find((id) => INHOUD[id] === s.id); li.style.setProperty("--k", s.kleur); if (q) { if (q.beeld) { const i = el("img"); i.src = q.beeld; i.alt = ""; li.append(i); } else li.append(el("i", "", "vol")); li.append(el("b", q.titel)); if (q.ster) li.insertAdjacentHTML("beforeend", '<svg class="ster" viewBox="0 0 24 24" role="img" aria-label="Op verzoek van het dorp"><path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z"/></svg>'); } else { li.className = "leeg"; li.append(el("i", "?"), el("b", `Eet: ${SOORTEN[eet].naam}`)); } return li; }));
  $("album").hidden = false; $("album").scrollTop = 0; $("a-terug").focus({ preventScroll: true });
}
$("e-album").onclick = () => toonAlbum("einde"); $("p-album").onclick = () => toonAlbum("pauze"); $("a-terug").onclick = () => { $("album").hidden = true; $(uitAlbum).hidden = false; };
$("e-beeld").onclick = () => {
  const beste = podium.spreuken.find((q) => q.geheim) || podium.spreuken[0];
  maakKaart(beeld, { titel: podium.titel, dieet: podium.dieet, spreuk: beste?.tekst }).toBlob(async (blob) => {
    const f = new File([blob], "hap.png", { type: "image/png" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = el("a"); a.href = URL.createObjectURL(blob); a.download = "hap.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); $("e-beeld").textContent = "Bewaard"; setTimeout(() => ($("e-beeld").textContent = "Bewaar als beeld"), 1600);
  }, "image/png");
};
// Wat je eet, bevat tekst: soms zie je er een flard van verdwijnen in de bek.
let flardT = 0;
function flard(g) {
  const s = SOORT[INHOUD[g.ding.s.id]]; if (beeld.rustig || !s || g.ding.s.rad < spel.beest.r * 0.3 || performance.now() - flardT < 1300) return; flardT = performance.now();
  const w = s.zinnen[(Math.random() * s.zinnen.length) | 0].replace(/[.,!?:]/g, "").split(" "), i = (Math.random() * Math.max(1, w.length - 3)) | 0, d = el("span", w.slice(i, i + 3).join(" ")), v = g.ding.van, b = spel.beest, p = beeld.opScherm(v.x, g.ding.s.h, v.z), q = beeld.opScherm(b.x, b.r, b.z), rp = Math.abs(beeld.opScherm(b.x + b.r, b.r, b.z).x - q.x);
  if (Math.abs(p.x - q.x) < rp * 1.9 && Math.abs(p.y - q.y) < rp * 2) { p.x = q.x + (p.x < q.x ? -1 : 1) * rp * 2.1; p.x = Math.max(70, Math.min(innerWidth - 70, p.x)); } // nooit over je eigen gezicht
  $("flarden").append(d); const hb = d.offsetWidth / 2 + 8; p.x = Math.max(hb, Math.min(innerWidth - hb, p.x)); d.animate([{ transform: `translate(${p.x}px,${p.y}px) translate(-50%,-120%) scale(.7)`, opacity: 0 }, { transform: `translate(${p.x}px,${p.y - 26}px) translate(-50%,-120%) scale(1)`, opacity: 1, offset: 0.25 }, { transform: `translate(${p.x}px,${p.y - 30}px) translate(-50%,-120%) scale(1)`, opacity: 1, offset: 0.6 }, { transform: `translate(${q.x}px,${q.y}px) translate(-50%,-50%) scale(.2)`, opacity: 0.6 }], { duration: 950, easing: "ease-in" }).onfinish = () => d.remove();
}

function stap(dt) {
  if (bots) { Object.assign(stuur, bots.kies(spel, dt)); } else leesStuur(dt);
  if (!bezig && $("kamer").hidden && Math.hypot(stuur.x, stuur.z) > 0.1) bezig = true;
  if (bezig && Math.hypot(stuur.x, stuur.z) > 0.1) { $("wenk").classList.add("weg"); const r = $("roep").classList; if (r.contains("vast") && spel.tijd > 1.6) r.remove("op", "vast"); }
  if (eindT) { eindT += dt; podium.tik(dt); return dt; }
  if (!bezig || !$("kamer").hidden) return dt;
  let f = 1; if (traagT > 0) { traagT -= dt; f = beeld.rustig || samen ? 1 : 0.32; } // samen loopt de klok voor iedereen even snel
  const n = Math.max(1, Math.ceil(dt / 0.02)); for (let i = 0; i < n; i++) spel.stapje((dt * f) / n, stuur); samen?.tik(dt);
  const over = spel.duur - spel.tijd; if (spel.level && over < 10) $("klok").classList.add("haast");
  if ((spel.finale || over < 6) && !spel.klaar) {
    if (spel.finale) gelui -= dt; if (gelui <= 0 && spel.finale) { geluid.klok(); gelui = 0.45 + 1.1 * (over / spel.slot); }
    const s = Math.ceil(over); if (s <= 5 && s < tel) { tel = s; const t = $("tel"); t.textContent = s; t.classList.remove("op"); void t.offsetWidth; t.classList.add("op"); }
  }
  verwerk();
  if (wens) { if (!wens.gezegd && spel.tijd > 2.6) { wens.gezegd = true; roep(`Het dorp wil een ${SOORT[wens.id].kop} horen.\nEet: ${wens.eet.join(", ")}.`, 5200, true); } if ((wensT -= dt) <= 0) { wensT = 0.5; toonWens(); } }
  toonKracht(); if (spel.level && !eindT && (doelT -= dt) <= 0) { doelT = 0.12; toonDoel(); }
  return dt * f;
}
function balk(dt) {
  puntenBeeld += (spel.punten - puntenBeeld) * Math.min(1, dt * 14); const p = Math.round(puntenBeeld).toLocaleString("nl-BE");
  if (p !== getoond) $("punten").textContent = getoond = p;
  const over = 1 - Math.min(1, spel.tijd / spel.duur);
  document.querySelector("#klok .taart").style.strokeDasharray = `${over * 100} 100`; $("wijzer").setAttribute("transform", `rotate(${over * 360} 32 32)`);
}

// Eén korte kreet in beeld, bijvoorbeeld als je iemand opeet.
let roepT; function roep(t, duur = 1700, lang = false) { const r = $("roep"); r.textContent = t; r.classList.toggle("lang", lang); r.classList.remove("vast"); r.classList.add("op"); clearTimeout(roepT); roepT = setTimeout(() => r.classList.remove("op"), duur); $("melding").textContent = t; }

// Naambordjes boven de anderen, en een pijl aan de rand voor wie buiten beeld is.
let prooien = new Set();
const borden = [...Array(5)].map(() => { const d = document.createElement("div"); d.className = "bord"; d.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 33 27 20 21 7 27z"/></svg><b></b>'; d.hidden = true; $("borden").append(d); return d; });
function wijzers() {
  const andere = spel.beesten.filter((o) => o !== spel.beest), ik = spel.beest, W = innerWidth, H = innerHeight;
  const rand = [];
  // Net groot genoeg geworden voor wie in de buurt is? Dan zeggen we het één keer.
  if (bezig && !eindT && ik.staat === "vrij") { const nu = andere.filter((o) => o.stap < ik.stap), vers = nu.filter((o) => !prooien.has(o) && spel.magEten(ik, o) && Math.hypot(o.x - ik.x, o.z - ik.z) < spel.zicht * 3 && spel.tijd - (o.gemeld ?? -99) > 12); prooien = new Set(nu.filter((o) => prooien.has(o) || vers.includes(o))); if (vers.length) { for (const o of vers) o.gemeld = spel.tijd; const n = vers.map((o) => o.naam); roep(`Je kunt ${n.length > 1 ? `${n.slice(0, -1).join(", ")} en ${n.at(-1)}` : n[0]} opeten!`); geluid.lust(); } }
  borden.forEach((d, i) => {
    const o = andere[i]; if (!o || eindT || o.staat === "weg" || ik.staat === "weg" || !bezig) { d.hidden = true; return; }
    const p = beeld.opScherm(o.x, o.r * 2.9 + o.y, o.z), ver = Math.hypot(o.x - ik.x, o.z - ik.z) / spel.zicht, binnen = !p.achter && p.x > 0 && p.x < W && p.y > 40 && p.y < H - 10;
    if (!binnen && ver > 5) { d.hidden = true; return; }
    d.hidden = false; const groter = o.stap > ik.stap, eet = spel.magEten(ik, o), soort = groter ? "groter" : eet ? "kleiner" : "gelijk"; if (d.soort !== soort + binnen) { d.soort = soort + binnen; d.className = `bord ${soort} ${binnen ? "" : "rand"}`; }
    const naam = groter ? `${o.naam} !` : eet ? `Eet ${o.naam}!` : o.naam; if (d.naam !== naam) { d.naam = naam; d.lastChild.textContent = naam; } d.style.setProperty("--k", kleurVan(o));
    if (binnen) d.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-100%)`;
    else { const w = Math.atan2(o.z - ik.z, o.x - ik.x), c = Math.cos(w), s = Math.sin(w), rx = W / 2 - 50, ry = H / 2 - 90, k = Math.min(rx / Math.max(0.01, Math.abs(c)), ry / Math.max(0.01, Math.abs(s))); const px = W / 2 + c * k; let py = H / 2 + s * k + 20; for (const q of rand) if (Math.abs(q[0] - px) < 90 && Math.abs(q[1] - py) < 46) py = q[1] + (q[1] > H / 2 ? -48 : 48); if (px < 150 && py < 215 && (wens || ik.kracht || spel.level)) py = 215; rand.push([px, py]); d.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%)`; d.firstChild.style.transform = `rotate(${(w * 180) / Math.PI + 90}deg)`; }
  });
  wijsDoel();
  const weg = ik.staat === "weg" && !eindT; if ($("buik").hidden === weg) $("buik").hidden = !weg; if (weg) { $("b-tel").textContent = Math.max(1, Math.ceil(ik.weg)); $("b-wie").textContent = `In de buik van ${ik.door?.naam || "iemand"}`; }
  { const t = spel.beesten.length > 1 ? `${spel.stand().indexOf(ik) + 1}e van ${spel.beesten.length}` : ""; if ($("plaats").textContent !== t) $("plaats").textContent = t; }
}

// --- Samen spelen via een link ---
const ADRES = location.hostname.endsWith("aiontcijferd.be") ? "https://aiontcijferd.be/hap" : location.href.split("#")[0];
function toonKamer() {
  const k = $("kamer"); k.hidden = false; const l = samen.lijst(), baas = samen.baas;
  $("s-lijst").replaceChildren(...l.map((q) => { const li = document.createElement("li"), i = document.createElement("i"); i.style.background = kleurVan({ kleur: q.nr }); li.append(i, q.ik ? `${q.naam} (jij)` : q.naam); return li; }));
  $("s-start").hidden = !baas; $("s-start").disabled = l.length < 2; $("s-start").textContent = l.length < 2 ? "Wachten op medespelers…" : `Start met ${l.length}`;
  $("s-wacht").hidden = baas || !l.length; $("s-wacht").textContent = `Wachten tot ${l.find((q) => q.baas)?.naam || "iemand"} start.`;
}
function openSamen(code) {
  if (samen) return; $("pauze").hidden = $("einde").hidden = true; pauze = false; $("s-fout").textContent = "Verbinding zoeken…"; $("s-link").value = `${ADRES}#samen=${code}`; $("s-start").hidden = $("s-wacht").hidden = true; $("s-lijst").replaceChildren(); $("kamer").hidden = false;
  samen = new Samen(code, kies(NAMEN), {
    lijst: () => { if (!samen.loopt && $("einde").hidden) toonKamer(); }, status: (t) => { $("s-fout").textContent = t; if (samen?.loopt && t) roep(t); },
    fout: (t) => { const s = samen; samen = null; s.sluit(); nieuw(); $("kamer").hidden = false; $("s-lijst").replaceChildren(); $("s-start").hidden = $("s-wacht").hidden = true; $("s-fout").textContent = t; },
    start: (s) => { klaarzetten(s); roep(NAAM[s.ronde]); }, erbij: (b, s) => beeld._erbij(b, s),
  });
}
function stopSamen() { samen?.sluit(); samen = null; try { history.replaceState(null, "", location.pathname + location.search); } catch { /* mag niet */ } nieuw(); }
if (SERVER) {
  document.documentElement.classList.add("kan-samen");
  for (const id of ["k-samen", "e-samen"]) $(id).onclick = () => openSamen(nieuweCode());
  $("s-start").onclick = () => { geluid.wek(); samen.start(); }; $("s-terug").onclick = stopSamen; $("s-naam").onclick = () => samen?.hernoem(kies(NAMEN));
  $("s-deel").onclick = async () => { const url = $("s-link").value; if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ title: "Hap", text: "Speel mee met Hap!", url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); } catch { $("s-link").select(); document.execCommand?.("copy"); } $("s-deel").textContent = "Gekopieerd"; setTimeout(() => ($("s-deel").textContent = "Deel de link"), 1600); };
}

let vorig = 0, voetT = 0;
function lus(nu) {
  requestAnimationFrame(lus);
  const echt = Math.min(1, (nu - vorig) / 1000 || 0.016); vorig = nu; if (pauze || lus.stil) return;
  const dt = Math.min(echt, 0.1); const bd = stap(dt); balk(dt); beeld.teken(bd, spel, !bezig); wijzers(); geluid.tik(dt, spel); const vt = Math.floor(beeld.beest.pas / Math.PI); if (vt !== voetT) { voetT = vt; if (bezig && !eindT) geluid.voet(spel.beest.stap, vt % 2 ? 1 : -1); } beeld.meet(echt);
}

zetGeluid(bewaard.geluid !== false, false); zetMuziek(bewaard.muziek !== false, false); zetRustig(bewaard.rustig ?? matchMedia("(prefers-reduced-motion: reduce)").matches, false);
if (hash.startsWith("#speler")) bots = new Speler(hash.split("=")[1] || "gewoon", 3);
maat(); if ((bewaard.modus || "tocht") === "tocht" && !/samen=/.test(hash)) level(eerstvolgende(tocht)); else nieuw(); requestAnimationFrame(lus);
{ const c = /samen=([a-z0-9]{8,16})/.exec(hash); if (c && SERVER) openSamen(c[1]); }

// Het testpaneel van de redactie, zoals bij de andere tools: #test achter het adres.
function toonTests() {
  zetPauze(true); $("pauze").hidden = true; const l = draaiTests();
  $("t-stand").textContent = `${l.filter((q) => q.goed === true).length} van ${l.length} tests geslaagd`;
  $("t-uit").replaceChildren(...l.map((q) => { const li = document.createElement("li"), b = document.createElement("b"); b.textContent = q.goed === true ? "OK " : "FOUT "; li.append(b, q.naam + (q.goed === true ? "" : ` (${q.goed})`)); return li; }));
  $("testpaneel").hidden = false; $("t-kop").focus();
}
$("t-sluit").onclick = () => { $("testpaneel").hidden = true; zetPauze(false); };
if (hash === "#test") toonTests(); addEventListener("hashchange", () => { if (location.hash === "#test") toonTests(); });
let wisT = 0; $("a-wis").onclick = () => { const nu = performance.now(); if (nu - wisT > 5000) { wisT = nu; $("a-wis").textContent = "Zeker? Tik nog eens om alles te wissen"; return; } wisT = 0; try { localStorage.removeItem("hap"); } catch { /* geen opslag */ } best = 0; album = {}; tocht = {}; for (const k in bewaard) delete bewaard[k]; toonAlbum(uitAlbum); $("a-wis").textContent = "Alles is gewist"; };

// Voor de tests: de tijd vooruitzetten en meekijken.
window.hap = {
  get spel() { return spel; }, beeld, geluid, nieuw, level, kaart: () => toonKaart("pauze"),
  bot(aard) { bots = aard ? new Speler(aard, 3) : null; },
  vooruit(s, zien = true) { lus.stil = true; let op = 0; for (let t = 0, i = 0; t < s; t += 1 / 60, i++) { op += stap(1 / 60); if (zien && t > s - 1 && i % 7 === 0) { beeld.teken(op, spel, !bezig); op = 0; } else if (t <= s - 1) op = 0; } balk(1); if (zien) beeld.teken(op || 0.001, spel, !bezig); if (zien) wijzers(); },
  get samen() { return samen; }, podium,
  speel() { lus.stil = false; },
};
