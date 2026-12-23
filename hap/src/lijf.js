// Kaft: een levend boek. De kaft is de bek, de bladzijden zitten ertussen, het leeslint is de tong.
// (Gekozen uit drie ontwerpen, zie schetsen/.)
import * as THREE from "three";
import { vilt, mesh, kussen, deksel, oog } from "./bouwdoos.js";

const bol = (a, b, c, n = 24) => new THREE.SphereGeometry(1, n, n >> 1).scale(a, b, c);
export const E = 0.62, BX = 1.06, BZ = 0.98;

function bladspiegel(inkt, papier) { // een bladzijde met regels, zoals je ze ziet zonder te kunnen lezen
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const x = cv.getContext("2d");
  x.fillStyle = papier; x.fillRect(0, 0, 512, 512); x.fillStyle = inkt;
  x.font = "700 120px Georgia, serif"; x.fillText("H", 92, 176);
  for (let j = 0; j < 14; j++) for (let i = j < 4 ? 206 : 92, k = 0; i < 400; k++) { const w = 14 + ((j * 37 + k * 53) % 46); if (j === 13 && i > 250) break; x.globalAlpha = 0.72; x.beginPath(); x.roundRect(i, 90 + j * 26, Math.min(w, 424 - i), 10, 4); x.fill(); i += w + 11; }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function maakLijf(kleur = {}) {
  const k = { kaft: "#17798a", rug: "#0f5562", goud: "#efb239", papier: "#fff0cf", papier2: "#d6bb8d", lint: "#e8503a", inkt: "#6d5747", ...kleur };
  // Gouden boekhoeken en ribben op de rug, ingelegd in de kaft zelf: zo blijven de randen glad.
  const vorm = "max(min(abs(q.x) + abs(q.z) * 1.05 - 1.56, .74 - abs(q.y)), min(min(-q.z - .3, .062 - min(min(abs(q.x - .46), abs(q.x + .46)), abs(q.x))), q.y - .2))";
  const L = vilt(k.kaft, { rand: 0.55 }), LK = vilt(k.kaft, { rand: 0.55, inleg: { vorm, kleur: k.goud, rand: k.rug } }), D = vilt(k.rug, { rand: 0.3 }), G = vilt(k.goud, { rand: 0.35, ruw: 0.38 }), P = vilt(k.papier, { rand: 0.08, korrel: 0.02 }), P2 = vilt(k.papier2, { rand: 0 }), T = vilt(k.lint, { rand: 0.3, ruw: 0.45 });
  const S = vilt("#ffffff", { rand: 0, korrel: 0.02, map: bladspiegel(k.inkt, k.papier) });
  const helft = (kant) => { // kant 1 = bovenkaft, -1 = onderkaft
    const y = kant * 0.17, hoog = kant > 0 ? 0.8 : 0.86, l = [];
    l.push(mesh(kussen(BX, hoog, BZ, E, kant, 56).translate(0, y, 0), LK), mesh(kussen(BX * 1.035, 0.055, BZ * 1.035, E).translate(0, y, 0), D));
    return l;
  };
  const bladen = (kant) => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = 0.935 - (i % 2) * 0.014; g.add(mesh(kussen(BX * s, 0.034, BZ * s, E, 0, 40), i % 2 ? P2 : P, 0, kant * (0.02 + i * 0.036), 0.015)); } return g; };
  const blOnder = bladen(-1), blBoven = bladen(1);

  // Leeslint: een strook van een paar schakels, zodat het kan golven en likken.
  const lintG = new THREE.PlaneGeometry(0.36, 1.6, 6, 24).rotateX(-Math.PI / 2), tong = mesh(lintG, T, 0, 0.03, 0.42), rust = lintG.attributes.position.array.slice();
  const golf = (uit, t) => { // uit: hoe ver het lint naar buiten hangt, 0 tot 1
    const p = lintG.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = rust[i * 3], z0 = rust[i * 3 + 2], v = (z0 + 0.8) / 1.6, z = z0 * (0.86 + uit * 0.3), over = Math.max(0, z - 0.55);
      p.setXYZ(i, x * (1 + uit * 0.12), 0.06 + Math.sin(v * Math.PI) * 0.08 + Math.sin(v * 7 - t * 7) * 0.025 * v * (0.4 + uit) - over * over * (3.2 - uit), z - over * over * 1.1 - (v > 0.985 ? (1 - Math.abs(x) / 0.18) * 0.17 : 0));
    }
    p.needsUpdate = true; lintG.computeVertexNormals();
  };
  golf(0, 0);

  const onder = [...helft(-1), blOnder, mesh(deksel(BX * 0.905, BZ * 0.905, E), S, 0, 0.057, 0.015), tong];
  const boven = [...helft(1), blBoven, mesh(deksel(BX * 0.905, BZ * 0.905, E).rotateX(Math.PI), S, 0, -0.022, 0.015)];
  for (const s of [-1, 1]) boven.push(mesh(new THREE.ConeGeometry(0.13, 0.27, 4).rotateY(Math.PI / 4).rotateX(Math.PI), P, s * 0.37, -0.1, 0.83));
  const ogen = [-0.42, 0.42].map((x) => { const o = oog({ r: 0.38, lid: L, brauw: D }); o.groep.position.set(x, 0.98, 0.3); boven.push(o.groep); return o; });
  const armen = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 1.02, -0.26, 0.2); g.add(mesh(bol(0.14, 0.33, 0.16), L, s * 0.09, -0.2, 0.05)); return g; });
  const voeten = [-0.46, 0.46].map((x) => mesh(bol(0.32, 0.17, 0.43), D, x, 0.15, 0.12));
  // Een druppel voor als het water in de mond loopt.
  const druppel = mesh(new THREE.SphereGeometry(0.09, 10, 10).scale(0.8, 1.25, 0.8), new THREE.MeshStandardMaterial({ color: "#cdeef2", roughness: 0.05, transparent: true, opacity: 0.85 })); druppel.visible = false; onder.push(druppel);
  return { onder: [...onder, ...armen], boven, tong, golf, ogen, armen, voeten, druppel, blOnder, blBoven, schaal: 0.98, stoffen: { L, LK, D, G, P, T } };
}
