// Bedient het spel zoals een mens: echte muis, echte toetsen, echte vinger, in echte tijd. Test ook pauze, einde en opnieuw.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const url = "file://" + new URL("../../site/public/hap/app/index.html", import.meta.url).pathname;
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
let fout = 0; const meld = (goed, wat, extra = "") => { if (!goed) fout++; console.log(goed ? "ok  " : "FOUT", wat, extra); };
async function open(opt) {
  const c = await b.newContext(opt), p = await c.newPage(); const net = [];
  p.on("pageerror", (e) => meld(false, "fout in de pagina", e.message)); p.on("console", (m) => { if (m.type() === "error") meld(false, "console", m.text()); });
  p.on("request", (r) => { if (!r.url().startsWith("file://")) net.push(r.url()); });
  const t = Date.now(); await p.goto(url); await p.waitForFunction(() => window.hap); meld(true, "geladen in", `${Date.now() - t} ms`); p.net = net; await p.evaluate(() => { hap.beeld.kwaliteit = 3; hap.beeld.maat(innerWidth, innerHeight); hap.nieuw(70); }); return p; // vrij spelen op een marktdag; de levels hebben hun eigen test
}
const staat = (p) => p.evaluate(() => ({ x: hap.spel.beest.x, z: hap.spel.beest.z, t: hap.spel.tijd, h: hap.spel.happen, k: hap.geluid.c?.state }));
// Wacht in speltijd: op een trage testcomputer loopt de klok van het spel trager dan de echte.
const speel = async (p, s) => { const t = (await staat(p)).t; await p.waitForFunction((d) => hap.spel.tijd >= d, t + s, { timeout: 30000 }); };
const wacht = (ms) => new Promise((r) => setTimeout(r, ms));
async function laptop() {
  const p = await open({ viewport: { width: 760, height: 480 } });
  await wacht(500); meld((await staat(p)).t === 0, "klok wacht op de eerste beweging");
  let a = await staat(p); await p.keyboard.down("ArrowRight"); await speel(p, 0.5); await p.keyboard.up("ArrowRight"); let n = await staat(p);
  meld(n.x > a.x + 0.3, "pijltje rechts", `${(n.x - a.x).toFixed(2)} m`); meld(n.k === "running", "geluid gestart na eerste toets", n.k);
  a = n; await p.keyboard.down("KeyW"); await speel(p, 0.5); await p.keyboard.up("KeyW"); n = await staat(p); meld(n.z < a.z - 0.2, "W gaat omhoog");
  a = n; await p.mouse.move(380, 240); await p.mouse.move(100, 280, { steps: 4 }); await speel(p, 0.5); n = await staat(p); meld(n.x < a.x - 0.3, "muis links, zonder klikken");
  await p.keyboard.press("p"); meld(await p.isVisible("#pauze"), "P pauzeert"); a = await staat(p); await wacht(300); meld((await staat(p)).t === a.t, "klok staat stil"); await p.keyboard.press("Enter"); meld(!(await p.isVisible("#pauze")), "Enter speelt verder");
  await p.keyboard.press("m"); meld((await p.getAttribute("#k-geluid", "aria-pressed")) === "false", "M zet geluid uit");
  await p.evaluate(() => { hap.bot("vlot"); hap.vooruit(119.3, false); while (!hap.spel.klaar) hap.vooruit(0.1, false); hap.vooruit(1, false); hap.bot(null); hap.speel(); }); await p.waitForSelector("#over:not([hidden])", { timeout: 20000 }); await p.waitForFunction(() => hap.podium.fase === "praat", null, { timeout: 20000 }); const z0 = await p.evaluate(() => hap.podium.nr); await p.keyboard.press("Enter"); await p.keyboard.press("Enter"); await wacht(300); meld((await p.evaluate(() => hap.podium.nr)) > z0, "Enter: naar de volgende uitspraak"); await p.click("#over"); await p.waitForSelector("#einde:not([hidden])", { timeout: 5000 }); await wacht(500);
  meld(true, "einde", (await p.innerText("#einde")).replace(/\n+/g, " / ")); await p.screenshot({ path: new URL("../beelden/einde.png", import.meta.url).pathname });
  await p.keyboard.press("Enter"); await wacht(200); meld((await staat(p)).t === 0 && !(await p.isVisible("#einde")), "Enter: meteen een nieuwe ronde");
  await p.keyboard.down("ArrowDown"); await speel(p, 0.2); await p.keyboard.up("ArrowDown"); meld((await staat(p)).t > 0, "nieuwe ronde loopt"); await p.keyboard.press("p"); await p.uncheck("#p-muziek"); meld(await p.evaluate(() => hap.geluid.muziekAan === false), "muziek apart uit te zetten");
  await p.reload(); await p.waitForFunction(() => window.hap); meld(!(await p.isChecked("#p-muziek")), "muziekkeuze onthouden"); meld((await p.getAttribute("#k-geluid", "aria-pressed")) === "false", "geluidskeuze onthouden"); meld(!p.net.length, "geen netwerkverkeer");
}
async function telefoon() {
  const p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await wacht(400);
  const c = await p.context().newCDPSession(p), raak = (type, x, y) => c.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  let a = await staat(p); await raak("touchStart", 200, 650); for (let i = 1; i <= 8; i++) await raak("touchMove", 200 + i * 9, 650); await speel(p, 0.5); let n = await staat(p); meld(n.x > a.x + 0.3, "vinger naar rechts", `${(n.x - a.x).toFixed(2)} m`);
  a = n; for (let i = 1; i <= 8; i++) await raak("touchMove", 272 - i * 9, 650); await speel(p, 0.5); meld(await p.evaluate(() => hap.spel.beest.vx < 0), "omkeren zonder los te laten");
  meld(await p.evaluate(() => !document.getElementById("duim").hidden), "je ziet waar je duim stuurt"); a = await staat(p); await raak("touchEnd"); meld(await p.evaluate(() => document.getElementById("duim").hidden), "stuurring weg na loslaten"); await speel(p, 0.15); n = await staat(p); meld(Math.abs(n.x - a.x) > 0.05, "even je duim verzetten mag"); await speel(p, 1); a = await staat(p); await wacht(400); n = await staat(p); meld(Math.abs(n.x - a.x) < 0.05, "loslaten: het beest stopt"); await p.tap("#k-pauze"); meld(await p.isVisible("#pauze"), "pauzeknop");
}
async function zonderOpslag() {
  const c = await b.newContext({ reducedMotion: "reduce" }), p = await c.newPage(); let f = null; p.on("pageerror", (e) => (f = e.message));
  await p.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("dicht"); } })); await p.goto(url); await p.waitForFunction(() => window.hap); await p.keyboard.press("m");
  meld(!f && await p.evaluate(() => hap.beeld.rustig), "werkt zonder opslag, en volgt 'minder beweging' van het toestel", f || "");
}
// Los van elkaar te draaien: node test/spelen.mjs laptop | telefoon | opslag
const deel = process.argv[2]; await Promise.all([[laptop, "laptop"], [telefoon, "telefoon"], [zonderOpslag, "opslag"]].filter(([, n]) => !deel || n === deel).map(([f]) => f())); await b.close(); console.log(fout ? `${fout} fouten` : "alles in orde"); process.exit(fout ? 1 : 0);
