// De andere lijven: de rivalen, en hoeden en kleuren om medespelers uit elkaar te houden.
import * as THREE from "three";
import { vilt, glans, mesh, kussen, deksel, oog } from "./bouwdoos.js";
import { maakLijf } from "./lijf.js";
const bol = (a, b, c, n = 20) => new THREE.SphereGeometry(1, n, n >> 1).scale(a, b, c);

// Een ronde veelvraat (Slokop) of een sluwe met smalle ogen en horentjes (Loer).
function kwaak({ huid, donker, buik, wang, iris, sluw = false }) {
  const L = vilt(huid), D = vilt(donker), B = vilt(buik, { rand: 0.25 }), M = vilt("#6b1826", { rand: 0 }), T = glans("#f2765c", 0.35), W = glans("#fff6e2", 0.3);
  const e = sluw ? 0.8 : 0.96, bx = sluw ? 0.94 : 1.06, lip = () => mesh(new THREE.TorusGeometry(0.985, 0.045, 6, 36).rotateX(Math.PI / 2).scale(bx, 1, 1), D);
  const tong = mesh(bol(0.48, 0.13, 0.62), T, 0, 0, 0.26);
  const onder = [mesh(kussen(bx, 1, 1, e, -1, 36), L), mesh(bol(0.7, 0.42, 0.73), B, 0, -0.47, 0.33), mesh(deksel(bx * 0.97, 0.97, e, 32), M, 0, -0.02, 0), lip(), tong];
  const boven = [mesh(kussen(bx, 1, 1, e, 1, 36), L), mesh(deksel(bx * 0.96, 0.96, e, 32), M), lip()];
  for (const x of sluw ? [-0.45, -0.15, 0.15, 0.45] : [-0.3, 0.3]) boven.push(mesh(new THREE.ConeGeometry(sluw ? 0.08 : 0.13, sluw ? 0.2 : 0.28, 8).rotateX(Math.PI), W, x, -0.1, 0.84));
  if (sluw) for (const s of [-1, 1]) { const o = mesh(new THREE.ConeGeometry(0.17, 0.75, 4).rotateZ(-s * 0.35), D, s * 0.66, 0.98, -0.25); boven.push(o); }
  else for (const [x, y, z, r] of [[0, 0.93, -0.35, 0.13], [0.34, 0.8, -0.5, 0.1], [-0.3, 0.78, -0.56, 0.12]]) boven.push(mesh(bol(r, r * 0.35, r, 10), D, x, y, z));
  for (const x of [-0.72, 0.72]) boven.push(mesh(bol(0.15, 0.11, 0.08, 10), vilt(wang, { rand: 0 }), x, 0.24, 0.64));
  const ogen = [-0.43, 0.43].map((x) => { const o = oog({ lid: L, brauw: D, iris }); o.groep.position.set(x * (sluw ? 0.9 : 1), 0.84, 0.36); boven.push(o.groep); return o; });
  const armen = [-1, 1].map((k) => { const g = new THREE.Group(); g.position.set(k * 0.94, -0.3, 0.25); g.add(mesh(bol(0.15, 0.34, 0.17, 12), L, k * 0.1, -0.18, 0.05)); return g; });
  const voeten = [-0.42, 0.42].map((x) => mesh(bol(0.31, 0.16, 0.42, 14), D, x, 0.14, 0.12));
  return { onder: [...onder, ...armen], boven, tong, ogen, armen, voeten, schaal: 1 };
}

// Een wollige bangerik met hangoren en ogen dicht bij elkaar (Bibber).
function pluis() {
  const k = "#8f7fb8", V = vilt(k, { rand: 0.3 }), V2 = vilt("#a596ca", { rand: 0.3 }), M = vilt("#5b1626", { rand: 0 }), T = glans("#f2765c", 0.35), H = vilt("#f4dfb4", { rand: 0.3 }), W = glans("#fff6e2", 0.3);
  const wol = (kant) => { const l = []; for (let i = 0; i < 26; i++) { const y = ((i + 0.5) / 26) * kant, a = i * 2.4, q = Math.sqrt(1 - y * y); if (kant * y < 0.12 || (Math.cos(a) * q > 0.62 && kant > 0)) continue; l.push(mesh(bol(0.27, 0.25, 0.27, 10), i % 3 ? V : V2, Math.sin(a) * q * 0.86, y * 0.86, Math.cos(a) * q * 0.86)); } return l; };
  const tong = mesh(bol(0.46, 0.12, 0.6, 14), T, 0, 0, 0.22);
  const onder = [mesh(kussen(0.92, 0.95, 0.92, 0.95, -1, 32), V), ...wol(-1), mesh(deksel(0.92, 0.92, 0.95, 32), M, 0, -0.01, 0), tong];
  const boven = [mesh(kussen(0.92, 0.95, 0.92, 0.95, 1, 32), V), ...wol(1), mesh(deksel(0.92, 0.92, 0.95, 32), M)];
  for (const x of [-0.12, 0.12]) boven.push(mesh(new THREE.BoxGeometry(0.2, 0.26, 0.07), W, x, -0.1, 0.86));
  for (const s of [-1, 1]) boven.push(mesh(bol(0.2, 0.52, 0.13, 14).rotateZ(s * 0.5), H, s * 0.98, 0.4, -0.05));
  const ogen = [-0.29, 0.29].map((x) => { const o = oog({ r: 0.34, lid: V, brauw: vilt("#5f5188"), iris: "#5f8a45" }); o.groep.position.set(x, 0.72, 0.6); boven.push(o.groep); return o; });
  return { onder, boven, tong, ogen, armen: [], voeten: [-0.4, 0.4].map((x) => mesh(bol(0.32, 0.17, 0.46, 14), H, x, 0.15, 0.16)), schaal: 1 };
}

// Zes spelers: elk een kleur én een hoofddeksel, want kleur alleen is niet voor iedereen genoeg.
export const SPELERS = [
  { kleur: "#17798a", kaft: { }, hoed: "geen" },
  { kleur: "#cf4530", kaft: { kaft: "#cf4530", rug: "#8d2b1d", goud: "#fbe3b0", lint: "#2b6f80" }, hoed: "kroon" },
  { kleur: "#e6a62e", kaft: { kaft: "#e3a22b", rug: "#a26a14", goud: "#2b6f80", lint: "#cf4530" }, hoed: "feest" },
  { kleur: "#5f8a45", kaft: { kaft: "#5f8a45", rug: "#35562b", goud: "#f4c542", lint: "#e8503a" }, hoed: "strik" },
  { kleur: "#7a5aa0", kaft: { kaft: "#7a5aa0", rug: "#4d3570", goud: "#f0b7c0", lint: "#efb239" }, hoed: "hoog" },
  { kleur: "#4b4a58", kaft: { kaft: "#55535f", rug: "#2f2c34", goud: "#ef8a5a", lint: "#efb239" }, hoed: "kok" },
];
const HOED = {
  geen: () => [],
  kroon: () => { const G = glans("#f0b429", 0.3), l = [mesh(new THREE.CylinderGeometry(0.36, 0.33, 0.24, 20, 1, true), new THREE.MeshStandardMaterial({ color: "#f0b429", roughness: 0.3, side: THREE.DoubleSide }), 0, 1.2, -0.28)]; for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; l.push(mesh(new THREE.ConeGeometry(0.11, 0.24, 4), G, Math.sin(a) * 0.35, 1.4, -0.28 + Math.cos(a) * 0.35), mesh(bol(0.05, 0.05, 0.05, 8), glans("#cf4530"), Math.sin(a) * 0.35, 1.54, -0.28 + Math.cos(a) * 0.35)); } return l; },
  feest: () => [mesh(new THREE.ConeGeometry(0.32, 0.8, 18), vilt("#2b6f80"), 0, 1.45, -0.3), mesh(new THREE.TorusGeometry(0.24, 0.05, 6, 18).rotateX(Math.PI / 2), vilt("#fbf4e4"), 0, 1.27, -0.3), mesh(new THREE.TorusGeometry(0.13, 0.05, 6, 18).rotateX(Math.PI / 2), vilt("#fbf4e4"), 0, 1.55, -0.3), mesh(bol(0.14, 0.14, 0.14, 12), vilt("#cf4530"), 0, 1.88, -0.3)],
  strik: () => [...[-1, 1].map((s) => mesh(bol(0.34, 0.24, 0.12, 14).rotateZ(s * 0.3), vilt("#e8503a"), s * 0.34, 1.25, -0.3)), mesh(bol(0.13, 0.15, 0.14, 12), vilt("#b83420"), 0, 1.2, -0.28)],
  hoog: () => [mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 24), vilt("#2f2c34"), 0, 1.1, -0.34), mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.68, 24), vilt("#2f2c34"), 0, 1.44, -0.34), mesh(new THREE.CylinderGeometry(0.36, 0.352, 0.13, 24), vilt("#cf4530"), 0, 1.2, -0.34)],
  kok: () => [mesh(new THREE.CylinderGeometry(0.34, 0.33, 0.36, 20), vilt("#fbf4e4"), 0, 1.22, -0.32), ...[0, 1, 2, 3, 4].map((i) => mesh(bol(0.25, 0.22, 0.25, 12), vilt("#fffaf0"), Math.sin(i * 1.257) * 0.22, 1.5, -0.32 + Math.cos(i * 1.257) * 0.22))],
};
export function lijfVoor(b) {
  if (b.aard === "slokop") return kwaak({ huid: "#e2703a", donker: "#a8451c", buik: "#ffe3b3", wang: "#c93f2b", iris: "#5f8a45" });
  if (b.aard === "loer") return kwaak({ huid: "#53793c", donker: "#2f4a24", buik: "#d8d69a", wang: "#7fa352", iris: "#e8503a", sluw: true });
  if (b.aard === "bibber") return pluis();
  const s = SPELERS[(b.kleur ?? 0) % 6], l = maakLijf(s.kaft); l.boven.push(...HOED[s.hoed]()); return l;
}
export const kleurVan = (b) => ({ slokop: "#e2703a", loer: "#53793c", bibber: "#8f7fb8" })[b.aard] || SPELERS[(b.kleur ?? 0) % 6].kleur;
