// Procedureel modelleren: lofts, vleugelprofielen, draaivormen, pantserplaten en het gedeelde rompmateriaal.
import { THREE, G, mat, pass, RT, draw, depthMat, depthMatI, addCaster, scene, fxScene, hooks, targets, size, cam } from '../engine/gfx.js';
import { NOISE } from '../engine/glsl.js';
const V = THREE.Vector3;
export class Kit {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.m = []; this.i = []; this.st = [new THREE.Matrix4()]; this.col = [.8, .8, .8]; this.mt = [0, .5, 0]; }
  mat(col, metal = 0, rough = .5, em = 0) { this.col = col; this.mt = [metal, rough, em]; return this; }
  get M() { return this.st[this.st.length - 1]; }
  push(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { const m = new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V(sx, sy, sz)); this.st.push(this.M.clone().multiply(m)); return this; }
  pop() { this.st.pop(); return this; }
  at(x, y, z, rx, ry, rz, s, f) { this.push(x, y, z, rx, ry, rz, s); f(this); return this.pop(); }
  mirror(f) { f(this, 1); this.push(0, 0, 0, 0, 0, 0, -1, 1, 1); f(this, -1); return this.pop(); }
  grid(P, UV, nu, nv, { closed = false, flip = false, colF, N } = {}) { // P[v][u]
    const b = this.p.length / 3, M = this.M, nm = new THREE.Matrix3().getNormalMatrix(M), det = M.determinant() < 0, a = new V(), d = new V(), t = new V(); const fl = flip !== det;
    for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { const q = P[v][u]; let n;
      if (N) n = N[v][u].clone(); else { const u0 = closed ? P[v][(u - 1 + nu) % nu] : P[v][Math.max(0, u - 1)], u1 = closed ? P[v][(u + 1) % nu] : P[v][Math.min(nu, u + 1)], v0 = P[Math.max(0, v - 1)][u], v1 = P[Math.min(nv, v + 1)][u]; n = new V().crossVectors(a.subVectors(u1, u0), d.subVectors(v1, v0)); if (n.lengthSq() < 1e-14) { n.subVectors(q, P[v][(u + (nu >> 1)) % nu]); } if (flip) n.negate(); }
      n.normalize(); t.copy(q).applyMatrix4(M); n.applyMatrix3(nm).normalize(); this.p.push(t.x, t.y, t.z); this.n.push(n.x, n.y, n.z); const w = UV ? UV[v][u] : [q.x, q.z]; this.u.push(w[0], w[1]); const c = colF ? colF(u / nu, v / nv, q) : null; this.c.push(...(c || this.col)); this.m.push(...this.mt); }
    for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const k = b + v * (nu + 1) + u, l = k + nu + 1; fl ? this.i.push(k, l, k + 1, k + 1, l, l + 1) : this.i.push(k, k + 1, l, k + 1, l + 1, l); } return this;
  }
  // secs: {z,x,y,w,h,e,eb,col,mt}; gladde interpolatie langs z; kleur per segment
  loft(secs, { n = 28, sub = 5, caps = true, open = 0 } = {}) {
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), K = ['z', 'x', 'y', 'w', 'h', 'e', 'eb'], S = secs.map(s => ({ x: 0, y: 0, e: 2, eb: s.e ?? 2, ...s }));
    const at = (i, t) => { const g = k => S[Math.min(S.length - 1, Math.max(0, k))], o = {}; for (const k of K) { o[k] = S[i].lin || k === 'z' ? S[i][k] + (g(i + 1)[k] - S[i][k]) * t : cr(g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k], t); } o.w = Math.max(.001, o.w); o.h = Math.max(.001, o.h); return o; };
    const ring = s => { const r = []; for (let j = 0; j <= n; j++) { const a = (open + (1 - 2 * open) * j / n) * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), q = Math.sin(a), e = 2 / (q > 0 ? s.e : s.eb); r.push(new V(s.x + Math.sign(c) * Math.abs(c) ** e * s.w, s.y + Math.sign(q) * Math.abs(q) ** e * s.h, s.z)); } return r; };
    const c0 = this.col, m0 = this.mt;
    for (let i = 0; i < S.length - 1; i++) { const k = S[i].sub || sub, P = [], U = [], ss = []; for (let v = -1; v <= k + 1; v++) { const f = i + v / k; const ii = Math.min(S.length - 2, Math.max(0, Math.floor(f + 1e-9))); ss.push(at(ii, Math.min(1, Math.max(0, f - ii)))); }
      const R = ss.map(ring), N = []; for (let v = 1; v <= k + 1; v++) { const rN = []; for (let j = 0; j <= n; j++) { const a = open ? R[v][Math.min(n, j + 1)] : R[v][(j + 1) % n || (j + 1 > n ? 1 : n)], b = open ? R[v][Math.max(0, j - 1)] : R[v][(j - 1 + n) % n]; const du = new V().subVectors(a, b), dv = new V().subVectors(R[v + 1][j], R[v - 1][j]); let q = new V().crossVectors(dv, du); if (q.lengthSq() < 1e-12) q.set(0, 0, i ? 1 : -1); if (secs[secs.length - 1].z > secs[0].z) q.negate(); rN.push(q.normalize()); } N.push(rN); P.push(R[v]); const s = ss[v], per = (s.w + s.h) * Math.PI; U.push(R[v].map((_, j) => [j / n * Math.max(per, (S[i].w + S[i].h) * 3), s.z])); }
      if (S[i].col) { this.col = S[i].col; this.mt = S[i].mt || m0; } this.grid(P, U, n, k, { N, flip: secs[secs.length - 1].z < secs[0].z }); }
    this.col = c0; this.mt = m0; if (caps && !open) { this.cap(ring(at(0, 0)), secs[secs.length - 1].z > secs[0].z ? -1 : 1); this.cap(ring(at(S.length - 2, 1)), secs[secs.length - 1].z > secs[0].z ? 1 : -1); } return this;
  }
  cap(r, s) { const c = new V(); r.forEach(q => c.add(q)); c.multiplyScalar(1 / r.length); const nn = new V(0, 0, s), P = [r.map(() => c), r], N = P.map(l => l.map(() => nn.clone())); return this.grid(P, null, r.length - 1, 1, { N, flip: s > 0 }); }
  // st: {x,y,z,c,t,tw,col}; x=spanwijdte, z=voorrand, c=koorde
  wing(st, { sub = 1, tip = true, ax = 0 } = {}) {
    const F = [], m = 11; for (let i = 0; i <= m; i++) { const s = (1 - Math.cos(Math.PI * i / m)) / 2; F.push([s, 1]); } const prof = []; const th = s => 5 * (.2969 * Math.sqrt(s) - .126 * s - .3516 * s * s + .2843 * s ** 3 - .1036 * s ** 4); for (let i = m; i >= 0; i--) prof.push([F[i][0], th(F[i][0]), 1]); for (let i = 1; i <= m; i++) prof.push([F[i][0], -th(F[i][0]) * .7, -1]); const nu = prof.length - 1;
    const sec = s => prof.map(([c, t]) => { const h = t * s.t * s.c, a = s.tw || 0, dz = c * s.c; return ax ? new V(s.x + h, s.y, s.z + dz) : new V(s.x, s.y + h - dz * Math.sin(a), s.z + dz * Math.cos(a)); });
    const c0 = this.col; for (let i = 0; i < st.length - 1; i++) { const P = [], U = []; for (let v = 0; v <= sub; v++) { const t = v / sub, o = {}; for (const k of ['x', 'y', 'z', 'c', 't', 'tw']) o[k] = (st[i][k] || 0) * (1 - t) + (st[i + 1][k] || 0) * t; const r = sec(o); P.push(r); U.push(r.map(q => [ax ? q.y : q.x, q.z])); } if (st[i].col) this.col = st[i].col; this.grid(P, U, nu, sub, { flip: !ax }); }
    if (tip) { const s = st[st.length - 1], r = sec(s), k = r.length, P = [[], []], h = (k - 1) / 2; for (let i = 0; i <= h; i++) { P[0].push(r[i]); P[1].push(r[k - 1 - i]); } const nn = ax ? new V(0, 1, 0) : new V(1, 0, 0); this.grid(P, null, h, 1, { N: P.map(l => l.map(() => nn.clone())), flip: !ax }); } this.col = c0; return this;
  }
  lathe(pr, n = 24, { ax = 'y', a0 = 0, a1 = Math.PI * 2, sharp = true } = {}) { // pr: [r, h, col?]
    const c0 = this.col, m0 = this.mt, mk = ([r, h], j) => { const a = a0 + (a1 - a0) * j / n, x = Math.cos(a) * r, z = Math.sin(a) * r; return ax === 'y' ? new V(x, h, z) : new V(x, z, h); };
    for (let i = 0; i < pr.length - 1; i++) { const A = pr[i], B = pr[i + 1]; if (A[2]) this.col = A[2]; if (A[3]) this.mt = A[3]; const P = [[], []], U = [[], []], N = [[], []], dr = B[0] - A[0], dh = B[1] - A[1], l = Math.hypot(dr, dh) || 1; for (let j = 0; j <= n; j++) { const a = a0 + (a1 - a0) * j / n; P[0].push(mk(A, j)); P[1].push(mk(B, j)); const w = (a - a0) * Math.max(A[0], B[0]); U[0].push([w, A[1] + A[0]]); U[1].push([w, B[1] + B[0]]); const nr = dh / l, nh = -dr / l, x = Math.cos(a) * nr, z = Math.sin(a) * nr, q = ax === 'y' ? new V(x, nh, z) : new V(x, z, nh); if (ax !== 'y') { } N[0].push(q); N[1].push(q.clone()); } this.grid(P, U, n, 1, { N, flip: ax === 'y' }); }
    this.col = c0; this.mt = m0; return this;
  }
  box(w, h, d, b = 0) { // doos met schuine kanten
    const x = w / 2, y = h / 2, z = d / 2, F = (o, u, v, n, su, sv) => { const P = [[], []], U = [[], []]; for (const j of [0, 1]) for (const i of [0, 1]) { P[j].push(new V().copy(o).addScaledVector(u, (i * 2 - 1) * su).addScaledVector(v, (j * 2 - 1) * sv)); U[j].push([(i * 2 - 1) * su + o.x * .37, (j * 2 - 1) * sv + o.z * .37]); } this.grid(P, U, 1, 1, { N: P.map(l => l.map(() => n.clone())), flip: new V().crossVectors(u, v).dot(n) < 0 }); };
    const X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1);
    for (const s of [1, -1]) { F(new V(s * x, 0, 0), Z, Y, X.clone().multiplyScalar(s), z - b, y - b); F(new V(0, s * y, 0), X, Z, Y.clone().multiplyScalar(s), x - b, z - b); F(new V(0, 0, s * z), X, Y, Z.clone().multiplyScalar(s), x - b, y - b); }
    if (b > 0) { const q = b / 2, r = b * Math.SQRT2 / 2; for (const s of [1, -1]) for (const t of [1, -1]) { const D = (a, c) => a.clone().multiplyScalar(s).addScaledVector(c, t).normalize(); const E = (a, c) => a.clone().multiplyScalar(s).addScaledVector(c, -t).normalize(); F(new V(s * (x - q), t * (y - q), 0), Z, E(X, Y), D(X, Y), z - b, r); F(new V(s * (x - q), 0, t * (z - q)), Y, E(X, Z), D(X, Z), y - b, r); F(new V(0, s * (y - q), t * (z - q)), X, E(Y, Z), D(Y, Z), x - b, r); } } return this;
  }
  tube(pts, r, n = 8, { rad } = {}) { const C = new THREE.CatmullRomCurve3(pts.map(p => new V(...p))), k = Math.max(2, (pts.length - 1) * 6), P = [], U = [], N = [], T = new V(), A = new V(), B = new V(); for (let i = 0; i <= k; i++) { const t = i / k, c = C.getPoint(t); C.getTangent(t, T); A.set(0, 1, 0); if (Math.abs(T.y) > .95) A.set(1, 0, 0); B.crossVectors(T, A).normalize(); A.crossVectors(B, T).normalize(); const q = rad ? rad(t) * r : r, a = [], b = [], u = []; for (let j = 0; j <= n; j++) { const g = j / n * Math.PI * 2, d = new V().addScaledVector(A, Math.sin(g)).addScaledVector(B, Math.cos(g)); a.push(c.clone().addScaledVector(d, q)); b.push(d); u.push([g * r, t * 10]); } P.push(a); N.push(b); U.push(u); } return this.grid(P, U, n, k, { N, flip: true }); }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(this.m, 3)); g.setIndex(this.i); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
}
// --- rompmateriaal ---
let tHull; const HU = { uHl: { value: null } };
export function initHull() {
  tHull = RT(1024, 1024, { type: THREE.UnsignedByteType, mips: true, wrap: THREE.RepeatWrapping, aniso: 8 });
  const m = pass(NOISE + `float vp(vec2 p,float m){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(a,b) h21(mod(i+vec2(a,b),m)+m*13.)
return mix(mix(H(0,0),H(1,0),f.x),mix(H(0,1),H(1,1),f.x),f.y);}
float fb(vec2 u,float m,int n){float a=.5,r=0.;for(int i=0;i<n;i++){r+=a*vp(u*m,m);m*=2.;a*=.5;}return r;}
vec3 pan(vec2 u){u=fract(u);float R=8.;float row=floor(u.y*R);float n=3.+floor(h21(vec2(row,3.))*4.);float x=u.x*n+h21(vec2(row,7.));float c=mod(floor(x),n);vec2 f=vec2(fract(x),fract(u.y*R));vec2 s=vec2(8./n,8./R);float id=h21(vec2(c,row)+11.);
if(id>.55){float k=id>.78?.5:.35;if(f.x<k){f.x/=k;s.x*=k;id=fract(id*7.3);}else{f.x=(f.x-k)/(1.-k);s.x*=1.-k;id=fract(id*13.7);}if(id>.6&&s.y>.6){f.y*=2.;id=fract(id*5.1+floor(f.y)*.37);f.y=fract(f.y);s.y*=.5;}}
vec2 q=f*s,e=min(q,s-q);float d=min(e.x,e.y);float ln=smoothstep(.022,.006,d);float rv=0.;if(d<.09){float a=e.x<e.y?q.y:q.x;vec2 g=vec2(fract(a/.11)-.5,(d-.055)/.11);rv=smoothstep(.17,.1,length(g));}
float ht=0.;if(id>.9){vec2 k=abs(f-.5);float b=max(k.x,k.y);ht=smoothstep(.34,.33,b)-smoothstep(.31,.30,b);}return vec3(-ln+rv*.35-ht*.6,id,ln);}
float hh(vec2 u){return pan(u).x+(fb(u,40.,3)-.5)*.10+(fb(u,5.,3)-.5)*.35;}
void main(){float e=1./1024.;vec3 p=pan(vUv);vec2 d=vec2(hh(vUv+vec2(e,0))-hh(vUv-vec2(e,0)),hh(vUv+vec2(0,e))-hh(vUv-vec2(0,e)))*.85;vec3 n=normalize(vec3(-d,1.));float g=fb(vUv,6.,6);float st=fb(vec2(vUv.x,vUv.y*.25+.3)*1.,24.,4);o=vec4(n.xy*.5+.5,clamp(g*.65+st*.45-.05,0.,1.),clamp(p.y*.6+.4-p.z*.4,0.,1.));}`);
  draw(m, tHull); m.dispose(); HU.uHl.value = tHull.texture;
}
export function hullMat({ inst = false, wear = .5, scale = 1 / 8, bump = 1, side = THREE.FrontSide, sway = false, liv = null, lv = null, cut = false } = {}) {
  return mat({ side, uniforms: { ...HU, uHit: 0, uDmg: 0, uGlow: new THREE.Vector3(), uWear: wear, uSc: scale, uBp: bump, uEm: 1, uClip: new THREE.Vector2(), ...(liv ? { tLiv: { value: liv }, uLv: { value: lv } } : {}) }, defines: { INST: inst ? 1 : 0, SWAY: sway ? 1 : 0, LIV: liv ? 1 : 0, CUT: cut ? 1 : 0 },
    vs: /* glsl */`in vec3 position,normal,aCol,aMat;in vec2 uv;
#if INST
in mat4 instanceMatrix;in vec4 iCol;
#endif
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform float uTime;out vec3 vP,vN,vC,vM;out vec2 vU;out vec3 vL,vO;
void main(){vO=normal;mat4 M=modelMatrix;vC=aCol;
#if INST
M=M*instanceMatrix;if(aCol.r<0.)vC=iCol.rgb*(-aCol.r);
#endif
vec4 w=M*vec4(position,1.);
#if SWAY
w.y+=sin(uTime*.9+w.x*.05)*.5;
#endif
vP=w.xyz;vL=position;mat3 K=mat3(M);vN=K*normal/max(vec3(dot(K[0],K[0]),dot(K[1],K[1]),dot(K[2],K[2])).x,1e-6);vM=aMat;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fs: /* glsl */`in vec3 vP,vN,vC,vM,vL,vO;in vec2 vU;out vec4 o;uniform sampler2D uHl;uniform float uHit,uDmg,uWear,uSc,uBp,uEm;uniform vec3 uGlow;uniform vec2 uClip;
#if LIV
uniform sampler2D tLiv;uniform vec4 uLv;
vec4 liv(){vec3 a=normalize(vO);float t=smoothstep(.42,.6,abs(a.y)),e=smoothstep(.985,.93,abs(a.z));vec2 p=vec2(.5+vL.x*(a.y<0.?-1.:1.)*uLv.x,min((vL.z-uLv.y)*uLv.x,.732)),q=vec2((a.x<0.?vL.z-uLv.y:uLv.z-vL.z)*uLv.x,(a.x<0.?.735:.867)+clamp((uLv.w-vL.y)*uLv.x,0.,.129));vec4 c=mix(texture(tLiv,q),texture(tLiv,p),t);return c*e;}
#endif
void main(){float rand=0.;
 if(uClip.x!=0.){float q=vL.x*uClip.x-uClip.y+(vn(vL.zy*vec2(3.1,2.))-.5)*.7+(vn(vL.zy*11.)-.5)*.2;if(q>0.)discard;rand=smoothstep(-.55,0.,q);}
#if CUT
 {float cz=(vL.z+1.85)/1.25;if(abs(cz)<1.&&abs(vL.x)<.475*sqrt(1.-cz*cz)&&vL.y>.55&&vL.y<1.14)discard;}
#endif
 vec3 V=normalize(uCam-vP);vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 g=n;float L=distance(uCam,vP);
 vec4 h=texture(uHl,vU*uSc);vec4 h2=texture(uHl,vU.yx*uSc*.23+.4);vec3 dx=dFdx(vP),dy=dFdy(vP);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 T=dx*uy.y-dy*ux.y,B=dy*ux.x-dx*uy.x;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec2 b=(h.xy*2.-1.)*uBp;n=normalize(n+(T*iv*b.x+B*iv*b.y));
 float wr=uWear;float gr=smoothstep(.42,.85,h.z*.6+h2.z*.5);vec3 al=vC*mix(1.,.72+.42*h.w,wr);al*=1.-gr*.45*wr;float met=vM.x,ro=vM.y;ro=clamp(ro+(h.z-.45)*.35*wr+gr*.18*wr,.06,1.);
 float ed=smoothstep(.72,.95,h.z+h2.z*.35)*wr;al=mix(al,vec3(.34,.33,.31),ed*.35*(1.-met));met=mix(met,.85,ed*.35);
#if LIV
 {vec4 q=liv();float a=min(q.a,1.);vec3 k=pow(q.rgb/max(a,1e-3),vec3(2.2));al=mix(al,k,a);float dk=a*(1.-sat(dot(k,vec3(1.4))));ro=mix(ro,.72,dk*.7);met*=1.-dk*.7;}
#endif
 if(uDmg>0.){float k=smoothstep(1.-uDmg*.9,1.25-uDmg*.9,h2.z*.8+h.z*.5);al*=1.-.85*k;ro=mix(ro,.95,k);met*=1.-.6*k;}
 if(uWet>.5){ro*=.45;al*=.75;}
 float ao=mix(1.,.55+.45*smoothstep(-.6,.5,n.y),.6);vec3 c=pbr(vP,n,V,al,met,ro,ao,sunVis(vP,g));c+=vC*vM.z*uEm*step(.001,vM.z);
 if(uDmg>.3){float k=smoothstep(.80,.92,h2.z*.75+h.z*.4);c+=vec3(3.,.6,.08)*k*(uDmg-.3)*(1.+.4*sin(uTime*9.+vP.x));}
 c+=uGlow*pow(1.-max(dot(n,V),0.),2.);if(rand>0.){float k=.6+.4*sin(uTime*13.+vL.z*4.);c=mix(c,vec3(.012),rand*.85)+vec3(7.,1.5,.15)*rand*rand*rand*k*smoothstep(.35,.75,h.z*.6+h2.z*.5);}c=mix(c,vec3(9.,7.,5.),uHit);o=vec4(c,1.);}` });
}
const GU = { tDp: { value: null }, uPx: { value: new THREE.Vector2() }, uIVP: { value: cam.iVP } };
export function glassMat() { return mat({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, uniforms: { ...HU, ...GU }, vs: `in vec3 position,normal;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vP,vN,vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vL=position;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fs: `in vec3 vP,vN,vL;out vec4 o;uniform sampler2D tDp,uHl;uniform vec2 uPx;uniform mat4 uIVP;void main(){vec2 uv=gl_FragCoord.xy*uPx;float z=texture(tDp,uv).r;vec4 q=uIVP*vec4(uv*2.-1.,z*2.-1.,1.);if(z<1.&&distance(q.xyz/q.w,uCam)<distance(vP,uCam)-.02)discard;
  vec3 V=normalize(uCam-vP),n=normalize(vN);float nv=max(dot(n,V),0.);float f=.045+.955*pow(1.-nv,4.6);vec3 R=reflect(-V,n);float v=sunVis(vP,n);vec4 s=texture(uHl,vL.zy*.31+vL.x*.2);float vuil=smoothstep(.5,.95,s.z);vec3 c=envL(R,.015)*f;vec3 H=normalize(V+uSunDir);float nh=max(dot(n,H),0.);c+=uSunCol*v*(pow(nh,1800.)*26.+pow(nh,60.)*.035*(.4+vuil));c+=(irr(n)+uSunCol*v*.12)*vuil*.02;float rnd2=smoothstep(.62,.55,vL.y);o=vec4(c*(1.-rnd2),(1.-f)*mix(.80,.70,1.-nv)*(1.-vuil*.06));}` }); }
const ruiten = []; const inBeeld = o => { let q = o; while (q.parent) { if (!q.visible) return 0; q = q.parent; } return q === scene ? (q.visible ? 1 : 0) : -1; };
export function ruit(anker, geo) { const m = new THREE.Mesh(geo, glassMat()); m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 0; m.visible = false; fxScene.add(m); ruiten.push({ m, anker }); return m; }
hooks.pre.push(() => { GU.tDp.value = targets.B.depthTexture; GU.uPx.value.set(1 / size.w, 1 / size.h); for (let i = ruiten.length - 1; i >= 0; i--) { const r = ruiten[i], z = inBeeld(r.anker); if (z < 0) { fxScene.remove(r.m); r.m.material.dispose(); ruiten.splice(i, 1); continue; } r.m.visible = z > 0; r.m.matrixWorld.copy(r.anker.matrixWorld); } });
export function mesh(geo, m, { cast = true, far = true } = {}) { const o = new THREE.Mesh(geo, m); if (cast) addCaster(o, depthMat(), far); return o; }
export function imesh(geo, m, n, { cast = true } = {}) { const o = new THREE.InstancedMesh(geo, m, n); geo.setAttribute('iCol', new THREE.InstancedBufferAttribute(new Float32Array(n * 4).fill(1), 4)); if (cast) addCaster(o, depthMatI(), true); return o; }
