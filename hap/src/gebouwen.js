// De gebouwen van het dorp: gevels, kerk, toren, gemeentehuis, frituur, kramen, pomp en molen.
import * as THREE from "three";
import { K, STOF, kleur, plaats, blok, rol, kegel, bol, staaf, plaat, dak, klomp, boog, wielen } from "./bouwstenen.js";

const S = STOF;
// Een raam met kader, kruis, latei en dorpel. Met luiken en een bloembak als je dat wilt. (x, y) is het midden onderaan.
function raam(x, y, z, b, h, o = {}) {
  const k = o.kader ?? K.wit, l = [blok(k, x, y - 0.07, z, b + 0.2, h + 0.14, 0.1), blok(K.glas, x, y, z + 0.035, b, h, 0.08), blok(k, x, y, z + 0.055, 0.06, h, 0.08), blok(k, x, y + h * 0.62, z + 0.055, b, 0.06, 0.08), blok(K.room, x, y - 0.17, z + 0.06, b + 0.34, 0.12, 0.26, { s: S.blok })];
  if (!o.kaal) l.push(blok(K.room, x, y + h + 0.05, z + 0.02, b + 0.36, 0.2, 0.14, { s: S.blok }));
  if (o.luik) for (const s of [-1, 1]) l.push(blok(o.luik, x + s * (b / 2 + 0.29), y - 0.04, z + 0.03, 0.4, h + 0.08, 0.08, { s: S.hout }));
  if (o.bak) { l.push(blok(K.houtD, x, y - 0.14, z + 0.24, b + 0.1, 0.22, 0.26)); for (let i = 0; i < 4; i++) l.push(bol(i % 2 ? K.rood : o.bloem ?? K.geel, x + (i - 1.5) * b * 0.27, y + 0.15, z + 0.27, 0.14, 0.12, 0.13, 6)); l.push(klomp(K.groen, x, y + 0.06, z + 0.25, b * 0.52, 0.13, 0.16, 1)); }
  return l;
}
function deur(x, z, k, b = 1.1, h = 2.25) {
  return [blok(K.room, x, 0, z, b + 0.36, h + 0.2, 0.14, { s: S.blok }), blok(k, x, 0.12, z + 0.05, b, h - 0.1, 0.12, { s: S.hout }), blok(K.glas, x, h - 0.72, z + 0.08, b * 0.62, 0.45, 0.1), bol(K.mosterd, x + b * 0.34, 1.05, z + 0.15, 0.06, 0.06, 0.06, 6), blok(K.arduin, x, 0, z + 0.32, b + 0.5, 0.14, 0.6, { s: S.blok })];
}
function schouw(x, y, z, k) { return [blok(k, x, y, z, 0.75, 1.9, 0.75, { s: S.steen }), blok(K.room, x, y + 1.85, z, 0.92, 0.14, 0.92), rol(K.steen, x - 0.16, y + 1.98, z, 0.11, 0.14, 0.35, 7), rol(K.steen, x + 0.18, y + 1.98, z, 0.11, 0.14, 0.28, 7)]; }
function dakkapel(x, y, z, k) { return [blok(K.wit, x, y, z, 1.35, 1.2, 1.5), ...dak(k, x, y + 1.15, z + 0.02, 1.75, 0.75, 1.75, { dik: 0.1, muur: K.wit }), blok(K.glas, x, y + 0.2, z + 0.74, 0.85, 0.8, 0.06), blok(K.wit, x, y + 0.2, z + 0.77, 0.06, 0.8, 0.06)]; }
function luifel(x, y, z, b, k, n = 8, d = 1) { const l = []; for (let i = 0; i < n; i++) { const w = b / n, xx = x - b / 2 + (i + 0.5) * w, c = i % 2 ? K.wit : k; l.push(blok(c, xx, y, z + 0.5 * d, w, 0.07, 1.18 * d, { rx: 0.42 }), rol(c, xx, y - 0.19 - 0.26 * d, z + 1.03 * d, w / 2, w / 2, 0.06, 8, { rx: Math.PI / 2 }), blok(c, xx, y - 0.14 - 0.26 * d, z + 1.03 * d, w, 0.18, 0.06)); } return l; }

const GEVEL = {
  // Trapgevel met dekstenen
  trap(l, muur, h, b, zs) { for (const z of zs) { const n = 5; for (let i = 0; i < n; i++) { const w = b - i * 1.26, y = h + i * 0.8; l.push(blok(muur, 0, y - 0.02, z, w, 0.84, 0.55, { s: S.steen })); for (const s of i === n - 1 ? [0] : [-1, 1]) l.push(blok(K.room, s * (w / 2 - 0.3), y + 0.8, z, s ? 0.78 : w + 0.16, 0.13, 0.7)); } } },
  // Klokgevel: twee zwierige krullen
  klok(l, muur, h, b, zs) {
    const vorm = (m) => { const s = new THREE.Shape(), w = (b / 2) * m; s.moveTo(-w, 0); s.lineTo(w, 0); s.bezierCurveTo(w, 0.9, w * 0.62, 0.7, w * 0.56, 1.6); s.bezierCurveTo(w * 0.5, 2.7, w * 0.42, 2.6, w * 0.4, 3); s.quadraticCurveTo(0, 4.3 * (0.5 + m / 2), -w * 0.4, 3); s.bezierCurveTo(-w * 0.42, 2.6, -w * 0.5, 2.7, -w * 0.56, 1.6); s.bezierCurveTo(-w * 0.62, 0.7, -w, 0.9, -w, 0); return s; };
    for (const z of zs) l.push(plaat(K.room, vorm(1.045), z, 0.44, { n: 8 }).translate(0, h, 0), plaat(muur, vorm(0.95), z, 0.56, { s: S.steen, n: 8 }).translate(0, h, 0), bol(K.room, 0, h + 3.95, z, 0.24, 0.24, 0.24, 8));
  },
};
// Een huis: 6,4 breed, 8 diep, gevel naar +z.
export function huis({ muur, top = "dak", dakKleur = K.lei, deurK = K.petrol, luik, winkel, h = 6.3, bak = true }) {
  const b = 6.4, d = 8, f = d / 2 - 0.02, l = [blok(muur, 0, 0, 0, b, h, d - 0.1, { s: S.steen }), blok(K.arduin, 0, 0, 0, b + 0.08, 0.55, d + 0.02, { s: S.blok }), blok(K.room, 0, 3.12, 0, b + 0.06, 0.16, d - 0.02)];
  const zs = [f - 0.24, -f + 0.24];
  if (GEVEL[top]) { l.push(...dak(dakKleur, 0, h, 0, b, 3.5, d - 0.9)); GEVEL[top](l, muur, h, b, zs); l.push(...raam(0, h + 0.75, f + 0.05, 0.85, 1.25, { luik })); if (top === "trap") l.push(blok(K.mosterd, 0, h + 2.7, f + 0.06, 0.5, 0.5, 0.06, { rz: Math.PI / 4 })); }
  else if (top === "lijst") { // kroonlijst met tandjes, dak evenwijdig met de straat
    l.push(blok(K.wit, 0, h, 0, b + 0.35, 0.3, d + 0.3), blok(K.wit, 0, h + 0.28, 0, b + 0.55, 0.14, d + 0.5)); for (let i = 0; i < 11; i++) l.push(blok(K.wit, -2.9 + i * 0.58, h - 0.2, f + 0.1, 0.22, 0.22, 0.2));
    const r = dak(dakKleur, 0, 0, 0, d - 0.1, 2.7, b - 0.1, { muur }); for (const g of r) g.rotateY(Math.PI / 2).translate(0, h + 0.4, 0); l.push(...r, ...dakkapel(-1.45, h + 0.75, 2.05, dakKleur), ...dakkapel(1.45, h + 0.75, 2.05, dakKleur));
  } else l.push(...dak(dakKleur, 0, h, 0, b + 0.6, 3.1, d + 0.25, { muur }), ...raam(0, h + 0.55, f + 0.02, 0.8, 1, { luik, kaal: true }));
  l.push(...schouw(1.7, h + 1.5, -1.9, muur));
  if (winkel) {
    l.push(blok(K.wit, -1, 0.5, f, 3.7, 2.35, 0.12), blok(K.glas, -1, 0.72, f + 0.05, 3.4, 1.95, 0.1), blok(K.wit, -1, 0.72, f + 0.08, 0.08, 1.95, 0.1), blok(winkel, -1, 0.1, f + 0.06, 3.7, 0.6, 0.16, { s: S.hout }), blok(winkel, 0, 2.95, f + 0.08, 6, 0.5, 0.2), ...luifel(-1, 2.78, f + 0.1, 3.9, winkel, 9, 0.85), ...deur(2.1, f, winkel));
    // Brood in de etalage en een uithangbord: een glas of een krakeling.
    for (let i = 0; i < 6; i++) l.push(bol([K.oker, K.hout, K.mosterd][i % 3], -2.4 + i * 0.55, 0.92, f + 0.14, 0.2, 0.12, 0.1, 7));
    l.push(staaf(K.zwart, [3, 4.05, f], [3, 4.05, f + 1.1], 0.04), ...(winkel === K.petrol ? [plaats(kleur(new THREE.TorusGeometry(0.3, 0.09, 6, 12), K.oker), 3, 3.62, f + 0.75, 0, Math.PI / 2), plaats(kleur(new THREE.TorusGeometry(0.16, 0.08, 6, 10), K.oker), 3, 3.45, f + 0.75, 0, Math.PI / 2)] : [blok(K.mosterd, 3, 3.25, f + 0.75, 0.14, 0.5, 0.36), blok(K.wit, 3, 3.72, f + 0.75, 0.17, 0.16, 0.4)]));
  } else l.push(...deur(-1.95, f, deurK), ...raam(0.35, 0.95, f, 1, 1.5, { luik }), ...raam(2.15, 0.95, f, 1, 1.5, luik ? { luik } : {}));
  for (const x of [-2, 0, 2]) l.push(...raam(x, 3.95, f, 0.85, 1.45, { luik, bak: bak && x !== 0, bloem: winkel ? K.wit : K.geel }));
  for (const x of [-1.8, 1.8]) for (const y of [0.95, 3.95]) l.push(...raam(x, y, -f - 0.03, 0.9, 1.4, { kaal: true }));
  l.push(rol(K.zwart, b / 2 - 0.12, 0.2, f + 0.08, 0.06, 0.06, h - 0.1, 6));
  return l;
}

export const kerk = () => {
  const l = [blok(K.room, 0, 0, 0, 9, 9.2, 21, { s: S.blok }), ...dak(K.lei, 0, 9.1, 0, 9.9, 6.6, 21.4, { muur: K.room, dik: 0.25 }), blok(K.arduin, 0, 0, 0, 9.4, 0.8, 21.3, { s: S.blok })];
  for (const s of [-1, 1]) {
    l.push(blok(K.room, s * 5.2, 0, -0.5, 2.6, 4.9, 18, { s: S.blok }), blok(K.lei, s * 5.35, 5.05, -0.5, 3.3, 0.22, 18.5, { rz: -s * 0.42, s: S.pan }), blok(K.arduin, s * 5.2, 0, -0.5, 2.9, 0.7, 18.2, { s: S.blok }));
    for (let z = -8; z <= 8; z += 4) {
      const v = (b, h, x, y, k, d) => plaat(k, boog(b, h), 0, d).rotateY(Math.PI / 2).translate(s * x, y, z);
      l.push(v(1.5, 3.1, 6.5, 1.2, K.wit, 0.12), v(1.15, 2.8, 6.54, 1.3, K.glas, 0.12), v(1.5, 2.6, 4.52, 6.1, K.wit, 0.12), v(1.15, 2.3, 4.56, 6.2, K.glas, 0.12), blok(K.wit, s * 6.6, 1.3, z, 0.06, 2.5, 0.08));
      if (z < 8) l.push(blok(K.room, s * 6.8, 0, z + 2, 0.8, 4.3, 0.7, { s: S.blok }), blok(K.lei, s * 6.85, 4.25, z + 2, 1, 0.16, 0.85, { rz: -s * 0.5 }), kegel(K.room, s * 4.7, 9.1, z + 2, 0.4, 1.7, 4, { ry: Math.PI / 4 }));
    }
  }
  l.push(rol(K.lei, 0, 14.5, -5, 0.9, 1.1, 1.6, 8), kegel(K.lei, 0, 16.1, -5, 1.15, 3.6, 8, { s: S.pan }), bol(K.mosterd, 0, 19.8, -5, 0.2));
  return l;
};
export const toren = () => {
  const l = [blok(K.room, 0, 0, 0, 7.4, 27, 7.4, { s: S.blok }), blok(K.arduin, 0, 0, 0, 8.3, 1.4, 8.3, { s: S.blok })];
  for (const y of [9.4, 17.6, 26.4]) l.push(blok(K.wit, 0, y, 0, 8.1, 0.5, 8.1), blok(K.room, 0, y - 0.3, 0, 7.8, 0.32, 7.8));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { // steunberen op de hoeken, met torentjes
    l.push(blok(K.room, x * 3.65, 0, z * 3.65, 1.7, 17, 1.7, { s: S.blok }), blok(K.room, x * 3.65, 17, z * 3.65, 1.3, 10, 1.3, { s: S.blok }), rol(K.room, x * 3.6, 26.9, z * 3.6, 0.75, 0.75, 2.4, 8), kegel(K.lei, x * 3.6, 29.2, z * 3.6, 1, 3.6, 8, { s: S.pan }), bol(K.mosterd, x * 3.6, 32.9, z * 3.6, 0.17, 0.17, 0.17, 6));
  }
  l.push(rol(K.room, 0, 26.9, 0, 3, 3.2, 2.2, 8, { ry: Math.PI / 8 }), kegel(K.lei, 0, 29, 0, 3.6, 13, 8, { s: S.pan, ry: Math.PI / 8 }), bol(K.mosterd, 0, 42.1, 0, 0.45), rol(K.mosterd, 0, 42.3, 0, 0.08, 0.08, 1.3, 5), plaat(K.mosterd, [[-0.7, 0.2], [0.2, 0], [0.75, 0.55], [0.35, 0.45], [0, 0.35], [-0.45, 0.8]], 0, 0.1).translate(0, 43.3, 0));
  for (let i = 0; i < 4; i++) {
    const d = (g) => g.rotateY((i * Math.PI) / 2);
    l.push(d(plaats(kleur(new THREE.CylinderGeometry(2.15, 2.15, 0.3, 24), K.mosterd), 0, 14, 3.75, Math.PI / 2)), d(plaats(kleur(new THREE.CylinderGeometry(1.9, 1.9, 0.36, 24), K.wit), 0, 14, 3.78, Math.PI / 2)), d(staaf(K.zwart, [0, 14, 4.02], [0, 15.45, 4.02], 0.1)), d(staaf(K.zwart, [0, 14, 4.02], [0.95, 13.45, 4.02], 0.12)));
    for (let k = 0; k < 12; k++) l.push(d(blok(K.zwart, 0, 1.42, 0, 0.12, k % 3 ? 0.2 : 0.36, 0.06).rotateZ((k * Math.PI) / 6).translate(0, 14, 3.98)));
    for (const x of [-1.35, 1.35]) { l.push(d(plaat(K.wit, boog(1.9, 6.4), 3.75, 0.16).translate(x, 19, 0)), d(plaat(K.zwart, boog(1.45, 5.9), 3.8, 0.16).translate(x, 19.2, 0))); for (let y = 0; y < 5; y++) l.push(d(blok(K.houtD, x, 19.6 + y * 0.85, 3.86, 1.45, 0.16, 0.2, { rx: 0.5 }))); }
    for (let k = 0; k < 6; k++) l.push(d(blok(K.room, -2.4 + k * 0.96, 26.9, 3.8, 0.5, 0.75, 0.4)));
  }
  l.push(plaat(K.wit, boog(3.4, 5.6), 3.95, 0.5), plaat(K.houtD, boog(2.6, 4.8), 4.1, 0.4), blok(K.zwart, 0, 0, 4.3, 0.08, 4.4, 0.06), plaat(K.wit, boog(2.4, 5), 3.75, 0.2).translate(0, 6.2, 0), plaat(K.glas, boog(1.9, 4.5), 3.82, 0.2).translate(0, 6.4, 0), blok(K.arduin, 0, 0, 4.9, 4.4, 0.25, 1.2, { s: S.blok }), blok(K.arduin, 0, 0, 4.6, 3.8, 0.5, 0.9, { s: S.blok }));
  return l;
};
export const gemeentehuis = () => {
  const l = [blok(K.steen, 0, 0, 0, 14.4, 8, 9.4, { s: S.steen }), blok(K.arduin, 0, 0, 0, 14.7, 1, 9.7, { s: S.blok })];
  for (const y of [2, 3.9, 5.9]) l.push(blok(K.room, 0, y, 0, 14.5, 0.16, 9.5));
  l.push(blok(K.wit, 0, 7.8, 0, 15, 0.35, 10), blok(K.room, 0, 8.12, 0, 15.3, 0.16, 10.3)); for (let i = 0; i < 24; i++) l.push(blok(K.wit, -7 + i * 0.608, 7.52, 4.78, 0.26, 0.28, 0.24));
  for (const g of dak(K.lei, 0, 0, 0, 9.9, 4.3, 14.2, { muur: K.steen, dik: 0.22 })) l.push(g.rotateY(Math.PI / 2).translate(0, 8.25, 0));
  // Middenstuk: trapgevel, bordes, dubbele deur.
  l.push(blok(K.steen, 0, 0, 4.5, 4.4, 9.4, 1.5, { s: S.steen })); for (let i = 0; i < 4; i++) l.push(blok(K.steen, 0, 9.3 + i * 0.85, 4.5, 4.4 - i * 1.15, 0.9, 1.4, { s: S.steen }), blok(K.wit, 0, 10.15 + i * 0.85, 4.5, 4.55 - i * 1.15, 0.13, 1.55));
  l.push(plaat(K.wit, boog(2.8, 4.2), 5.25, 0.2).translate(0, 0.9, 0), plaat(K.petrol, boog(2.2, 3.6), 5.32, 0.2, { s: S.hout }).translate(0, 0.9, 0), blok(K.mosterd, 0, 0.9, 5.45, 0.08, 3, 0.05));
  for (let i = 0; i < 4; i++) l.push(blok(K.arduin, 0, 0, 5.4 + (3 - i) * 0.36, 5.4 - i * 0.3, 0.24 + i * 0.24, 0.9, { s: S.blok }));
  l.push(...raam(-0.85, 5.9, 5.24, 1, 2.2), ...raam(0.85, 5.9, 5.24, 1, 2.2), blok(K.wit, 0, 5.1, 5.9, 4, 0.2, 1.3), ...[-1.9, -1.14, -0.38, 0.38, 1.14, 1.9].map((x) => blok(K.wit, x, 5.3, 6.45, 0.16, 0.6, 0.16)), blok(K.wit, 0, 5.85, 6.45, 4.1, 0.14, 0.24));
  for (const x of [-6, -3.6, 3.6, 6]) l.push(...raam(x, 1.5, 4.7, 1.2, 2, { bak: true }), ...raam(x, 4.7, 4.7, 1.2, 2.1), ...dakkapel(x, 8.9, 3.4, K.lei)); for (const x of [-5.4, -1.8, 1.8, 5.4]) l.push(...raam(x, 1.5, -4.75, 1.2, 2), ...raam(x, 4.7, -4.75, 1.2, 2));
  // Klokkentorentje en vlaggen
  l.push(blok(K.room, 0, 11.3, 0, 2.5, 3, 2.5, { s: S.blok }), blok(K.wit, 0, 14.2, 0, 2.9, 0.25, 2.9), ...[0, 1, 2, 3].map((i) => plaats(kleur(new THREE.CylinderGeometry(0.75, 0.75, 0.14, 18), K.wit), 0, 13.1, 1.28, Math.PI / 2).rotateY((i * Math.PI) / 2)), bol(K.petrol, 0, 14.6, 0, 1.35, 1.1, 1.35, 12), kegel(K.petrol, 0, 15.3, 0, 0.45, 1.8, 8), bol(K.mosterd, 0, 17.1, 0, 0.16));
  for (const [x, k, k2] of [[-1.5, K.geel, K.zwart], [1.5, K.petrol, K.wit]]) l.push(staaf(K.wit, [x, 5.8, 6.4], [x * 1.25, 8.2, 8], 0.05), plaat(k, [[0, 0], [1.5, -0.12], [1.35, -0.55], [1.5, -1], [0, -0.95]], 0, 0.05).rotateY(-0.5).translate(x * 1.22, 8, 7.85), plaat(k2, [[0.45, -0.3], [1, -0.32], [1, -0.7], [0.45, -0.68]], 0, 0.08).rotateY(-0.5).translate(x * 1.22, 8, 7.85));
  return l;
};
export const frituur = () => {
  const l = [blok(K.wit, 0, 0.45, 0, 5.8, 2.5, 3.4, { r: 0.22 }), blok(K.rood, 0, 0.42, 0, 5.9, 0.75, 3.5, { r: 0.12 }), blok(K.mosterd, 0, 1.17, 0, 5.92, 0.09, 3.52), blok(K.room, 0, 2.86, 0, 6.1, 0.2, 3.7, { r: 0.08 })];
  l.push(blok(K.houtD, -0.6, 1.4, 1.63, 4, 1.2, 0.16), blok(K.zwart, -0.6, 1.45, 1.66, 3.8, 1.1, 0.14), blok(K.wit, -0.6, 1.25, 2, 4.3, 0.11, 0.7, { r: 0.04 }));
  // De uitbater, met muts, tussen de zakken.
  l.push(blok(K.wit, -1.6, 1.3, 1.9, 0.62, 0.55, 0.24, { r: 0.1 }), bol(K.huid, -1.6, 2, 2.06, 0.22, 0.24, 0.2, 10), rol(K.wit, -1.6, 2.16, 1.98, 0.2, 0.19, 0.15, 10), bol(K.houtD, -1.6, 1.93, 2.23, 0.13, 0.045, 0.06, 6), bol(K.zwart, -1.68, 2.05, 2.25, 0.025), bol(K.zwart, -1.52, 2.05, 2.25, 0.025));
  for (let i = 0; i < 4; i++) l.push(kegel(i % 2 ? K.wit : K.rood, -0.6 + i * 0.5, 1.36, 2.02, 0.15, 0.32, 8, { rx: Math.PI }), ...[0, 1, 2].map((j) => blok(K.geel, -0.67 + i * 0.5 + j * 0.07, 1.6, 2.02 + (j % 2) * 0.05, 0.05, 0.2, 0.05, { rz: (1 - j) * 0.2 })));
  l.push(rol(K.rood, 1.15, 1.36, 2.1, 0.07, 0.09, 0.26, 8), rol(K.geel, 1.32, 1.36, 2.15, 0.07, 0.09, 0.26, 8));
  l.push(...luifel(-0.6, 2.98, 1.76, 4.7, K.rood, 11, 0.42), blok(K.petrol, 2.25, 0.5, 1.7, 0.95, 2.05, 0.12, { s: S.hout }), blok(K.glas, 2.25, 1.6, 1.74, 0.6, 0.6, 0.12), blok(K.arduin, 2.25, 0, 2, 1.1, 0.4, 0.6), blok(K.houtD, -3, 1.3, 0.4, 0.1, 1.2, 1.6), ...[0, 1, 2, 3].map((i) => blok(K.room, -3.05, 1.45 + i * 0.25, 0.4, 0.06, 0.09, i % 2 ? 1 : 1.3)));
  l.push(...wielen([-2.1, 2.1], [-1.45], 0.38), staaf(K.zwart, [3, 0.4, 0], [3.7, 0.35, 0], 0.07), rol(K.petrol, 3.2, 0, -1, 0.2, 0.2, 0.75, 10), bol(K.petrol, 3.2, 0.78, -1, 0.2, 0.14, 0.2, 10));
  // Lampjes langs de rand en de reuzenzak op het dak.
  for (let i = 0; i < 12; i++) l.push(plaats(kleur(new THREE.SphereGeometry(0.075, 7, 5), K.geel, S.lamp), -2.85 + i * 0.52, 3.12, 1.86, 0));
  l.push(rol(K.wit, 1.5, 3.05, -0.2, 0.3, 0.4, 0.25, 10), kegel(K.rood, 1.5, 3.2, -0.2, 0.72, 1.7, 14, { rx: Math.PI }), rol(K.wit, 1.5, 4.72, -0.2, 0.76, 0.68, 0.24, 14));
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i) * 1.25; l.push(blok(i % 3 ? K.geel : K.mosterd, Math.cos(a) * r, 0, Math.sin(a) * r, 0.18, 1.05 + ((i * 7) % 5) * 0.1, 0.18, { rz: -Math.cos(a) * r * 0.45, rx: Math.sin(a) * r * 0.45 }).translate(1.5, 4.65, -0.2)); }
  return l;
};
export function kraam(k, waar) {
  const l = []; for (const x of [-1, 1]) for (const z of [-1, 1]) l.push(staaf(K.houtD, [x * 1.42, 0, z * 1.02], [x * 1.42, z > 0 ? 2.12 : 2.55, z * 1.02], 0.055, 6));
  l.push(blok(K.hout, 0, 0.1, 0.4, 2.8, 0.7, 1.05), blok(K.wit, 0, 0.78, 0.4, 3, 0.09, 1.25), blok(K.hout, 0, 0.84, 0.05, 2.9, 0.3, 0.5));
  for (let i = 0; i < 8; i++) { const c = i % 2 ? K.wit : k, x = -1.47 + i * 0.42; l.push(blok(c, x, 2.32, 0, 0.42, 0.08, 2.5, { rx: 0.17 }), blok(c, x, 1.93, 1.23, 0.42, 0.24, 0.05), rol(c, x, 1.9, 1.23, 0.21, 0.21, 0.05, 8, { rx: Math.PI / 2 }), blok(c, x, 2.3, -1.25, 0.42, 0.3, 0.05)); }
  const rij = (f) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) f(-1.2 + i * 0.48, j ? 1.16 : 0.9, j ? 0.06 : 0.62, i + j * 6); };
  if (waar === "groente") rij((x, y, z, i) => { const c = [K.rood, K.mosterd, K.groen, K.geel, K.steen, K.mos][i % 6]; l.push(blok(K.houtD, x, y - 0.04, z, 0.44, 0.1, 0.44)); for (const [a, b] of [[-0.1, -0.1], [0.1, -0.08], [-0.08, 0.1], [0.1, 0.1]]) l.push(bol(c, x + a, y + 0.12, z + b, 0.11, 0.1, 0.11, 6)); l.push(bol(c, x, y + 0.24, z, 0.11, 0.1, 0.11, 6)); });
  else if (waar === "bloem") rij((x, y, z, i) => { const c = [K.rood, K.wit, K.geel, K.roze][i % 4]; l.push(rol(K.arduin, x, y - 0.05, z, 0.17, 0.13, 0.26, 8), klomp(K.groen, x, y + 0.28, z, 0.2, 0.15, 0.2, 1)); for (let a = 0; a < 5; a++) l.push(bol(c, x + Math.sin(a * 1.26) * 0.13, y + 0.4 + (a % 2) * 0.05, z + Math.cos(a * 1.26) * 0.13, 0.075, 0.065, 0.075, 6)); });
  else rij((x, y, z, i) => { if (i % 3 === 2) l.push(rol(K.mosterd, x, y - 0.03, z, 0.2, 0.2, 0.16, 12), rol(K.geel, x, y + 0.13, z, 0.19, 0.19, 0.02, 12)); else l.push(bol(i % 2 ? K.oker : K.hout, x, y + 0.06, z, 0.12, 0.11, 0.24, 8)); });
  return l;
}
export const pomp = () => { // de dorpspomp, met een bronzen frietbakster die haar puntzak naar de hemel steekt
  const l = [rol(K.arduin, 0, 0, 0, 2, 2.1, 0.22, 20, { s: S.blok }), rol(K.room, 0, 0.2, 0, 1.6, 1.6, 0.62, 16, { s: S.blok }), plaats(kleur(new THREE.TorusGeometry(1.5, 0.13, 6, 24), K.wit), 0, 0.84, 0, Math.PI / 2), rol(K.petrolL, 0, 0.72, 0, 1.4, 1.4, 0.06, 20), rol(K.room, 0, 0.7, 0, 0.42, 0.55, 1.35, 8, { s: S.blok }), rol(K.wit, 0, 2.02, 0, 0.6, 0.5, 0.18, 12)];
  const B = K.brons; l.push(kegel(B, 0, 2.15, 0, 0.42, 1.25, 12), blok(B, 0, 2.95, 0, 0.42, 0.42, 0.28, { r: 0.1 }), bol(B, 0, 3.56, 0.02, 0.2, 0.22, 0.2, 10), bol(B, 0, 3.72, -0.06, 0.2, 0.12, 0.2, 8), bol(B, 0, 3.84, -0.1, 0.1), staaf(B, [0.18, 3.25, 0], [0.42, 3.85, 0.12], 0.075, 6), staaf(B, [-0.18, 3.25, 0], [-0.38, 2.9, 0.18], 0.075, 6), staaf(B, [-0.38, 2.9, 0.18], [-0.12, 2.85, 0.28], 0.07, 6), kegel(K.mosterd, 0.46, 3.85, 0.14, 0.17, 0.4, 10, { rx: Math.PI }));
  for (let i = 0; i < 5; i++) l.push(blok(K.mosterd, 0.38 + i * 0.04, 4.15, 0.11 + (i % 2) * 0.06, 0.045, 0.28, 0.045, { rz: (2 - i) * 0.03 }));
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; l.push(bol(K.mosterd, Math.sin(a) * 0.5, 1.5, Math.cos(a) * 0.5, 0.13), staaf(K.petrolL, [Math.sin(a) * 0.55, 1.5, Math.cos(a) * 0.55], [Math.sin(a) * 1, 0.76, Math.cos(a) * 1], 0.045, 6), bol(K.wit, Math.sin(a) * 1, 0.79, Math.cos(a) * 1, 0.16, 0.05, 0.16, 8)); }
  return l;
};
export const orgel = () => { // het draaiorgel: pijpen, krullen en een kapelmeester met een stokje
  const l = [blok(K.petrol, 0, 0.55, 0, 3.3, 0.7, 1.2, { r: 0.06 }), blok(K.wit, 0, 1.2, 0, 3.4, 0.1, 1.3), blok(K.room, 0, 1.28, -0.1, 3, 1.5, 0.9), ...wielen([-1.35, 1.35], [0], 0.42, 0.14)];
  l.push(plaat(K.rood, [[-1.75, 0], [1.75, 0], [1.5, 0.35], [0.8, 0.42], [0.45, 0.95], [0, 1.1], [-0.45, 0.95], [-0.8, 0.42], [-1.5, 0.35]], 0.15, 0.8).translate(0, 2.75, 0), plaat(K.mosterd, [[-1.2, 0.1], [1.2, 0.1], [0.65, 0.3], [0.32, 0.78], [0, 0.9], [-0.32, 0.78], [-0.65, 0.3]], 0.56, 0.1).translate(0, 2.75, 0));
  for (let i = 0; i < 13; i++) { const x = (i - 6) * 0.2, h = 0.75 + Math.abs(i - 6) * 0.09; l.push(rol(i % 2 ? K.mosterd : K.geel, x, 1.33, 0.46, 0.075, 0.075, h, 8), blok(K.zwart, x, 1.45, 0.53, 0.07, 0.05, 0.03)); }
  for (const s of [-1, 1]) l.push(blok(K.rood, s * 1.58, 1.25, 0.3, 0.28, 1.6, 0.5, { r: 0.05 }), bol(K.mosterd, s * 1.58, 2.95, 0.3, 0.17), bol(K.mosterd, s * 1.62, 3.12, 0.15, 0.08), rol(K.wit, s * 1.05, 0.72, 0.62, 0.2, 0.2, 0.1, 14, { rx: Math.PI / 2 }), rol(K.mosterd, s * 1.05, 0.72, 0.65, 0.12, 0.12, 0.1, 12, { rx: Math.PI / 2 }));
  l.push(rol(K.rood, 0, 1.26, 0.72, 0.13, 0.17, 0.34, 9), bol(K.huid, 0, 1.73, 0.72, 0.12, 0.13, 0.12, 9), rol(K.zwart, 0, 1.81, 0.72, 0.1, 0.14, 0.14, 9), staaf(K.rood, [0.12, 1.55, 0.75], [0.33, 1.72, 0.85], 0.035), staaf(K.wit, [0.33, 1.72, 0.85], [0.42, 2, 0.88], 0.014));
  for (let i = 0; i < 9; i++) l.push(plaats(kleur(new THREE.SphereGeometry(0.055, 6, 5), K.geel, S.lamp), -1.5 + i * 0.375, 1.25, 0.68));
  return l;
};
export const molen = () => {
  const l = [rol(K.wit, 0, 0, 0, 2.4, 4, 11, 14, { s: S.steen }), rol(K.arduin, 0, 0, 0, 4, 4.15, 0.8, 14, { s: S.blok }), rol(K.houtD, 0, 11, 0, 2.7, 2.7, 0.5, 14), bol(K.lei, 0, 11.6, 0, 2.5, 2.2, 2.6, 12), ...deur(0, 3.8, K.petrol, 1.3, 2.6)];
  for (let i = 0; i < 4; i++) { const w = (g) => g.rotateZ((i * Math.PI) / 2 + 0.4).translate(0, 11.6, 0); l.push(w(blok(K.room, 0.62, 1.2, 3.1, 1.2, 6, 0.06)), w(blok(K.houtD, 0, 0, 3.15, 0.24, 7.5, 0.2)), ...[0, 1, 2, 3, 4, 5].map((j) => w(blok(K.hout, 0.62, 1.4 + j * 1.1, 3.16, 1.3, 0.08, 0.08)))); }
  l.push(bol(K.mosterd, 0, 11.6, 3.35, 0.35)); return l;
};

export const kasteel = () => { // een waterkasteeltje zonder water: vier torens, trapgevel en een poort
  const l = [blok(K.steen, 0, 0, 0, 14.5, 9, 9.5, { s: STOF.steen }), ...dak(K.lei, 0, 9, 0, 15.2, 4.6, 10.2), blok(K.room, 0, 8.7, 0, 14.9, 0.4, 9.9)];
  for (const [x, z, h] of [[-7.4, 4.8, 12], [7.4, 4.8, 12], [-7.4, -4.8, 10.5], [7.4, -4.8, 14.5]]) l.push(rol(K.steen, x, 0, z, 1.9, 2.1, h, 14, { s: STOF.steen }), rol(K.room, x, h - 0.5, z, 2.15, 2.15, 0.5, 14), kegel(K.lei, x, h, z, 2.5, 5, 14, { s: STOF.pan }), bol(K.mosterd, x, h + 5.1, z, 0.22), blok(K.glas, x, h * 0.6, z + (z > 0 ? 1.85 : -1.85), 0.7, 1.5, 0.3));
  l.push(blok(K.room, 0, 0, 4.85, 4.2, 5, 0.5), blok(K.houtD, 0, 0, 5.05, 3, 4.1, 0.3), rol(K.houtD, 0, 4.1, 5.05, 1.5, 1.5, 0.02, 14));
  for (const x of [-4.4, -2.9, 2.9, 4.4]) for (const y of [1.6, 5.6]) l.push(blok(K.room, x, y - 0.2, 4.76, 1.15, 2, 0.12), blok(K.glas, x, y, 4.8, 0.85, 1.6, 0.14));
  l.push(staaf(K.houtD, [7.4, 19.4, -4.8], [7.4, 21.6, -4.8], 0.08), blok(K.rood, 8.2, 20.7, -4.8, 1.5, 0.8, 0.06));
  return l;
};
export const watertoren = () => {
  const l = [rol(K.steen, 0, 0, 0, 2.7, 3.4, 16, 16, { s: STOF.steen }), rol(K.room, 0, 15.6, 0, 3.3, 2.8, 0.8, 16), rol(K.petrol, 0, 16.4, 0, 4.7, 3.9, 5.4, 18), rol(K.room, 0, 21.6, 0, 4.9, 4.9, 0.5, 18), kegel(K.steenD, 0, 22.1, 0, 5.1, 3, 18, { s: STOF.pan }), bol(K.mosterd, 0, 25.3, 0, 0.3), blok(K.houtD, 0, 0, 3.15, 1.6, 2.8, 0.5)];
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; l.push(plaats(kleur(new THREE.BoxGeometry(0.8, 1.6, 0.3), K.glas), Math.sin(a) * 4.42, 19, Math.cos(a) * 4.42, 0, a)); }
  for (const y of [5, 9, 13]) l.push(blok(K.glas, 0, y, 3.22 - y * 0.045, 0.8, 1.5, 0.3));
  return l;
};
export const sluis = () => { // twee puntdeuren over de vaart, een sluiswachtershuisje en een groot wiel
  const l = [];
  for (const s of [-1, 1]) l.push(blok(K.steenG ?? K.grijs, s * 6.6, 0, 0, 2, 1.5, 4.6, { r: 0.08 }), blok(K.houtD, s * 2.9, 0, 0, 5.9, 2.1, 0.55, { ry: s * 0.16, s: STOF.hout }), blok(K.wit, s * 2.9, 2.05, 0, 6, 0.14, 0.7, { ry: s * 0.16 }), staaf(K.wit, [s * 0.4, 3, 0.3], [s * 5.8, 3, -0.3], 0.05), staaf(K.wit, [s * 0.4, 2.1, 0.3], [s * 0.4, 3, 0.3], 0.05), staaf(K.wit, [s * 3, 2.1, 0], [s * 3, 3, 0], 0.05));
  l.push(blok(K.room, 6.6, 1.5, 0, 2.6, 2.8, 3.2, { r: 0.05 }), ...dak(K.steen, 6.6, 4.3, 0, 3.3, 1.6, 3.8), blok(K.groenD, 6.6, 1.5, 1.62, 0.9, 1.9, 0.08), blok(K.glas, 5.28, 2.6, 0, 0.08, 1, 1.4));
  l.push(rol(K.zwart, -6.6, 1.5, 0, 0.12, 0.18, 1.6, 8), plaats(kleur(new THREE.TorusGeometry(0.85, 0.09, 6, 18), K.rood), -6.6, 3.2, 0), ...[0, 1, 2].map((i) => plaats(kleur(new THREE.BoxGeometry(1.7, 0.09, 0.09), K.rood), -6.6, 3.2, 0, 0, 0, (i * Math.PI) / 3)));
  return l;
};
export const doel = () => {
  const l = [staaf(K.wit, [-2.5, 0, 0.4], [-2.5, 2.35, 0.4], 0.08, 8), staaf(K.wit, [2.5, 0, 0.4], [2.5, 2.35, 0.4], 0.08, 8), staaf(K.wit, [-2.5, 2.35, 0.4], [2.5, 2.35, 0.4], 0.08, 8)];
  for (let i = 0; i <= 10; i++) { const x = -2.5 + i * 0.5; l.push(staaf(K.wit, [x, 2.3, 0.4], [x, 0, -0.6], 0.016, 3)); }
  for (let i = 1; i < 6; i++) { const f = i / 6; l.push(staaf(K.wit, [-2.5, 2.3 * (1 - f), 0.4 - f], [2.5, 2.3 * (1 - f), 0.4 - f], 0.016, 3)); }
  return l;
};
