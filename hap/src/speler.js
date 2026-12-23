// Een geautomatiseerde speler, om rondes te testen. Drie soorten mensen:
// "vlot" speelt goed, "gewoon" reageert trager en mikt slordig, "beginner" dwaalt en laat soms los.
import { toeval } from "./toeval.js";
import { doelwit } from "./levels.js";

const AARD = {
  vlot: { denk: 0.18, slordig: 0.12, duw: 1, dwaal: 0, let: 0.95 },
  gewoon: { denk: 0.4, slordig: 0.35, duw: 0.95, dwaal: 0.1, let: 0.7 },
  beginner: { denk: 0.9, slordig: 0.7, duw: 0.75, dwaal: 0.3, let: 0.3 },
};

export class Speler {
  constructor(aard = "gewoon", zaad = 7) {
    this.aard = AARD[aard];
    this.t = toeval(zaad);
    this.stuur = { x: 0, z: 0 };
    this.wacht = 0;
    this.vast = 0;
    this.mijd = null; // een doel dat achter een muur bleek te liggen
  }
  kies(spel, dt) {
    const b = spel.beest, a = this.aard, t = this.t;
    if (b.tempo < spel.zicht * 0.2 && Math.hypot(this.stuur.x, this.stuur.z) > 0.3) this.vast += dt; else this.vast = 0;
    this.wacht -= dt;
    if (this.wacht > 0 && this.vast < 0.4) return this.stuur;
    this.wacht = a.denk * t.tussen(0.7, 1.4);
    let w;
    // Andere beesten: weglopen van een grotere, happen naar een kleinere.
    let vlucht = null, prooi = null;
    for (const o of spel.beesten) { if (o === b || o.staat !== "vrij") continue; const d = Math.hypot(o.x - b.x, o.z - b.z); if (o.stap > b.stap && d < o.r * 3.6 && b.immuun <= 0) vlucht = o; else if (o.stap < b.stap && o.immuun <= 0 && d < b.r * 4.5) prooi = o; }
    if (vlucht && t.kans(a.let)) { w = Math.atan2(b.x - vlucht.x, b.z - vlucht.z) + t.tussen(-0.5, 0.5); return (this.stuur = { x: Math.sin(w), z: Math.cos(w) }); }
    if (prooi && t.kans(a.let * 0.8)) { w = Math.atan2(prooi.x - b.x, prooi.z - b.z) + t.tussen(-1, 1) * a.slordig; return (this.stuur = { x: Math.sin(w), z: Math.cos(w) }); }
    if (this.vast >= 0.4) { this.vast = 0; this.wacht = 0.5; this.mijd = this.op; w = t.tussen(0, 6.28); }
    else if (t.kans(a.dwaal)) {
      if (t.kans(0.3)) return (this.stuur = { x: 0, z: 0 });
      w = t.tussen(0, 6.28); this.wacht *= 1.4;
    } else {
      let best = null, hoog = 0;
      for (const d of spel.dingen) {
        if (d === this.mijd || d.staat !== "vrij" || (d.s.kracht ? d.act < 0.5 : d.s.stap > spel.kan || d.s.stap < spel.kan - 2) || d.immuun > 0) continue;
        const dx = d.x - b.x, dz = d.z - b.z, z = spel.zicht;
        if (Math.abs(dx) > z * spel.kijk.hw || dz > z * spel.kijk.hz || dz < -z * spel.kijk.hn) continue; // alleen wat in beeld is
        if (this.laat && this.laat(d.s.id)) continue; // wat in dit level niet mag
        if (spel._muur(d.x, d.z)) continue; // en niet achter een huis
        const p = ((d.s.kracht ? 4 : 0.6 ** (spel.kan - d.s.stap)) * (this.wens && this.wens(d.s.id) ? 4 : 1)) / (Math.hypot(dx, dz) / b.r + 1.5);
        if (p > hoog) { hoog = p; best = d; }
      }
      // In een level wijst een pijl naar het doel: daar gaat ook deze speler op af als hij er geen ziet.
      const q = spel.level && (spel.level.doel.soort === "snap" || (spel.level.doel.ids && !(best && spel.level.doel.ids.includes(best.s.id)))) ? doelwit(spel) : null; if (q && q !== this.mijd && t.kans(0.85)) best = q;
      this.op = best;
      w = best ? Math.atan2(best.x - b.x, best.z - b.z) + t.tussen(-1, 1) * a.slordig : Math.atan2(-b.x, -b.z) + t.tussen(-0.5, 0.5);
    }
    return (this.stuur = { x: Math.sin(w) * a.duw, z: Math.cos(w) * a.duw });
  }
}
