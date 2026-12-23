// Laat de geautomatiseerde speler rondes spelen en meet het ritme.  node test/rondes.mjs [aantal]
// Elke combinatie van scherm en speler draait in een eigen werker, zodat alles samen onder de minuut blijft.
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { Spel, RONDE } from "../src/spel.js";
import { Speler } from "../src/speler.js";
import { rivalen } from "../src/rivalen.js";

// Liggend scherm en staand scherm: op een telefoon zie je minder opzij.
const SCHERMEN = { laptop: { hw: 1.2, hn: 1.35, hz: 0.95 }, telefoon: { hw: 0.56, hn: 1.53, hz: 1.53 } };
const med = (l, p = 0.5) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };

function meet(scherm, aard, aantal, vanaf = 0) {
  const dt = 1 / 60, sprong = Array.from({ length: 8 }, () => []), gaten = [], dood = [], eind = [], happen = [], punten = [], reeks = [], max = [], eerste = [];
  let toren = 0, bonk = 0, plaats = [0, 0, 0, 0], op = [], at = [], rst = {};
  for (let i = vanaf; i < vanaf + aantal; i++) {
    const spel = new Spel(1000 + i, { spelers: [{ nr: 0, van: "ik" }, ...rivalen(3, 1000 + i)] }), sp = new Speler(aard, i + 1); spel.kijk = SCHERMEN[scherm];
    let vorige = 0, langste = 0, een = 0;
    const gat = () => { const g = spel.tijd - vorige; if (g > 3) dood.push(`${spel.tijd.toFixed(0)}s:maat${spel.beest.stap}:${g.toFixed(1)}`); langste = Math.max(langste, g); return g; };
    while (!spel.klaar) {
      spel.stapje(dt, sp.kies(spel, dt));
      for (const g of spel.gebeurd.splice(0)) {
        if (g.b !== spel.beest) continue;
        if (g.wat === "land") vorige = spel.tijd;
        if (g.wat === "hap") { gaten.push(gat()); vorige = spel.tijd; if (!een) een = spel.tijd; if (g.ding.s.id === "toren") toren++; }
        if (g.wat === "groei") sprong[g.stap - 1].push(spel.tijd);
        if (g.wat === "bonk") bonk++;
      }
    }
    gat();
    plaats[spel.stand().indexOf(spel.beest)]++; op.push(spel.beest.gesnapt); at.push(spel.beest.snapte); for (const b of spel.beesten) if (b.aard) { const q = (rst[b.naam] ??= { p: [], g: 0, a: 0 }); q.p.push(b.stap); q.g += b.gesnapt; q.a += b.snapte; }
    eerste.push(een); eind.push(spel.beest.stap); happen.push(spel.happen); punten.push(spel.punten); reeks.push(spel.besteReeks); max.push(langste);
  }
  return [`\n${scherm} · ${aard} · ${aantal} rondes`,
    `  eerste hap ${med(eerste).toFixed(2)} s (traagste ${Math.max(...eerste).toFixed(2)}) · happen ${med(happen)} · botsingen ${(bonk / aantal).toFixed(0)} · beste reeks ${med(reeks)} · punten ${med(punten, 0.1)} / ${med(punten)} / ${med(punten, 0.9)}`,
    `  tussen twee happen: mediaan ${med(gaten).toFixed(2)} s, p95 ${med(gaten, 0.95).toFixed(2)}, langste per ronde ${med(max).toFixed(2)} · dode momenten > 3 s: ${dood.length} (${(dood.length / aantal).toFixed(2)} per ronde) ${dood.slice(0, 10).join(" ")}`,
    `  plaats 1/2/3/4: ${plaats.join("/")} · zelf opgegeten ${(op.reduce((a, b) => a + b, 0) / aantal).toFixed(2)} per ronde (hoogstens ${Math.max(...op)}) · anderen opgegeten ${(at.reduce((a, b) => a + b, 0) / aantal).toFixed(2)} · ${Object.entries(rst).map(([n, q]) => `${n}: maat ${med(q.p)}, gegeten ${(q.g / aantal).toFixed(1)}, at ${(q.a / aantal).toFixed(1)}`).join("; ")}`,
    `  eindmaat: ${[4, 5, 6, 7, 8].map((s) => `${s}: ${eind.filter((e) => e === s).length}`).join("  ")} · kerktoren gegeten: ${toren} van ${aantal}`,
    `  sprongen op (mediaan): ${sprong.map((l, i) => l.length ? `${i + 1}@${med(l).toFixed(0)}` : `${i + 1}@-`).join("  ")}`].join("\n");
}

if (isMainThread) {
  // node test/rondes.mjs <aantal> [spelers] : zo kun je lange metingen in stukken draaien
  const aantal = Number(process.argv[2] || 50), wie = (process.argv[3] || "vlot,gewoon,beginner").split(","), t0 = performance.now();
  const werk = Object.keys(SCHERMEN).flatMap((s) => wie.map((a) => [s, a, aantal]));
  const uit = await Promise.all(werk.map((w) => new Promise((ok, fout) => new Worker(new URL(import.meta.url), { workerData: w }).on("message", ok).on("error", fout))));
  console.log(uit.join("\n") + `\n\n(${((performance.now() - t0) / 1000).toFixed(1)} s)`);
} else parentPort.postMessage(meet(...workerData));
