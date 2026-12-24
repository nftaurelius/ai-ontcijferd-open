// Beschildering: per toestel een atlas met bovenaanzicht en twee zijaanzichten (naden, klinknagels, cijfers, roet, slijtage).
import { THREE } from '../engine/gfx.js'; import * as gfx from '../engine/gfx.js';
const css = (c, a = 1) => `rgba(${c.map(x => Math.round(255 * Math.min(1, Math.max(0, x)) ** (1 / 2.2))).join(',')},${a})`;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const TOP = .733, ST = [.735, .867], SH = .131;
class Verf {
  constructor(N, X, z0, z1, yt, seed) {
    this.N = N; this.s = Math.min(1 / (2 * X), TOP / (z1 - z0)); this.S = N * this.s; Object.assign(this, { X, z0, z1, yt }); this.r = rng(seed);
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = N; this.g = this.cv.getContext('2d'); this.px = 1 / this.S;
  }
  // meters als tekeneenheid; vlak: 'top' (x,z) of 'li'/'re' (z,-y)
  op(v, f) {
    const { g, N, S } = this; g.save(); g.beginPath();
    if (v === 'top') { g.rect(0, 0, N, N * TOP); g.clip(); g.setTransform(S, 0, 0, S, N / 2, -this.z0 * S); }
    else { const y = N * ST[v === 'li' ? 0 : 1]; g.rect(0, y, N, N * SH); g.clip(); if (v === 'li') g.setTransform(S, 0, 0, S, -this.z0 * S, y + this.yt * S); else g.setTransform(-S, 0, 0, S, this.z1 * S, y + this.yt * S); }
    f(g); g.restore(); return this;
  }
  beide(f) { return this.op('li', f).op('re', f); }
  spiegel(f) { return this.op('top', g => { f(g); g.scale(-1, 1); f(g); }); }
  naad(g, p, { a = .55, w = 1.15, nag = .085, na = .3, dicht = false } = {}) {
    const q = this.px, pad = (dx, dy) => { g.beginPath(); p.forEach((k, i) => i ? g.lineTo(k[0] + dx, k[1] + dy) : g.moveTo(k[0] + dx, k[1] + dy)); if (dicht) g.closePath(); };
    g.lineJoin = 'round'; g.lineWidth = q * w; g.strokeStyle = `rgba(255,255,255,${a * .28})`; pad(q * 1.1, q * 1.1); g.stroke(); g.strokeStyle = `rgba(8,10,14,${a})`; pad(0, 0); g.stroke();
    if (nag) { const L = dicht ? [...p, p[0]] : p; for (let i = 0; i < L.length - 1; i++) { const [x, y] = L[i], dx = L[i + 1][0] - x, dy = L[i + 1][1] - y, l = Math.hypot(dx, dy), n = l / nag | 0, ox = -dy / l * q * 3.4, oy = dx / l * q * 3.4; for (let k = 1; k < n; k++) { const t = k / n, cx = x + dx * t + ox, cy = y + dy * t + oy; g.fillStyle = `rgba(8,10,14,${na})`; g.fillRect(cx - q * .7, cy - q * .7, q * 1.5, q * 1.5); g.fillStyle = `rgba(255,255,255,${na * .5})`; g.fillRect(cx - q * .7, cy - q * .9, q * .8, q * .8); } } }
  }
  luik(g, x, y, w, h, o = {}) { const b = Math.min(w, h) * .22; g.fillStyle = `rgba(${this.r() > .5 ? '255,255,255' : '0,0,0'},.05)`; g.fillRect(x - w / 2, y - h / 2, w, h); this.naad(g, [[x - w / 2 + b, y - h / 2], [x + w / 2 - b, y - h / 2], [x + w / 2, y - h / 2 + b], [x + w / 2, y + h / 2 - b], [x + w / 2 - b, y + h / 2], [x - w / 2 + b, y + h / 2], [x - w / 2, y + h / 2 - b], [x - w / 2, y - h / 2 + b]], { dicht: true, nag: .06, ...o }); }
  tekst(g, t, x, y, h, col, { a = 1, stencil = false, ls = 0, al = 'center', w = 800, br = 100 } = {}) {
    g.save(); g.translate(x, y); g.scale(h / 100, h / 100); g.font = `${w} 138px Archivo, "Arial Narrow", Arial, sans-serif`; try { g.fontStretch = br < 90 ? 'condensed' : 'normal'; g.letterSpacing = ls + 'px'; } catch { } g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillStyle = typeof col === 'string' ? col : css(col, a);
    if (stencil) { const W = g.measureText(t).width; g.beginPath(); g.rect(-W * 1.5, -140, W * 3, 87); g.rect(-W * 1.5, -47, W * 3, 100); g.clip(); } g.fillText(t, 0, 50); g.restore();
  }
  roet(g, x, y, l, w, a, n = 90, col = '12,11,11') { for (let i = 0; i < n; i++) { const t = this.r() ** 1.6, e = (this.r() + this.r() - 1) * w * (.35 + t * .8), h = w * (.10 + .3 * this.r()); const gr = g.createLinearGradient(0, y + t * l * .3, 0, y + l * (.35 + t * .65)); gr.addColorStop(0, `rgba(${col},${a * .16})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x + e - h / 2, y, h, l); } }
  strepen(g, x0, x1, ay, by, n, a, col = '20,16,12') { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * this.r(), y = ay(x) + (by(x) - ay(x)) * this.r(), l = .15 + this.r() * .9, w = this.px * (1 + this.r() * 3.5); const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, `rgba(${col},${a * (.4 + this.r() * .6)})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x, y, w, l); } }
  schilfer(g, f, n, sp, a = .8, col = '168,166,160') { for (let i = 0; i < n; i++) { const [x, y] = f(this.r()), d = this.r() ** 2.2 * sp, k = this.px * (1 + this.r() ** 3 * 6); g.fillStyle = `rgba(${col},${a * (.35 + .65 * this.r())})`; g.beginPath(); const m = 5, o = this.r() * 6; for (let j = 0; j < m; j++) { const q = o + j / m * 6.283, z = k * (.5 + this.r() * .8); g.lineTo(x + (this.r() - .5) * sp * .3 + Math.cos(q) * z, y + d + Math.sin(q) * z * 1.5); } g.fill(); } }
  vlekken(n, a) { const { g, N } = this; g.save(); for (let i = 0; i < n; i++) { const x = this.r() * N, y = this.r() * N, q = N * (.012 + .05 * this.r()), gr = g.createRadialGradient(x, y, 0, x, y, q), c = this.r() > .5 ? '255,250,240' : '30,26,22'; gr.addColorStop(0, `rgba(${c},${a * this.r()})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - q, y - q, 2 * q, 2 * q); } g.restore(); }
  klaar() { const t = new THREE.CanvasTexture(this.cv); t.flipY = false; t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; return { liv: t, lv: new THREE.Vector4(this.s, this.z0, this.z1, this.yt) }; }
}
const vl = (W, x) => { let i = 0; while (i < W.length - 2 && x > W[i + 1].x) i++; const a = W[i], b = W[i + 1], t = Math.min(1, Math.max(0, (x - a.x) / (b.x - a.x))); return { z: a.z + (b.z - a.z) * t, c: a.c + (b.c - a.c) * t }; };
const koorde = (W, f, x0, x1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n, q = vl(W, x); return [x, q.z + q.c * f]; });
const rib = (W, x, a = 0, b = 1) => { const q = vl(W, x); return [[x, q.z + q.c * a], [x, q.z + q.c * b]]; };
const maat = () => gfx.q.scale < .7 ? 1024 : 2048;
// --- embleem: vuurtoren met bundel ---
function toren(g, x, y, R, d, l, r) {
  g.save(); g.translate(x, y); g.scale(R, R); const c = (q, k) => { g.beginPath(); g.arc(0, 0, q, 0, 6.2832); g.fillStyle = k; g.fill(); }; c(1.09, css(l)); c(1, css(d)); g.save(); g.beginPath(); g.arc(0, 0, 1, 0, 6.2832); g.clip();
  g.fillStyle = css([.95, .62, .16], .95); for (const s of [1, -1]) { g.beginPath(); g.moveTo(0, -.42); g.lineTo(s * 1.2, -.80); g.lineTo(s * 1.2, -.16); g.fill(); } g.fillStyle = css([.02, .09, .14]); g.fillRect(-1, .56, 2, .6); g.strokeStyle = css(l, .7); g.lineWidth = .045; for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(-1 + i / 12, .70 + k * .15 + Math.sin(i * 1.05 + k) * .03); g.stroke(); }
  g.fillStyle = css(l); g.beginPath(); g.moveTo(-.17, -.3); g.lineTo(.17, -.3); g.lineTo(.27, .6); g.lineTo(-.27, .6); g.fill(); g.fillStyle = css(r); g.fillRect(-.21, -.08, .42, .2); g.fillRect(-.25, .3, .5, .2); g.fillStyle = css(l); g.fillRect(-.24, -.36, .48, .07); g.fillStyle = css([1, .8, .35]); g.fillRect(-.12, -.55, .24, .19); g.fillStyle = css(r); g.beginPath(); g.moveTo(-.18, -.55); g.lineTo(0, -.76); g.lineTo(.18, -.55); g.fill(); g.restore(); g.restore();
}
const CACHE = {};
export function playerLivery(key, { w, r, d, a }, W) {
  if (CACHE[key]) return CACHE[key];
  const v = new Verf(maat(), 9, -8.5, 6.5, 1.75, 4711 + key.length * 97), donker = w[0] < .3, ink = donker ? r : d, nr = { vuurtoren: '07', noordzee: '12', duinroos: '31', aalscholver: '49' }[key] || '07', wit = [.86, .85, .8], N = '10,12,16';
  v.vlekken(150, .07);
  v.spiegel(g => {
    for (const f of [.16, .4, .68]) v.naad(g, koorde(W, f, 1.2, f > .5 ? 8 : 8.2), { nag: f === .4 ? .07 : .09 }); // liggers
    for (const x of [3.32, 4.35, 5.33, 6.1, 6.75, 7.45]) v.naad(g, rib(W, x, .03, .97), { a: .42 }); for (const x of [3.7, 4.85, 5.72]) v.naad(g, rib(W, x, .16, .4), { a: .3, nag: .06 });
    // klep en rolroer: brede donkere spleet
    for (const [p, q] of [[3.36, 4.32], [4.4, 6.7]]) { const L = [...koorde(W, .74, p, q, 6), ...koorde(W, 1.02, q, p, 6)]; v.naad(g, L, { a: .9, w: 2.6, nag: 0, dicht: true }); v.naad(g, koorde(W, .79, p + .05, q - .05, 5), { a: .35, nag: .05 }); }
    for (const [x, f, p, q] of [[3.55, .55, .3, .24], [4.6, .27, .2, .3], [5.05, .55, .34, .2], [6.42, .5, .22, .22], [7.1, .45, .18, .2]]) { const z = vl(W, x); v.luik(g, x, z.z + z.c * f, p, q); }
    g.fillStyle = css(r, .9); const t = vl(W, 4.02); g.beginPath(); g.arc(4.02, t.z + t.c * .52, .075, 0, 7); g.fill(); g.strokeStyle = css(wit, .8); g.lineWidth = .018; g.stroke();
    // slijtage
    v.schilfer(g, k => { const x = 1.7 + 6.6 * k; return [x, vl(W, x).z + .04]; }, 420, .3); v.schilfer(g, k => { const x = 3.4 + 3.2 * k, z = vl(W, x); return [x, z.z + z.c * .73]; }, 60, .1, .5); v.strepen(g, 3.4, 7.8, x => vl(W, x).z + vl(W, x).c * .1, x => vl(W, x).z + vl(W, x).c * .9, 95, .24);
    v.schilfer(g, k => [.35 + .5 * k, -3.6 + 2.6 * k], 70, .2, .6);
    // romp
    for (const z of [-6.55, -5.35, -4.55, -3.55, .35, 1.1, 3.35, 4.4]) v.naad(g, [[0, z], [1.05, z]], { a: .5, nag: .06 }); v.naad(g, [[.33, -6.5], [.52, -4.5], [.62, -3.4], [.66, -.3], [.6, 1.6], [.4, 4.6]], { a: .45 }); v.luik(g, .34, -4.95, .26, .4); v.luik(g, .4, -.05, .34, .55); v.luik(g, .36, 2.8, .26, .5);
    // gondel
    for (const z of [-1.98, -1.2, -.3, .55, 1.2]) v.naad(g, [[1.55, z], [3.15, z]], { a: .5, nag: .055 }); v.naad(g, [[2.35, -1.98], [2.35, 1.2]], { a: .4 }); v.luik(g, 2.0, -.72, .34, .56); v.luik(g, 2.72, .12, .34, .46); for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(${N},.85)`; g.fillRect(2.02 + i * .15, .74, .07, .34); }
    v.roet(g, 2.35, .7, 2.2, .75, .8); v.roet(g, 1.25, -2.0, 1.7, .16, 1.1, 50);
    // staart
    v.naad(g, [[.6, 4.7], [2.3, 5.6]], { a: .6, w: 2, nag: 0 }); v.naad(g, [[1.15, 4.4], [1.15, 5.9]], { a: .4 });
  });
  v.op('top', g => {
    const z = x => { const q = vl(W, x); return q.z + q.c * .45; }; toren(g, 6.35, z(6.3) - .02, .43, d[0] > .4 ? [.05, .06, .07] : [.03, .06, .09], wit, [.6, .04, .02]); v.tekst(g, nr, -6.32, z(6.3) - .02, .78, ink, { stencil: true, a: .94 });
    const wt = (x, t, dz = 0) => { v.tekst(g, t, x, vl(W, Math.abs(x)).z + vl(W, Math.abs(x)).c * .7 + dz, .062, ink, { a: .85, ls: 9, w: 700 }); }; wt(3.84, 'NIET BETREDEN'); wt(-3.84, 'NIET BETREDEN'); wt(5.3, 'KLEP VRIJHOUDEN'); wt(-5.3, 'KLEP VRIJHOUDEN');
    g.strokeStyle = css(ink, .55); g.lineWidth = .02; g.setLineDash([.12, .07]); for (const s of [1, -1]) { g.strokeRect(s * 3.55 - (s < 0 ? .0 : .0) - .12, vl(W, 3.6).z + .5, .52 * s, 1.05); } g.setLineDash([]);
    v.tekst(g, 'REDDING', 0, -3.42, .07, ink, { a: .85, ls: 14 });
  });
  v.beide(g => {
    for (const z of [-6.55, -5.35, -4.55, -3.55, 3.35, 4.4]) v.naad(g, [[z, -1.1], [z, 1]], { a: .5, nag: .06 }); v.naad(g, [[-7.6, .1], [-5, -.12], [-3, -.18], [3, -.12], [5.6, -.08]], { a: .5 }); v.naad(g, [[-6.4, .28], [-4, .34], [-2.8, .36]], { a: .35 });
    v.luik(g, -4.95, -.28, .42, .24); v.luik(g, -3.95, .12, .3, .3); v.luik(g, 3.9, -.12, .5, .2); for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(${N},.8)`; g.fillRect(-3.4 + i * .1, .28, .045, .2); }
    // gondelzijkant
    for (const z of [-1.98, -1.2, -.3, .55]) v.naad(g, [[z, -1.4], [z, .4]], { a: .5, nag: .055 }); v.naad(g, [[-1.98, -.55], [1.2, -.55]], { a: .45 }); v.luik(g, -.75, -.86, .5, .24); v.luik(g, .14, -.3, .4, .26); g.strokeStyle = css([.8, .06, .03], .9); g.lineWidth = .045; g.setLineDash([.1, .06]); g.beginPath(); g.moveTo(-2.12, -1.4); g.lineTo(-2.12, .4); g.stroke(); g.setLineDash([]);
    v.schilfer(g, k => [-6.9 + 4 * k, -.35 + .7 * v.r()], 60, .2, .5); v.strepen(g, -5, 5, () => -.3, () => .5, 50, .3);
    g.save(); g.rotate(Math.PI / 2); g.restore();
  });
  const zij = (k, s) => v.op(k, g => { g.save(); if (s < 0) g.scale(-1, 1); const t = (q, z, y, h, c, o) => v.tekst(g, q, s * z, y, h, c, o); t('STORMVOGEL', -4.72, .02, .17, ink, { a: .92, ls: 10, w: 800 }); t('KUSTWACHT  SV-' + nr, -4.72, .2, .062, ink, { a: .8, ls: 12, w: 700 }); t(nr, 2.64, .02, .4, ink, { stencil: true, a: .95 });
    t('GEVAAR', -1.62, -.7, .09, [.75, .05, .02], { ls: 8 }); t('STRAALINLAAT', -1.62, -.56, .055, ink, { ls: 6, w: 700, a: .9 }); g.fillStyle = css([.75, .05, .02], .95); g.beginPath(); g.moveTo(s * -1.62, -1.08); g.lineTo(s * -1.62 + .13, -.83); g.lineTo(s * -1.62 - .13, -.83); g.fill(); g.fillStyle = css(wit); g.fillRect(s * -1.62 - .013, -1.0, .026, .1); g.fillRect(s * -1.62 - .013, -.875, .026, .024);
    for (let i = 0; i < 7; i++) { g.fillStyle = css(ink, .85); g.save(); g.translate(s * (-3.95 + i * .1), -.36); g.beginPath(); g.moveTo(-.035, .02); g.lineTo(0, -.02); g.lineTo(.035, .02); g.lineTo(0, .005); g.fill(); g.restore(); } g.restore(); });
  zij('li', 1); zij('re', -1);
  v.beide(g => { g.save(); const gr = g.createLinearGradient(.2, 0, 2.6, 0); gr.addColorStop(0, `rgba(${N},0)`); gr.addColorStop(1, `rgba(${N},.55)`); g.fillStyle = gr; g.fillRect(.2, -1.4, 2.4, 1.8); g.restore(); });
  return (CACHE[key] = v.klaar());
}
// --- IJzertij: tandrad met golf ---
function rad(g, x, y, R, c1, c2) { g.save(); g.translate(x, y); g.scale(R, R); g.fillStyle = css(c1); g.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, q = (i >> 1) % 2 ? 1 : .83; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.fillStyle = css(c2); g.beginPath(); g.arc(0, 0, .64, 0, 7); g.fill(); g.fillStyle = css(c1); for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(-.5 + i / 12, -.2 + k * .24 + Math.sin(i * .9) * .06); for (let i = 12; i >= 0; i--) g.lineTo(-.5 + i / 12, -.1 + k * .24 + Math.sin(i * .9) * .06); g.fill(); } g.restore(); }
export function enemyLivery(type, W) {
  if (CACHE[type]) return CACHE[type]; const ace = type === 'kraai', EM = ace ? [.75, .02, .02] : [.85, .2, .03], BONE = [.55, .5, .42];
  const v = ace ? new Verf(Math.min(2048, maat()), 8.8, -9.8, 6.4, 1.7, 99) : new Verf(Math.min(1536, maat()), 6.6, -7.6, 5.6, 1.5, 41), x1 = W[W.length - 1].x, x0 = W[0].x; v.vlekken(220, ace ? .05 : .15);
  v.spiegel(g => {
    if (!ace) { g.fillStyle = css([.16, .15, .135], .8); g.beginPath(); const P = [...koorde(W, .3, 1.4, x1 - .6, 8), ...koorde(W, .82, x1 - .6, 1.4, 8)]; P.forEach((p, i) => g.lineTo(p[0], p[1] + Math.sin(i * 2.1) * .16)); g.fill(); }
    for (const f of [.2, .5, .76]) v.naad(g, koorde(W, f, x0, x1 - .5), { a: .75, nag: .1, na: .45 }); for (let i = 1; i < 8; i++) v.naad(g, rib(W, x0 + (x1 - x0) * i / 8, .04, .96), { a: .6, na: .4 });
    for (const [p, q] of [[.42, .66], [.68, .9]]) { const a = x0 + (x1 - x0) * p, b = x0 + (x1 - x0) * q; v.naad(g, [...koorde(W, .78, a, b, 4), ...koorde(W, 1.02, b, a, 4)], { a: .95, w: 2.4, nag: 0, dicht: true }); }
    const h = ace ? 6.4 : 4.7, z = vl(W, h); g.save(); g.translate(h, z.z + z.c * .5); for (let i = -3; i < 4; i++) { g.fillStyle = i & 1 ? css(EM, .85) : `rgba(6,6,8,.85)`; g.beginPath(); g.moveTo(i * .16, -.16); g.lineTo(i * .16 + .16, -.16); g.lineTo(i * .16 + .04, .16); g.lineTo(i * .16 - .12, .16); g.fill(); } g.restore();
    v.schilfer(g, k => { const x = x0 + .3 + (x1 - x0 - .5) * k; return [x, vl(W, x).z + .04]; }, 420, .5, .75, ace ? '150,150,150' : '176,88,38'); v.strepen(g, x0, x1 - .4, x => vl(W, x).z, x => vl(W, x).z + vl(W, x).c * .8, 190, ace ? .3 : .55, ace ? '0,0,0' : '110,44,14');
    for (const q of ace ? [-7, -5.6, -3.4, -2, 1, 3, 4.6] : [-5.6, -4.8, -3, -1.2, 1.6, 3.4]) v.naad(g, [[0, q], [1.1, q]], { a: .7, na: .5 }); v.luik(g, .45, -2.5, .4, .7); v.luik(g, .5, 1.2, .4, .8);
  });
  v.op('top', g => { const x = ace ? 4.7 : 3.55, z = vl(W, x); rad(g, x, z.z + z.c * .5, ace ? .62 : .55, BONE, [.03, .03, .035]); rad(g, -x, z.z + z.c * .5, ace ? .62 : .55, BONE, [.03, .03, .035]); });
  const zij = (k, s) => v.op(k, g => { g.save(); if (s < 0) g.scale(-1, 1); // snavelbek met tanden + oog
    const m = ace ? -7.0 : -5.1, L = ace ? 1.9 : 1.5, y = ace ? .02 : .1; g.fillStyle = css(EM, .95); g.beginPath(); g.moveTo(s * (m - L), y - .02); g.quadraticCurveTo(s * m, y - .03, s * (m + L), y - .22); g.quadraticCurveTo(s * m, y + .2, s * (m - L), y + .02); g.fill(); g.fillStyle = css(BONE); for (let i = 0; i < 9; i++) { const t = (i + .5) / 9, x = m - L * .8 + t * L * 1.75, q = y - .02 - .12 * t * t; g.beginPath(); g.moveTo(s * (x - .07), q - .02); g.lineTo(s * (x + .07), q - .03); g.lineTo(s * x, q + .1); g.fill(); }
    g.fillStyle = css([1, .75, .3]); g.beginPath(); g.ellipse(s * (m + L * .3), y - .33, .16, .07, s * -.25, 0, 7); g.fill(); g.fillStyle = '#050505'; g.beginPath(); g.arc(s * (m + L * .28), y - .33, .05, 0, 7); g.fill();
    v.tekst(g, ace ? 'KRAAI' : 'IJ-' + (14 + (s > 0 ? 0 : 0)), s * (ace ? 1.2 : 1.9), .05, ace ? .42 : .4, ace ? EM : BONE, { stencil: true, a: .9 }); g.restore(); });
  zij('li', 1); zij('re', -1); v.beide(g => { v.strepen(g, ace ? -7 : -4.5, 5, () => -.6, () => .3, 130, ace ? .3 : .55, ace ? '0,0,0' : '112,46,16'); for (const q of [-3, -1.2, 1.6, 3.4]) v.naad(g, [[q, -1.3], [q, 1]], { a: .7, na: .5 }); v.naad(g, [[-6, .1], [5, .05]], { a: .6 }); });
  return (CACHE[type] = v.klaar());
}
