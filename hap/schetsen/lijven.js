// De drie ontwerpen die we naast elkaar legden (fase 2). Het gekozen lijf staat in src/lijf.js.
import * as THREE from "three";
import { vilt, glans, mesh, kussen, deksel, oog } from "../src/bouwdoos.js";
const bol = (a, b, c, n = 24) => new THREE.SphereGeometry(1, n, n >> 1).scale(a, b, c);

// 1. Kwaak: rond, gulzig, een kikker met armpjes en een vinnetje.
export function kwaak() {
  const L = vilt("#1f8291"), D = vilt("#14606d"), B = vilt("#f4dfb4", { rand: 0.25 }), M = vilt("#6b1826", { rand: 0 }), T = glans("#f2765c", 0.35), W = glans("#fff6e2", 0.3);
  const onder = [mesh(kussen(1, 1, 1, 0.96, -1), L), mesh(bol(0.7, 0.42, 0.73), B, 0, -0.47, 0.33), mesh(deksel(0.98, 0.98, 0.96), M, 0, -0.02, 0)];
  const lip = mesh(new THREE.TorusGeometry(0.985, 0.045, 8, 48).rotateX(Math.PI / 2), D); onder.push(lip);
  const tong = mesh(bol(0.48, 0.13, 0.62), T, 0, 0, 0.26); onder.push(tong);
  const boven = [mesh(kussen(1, 1, 1, 0.96, 1), L), mesh(deksel(0.97, 0.97, 0.96), M, 0, 0.0, 0), mesh(new THREE.TorusGeometry(0.985, 0.045, 8, 48).rotateX(Math.PI / 2), D)];
  for (const x of [-0.3, 0.3]) boven.push(mesh(new THREE.ConeGeometry(0.11, 0.25, 10).rotateX(Math.PI), W, x, -0.1, 0.84));
  for (const [x, y, z, r] of [[0.0, 0.93, -0.35, 0.13], [0.34, 0.8, -0.5, 0.1], [-0.3, 0.78, -0.56, 0.12], [0.02, 0.7, -0.72, 0.09]]) boven.push(mesh(bol(r, r * 0.35, r), D, x, y, z));
  for (const x of [-0.72, 0.72]) boven.push(mesh(bol(0.14, 0.1, 0.08), vilt("#f0906e", { rand: 0 }), x, 0.24, 0.62));
  const ogen = [-0.43, 0.43].map((x) => { const o = oog({ lid: L, brauw: D }); o.groep.position.set(x, 0.84, 0.3); boven.push(o.groep); return o; });
  const armen = [-1, 1].map((k) => { const g = new THREE.Group(); g.position.set(k * 0.92, -0.3, 0.25); g.add(mesh(bol(0.15, 0.34, 0.17), L, k * 0.1, -0.18, 0.05)); return g; });
  const voeten = [-0.42, 0.42].map((x) => mesh(bol(0.31, 0.16, 0.42), D, x, 0.14, 0.12));
  return { onder: [...onder, ...armen], boven, tong, ogen, armen, voeten, schaal: 1 };
}

// 2. Pluis: een wollige bol met horens, dicht bij elkaar staande ogen en een onderbeet.
export function pluis() {
  const k = "#3d74a8", V = vilt(k, { rand: 0.2 }), M = vilt("#5b1626", { rand: 0 }), T = glans("#f2765c", 0.35), H = vilt("#f4dfb4", { rand: 0.3 }), W = glans("#fff6e2", 0.3);
  const vacht = (g) => { // schillen met gaatjes: van dichtbij wol, van ver een zacht silhouet
    const uit = [mesh(g, V)]; for (let i = 1; i <= 9; i++) { const m = new THREE.MeshLambertMaterial({ color: new THREE.Color(k).multiplyScalar(0.62 + i * 0.055), side: THREE.DoubleSide });
      m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vq;").replace("#include <begin_vertex>", `vq = position; vec3 transformed = position + normal * ${(i * 0.02).toFixed(3)} + vec3(0., ${(-0.0011 * i * i).toFixed(4)}, 0.);`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vq; float hq(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}").replace("#include <clipping_planes_fragment>", `vec3 c = normalize(vq) * 17.; vec3 id = floor(c); vec3 ff = fract(c) - .5; if (hq(id) < ${(i * 0.085).toFixed(3)} || length(ff) > ${(0.78 - i * 0.05).toFixed(3)}) discard;`); };
      m.customProgramCacheKey = () => "vacht" + i; const o = mesh(g, m); o.castShadow = i === 5; uit.push(o); } return uit; };
  const tong = mesh(bol(0.46, 0.12, 0.6), T, 0, 0, 0.22);
  const onder = [...vacht(kussen(0.92, 0.95, 0.92, 0.95, -1)), mesh(deksel(0.9, 0.9, 0.95), M, 0, -0.01, 0), tong];
  for (const x of [-0.42, 0.42]) onder.push(mesh(new THREE.ConeGeometry(0.13, 0.36, 10), W, x, 0.12, 0.72));
  const boven = [...vacht(kussen(0.92, 0.95, 0.92, 0.95, 1)), mesh(deksel(0.9, 0.9, 0.95), M, 0, 0, 0)];
  for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.set(s * 0.62, 0.72, -0.1); h.rotation.z = -s * 0.5; h.add(mesh(new THREE.ConeGeometry(0.19, 0.62, 14), H, 0, 0.32, 0)); boven.push(h); }
  const ogen = [-0.27, 0.27].map((x) => { const o = oog({ r: 0.31, lid: V, brauw: vilt("#24507a") }); o.groep.position.set(x, 0.72, 0.62); boven.push(o.groep); return o; });
  const armen = [], voeten = [-0.4, 0.4].map((x) => mesh(bol(0.32, 0.17, 0.46), H, x, 0.15, 0.16));
  return { onder, boven, tong, ogen, armen, voeten, schaal: 1 };
}

// 3. Kaft: een levend boek. De kaft is de bek, de bladzijden zijn de tanden, het leeslint is de tong.
export function kaft() {
  const L = vilt("#1b7d8c", { rand: 0.55 }), D = vilt("#125763"), G = vilt("#eeb33b", { rand: 0.4 }), P = vilt("#fff1d2", { rand: 0.1, korrel: 0.02 }), P2 = vilt("#d9c096", { rand: 0 }), T = vilt("#e8553f", { rand: 0.3, ruw: 0.45 });
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const x = cv.getContext("2d"); x.fillStyle = "#fff1d2"; x.fillRect(0, 0, 512, 512); x.fillStyle = "#7a6552";
  for (let j = 0; j < 15; j++) for (let i = 92, k = 0; i < 400; k++) { const w = 14 + ((j * 37 + k * 53) % 46); if (j === 14 && i > 250) break; x.fillRect(i, 84 + j * 25, Math.min(w, 420 - i), 9); i += w + 11; }
  const blad = new THREE.CanvasTexture(cv); blad.colorSpace = THREE.SRGBColorSpace; const S = vilt("#ffffff", { rand: 0, korrel: 0.02, map: blad });
  const e = 0.62, bx = 1.06, bz = 0.98;
  const bladen = (kant) => [0, 1, 2, 3, 4].map((i) => { const g = kussen(bx * (0.93 - (i % 2) * 0.012), 0.034, bz * (0.93 - (i % 2) * 0.012), e, 0, 40); return mesh(g, i % 2 ? P2 : P, 0, kant * (0.02 + i * 0.036), 0.015); });
  const tong = new THREE.Group(); { const lint = new THREE.PlaneGeometry(0.34, 1.5, 6, 20).rotateX(-Math.PI / 2), p = lint.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); const v = (z + 0.75) / 1.5; p.setY(i, 0.05 + Math.sin(v * Math.PI) * 0.09 - Math.max(0, v - 0.72) ** 2 * 5); if (v > 0.985) p.setZ(i, z - (1 - Math.abs(p.getX(i)) / 0.17) * 0.16); } lint.computeVertexNormals(); tong.add(mesh(lint, T, 0, 0.0, 0.42)); }
  const onder = [mesh(kussen(bx, 0.86, bz, e, -1).translate(0, -0.17, 0), L), mesh(kussen(bx * 1.03, 0.05, bz * 1.03, e), D, 0, -0.17, 0), ...bladen(-1), mesh(deksel(bx * 0.9, bz * 0.9, e), S, 0, 0.055, 0.015), tong];
  const boven = [mesh(kussen(bx, 0.8, bz, e, 1).translate(0, 0.17, 0), L), mesh(kussen(bx * 1.03, 0.05, bz * 1.03, e), D, 0, 0.17, 0), ...bladen(1), mesh(deksel(bx * 0.9, bz * 0.9, e).rotateX(Math.PI), S, 0, -0.02, 0.015)];
  for (const s of [-1, 1]) { boven.push(mesh(new THREE.ConeGeometry(0.12, 0.26, 4).rotateY(Math.PI / 4).rotateX(Math.PI), P, s * 0.36, -0.1, 0.84)); for (const [g, y] of [[boven, 0.3], [onder, -0.3]]) g.push(mesh(bol(0.2, 0.17, 0.2), G, s * 0.86, y, 0.78)); }
  for (const x of [-0.5, 0, 0.5]) boven.push(mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 24, 1.5).rotateY(Math.PI / 2).rotateX(-0.35), G, x, 0.2, -0.42));
  const ogen = [-0.42, 0.42].map((x) => { const o = oog({ r: 0.37, lid: L, brauw: D }); o.groep.position.set(x, 0.98, 0.3); boven.push(o.groep); return o; });
  const armen = [-1, 1].map((k) => { const g = new THREE.Group(); g.position.set(k * 1.03, -0.36, 0.2); g.add(mesh(bol(0.13, 0.32, 0.15), L, k * 0.08, -0.16, 0.05)); return g; });
  const voeten = [-0.44, 0.44].map((x) => mesh(bol(0.31, 0.16, 0.42), D, x, 0.14, 0.12));
  return { onder: [...onder, ...armen], boven, tong, ogen, armen, voeten, schaal: 0.97 };
}
