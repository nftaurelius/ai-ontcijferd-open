// Brokstukken: rondvliegende platen en afgebroken vleugels en rompdelen.
import { THREE, scene, removeCaster } from '../engine/gfx.js'; import * as FX from '../engine/fx.js'; import * as T from '../engine/terrain.js';
import { Kit, hullMat, imesh, mesh } from '../models/kit.js';
const V = THREE.Vector3, N = 180, _m = new THREE.Matrix4(), _s = new V(), _a = new V(), _b = new V(), _q = new THREE.Quaternion(); const rnd = (a = 1) => (Math.random() * 2 - 1) * a;
let im, plaat = [], delen = [];
export function init() {
  const k = new Kit(); k.col = [-1, 1, 1]; k.mt = [.55, .5, 0]; const P = [], Q = []; for (let v = 0; v <= 3; v++) { P.push([]); Q.push([]); for (let u = 0; u <= 4; u++) { const j = (u * 7 + v * 13) % 5 / 5 - .4, x = (u / 4 - .5) * (1 + (v % 2 ? .22 : -.1) * j), z = (v / 3 - .5) * (1.3 + .5 * j), y = Math.sin(u * 1.3) * .12 + (v - 1.5) ** 2 * .06; P[v].push(new V(x, y, z)); Q[v].push(new V(x * .97, y - .045, z * .97)); } }
  k.grid(P, null, 4, 3, { flip: true }).grid(Q, null, 4, 3); k.at(.1, -.08, .05, 0, .3, 0, 1, k => k.box(.07, .08, 1.0)); const g = k.build();
  im = imesh(g, hullMat({ inst: true, wear: 1, scale: 1 / 2, bump: .8, side: THREE.DoubleSide }), N); im.frustumCulled = false; im.count = 0; scene.add(im); FX.onBoom(boom);
}
const TINT = [[.10, .10, .11], [.05, .05, .055], [.22, .10, .05], [.16, .15, .14]];
export function burst(p, vel, n, s, cols = TINT) { for (let i = 0; i < n && plaat.length < N; i++) { const z = (.18 + .75 * Math.random() ** 2.4) * (.6 + s * .045), c = cols[Math.random() * cols.length | 0], d = _a.set(rnd(), rnd(.9) + .25, rnd()).normalize(); plaat.push({ p: new V(p.x + d.x * s * .15, p.y + d.y * s * .15, p.z + d.z * s * .15), v: new V(d.x, d.y, d.z).multiplyScalar(14 + Math.random() ** 1.5 * (34 + s * 1.8)).addScaledVector(vel || _b.set(0, 0, 0), .55), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(3), rnd(3), rnd(3))), w: new V(rnd(), rnd(), rnd()).normalize(), ws: 3 + Math.random() * 13, s: [z * (.5 + Math.random()), z, z * (.5 + Math.random() * 1.2)], c, t: 0, l: 2.2 + Math.random() * 2.6, r: Math.random() < .28 ? .5 + Math.random() * .8 : 0 }); } }
function boom(p, s, vel) { if (s >= 7) burst(p, vel, Math.min(26, 2 + s * .5 | 0), s); }
// deel: houdt het stuk met x*zij > snede over (rest = true: juist het andere stuk)
export function deel(o, pos, q, vel, zij, { rest = false, kracht = 1 } = {}) {
  const u = o.userData; if (!u.geo || delen.length > 11) return; const m = hullMat({ ...u.mo, side: THREE.DoubleSide }); m.uniforms.uDmg.value = .8; const h = u.half; m.uniforms.uClip.value.set(rest ? zij : -zij, rest ? h : -h);
  const g = new THREE.Group(), b = mesh(u.geo, m), cx = rest ? -zij * h * .3 : zij * h * 1.9, c = new V(cx, 0, 0); b.position.copy(c).negate(); g.add(b); g.position.copy(c).applyQuaternion(q).add(pos); g.quaternion.copy(q); scene.add(g);
  const uit = new V(zij * (rest ? -.3 : 1), .35 + Math.random() * .5, rnd(.4)).applyQuaternion(q); delen.push({ g, b, v: new V().copy(vel).multiplyScalar(.75).addScaledVector(uit, (16 + Math.random() * 18) * kracht), w: new V(rnd(.5), rnd(.5), -zij).normalize(), ws: rest ? 2 + Math.random() * 2 : 4 + Math.random() * 5, t: 0, rest });
}
const weg = d => { scene.remove(d.g); removeCaster(d.b); d.b.material.dispose(); };
export function update(dt) {
  if (!im) return; let n = 0; for (let i = plaat.length - 1; i >= 0; i--) { const d = plaat[i]; d.t += dt; d.v.y -= 15 * dt; d.v.multiplyScalar(Math.exp(-dt * .5)); d.p.addScaledVector(d.v, dt); const g = T.heightAt(d.p.x, d.p.z), nat = g < 0; if (d.t > d.l || d.p.y < Math.max(0, g)) { if (nat && d.p.y < 1 && d.s[1] > .55) FX.splash(d.p, 1.6 + d.s[1] * 1.5); plaat[i] = plaat[plaat.length - 1]; plaat.pop(); continue; }
    if (d.r > d.t) FX.sliert(d.p, d.v, dt, .25 + d.s[1] * .3, .62 * (1 - d.t / d.r), .6 * (1 - d.t / d.r) ** 2, .55, 1.3); }
  for (const d of plaat) { d.q.premultiply(_q.setFromAxisAngle(d.w, d.ws * dt)); const f = Math.min(1, (d.l - d.t) * 3); _m.compose(d.p, d.q, _s.set(d.s[0] * f, d.s[1] * f, d.s[2] * f)); im.setMatrixAt(n, _m); im.geometry.attributes.iCol.setXYZW(n++, ...d.c, 1); }
  im.count = n; im.visible = n > 0; if (n) { im.instanceMatrix.needsUpdate = true; im.geometry.attributes.iCol.needsUpdate = true; }
  for (let i = delen.length - 1; i >= 0; i--) { const d = delen[i], p = d.g.position; d.t += dt; d.v.y -= 17 * dt; d.v.multiplyScalar(Math.exp(-dt * .28)); p.addScaledVector(d.v, dt); d.g.quaternion.premultiply(_q.setFromAxisAngle(d.w, d.ws * dt)); if (d.t < 3.5) FX.sliert(p, d.v, dt, d.rest ? 1.3 : .75, .8, Math.max(0, .8 - d.t * .55), 1.3, d.rest ? 4 : 2.6);
    const g = Math.max(0, T.heightAt(p.x, p.z)); if (p.y < g || d.t > 9) { if (p.y < g) { p.y = g + .5; g < .5 ? FX.splash(p, d.rest ? 9 : 5) : FX.explode(p, d.rest ? 6 : 4); } weg(d); delen.splice(i, 1); } }
}
export function clear() { plaat = []; delen.forEach(weg); delen = []; if (im) im.count = 0; }
