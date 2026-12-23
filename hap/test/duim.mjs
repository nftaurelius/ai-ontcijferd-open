// Een duim op het scherm, met schermafbeelding van de stuurring. node test/duim.mjs
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: +(process.env.SCHERP || 1) }); p.on("pageerror", (e) => console.log("FOUT", e.message));
await p.goto("file://" + new URL("../../site/public/hap/app/index.html", import.meta.url).pathname); await p.waitForFunction(() => window.hap);
await p.evaluate(() => { hap.beeld.meet = () => {}; hap.nieuw(52); hap.bot("gewoon"); hap.vooruit(24); hap.bot(null); });
const c = await p.context().newCDPSession(p), raak = (type, x, y) => c.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
await raak("touchStart", 200, 700); for (let i = 1; i < 7; i++) await raak("touchMove", 200 + i * 6, 700 - i * 5); await p.evaluate(() => hap.vooruit(0.3)); await p.screenshot({ path: new URL("../beelden/duim.png", import.meta.url).pathname }); await b.close();
