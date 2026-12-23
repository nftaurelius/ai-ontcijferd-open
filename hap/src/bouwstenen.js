// Palet en bouwstenen voor alle modellen. Elk vlak heeft een kleur en een stof (baksteen, pannen, hout...);
// het patroon van die stof tekent de shader in stoffen.js.
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Een beperkt palet: baksteen, room, mosterd, donkergroen, petrol, leisteen.
export const K = {
  steen: "#b5543c", steenD: "#8d4034", roze: "#d99b7c", oker: "#d9a75c", room: "#f0dfbd", wit: "#fbf4e4", mosterd: "#e6a62e",
  groen: "#6d9148", groenD: "#3f6b45", mos: "#9ab255", petrol: "#2b6f80", petrolL: "#69a9ab", lei: "#4b4a58", leiL: "#6f6a75",
  hout: "#ad7a48", houtD: "#6f4a30", rood: "#cf4530", glas: "#35525e", geel: "#f4c542", huid: "#e9b48c", huidD: "#a86f4c", zwart: "#2f2c34", grijs: "#a9a096", arduin: "#8d8f93", stro: "#e2bd62", brons: "#5d8a78",
};
export const STOF = { glad: 0, steen: 1, pan: 2, hout: 3, blad: 4, blok: 5, glas: 6, lamp: 7 };
const VANZELF = { [K.hout]: 3, [K.houtD]: 3, [K.glas]: 6 };

export const kleur = (g, hex, stof = VANZELF[hex] ?? 0) => {
  g = g.index ? g.toNonIndexed() : g;
  for (const n of Object.keys(g.attributes)) if (n !== "position" && n !== "normal") g.deleteAttribute(n);
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  g.setAttribute("stof", new THREE.BufferAttribute(new Float32Array(n).fill(stof), 1));
  return g;
};
export const plaats = (g, x, y, z, rx = 0, ry = 0, rz = 0) => {
  if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz);
  return g.translate(x, y, z);
};
// y is telkens de onderkant, behalve bij bollen (midden).
export const blok = (k, x, y, z, b, h, d, o = {}) => plaats(kleur(o.r ? new RoundedBoxGeometry(b, h, d, 1, o.r) : new THREE.BoxGeometry(b, h, d), k, o.s), x, y + h / 2, z, o.rx, o.ry, o.rz);
export const rol = (k, x, y, z, r1, r0, h, n = 10, o = {}) => plaats(kleur(new THREE.CylinderGeometry(r1, r0, h, n), k, o.s), x, y + h / 2, z, o.rx, o.ry, o.rz);
export const kegel = (k, x, y, z, r, h, n = 8, o = {}) => plaats(kleur(new THREE.ConeGeometry(r, h, n), k, o.s), x, y + h / 2, z, o.rx, o.ry, o.rz);
export const bol = (k, x, y, z, rx, ry = rx, rz = rx, n = 10) => plaats(kleur(new THREE.SphereGeometry(1, n, Math.max(6, (n * 0.7) | 0)).scale(rx, ry, rz), k), x, y, z);
export const staaf = (k, a, b, r, n = 5) => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), v = q.clone().sub(p);
  const g = new THREE.CylinderGeometry(r, r, v.length(), n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
  return kleur(g, k).translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
};
// Een getekende omtrek met dikte d, midden op z.
export const plaat = (k, punten, z, d, o = {}) => {
  const s = punten instanceof THREE.Shape ? punten : new THREE.Shape(punten.map(([x, y]) => new THREE.Vector2(x, y)));
  return kleur(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: o.n ?? 6 }), k, o.s).translate(0, 0, z - d / 2);
};
// Zadeldak met de nok langs z: twee schuine platen met een lichte zwier, en de driehoek van de muur ertussen.
export const dak = (k, x, y, z, b, h, d, o = {}) => {
  const uit = [], l = Math.hypot(b / 2, h), a = Math.atan2(h, b / 2), dik = o.dik ?? 0.16;
  for (const s of [-1, 1]) uit.push(blok(k, 0, -dik / 2, 0, l + 0.12, dik, d, { s: 2 }).rotateZ(-s * a).translate(x + (s * b) / 4, y + h / 2 + 0.03, z));
  if (o.muur) uit.push(plaat(o.muur, [[-b / 2 + 0.25, 0], [b / 2 - 0.25, 0], [0, h - 0.18]], 0, d - 0.5, { s: 1 }).translate(x, y, z));
  uit.push(rol(o.nok ?? k, x, y + h + 0.02 - d / 2, z, 0.12, 0.12, d + 0.04, 6).translate(-x, -(y + h + 0.02), -z).rotateX(Math.PI / 2).translate(x, y + h + 0.05, z));
  return uit;
};
// Een bladerklomp: een bobbelige bol, onderaan donker en bovenaan in het licht.
export const klomp = (k, x, y, z, rx, ry = rx, rz = rx, fijn = 2, zaad = x * 7 + y * 3 + z) => {
  const i = new THREE.IcosahedronGeometry(1, fijn); i.deleteAttribute("uv"); i.deleteAttribute("normal"); const m = mergeVertices(i, 0.001), p = m.attributes.position;
  for (let j = 0; j < p.count; j++) { const a = p.getX(j), b = p.getY(j), c = p.getZ(j), f = 1 + 0.11 * Math.sin(a * 5 + zaad) * Math.sin(b * 6 + zaad * 2) + 0.09 * Math.sin(c * 7 + zaad * 3 + a * 3); p.setXYZ(j, a * f * rx, b * f * ry, c * f * rz); }
  m.computeVertexNormals();
  const g = kleur(m, k, 4), q = g.attributes.position, c = g.attributes.color;
  for (let j = 0; j < q.count; j++) { const h = q.getY(j) / ry, f = 0.78 + 0.3 * h; c.setXYZ(j, c.getX(j) * f * (1 + 0.1 * Math.max(0, h)), c.getY(j) * f, c.getZ(j) * f * (1 - 0.2 * Math.max(0, h))); }
  return g.translate(x, y, z);
};
export const boog = (b, h) => { // spitsboog, onderkant op 0
  const s = new THREE.Shape(), w = b / 2, y = h - b * 0.95; s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, y); s.quadraticCurveTo(w, y + b * 0.6, 0, h); s.quadraticCurveTo(-w, y + b * 0.6, -w, y); s.closePath(); return s;
};
export const wielen = (xs, zs, r, b = 0.24) => xs.flatMap((x) => zs.flatMap((z) => [plaats(kleur(new THREE.CylinderGeometry(r, r, b, 14), K.zwart), x, r, z, 0, 0, Math.PI / 2), plaats(kleur(new THREE.CylinderGeometry(r * 0.52, r * 0.52, b + 0.04, 10), K.wit), x, r, z, 0, 0, Math.PI / 2)]));
