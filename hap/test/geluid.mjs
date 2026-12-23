// Rekent geluid en muziek uit zonder luidspreker en meet ze: niveau, vervorming, lengte. Schrijft ook een luisterbestand.
// node test/geluid.mjs   ->  beelden/muziek.wav en beelden/happen.wav
import { build } from "esbuild"; import { createRequire } from "node:module"; import { mkdirSync, writeFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), hier = new URL("../", import.meta.url).pathname;
const { outputFiles } = await build({ stdin: { contents: `export { Geluid } from "${hier}src/geluid.js"; export { PARTITUUR } from "${hier}src/muziek.js"; export { SOORTEN } from "${hier}src/soorten.js";`, resolveDir: hier }, bundle: true, write: false, format: "iife", globalName: "G" });
const { PARTITUUR } = await import(hier + "src/muziek.js"); let mis = 0, sterk = 0;
if (PARTITUUR.stap.length !== PARTITUUR.ak.length * 8) throw new Error(`Partituur klopt niet: ${PARTITUUR.stap.length} zestienden, ${PARTITUUR.ak.length} maten`);
PARTITUUR.stap.forEach((n, i) => { if (!n || i % 8) return; sterk++; if (!PARTITUUR.ak[i >> 3].some((m) => (m - n.m) % 12 === 0)) mis++; }); console.log(`partituur: ${PARTITUUR.ak.length} maten; ${sterk - mis} van ${sterk} eerste tellen liggen in het akkoord`);
const b = await chromium.launch(), p = await b.newPage(); p.on("pageerror", (e) => console.log("FOUT", e.message)); await p.setContent("<p>"); await p.addScriptTag({ content: outputFiles[0].text });
const uit = await p.evaluate(async () => {
  const sr = 32000, meet = (bf) => { let piek = 0, som = 0, laatst = 0; const d = bf.getChannelData(0); for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > piek) piek = v; som += v * v; if (v > 0.002) laatst = i; } return { piek: +piek.toFixed(2), rms: +(10 * Math.log10(som / d.length + 1e-9)).toFixed(1), duur: +(laatst / sr).toFixed(2) }; };
  const wav = (bf) => { const d = bf.getChannelData(0), s = new Int16Array(d.length); for (let i = 0; i < d.length; i++) s[i] = Math.max(-1, Math.min(1, d[i])) * 32767; let t = "", u = new Uint8Array(s.buffer); for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t); };
  const maak = async (duur, doe) => { const c = new OfflineAudioContext(2, sr * duur, sr), g = new G.Geluid(); g.wek(c); g._ok = () => true; doe(g, c); return c.startRendering(); }, r = { klank: {}, lagen: {} };
  const speel = (g, laag, sec, bpm = 110 + laag * 1.5) => { const m = g.muziek; m.start(0); m.uit.gain.setValueAtTime(0.5, 0); m.laag = laag; m.bpm = bpm; m.tik(sec); };
  await Promise.all([0, 1, 3, 5, 8].map(async (l) => { r.lagen[l] = meet(await maak(9, (g) => speel(g, l, 8.6, l === 8 ? 140 : undefined))); }));
  await Promise.all(["friet", "krant", "glas", "fiets", "krat", "auto", "boom", "bal", "duif", "gans", "koe", "mens", "huisA"].map(async (id) => { r.klank[id] = meet(await maak(1.5, (g) => { Math.random(); g.hap(id, 4, 0.7, G.SOORTEN[id].stap); })); }));
  for (const [n, f] of [["bonk", (g) => g.bonk()], ["groei", (g) => g.groei(4)], ["spuug", (g) => g.spuug()], ["klok", (g) => g.klok()], ["boer", (g) => g.boer(0)]]) r.klank[n] = meet(await maak(3, f));
  // Luisterbestand: het orgel groeit, laag na laag.
  const m = await maak(46, (g, c) => { const mu = g.muziek; mu.start(0); mu.uit.gain.setValueAtTime(0.5, 0); for (let i = 0, t = 0.06; t < 44; i++) { mu.laag = Math.min(8, Math.floor(t / 5)); mu.bpm = 110 + mu.laag * 2.5; mu.i = i; mu._stap(i % G.PARTITUUR.stap.length, t); t += 15 / mu.bpm; } }); r.muziek = wav(m); r.lagen.alles = meet(m);
  return r; });
for (const k of ["klank", "lagen"]) for (const [n, v] of Object.entries(uit[k])) console.log(k.padEnd(6), n.padEnd(8), JSON.stringify(v));
const w = Buffer.from(uit.muziek, "base64"), h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + w.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(32000, 24); h.writeUInt32LE(64000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(w.length, 40);
mkdirSync(hier + "beelden", { recursive: true }); writeFileSync(hier + "beelden/muziek.wav", Buffer.concat([h, w])); await b.close();
