// Materialen: baksteen, pannen, hout en blad als patroon in de shader, de grond, en de lens die er een miniatuur van maakt.
import * as THREE from "three";

const RUIS = `
float hk2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ruis2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hk2(i), hk2(i + vec2(1, 0)), f.x), mix(hk2(i + vec2(0, 1)), hk2(i + vec2(1, 1)), f.x), f.y); }`;

// Eén materiaal voor het hele dorp. Het gaatje rond het beest: wat ertussen staat, lost op in stippen.
export function dorpMateriaal(uni) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
attribute float verf; attribute vec2 stof; uniform float uTijd; varying vec3 vL; varying vec3 vN; varying float vU; varying float vH; flat varying float vS; flat varying float vZ;`)
      .replace("#include <color_vertex>", "vColor = vec3(1.0);\n#ifdef USE_INSTANCING_COLOR\nvColor = color * mix(vec3(1.0), instanceColor, verf);\n#else\nvColor = color;\n#endif")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
vL = position; vN = normal; vS = stof.x; vH = stof.y; vZ = 0.; vU = normal.y;
#ifdef USE_INSTANCING
vU = normalize(mat3(instanceMatrix) * normal).y;
vZ = fract(instanceMatrix[3].x * .37 + instanceMatrix[3].z * .71);
if (vS > 3.5 && vS < 4.5) transformed.xz += sin(uTijd * 1.7 + vZ * 40. + position.y * .8) * .018 * position.y;
#endif`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform vec4 uGat; uniform vec2 uDoek; uniform float uAvond; uniform float uSneeuw; uniform float uTijd; varying vec3 vL; varying vec3 vN; varying float vU; varying float vH; flat varying float vS; flat varying float vZ;${RUIS}`)
      .replace("#include <clipping_planes_fragment>", `
vec2 sp = gl_FragCoord.xy / uDoek * 2.0 - 1.0; vec2 dd = sp - uGat.xy; dd.x *= uDoek.x / uDoek.y;
if (vViewPosition.z < uGat.z) { float q = length(dd) / uGat.w; float n = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); if (n > max(smoothstep(0.62, 1.0, q), smoothstep(uGat.z * .955, uGat.z, vViewPosition.z)) * 1.002 - 0.001) discard; }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
{
  vec3 an = abs(vN); vec2 q = an.y > .8 ? vL.xz : vec2(an.x > an.z ? vL.z : vL.x, vL.y); vec3 k = diffuseColor.rgb; float px = max(fwidth(q.x), fwidth(q.y));
  if (vS > .5 && vS < 1.5) { // baksteen
    vec2 b = vec2(.46, .17), u = q / b; float rij = floor(u.y); u.x += mod(rij, 2.) * .5; vec2 id = floor(u), f = fract(u); vec2 w = fwidth(u) + .001;
    float voeg = 1. - smoothstep(.05, .05 + w.x + .02, min(f.x, 1. - f.x)) * smoothstep(.09, .09 + w.y + .04, min(f.y, 1. - f.y)); float ver = smoothstep(.3, .95, max(fwidth(q.x) / b.x, fwidth(q.y) / b.y));
    k *= mix(.86 + .3 * hk2(id + vZ * 9.), 1., ver); k = mix(k, mix(k, vec3(.86, .76, .62), .55), voeg * (1. - ver)); k = mix(k, mix(k, vec3(.86, .76, .62), .12), ver);
    k *= .9 + .2 * ruis2(q * .9 + vZ * 30.);
  } else if (vS > 1.5 && vS < 2.5) { // dakpannen
    vec2 b = vec2(.36, .34), u = q / b; float rij = floor(u.y); u.x += mod(rij, 2.) * .5; vec2 id = floor(u), f = fract(u); float ver = smoothstep(.3, .95, max(fwidth(q.x) / b.x, fwidth(q.y) / b.y));
    float bocht = (f.x - .5) * (f.x - .5); float s = smoothstep(0., .34, f.y + bocht * .5) * .34 + .72; s *= 1. - .3 * smoothstep(.36, .5, abs(f.x - .5));
    k *= mix(s * (.86 + .3 * hk2(id + vZ * 5.)) * 1.08, 1., ver); k = mix(k, k * vec3(.9, 1.05, .82), .5 * smoothstep(.55, .85, ruis2(q * .7 + vZ * 50.)));
  } else if (vS > 2.5 && vS < 3.5) { // planken
    float ver = smoothstep(.03, .12, px); float pl = floor(q.x / .24), f = fract(q.x / .24); k *= mix((.88 + .22 * hk2(vec2(pl, 3.))) * (.92 + .16 * ruis2(vec2(q.x * 30., q.y * 2.5))) * (1. - .35 * smoothstep(.44, .5, abs(f - .5))), 1., ver);
  } else if (vS > 3.5 && vS < 4.5) { // blad
    float ver = smoothstep(.05, .3, px); float n = ruis2(vL.xz * 5.5 + vL.y * 4.) * .6 + ruis2(vL.zy * 11. + vL.x * 6.) * .4; k *= mix(.68 + .64 * n, 1., ver); k = mix(k, k * vec3(1.22, 1.08, .75), vZ * .55);
  } else if (vS > 4.5 && vS < 5.5) { // natuursteen
    vec2 b = vec2(1.05, .52), u = q / b; float rij = floor(u.y); u.x += hk2(vec2(rij, 1.)) ; vec2 id = floor(u), f = fract(u); float ver = smoothstep(.12, .5, max(fwidth(q.x) / b.x, fwidth(q.y) / b.y));
    float voeg = 1. - smoothstep(.0, .05, min(f.x, 1. - f.x)) * smoothstep(.0, .08, min(f.y, 1. - f.y)); k *= mix((.9 + .17 * hk2(id)) * (1. - .22 * voeg), .985, ver); k *= .93 + .12 * ruis2(q * 1.6);
  } else if (vS > 5.5 && vS < 6.5) { // glas: een stukje avondlucht
    float g = smoothstep(0., 1., fract((q.x * .6 + q.y) * .42 + vZ)); k = mix(k * .8, vec3(.62, .74, .76), .42 * smoothstep(.45, .5, g) * (1. - smoothstep(.72, .78, g))); 
  }
  // Sneeuw blijft liggen op wat hoog is en naar boven kijkt: daken, kramen, bomen. Klein eten blijft herkenbaar.
  if (uSneeuw > .5 && vS < 6.5) { float bl = vS > 3.5 && vS < 4.5 ? .2 : 0., sn = smoothstep(.34 + bl, .6 + bl, vU + (ruis2(vL.xz * 1.4 + vZ * 20.) - .5) * .4) * smoothstep(1.95, 2.3, vH); if (k.g > k.r * 1.15 && k.g > k.b * 1.1) sn *= .2 + .8 * smoothstep(.5, .64, ruis2(vL.xz * 1.1 + vL.y * .9 + vZ * 20.)); k = mix(k, vec3(.9, .93, .98), sn * .96); }
  // Onderaan is alles een tikje donkerder: zo staat het echt op de grond.
  k *= 1. - .42 * exp(-max(vL.y, 0.) / max(vH * .09, .012));
  diffuseColor.rgb = k;
}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
if (vS > 6.5) totalEmissiveRadiance += diffuseColor.rgb * (.35 + uAvond * 1.1);
if (vS > 5.5 && vS < 6.5) totalEmissiveRadiance += vec3(1., .62, .22) * uAvond * step(.35, hk2(vec2(floor(vL.x * .5), floor(vL.y * .4)) + vZ * 20.)) * .95;`)
      .replace("#include <opaque_fragment>", `{ float rnd = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight += diffuseColor.rgb * vec3(1., .84, .6) * rnd * .22; }
#include <opaque_fragment>`);
  };
  return m;
}

// De omtrek van alles wat eetbaar is. Dichtbij het dikst, verderop verdwijnt hij.
export function randMateriaal(uni) {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: uni, vertexShader: `attribute vec3 zacht; uniform vec4 uBeest; uniform float uDik; void main(){
vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vec3 n = normalize(mat3(instanceMatrix) * zacht); float a = distance(vec2(instanceMatrix[3].x, instanceMatrix[3].z), uBeest.xy);
vec4 v = viewMatrix * w; w.xyz += n * uDik * -v.z * (1. - smoothstep(uBeest.w * .3, uBeest.w * .85, a)); v = viewMatrix * w; gl_Position = projectionMatrix * v;
vec4 q = projectionMatrix * vec4(v.xy, v.z - max(w.y, 0.) * .8, 1.); gl_Position.z = q.z / q.w * gl_Position.w; }`, // iets naar achteren, zodat de rand nooit over het model zelf loopt
    fragmentShader: `uniform vec4 uGat; uniform vec2 uDoek; void main(){ gl_FragColor = vec4(1., .93, .74, 1.);\n#include <colorspace_fragment>\n}` });
}
// Dezelfde lichte rand als rond al het eetbare, maar rond een heel beest: dat kun je nu opeten.
export function prooiMateriaal(uni) {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: uni, vertexShader: `attribute vec3 zacht; uniform float uDik; void main(){
vec4 w = modelMatrix * vec4(position, 1.); vec4 v = viewMatrix * w; vec3 n = normalize(mat3(modelMatrix) * zacht); w.xyz += n * uDik * -v.z * 1.9; v = viewMatrix * w; gl_Position = projectionMatrix * v;
vec4 q = projectionMatrix * vec4(v.xy, v.z - max(w.y, 0.) * .8, 1.); gl_Position.z = q.z / q.w * gl_Position.w; }`,
    fragmentShader: "void main(){ gl_FragColor = vec4(1., .93, .74, 1.);\n#include <colorspace_fragment>\n}" });
}
// Eén richting per hoekpunt, gedeeld door alle vlakken die er samenkomen: zo sluit de omtrek overal.
export function zachteNormalen(g) {
  const p = g.attributes.position, n = g.attributes.normal, som = new Map(), sl = (i) => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`, uit = new Float32Array(p.count * 3), sleutels = [];
  for (let i = 0; i < p.count; i++) { const k = (sleutels[i] = sl(i)), v = som.get(k) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); som.set(k, v); }
  for (let i = 0; i < p.count; i++) { const v = som.get(sleutels[i]), l = Math.hypot(...v) || 1; uit[i * 3] = v[0] / l; uit[i * 3 + 1] = v[1] / l; uit[i * 3 + 2] = v[2] / l; }
  g.setAttribute("zacht", new THREE.BufferAttribute(uit, 3));
}

// --- Grond ---
export function doek(px, teken) { const c = document.createElement("canvas"); c.width = c.height = px; teken(c.getContext("2d"), px); return c; }
const kies = (l) => l[(Math.random() * l.length) | 0];
const spikkel = (x, px, n, kl, a, b, al = 0.5) => { for (let i = 0; i < n; i++) { x.fillStyle = kies(kl); x.globalAlpha = (Math.random() * 0.6 + 0.4) * al; const r = a + Math.random() * b, X = Math.random() * px, Y = Math.random() * px, h = Math.random() * 3; for (const ox of [-px, 0, px]) for (const oy of [-px, 0, px]) if (X + ox > -r && X + ox < px + r && Y + oy > -r && Y + oy < px + r) { x.beginPath(); x.ellipse(X + ox, Y + oy, r, r * 0.62, h, 0, 7); x.fill(); } } x.globalAlpha = 1; };
// Een steen met licht aan de zonkant en schaduw aan de andere.
const steen = (x, cx, cy, b, h, hoek, k) => { x.save(); x.translate(cx, cy); x.rotate(hoek); const r = Math.min(b, h) * 0.3, p = (d, c, dx = 0, dy = 0) => { x.fillStyle = c; x.beginPath(); x.roundRect(-b / 2 + d + dx, -h / 2 + d + dy, b - 2 * d, h - 2 * d, r); x.fill(); }; const c = Math.cos(-hoek), s = Math.sin(-hoek), w = Math.min(b, h) * 0.07, lx = (-0.8 * c - -0.6 * s) * w, ly = (-0.8 * s + -0.6 * c) * w; p(0, "rgba(70,45,35,.34)", -lx * 1.4, -ly * 1.4); p(0, k); p(w * 0.7, "rgba(255,246,222,.33)", lx * 0.7, ly * 0.7); p(w * 1.6, k, -lx * 0.3, -ly * 0.3); x.restore(); };
const KASSEI = ["#b9b3ab", "#aaa6a1", "#c6bfb3", "#a09c9a", "#b3aca6", "#c0b5a6", "#a8a3a5"];
export const PX = 1024;
export const SOORT = {
  gras: [7, (x, p) => { x.fillStyle = "#8ba255"; x.fillRect(0, 0, p, p); spikkel(x, p, 900, ["#7f984b", "#96ad5d", "#a0b566", "#86a050"], 8, 26, 0.4); for (let i = 0; i < 2600; i++) { const X = Math.random() * p, Y = Math.random() * p; x.strokeStyle = kies(["#7a9347", "#a5ba6b", "#93aa59"]); x.lineWidth = 2; x.globalAlpha = 0.5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.random() * 6 - 3, Y - 6 - Math.random() * 7); x.stroke(); } x.globalAlpha = 1; for (let i = 0; i < 46; i++) { x.fillStyle = kies(["#fbf4e4", "#f4c542", "#fbf4e4"]); x.beginPath(); x.arc(Math.random() * p, Math.random() * p, 3.2, 0, 7); x.fill(); } }],
  kassei: [3.2, (x, p) => { // schelpverband, zoals op een oude markt
    x.fillStyle = "#7d746c"; x.fillRect(0, 0, p, p); const R = p / 4;
    for (let j = -2; j <= 6; j++) for (let i = -1; i <= 2; i++) {
      const cx = (i * 2 + (((j % 2) + 2) % 2)) * R, cy = j * R, zaad = ((((i % 2) + 2) % 2) * 5 + (((j % 4) + 4) % 4)) * 97;
      x.fillStyle = "#7d746c"; x.beginPath(); x.arc(cx, cy, R * 1.005, 0, 7); x.fill();
      for (let r = 0; r < 7; r++) { const rad = R * (1 - (r + 0.5) / 7), n = Math.max(3, Math.round((Math.PI * 2 * rad) / (R * 0.158))); for (let a = 0; a < n; a++) { const h = (a / n) * Math.PI * 2 + (r % 2) * 0.1, v = Math.sin(zaad + r * 31.7 + a * 12.9) * 43758.5, f = v - Math.floor(v); steen(x, cx + Math.cos(h) * rad, cy + Math.sin(h) * rad, R * 0.122, ((Math.PI * 2 * rad) / n) * 0.86, h, KASSEI[(f * 7) | 0]); } }
    }
  }],
  tegels: [2.4, (x, p) => { // klinkers in visgraat
    x.fillStyle = "#86604f"; x.fillRect(0, 0, p, p); const s = p / 12, K = ["#b9806a", "#c18c74", "#ad745f", "#c69780", "#b58270"];
    for (let i = -2; i < 14; i++) for (let j = -2; j < 14; j++) { const m = (((i - j) % 4) + 4) % 4, v = Math.sin((((i % 12) + 12) % 12) * 12.9 + (((j % 12) + 12) % 12) * 78.2) * 43758.5, k = K[((v - Math.floor(v)) * 5) | 0]; if (m === 0) steen(x, (i + 1) * s, (j + 0.5) * s, s * 1.92, s * 0.92, 0, k); else if (m === 3) steen(x, (i + 0.5) * s, (j) * s, s * 0.92, s * 1.92, 0, k); }
  }],
  straat: [6, (x, p) => { x.fillStyle = "#837a78"; x.fillRect(0, 0, p, p); spikkel(x, p, 60, ["#7a716f", "#8c8380"], 30, 60, 0.3); spikkel(x, p, 2600, ["#938a86", "#726a69", "#9b928c", "#6b6463"], 1.2, 2.6, 0.7); }],
  water: [9, (x, p) => { x.fillStyle = "#4b8c98"; x.fillRect(0, 0, p, p); spikkel(x, p, 60, ["#5ba0a5", "#42808f"], 20, 60, 0.5); }],
  aarde: [6, (x, p) => { x.fillStyle = "#ab8a56"; x.fillRect(0, 0, p, p); for (let i = 0; i < 8; i++) { x.fillStyle = "#96753f"; x.fillRect((i + 0.5) * p / 8 - 12, 0, 24, p); x.fillStyle = "#c09f69"; x.fillRect((i + 0.5) * p / 8 - 26, 0, 12, p); } spikkel(x, p, 700, ["#8aa04f", "#9db15c", "#b8965e"], 4, 9, 0.7); }],
  brug: [2, (x, p) => { x.fillStyle = "#a8794a"; x.fillRect(0, 0, p, p); for (let i = 0; i < 8; i++) { x.fillStyle = kies(["#a07043", "#b28252", "#a97a4b"]); x.fillRect(i * p / 8 + 3, 0, p / 8 - 6, p); } }],
  ster: [11, (x, p) => { // het hart van het plein: kringen van lichte en donkere steen rond de pomp
    const c = p / 2, u = p / 11; x.clearRect(0, 0, p, p); x.fillStyle = "#8a745f"; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill();
    for (let r = 0; r < 34; r++) { const rad = c * (1 - (r + 0.5) / 34), n = Math.round((Math.PI * 2 * rad) / (u * 0.17)); if (n < 6) break; for (let a = 0; a < n; a++) { const h = (a / n) * Math.PI * 2, m = rad / u, ster = Math.abs((((h / (Math.PI * 2)) * 8) % 1) - 0.5) * 2 * 4.6; const licht = r < 2 || (m > 2.2 && m < 2.6) || (m < 5 && ster > m * 0.98); steen(x, c + Math.cos(h) * rad, c + Math.sin(h) * rad, (c / 34) * 0.86, ((Math.PI * 2 * rad) / n) * 0.86, h, kies(licht ? ["#ead9b8", "#e2cfac", "#f0e2c4"] : ["#a4685a", "#97604f", "#ad7364"])); } }
  }],
};
export function grondMateriaal(g, i, tex, uni) {
  const soort = SOORT[g.soort] ? g.soort : "gras", [tegel, teken] = SOORT[soort], c = (tex[soort] ??= (() => { const t = new THREE.CanvasTexture(doek(PX, teken)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })());
  const m = new THREE.MeshLambertMaterial({ map: c, depthWrite: i === 0, polygonOffset: true, polygonOffsetFactor: -i, polygonOffsetUnits: -i * 4, transparent: true, color: g.soort === "sport" ? "#c9e08e" : "#ffffff" });
  const band = soort === "kassei" || soort === "tegels", rond = soort === "ster", zacht = soort === "straat" || soort === "aarde";
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vW; varying vec2 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = position.xz; vW = (modelMatrix * vec4(position, 1.)).xz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform float uTijd; uniform float uSneeuw; varying vec2 vW; varying vec2 vP;${RUIS}`).replace("#include <map_fragment>", `
vec2 hf = vec2(${(g.b / 2).toFixed(2)}, ${(g.d / 2).toFixed(2)}); vec2 dq = abs(vP) - hf; float rd = max(dq.x, dq.y);
vec4 mt = texture2D(map, ${rond ? "vP / 11. + .5" : `vW / ${tegel.toFixed(2)}`}); diffuseColor *= mt;
float vlek = ruis2(vW * .22) * .6 + ruis2(vW * .9) * .4;
${soort === "gras" ? "diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.86, .94, .84), diffuseColor.rgb * vec3(1.16, 1.08, .92), smoothstep(.25, .75, vlek)); diffuseColor.rgb *= .94 + .1 * step(.5, fract((vW.x + vW.y) * .09));" : soort === "water" ? "" : "diffuseColor.rgb *= .87 + .26 * vlek;"}
${band ? "float kr = rd + .34; if (kr > 0.) { float lg = fract((dq.x > dq.y ? vP.y : vP.x) / .95); diffuseColor.rgb = mix(vec3(.62, .56, .48), vec3(.47, .42, .37), smoothstep(.45, .5, abs(lg - .5))) * (.9 + .2 * vlek); diffuseColor.rgb *= 1. - .35 * (1. - smoothstep(0., .05, kr)); } diffuseColor.a *= 1. - smoothstep(-.02, .02, rd); if (rd > 0.) { diffuseColor = vec4(.16, .11, .08, .42 * (1. - smoothstep(0., .35, rd))); }" : ""}
${zacht ? "float rr = rd + (ruis2(vW * 2.2) - .5) * .5 + (ruis2(vW * 7.) - .5) * .2; diffuseColor.rgb *= 1. - .22 * smoothstep(-.9, -.2, rr); diffuseColor.a *= 1. - smoothstep(-.08, .1, rr);" : ""}
${rond ? "" : soort === "water" ? `float g1 = ruis2(vW * vec2(.9, .5) + vec2(uTijd * .22, uTijd * .5)), g2 = ruis2(vW * vec2(1.7, 1.1) - vec2(uTijd * .3, uTijd * .25)); diffuseColor.rgb *= .88 + .24 * g1; float g3 = abs(ruis2(vW * vec2(.8, 1.5) + vec2(uTijd * .3, -uTijd * .4)) - ruis2(vW * vec2(1.3, .8) - vec2(uTijd * .25, uTijd * .2) + 7.)); float dun = 1. - smoothstep(.05, .35, fwidth(vW.x)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .84, .78), (1. - smoothstep(.0, .035, g3)) * smoothstep(.52, .8, g2) * (.15 + .5 * dun)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .5, .43), smoothstep(-.6, -.55, rd)); diffuseColor.rgb *= 1. - .5 * smoothstep(-1.5, -.6, rd) * (1. - step(-.6, rd)); diffuseColor.a = 1. - smoothstep(-.02, .02, rd);` : ""}
if (uSneeuw > .5) { float fl = ruis2(vW * .55 + 40.) * .6 + mix(ruis2(vW * 2.3), .5, smoothstep(.1, .4, fwidth(vW.x))) * .4; vec3 wit = mix(vec3(.8, .86, .95), vec3(.95, .96, .98), smoothstep(.2, .8, fl)); ${soort === "water" ? "if (rd < -.6) { float ba = abs(ruis2(vW * .8 + 9.) - ruis2(vW * vec2(1.1, .7) + 3.)); diffuseColor.rgb = mix(mix(vec3(.56, .73, .83), vec3(.74, .86, .92), fl), vec3(.93, .97, 1.), (1. - smoothstep(0., .03, ba)) * .7); diffuseColor.rgb = mix(diffuseColor.rgb, wit, smoothstep(-1.7, -.8, rd + fl * .7)); } else diffuseColor.rgb = wit;" : `float dek = ${{ gras: ".96", aarde: ".9", straat: "smoothstep(.34, .62, fl) * .8", brug: ".8", ster: "smoothstep(.42, .66, fl) * .75" }[soort] || "smoothstep(.36, .62, fl) * .72 + .1"}; dek = mix(dek, max(dek, .62), smoothstep(.05, .22, fwidth(vW.x))); fl = mix(fl, .5, smoothstep(.2, .8, fwidth(vW.x))); ${band ? "if (rd < 0.) " : ""}diffuseColor.rgb = mix(diffuseColor.rgb, wit, dek);`} }`);
  };
  m.customProgramCacheKey = () => `grond${soort}${g.b}x${g.d}`;
  return m;
}
export const TAFEL = (x, p) => { x.fillStyle = "#a9774a"; x.fillRect(0, 0, p, p); const n = 5; for (let i = 0; i < n; i++) { x.fillStyle = ["#a97849", "#b38252", "#a06f42", "#ae7d4e", "#a57446"][i]; x.fillRect(0, (i * p) / n, p, p / n); for (let j = 0; j < 26; j++) { x.strokeStyle = j % 3 ? "#94663b" : "#bf8f5f"; x.globalAlpha = 0.35; x.lineWidth = 1 + Math.random() * 2.5; const y = ((i + Math.random()) * p) / n, a = Math.random() * 5; x.beginPath(); for (let k = 0; k <= p; k += 16) x.lineTo(k, y + Math.sin((k / p) * Math.PI * 2) * a); x.stroke(); } x.globalAlpha = 1; x.fillStyle = "#6e4826"; x.fillRect(0, (i * p) / n - 2, p, 4); } };

// De lens: boven- en onderaan een zachte waas, zodat het dorp een miniatuur wordt. Alleen als het toestel dat aankan.
export class Lens {
  constructor(r) {
    this.r = r; this.doel = null; this.sc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.u = { t: { value: null }, d: { value: new THREE.Vector2() }, m: { value: 0 }, k: { value: 1 } };
    const mat = new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: `uniform sampler2D t; uniform vec2 d; uniform float m, k; varying vec2 v;
void main(){ float a = v.y - m; float w = smoothstep(.2, .62, abs(a)) * k; vec3 c = texture2D(t, v).rgb;
if (w > .02) { float R = w * .0125; vec3 s = c; float n = 1.; float h = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.28; for (int i = 1; i < 14; i++) { float f = sqrt(float(i) / 13.) * R, o = float(i) * 2.39996 + h * .25; vec3 q = texture2D(t, v + vec2(cos(o) * f * d.y / d.x, sin(o) * f)).rgb; float g = 1. + dot(q, vec3(.35)); s += q * g; n += g; } c = s / n; }
gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    this.sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); this.sc.children[0].frustumCulled = false;
  }
  maat(b, h) { this.doel?.dispose(); this.doel = new THREE.WebGLRenderTarget(b, h, { type: THREE.HalfFloatType, samples: 4 }); this.u.t.value = this.doel.texture; this.u.d.value.set(b, h); }
  teken(sc, cam, midden, kracht) { this.u.m.value = midden; this.u.k.value = kracht; this.r.setRenderTarget(this.doel); this.r.render(sc, cam); this.info = { ...this.r.info.render }; this.r.setRenderTarget(null); this.r.render(this.sc, this.cam); }
}
