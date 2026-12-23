// "Bewaar als beeld": een kaart van 1080 op 1350 met het beest, zijn dieet en zijn beste uitspraak.
import { SOORT } from "./teksten.js";
const INKT = "#2b2024", ROOM = "#fff3d9", LETTER = "ui-rounded, 'Arial Rounded MT Bold', system-ui, 'Segoe UI', Arial, sans-serif";
export function regels(x, tekst, breed) { const uit = [""]; for (const w of tekst.split(" ")) { const p = uit[uit.length - 1], q = p ? p + " " + w : w; if (x.measureText(q).width > breed && p) uit.push(w); else uit[uit.length - 1] = q; } return uit; }
export function maakKaart(beeld, { titel, dieet, spreuk }) {
  const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1350; const x = cv.getContext("2d");
  x.fillStyle = ROOM; x.fillRect(0, 0, 1080, 1350); x.save(); x.beginPath(); x.roundRect(36, 36, 1008, 700, 44); x.clip(); beeld.portret(1008, 700, (doek) => x.drawImage(doek, 36, 36, 1008, 700)); x.restore(); x.strokeStyle = INKT; x.lineWidth = 8; x.beginPath(); x.roundRect(36, 36, 1008, 700, 44); x.stroke();
  x.textAlign = "center"; x.fillStyle = INKT; let maat = 76; do { x.font = `800 ${maat}px ${LETTER}`; maat -= 4; } while (x.measureText(titel).width > 980); x.fillText(titel, 540, 826);
  // Het dieet als één balk, met namen eronder.
  const l = dieet.slice(0, 4); let px = 60; const breed = 960; x.save(); x.beginPath(); x.roundRect(60, 862, breed, 46, 23); x.clip(); x.fillStyle = "#d9cbb0"; x.fillRect(60, 862, breed, 46); for (const d of l) { x.fillStyle = SOORT[d.id].kleur; x.fillRect(px, 862, breed * d.deel, 46); px += breed * d.deel; x.fillStyle = INKT; x.fillRect(px - 3, 862, 6, 46); } x.restore(); x.lineWidth = 6; x.beginPath(); x.roundRect(60, 862, breed, 46, 23); x.stroke();
  x.font = `700 32px ${LETTER}`; x.fillText(l.slice(0, 3).map((d) => `${Math.round(d.deel * 100)}% ${SOORT[d.id].naam}`).join("  ·  "), 540, 958);
  if (spreuk) { let m = 58, r; do { x.font = `800 ${m}px ${LETTER}`; r = regels(x, `“${spreuk}”`, 940); m -= 3; } while (r.length * m * 1.22 > 235); const h = (m + 3) * 1.2, y0 = 1128 - ((r.length - 1) * h) / 2; r.forEach((q, i) => x.fillText(q, 540, y0 + i * h)); }
  x.fillStyle = "#6b5a55"; x.font = `600 27px ${LETTER}`; x.fillText("Bedacht door een heel klein taalmodel dat alleen kent wat het at.", 540, 1280); x.fillStyle = INKT; x.font = `800 30px ${LETTER}`; x.fillText("Hap  ·  aiontcijferd.be/hap", 540, 1322); return cv;
}
