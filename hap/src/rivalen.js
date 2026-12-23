// De computerbeesten. Elk heeft een karakter, maakt fouten en is te verslaan.
import { toeval } from "./toeval.js";
const VERWACHT = [4, 12, 22, 34, 48, 64, 81, 99, 120]; // wanneer een gewone speler elke maat bereikt
const klem = (v, a, b) => Math.max(a, Math.min(b, v));

export const KARAKTER = {
  // Slokop is gulzig: rent van hap naar hap, groeit het snelst en ziet geen gevaar.
  slokop: { naam: "Slokop", denk: 0.35, slordig: 0.3, moed: 0.5, vrees: 0.8, voor: 1.15, jaagt: 6, vaart: 0.92 },
  // Bibber is laf: blijft uit de buurt van iedereen die ook maar iets groter is, en loopt daardoor achter.
  bibber: { naam: "Bibber", denk: 0.3, slordig: 0.45, moed: 0, vrees: 6.5, voor: -1.1, jaagt: 0, vaart: 0.9 },
  // Loer is sluw: sluipt achter je aan zolang hij te klein is, en slaat toe zodra hij groter is.
  loer: { naam: "Loer", denk: 0.42, slordig: 0.2, moed: 1, vrees: 3, voor: 0.55, jaagt: 13, vaart: 0.96 },
};

export class Rivaal {
  constructor(aard, zaad = 1) { this.a = KARAKTER[aard]; this.aard = aard; this.t = toeval(zaad); this.stuur = { x: 0, z: 0 }; this.wacht = this.t.tussen(0.5, 1.5); this.vast = 0; this.mijd = null; this.moe = 0; }

  // Rivalen groeien rond het tempo van de mensen: nooit onhaalbaar ver voor, nooit hopeloos achter.
  eetlust(spel, b) {
    let som = 0, n = 0; for (const o of spel.beesten) if (o.van !== "bot") { som += o.stap + o.vol; n++; }
    // Heeft de speler het moeilijk, dan blijven de rivalen kleiner.
    const zwak = n ? klem((spel.tijd - VERWACHT[Math.floor(som / n)] - 4) / 22, 0, 1) : 0, voor = this.a.voor * (this.a.voor > 0 ? 1 - zwak : 1) - zwak * 0.7;
    return n ? klem(1 + 0.75 * (voor + som / n - b.stap - b.vol), 0.1, 3) : 1;
  }

  kies(spel, b, dt) {
    const a = this.a, t = this.t, zicht = spel.zichtVan(b), kan = spel.kanVan(b);
    if (b.tempo < zicht * 0.2 && Math.hypot(this.stuur.x, this.stuur.z) > 0.3) this.vast += dt; else this.vast = 0;
    this.moe = Math.max(0, this.moe - dt); this.wacht -= dt;
    if (this.wacht > 0 && this.vast < 0.4) return this.stuur;
    this.wacht = a.denk * t.tussen(0.7, 1.5);
    const ga = (w, v = a.vaart) => (this.stuur = { x: Math.sin(w) * v, z: Math.cos(w) * v });
    if (this.vast >= 0.4) { this.vast = 0; this.wacht = 0.5; this.mijd = this.op; return ga(t.tussen(0, 6.28)); }
    const mensen = spel.beesten.filter((o) => o.van !== "bot"), top = Math.max(1, ...mensen.map((o) => o.punten)), voorop = klem((b.punten / top - 1.1) * 1.2, 0, 0.6);
    // Wie ver voorop ligt, wordt lui. Zo blijft de race spannend.
    if (t.kans(0.05 + voorop)) { this.wacht = t.tussen(0.3, 0.8); return (this.stuur = { x: 0, z: 0 }); } // even afgeleid

    // Weglopen of jagen?
    let gevaar = null, gv = 1e9, prooi = null, pv = 1e9;
    for (const o of spel.beesten) {
      if (o === b || o.staat !== "vrij") continue;
      const d = Math.hypot(o.x - b.x, o.z - b.z);
      if (o.stap > b.stap && d < o.r * a.vrees && d < gv) { gv = d; gevaar = o; }
      if (o.stap < b.stap && o.immuun <= 0 && d < b.r * a.jaagt && !(o.van !== "bot" && spel.tijd - o.snapT < 20) && d < pv) { pv = d; prooi = o; }
    }
    if (gevaar) { const w = Math.atan2(b.x - gevaar.x, b.z - gevaar.z), midden = Math.atan2(-b.x, -b.z), rand = Math.max(Math.abs(b.x), Math.abs(b.z)) > 120 ? 0.5 : 0; let dh = midden - w; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); return ga(w + dh * rand + t.tussen(-0.4, 0.4), 1); }
    if (prooi && !this.moe && t.kans(0.35 + a.moed * 0.6)) {
      this.jacht = (this.jacht || 0) + this.wacht; if (this.jacht > 4.5) { this.jacht = 0; this.moe = t.tussen(5, 9); } // geeft het op
      return ga(Math.atan2(prooi.x + prooi.vx * 0.25 - b.x, prooi.z + prooi.vz * 0.25 - b.z) + t.tussen(-0.5, 0.5) * a.slordig, a.vaart);
    }
    // Iedereen trekt een beetje naar waar de mensen zijn: een dorp is er om elkaar tegen te komen.
    let dicht = null, dv = 1e9; for (const o of mensen) { const d = Math.hypot(o.x - b.x, o.z - b.z); if (o.staat === "vrij" && d < dv) { dv = d; dicht = o; } }
    const trek = dicht && dv > dicht.r * 6 && this.aard !== "bibber" ? 0.9 : 0;
    let best = null, hoog = 0;
    for (const d of spel.dingen) {
      if (d === this.mijd || d.staat !== "vrij" || (d.s.kracht ? d.act < 1.5 : d.s.stap > kan || d.s.stap < kan - 2) || d.immuun > 0) continue;
      const dx = d.x - b.x, dz = d.z - b.z; if (Math.abs(dx) > zicht * 1.5 || Math.abs(dz) > zicht * 1.5) continue;
      if (spel._muur(d.x, d.z, b)) continue;
      const e = Math.hypot(dx, dz) || 1, p = ((d.s.kracht ? 2 : 0.6 ** (kan - d.s.stap)) / (e / b.r + 1.5)) * (1 + (trek ? (trek * (dx * (dicht.x - b.x) + dz * (dicht.z - b.z))) / (e * dv) : 0)); if (p > hoog) { hoog = p; best = d; }
    }
    this.op = best;
    // Loer kiest zijn eten het liefst in jouw buurt.
    if (this.aard === "loer" && t.kans(0.25)) { const m = spel.beesten.filter((o) => o.van !== "bot" && o.staat === "vrij").sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))[0]; if (m && Math.hypot(m.x - b.x, m.z - b.z) > m.r * 7) return ga(Math.atan2(m.x - b.x, m.z - b.z) + t.tussen(-0.5, 0.5)); }
    return ga(best ? Math.atan2(best.x - b.x, best.z - b.z) + t.tussen(-1, 1) * a.slordig : Math.atan2(-b.x, -b.z) + t.tussen(-0.8, 0.8));
  }
}
// n: hoeveel, of een lijst van wie.
export const rivalen = (n, zaad, vanaf = 1) => (Array.isArray(n) ? n : Object.keys(KARAKTER).slice(0, n)).map((k, i) => ({ nr: vanaf + i, van: "bot", naam: KARAKTER[k].naam, aard: k, brein: new Rivaal(k, zaad + i * 7) }));
