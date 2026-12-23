// Gedeelde bouwstenen voor het beest: zachte materialen, ronde kussenvormen en ogen.
import * as THREE from "three";

// Mat vilt met een zachte lichtrand: zo komt het beest altijd los van de grond.
export function vilt(kleur, { ruw = 0.72, rand = 0.5, korrel = 0.06, map = null, inleg = null } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: kleur, roughness: ruw, side: THREE.DoubleSide, map });
  if (inleg) m.userData.inleg = { inK: { value: new THREE.Color(inleg.kleur) }, inR: { value: new THREE.Color(inleg.rand) } };
  m.onBeforeCompile = (s) => {
    if (inleg) Object.assign(s.uniforms, m.userData.inleg);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPlek;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPlek = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vPlek; ${inleg ? "uniform vec3 inK, inR;" : ""}
float hk(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float ruisk(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hk(i), hk(i + vec3(1,0,0)), f.x), mix(hk(i + vec3(0,1,0)), hk(i + vec3(1,1,0)), f.x), f.y), mix(mix(hk(i + vec3(0,0,1)), hk(i + vec3(1,0,1)), f.x), mix(hk(i + vec3(0,1,1)), hk(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace("#include <map_fragment>", `#include <map_fragment>
diffuseColor.rgb *= 1. + ${korrel.toFixed(3)} * (ruisk(vPlek * 26.) + ruisk(vPlek * 61.) - 1.) * 2.;
${inleg ? `{ vec3 q = vPlek; float d = ${inleg.vorm}; float w = fwidth(d) + .004; diffuseColor.rgb = mix(diffuseColor.rgb, inR, smoothstep(-w, w, d + .035)); diffuseColor.rgb = mix(diffuseColor.rgb, inK, smoothstep(-w, w, d)); }` : ""}`)
      .replace("#include <opaque_fragment>", `float rnd = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.6);
outgoingLight += mix(diffuseColor.rgb, vec3(1., .86, .66), .55) * rnd * ${rand.toFixed(3)};
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `vilt${rand}${korrel}${inleg ? inleg.vorm : ""}`;
  return m;
}
export const glans = (kleur, ruw = 0.18) => new THREE.MeshStandardMaterial({ color: kleur, roughness: ruw });

export function mesh(g, mt, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, mt); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }

// Een bol die naar een kussen toe vervormt: e = 1 is een bol, kleiner is hoekiger. Alleen boven- of onderhelft als je wilt.
export function kussen(bx, by, bz, e = 0.7, helft = 0, n = 48) {
  const g = helft > 0 ? new THREE.SphereGeometry(1, n, n >> 1, 0, Math.PI * 2, 0, Math.PI / 2) : helft < 0 ? new THREE.SphereGeometry(1, n, n >> 1, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2) : new THREE.SphereGeometry(1, n, n >> 1);
  const p = g.attributes.position, m = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, m(p.getX(i)) * bx, m(p.getY(i)) * by, m(p.getZ(i)) * bz);
  g.computeVertexNormals();
  // De naad van de bol dichtmaken: normalen links en rechts gelijk zetten.
  const nm = g.attributes.normal, w = n + 1;
  for (let r = 0; r * w < p.count; r++) { const a = r * w, b = a + n; if (b >= p.count) break; const x = nm.getX(a) + nm.getX(b), y = nm.getY(a) + nm.getY(b), z = nm.getZ(a) + nm.getZ(b), l = Math.hypot(x, y, z) || 1; nm.setXYZ(a, x / l, y / l, z / l); nm.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
// Vlak deksel met dezelfde omtrek als een kussen.
export function deksel(bx, bz, e, n = 48) {
  const s = new THREE.Shape(), m = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, x = m(Math.cos(a)) * bx, y = m(Math.sin(a)) * bz; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const g = new THREE.ShapeGeometry(s, n).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / bx / 2 + 0.5, 0.5 - p.getZ(i) / bz / 2);
  return g;
}

// Een oog met iris, glans, twee oogleden en een wenkbrauw. Alles draait om het midden van de oogbol.
export function oog({ r = 0.36, lid, wit = "#fff8ea", iris = "#e6a62e", pupil = "#1c1820", brauw = null }) {
  const g = new THREE.Group(), bal = mesh(new THREE.SphereGeometry(r, 28, 20), glans(wit, 0.22));
  const appel = new THREE.Group();
  const kap = (k, a, d, ruw) => mesh(new THREE.SphereGeometry(r * d, 26, 10, 0, Math.PI * 2, 0, a).rotateX(Math.PI / 2), glans(k, ruw));
  const ir = kap(iris, 0.72, 1.03, 0.3), pu = kap(pupil, 0.5, 1.055, 0.12);
  const g1 = mesh(new THREE.SphereGeometry(r * 0.17, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" }), r * 0.28, r * 0.34, r * 0.93), g2 = mesh(new THREE.SphereGeometry(r * 0.08, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }), -r * 0.24, -r * 0.2, r * 0.99);
  for (const o of [ir, pu, g1, g2]) o.castShadow = false;
  appel.add(ir, pu, g1, g2);
  const boven = mesh(new THREE.SphereGeometry(r * 1.11, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), lid), onder = mesh(new THREE.SphereGeometry(r * 1.1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lid);
  boven.rotation.x = -1; onder.rotation.x = 1;
  g.add(bal, appel, boven, onder);
  let br = null; if (brauw) { br = new THREE.Group(); br.add(mesh(new THREE.CapsuleGeometry(r * 0.15, r * 0.95, 4, 10).rotateZ(Math.PI / 2), brauw, 0, r * 1.18, r * 0.42)); g.add(br); }
  return { groep: g, appel, iris: ir, pupil: pu, glans: [g1, g2], boven, onder, brauw: br };
}
