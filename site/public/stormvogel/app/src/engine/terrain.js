// Terrein: geërodeerde hoogtekaart, CDLOD-quadtree, triplanaire materialen en vooraf berekende bergschaduw.
import { THREE, G, RT, pass, mat, draw, scene, R, camera } from './gfx.js';
import * as gfx from './gfx.js';
import { NOISE } from './glsl.js';
export const WS = 10240, N = 2048; export let H = null; let flow = null, tH, tN, tSh, tDet, mesh, mt, inst, mSh, forestTex;
export let forest = null; export const FN = 512;
const MAXI = 900; let mm = []; // min/max per quadtree-niveau
export const BIO = { uRkA: { value: new THREE.Vector3() }, uRkB: { value: new THREE.Vector3() }, uGrA: { value: new THREE.Vector3() }, uGrB: { value: new THREE.Vector3() }, uSnd: { value: new THREE.Vector3() }, uSnow: { value: 9999 }, uStr: { value: new THREE.Vector4(.05, .5, 0, 0) }, uLava: { value: new THREE.Vector4() }, uDet: { value: null }, uFor: { value: null }, uFoC: { value: new THREE.Vector3(.02, .05, .02) }, uDry: { value: 0 } };

export const ROCK = /* glsl */`uniform vec3 uRkA,uRkB,uGrA,uGrB,uSnd,uFoC;uniform float uSnow,uDry;uniform vec4 uStr,uLava;uniform highp sampler2DArray uDet;uniform sampler2D uFor;
vec4 dt(vec2 uv,float l){return texture(uDet,vec3(uv,l));}
void triRock(vec3 p,vec3 n,float s,out float h,out vec3 dn,out float var){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec4 a=dt(p.zy*s,0.),b=dt(p.xz*s,0.),c=dt(p.xy*s,0.);h=a.x*w.x+b.x*w.y+c.x*w.z;var=a.w*w.x+b.w*w.y+c.w*w.z;vec2 A=a.yz*2.-1.,B=b.yz*2.-1.,C=c.yz*2.-1.;dn=vec3(0.,A.y,A.x)*w.x+vec3(B.x,0.,B.y)*w.y+vec3(C.x,C.y,0.)*w.z;}
void rockSurf(vec3 p,inout vec3 n,float L,out vec3 al,out float ro,out float h){float h1,h2,h3,v1,v2,v3;vec3 d1,d2,d3;float f=exp(-L/420.),f2=exp(-L/3200.);triRock(p,n,1./13.,h1,d1,v1);triRock(p.zyx,n.zyx,1./61.,h2,d2,v2);triRock(p,n,1./290.,h3,d3,v3);d2=d2.zyx;
 h=h2*.6+h1*.25*f+h3*.15;float y=p.y+(h3-.5)*46.*uStr.y+(h2-.5)*9.;float st=vn(vec2(y*uStr.x,3.))*.6+vn(vec2(y*uStr.x*3.7,9.))*.4;al=mix(uRkA,uRkB,smoothstep(.25,.75,st));
 float fl=smoothstep(.10,.03,abs(fract(y*uStr.w)-.5))*uStr.z;al*=1.-.6*fl;al*=.62+.75*h2;al*=mix(1.,.55+.9*h1,f*.8);al*=.8+.4*v3;
 n=normalize(n+d2*(.75*f2+.15)+d1*.8*f+d3*.35);ro=.82+.12*v1;}
`;
const FSH = /* glsl */`in vec3 vP;out vec4 o;uniform sampler2D uNm;
void main(){vec3 V=uCam-vP;float L=length(V);V/=L;vec2 uv=vP.xz/WS+.5;vec4 nm=texture(uNm,uv);vec3 n;n.xz=nm.xy*2.-1.;n.y=sqrt(max(1.-dot(n.xz,n.xz),.02));n=normalize(n);vec3 gn=n;float ao=nm.z,fl=nm.w;
 float f=exp(-L/500.),f2=exp(-L/3000.);vec3 al;float ro,h;vec3 rn=n;rockSurf(vP,rn,L,al,ro,h);
 float m1=fbm2(vP.xz*.013),m2=vn(vP.xz*.11);vec4 g1=dt(vP.xz/6.3,1.),g2=dt(vP.zx/47.,1.);
 float hn=(h-.5);float sl=1.-gn.y;float veg=smoothstep(.36,.17,sl+hn*.22-fl*.06);
 vec3 gr=mix(uGrA,uGrB,smoothstep(.3,.72,m1*.75+m2*.25-fl*.35+uDry*(vP.y*.0016)));gr*=mix(1.,.45+1.1*g1.x,.8*f)*(.6+.8*g2.x);gr=mix(gr,gr*vec3(.72,.86,.62),fl*.6);
 vec3 dirt=mix(uRkA,uRkB,.3)*vec3(.6,.5,.4);gr=mix(dirt*(.5+g1.x),gr,smoothstep(.3,.62,veg*.8+g2.x*.35));
 float fo=texture(uFor,uv).r;vec3 fc=uFoC*(.45+1.3*vn(vP.xz*.19))*(.6+.8*m2);gr=mix(gr,fc,fo*.85*(1.-.35*f));
 vec3 gnn=normalize(gn+vec3(g1.y*2.-1.,0.,g1.z*2.-1.)*.55*f+vec3(g2.z*2.-1.,0.,g2.y*2.-1.)*.4*f2+vec3(vn(vP.xz*.19+.7)-.5,0.,vn(vP.zx*.19)-.5)*fo*1.1*f2);
 al=mix(al,gr,veg);n=normalize(mix(rn,gnn,veg));ro=mix(ro,.9,veg);
 vec4 s1=dt(vP.xz/4.1,2.);float sd=smoothstep(7.5,2.5,vP.y+m2*4.-2.)*smoothstep(.34,.14,sl+hn*.1);vec3 sc=uSnd*(.72+.5*s1.x)*(.85+.3*m2);al=mix(al,sc,sd);n=normalize(mix(n,normalize(gn+vec3(s1.y*2.-1.,0.,s1.z*2.-1.)*.45*f),sd));
 float sn=smoothstep(-60.,90.,vP.y-uSnow+(m1-.5)*260.+hn*60.+gn.z*60.)*smoothstep(.52,.30,sl+hn*.25);if(sn>0.){vec4 w=dt(vP.xz/11.,3.);al=mix(al,vec3(.80,.85,.92)*(.9+.12*w.x),sn);n=normalize(mix(n,normalize(gn+vec3(w.y*2.-1.,0.,w.z*2.-1.)*.35*f2+vec3(g2.y*2.-1.,0.,g2.z*2.-1.)*.12),sn*.92));ro=mix(ro,.55,sn);}
 float wt=smoothstep(2.6,.3,vP.y+m2*1.2)*step(-3.,vP.y);wt=max(wt,uWet*.75);al*=1.-.5*wt;ro=mix(ro,.28,wt*.75);
 vec3 em=vec3(0.);
 if(uLava.w>0.){vec2 q=vP.xz-uLava.xy;float d=length(q);float a=atan(q.y,q.x);float dr=a-.85-.25*sin(d/420.);dr=atan(sin(dr),cos(dr));float ch=abs(dr)*d;float cr=vn(vP.xz*.045+vec2(uTime*.05,0.))*.6+vn(vP.xz*.16-uTime*.03)*.4;float k=smoothstep(66.,16.,ch+cr*42.)*step(90.,d)*smoothstep(2900.,2500.,d);k=max(k,smoothstep(235.,190.,d));
  float hot=k*smoothstep(.62,.30,cr);al=mix(al,vec3(.018,.015,.014),k);em=vec3(9.,1.7,.16)*hot*hot*uLava.w+vec3(1.4,.16,.02)*k*.35;float gl=smoothstep(330.,20.,ch)*smoothstep(3000.,2300.,d);em+=al*vec3(3.,.7,.12)*gl*.7*uLava.w;}
 ao*=mix(1.,.55+.6*h,(1.-veg)*.8);vec3 c=pbr(vP+gn*.3,n,V,al,0.,ro,ao,sunVis(vP,gn))+em;
 c+=al*uSunCol*max(-uSunDir.y*0.+dot(gn*vec3(-1.,1.,-1.),uSunDir),0.)*.035*ao;o=vec4(c,1.);}`;

export async function load(url, bio, sunDir, prog = () => {}) {
  const blob = await fetch(url).then(r => { if (!r.ok) throw new Error('kaart ' + r.status); return r.blob(); }); prog(.3);
  const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); const cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(bmp, 0, 0); const d = cx.getImageData(0, 0, N, N).data; bmp.close?.(); prog(.5);
  H = H || new Float32Array(N * N); const half = new Uint16Array(N * N), fl = new Uint8Array(N * N), th = THREE.DataUtils.toHalfFloat, lut = new Map();
  for (let i = 0; i < N * N; i++) { const v = d[i * 4] * 256 + d[i * 4 + 1]; H[i] = v / 10 - 60; let h = lut.get(v); if (h === undefined) lut.set(v, h = th(v / 10 - 60)); half[i] = h; fl[i] = d[i * 4 + 2]; } flow = fl; prog(.6);
  if (!tH) { tH = new THREE.DataTexture(half, N, N, THREE.RedFormat, THREE.HalfFloatType); tH.minFilter = tH.magFilter = THREE.LinearFilter; } else tH.image = { data: half, width: N, height: N }; tH.needsUpdate = true;
  // precieze hoogte voor normalen
  const tF = new THREE.DataTexture(H, N, N, THREE.RedFormat, THREE.FloatType); tF.needsUpdate = true; const tFl = new THREE.DataTexture(fl, N, N, THREE.RedFormat, THREE.UnsignedByteType); tFl.minFilter = tFl.magFilter = THREE.LinearFilter; tFl.needsUpdate = true;
  if (!tN) { tN = RT(N, N, { type: THREE.UnsignedByteType, mips: true, aniso: gfx.q.aniso }); tSh = RT(1024, 1024, { format: THREE.RedFormat }); buildDetail(); build(); }
  const nb = pass(`uniform sampler2D tH,tF,tL;float g(ivec2 p){return texelFetch(tF,clamp(p,ivec2(0),ivec2(${N - 1})),0).r;}void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec2 d=vec2(g(p+ivec2(1,0))-g(p-ivec2(1,0)),g(p+ivec2(0,1))-g(p-ivec2(0,1)))*.75+vec2(g(p+ivec2(1,1))+g(p+ivec2(1,-1))-g(p+ivec2(-1,1))-g(p+ivec2(-1,-1)),g(p+ivec2(1,1))+g(p+ivec2(-1,1))-g(p+ivec2(1,-1))-g(p+ivec2(-1,-1)))*.125;vec3 n=normalize(vec3(-d.x,10.,-d.y));
float h=g(p),oc=0.;for(int a=0;a<10;a++){float t=float(a)*.6283;vec2 e=vec2(cos(t),sin(t));float m=0.;for(int i=1;i<=5;i++){float s=float(i*i)*1.7+1.;float q=textureLod(tH,vUv+e*s/${N}.,0.).r;m=max(m,(max(q,0.)-h)/(s*5.));}oc+=m/sqrt(1.+m*m);}o=vec4(n.xz*.5+.5,clamp(1.-oc/10.*1.25,.12,1.),texture(tL,vUv).r);}`, { tH, tF, tL: tFl }); draw(nb, tN); nb.dispose(); tF.dispose(); tFl.dispose(); prog(.75);
  // schaduwhoogte: tot welke hoogte ligt dit punt in de schaduw van de bergen?
  const L = sunDir, hx = Math.hypot(L.x, L.z); if (!mSh) mSh = pass(`uniform sampler2D tH;uniform vec3 uL;void main(){float m=-60.;float s=9.;for(int i=0;i<150;i++){vec2 q=vUv+uL.xy*s/${WS}.;if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))break;float h=textureLod(tH,q,0.).r-s*uL.z;m=max(m,h);if(s*uL.z>1650.)break;s*=1.032;s+=5.;}o=vec4(m);}`, { tH: tH, uL: new THREE.Vector3() });
  mSh.uniforms.uL.value.set(L.x / hx, L.z / hx, L.y / hx); draw(mSh, tSh); G.uShH.value = tSh.texture; prog(.85);
  // min/max-piramide
  mm = []; const S0 = 64, st = N / S0; let mn = new Float32Array(S0 * S0).fill(1e9), mx = new Float32Array(S0 * S0).fill(-1e9); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y / st | 0) * S0 + (x / st | 0), h = H[y * N + x]; if (h < mn[k]) mn[k] = h; if (h > mx[k]) mx[k] = h; } mm.push([mn, mx, S0]);
  for (let s = S0 / 2; s >= 1; s /= 2) { const [a, b, p] = mm[mm.length - 1], c = new Float32Array(s * s), e = new Float32Array(s * s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const i = 2 * y * p + 2 * x; c[y * s + x] = Math.min(a[i], a[i + 1], a[i + p], a[i + p + 1]); e[y * s + x] = Math.max(b[i], b[i + 1], b[i + p], b[i + p + 1]); } mm.push([c, e, s]); }
  for (const k of ['uRkA', 'uRkB', 'uGrA', 'uGrB', 'uSnd', 'uFoC', 'uStr', 'uLava']) BIO[k].value.fromArray(bio[k] || (k === 'uFoC' ? [.02, .05, .02] : [0, 0, 0, 0])); BIO.uSnow.value = bio.snow ?? 9999; BIO.uDry.value = bio.dry ?? 1;
  buildForest(bio); mt.uniforms.uHt.value = tH; mt.uniforms.uNm.value = tN.texture; return tH;
}
function buildForest(bio) { // dichtheid bos, gedeeld door bodemkleur en bomen
  forest = new Uint8Array(FN * FN); const th = bio.trees ?? .5, hi = bio.treeMax ?? 330, ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, h = (a, b) => { let q = Math.imul(a, 374761393) + Math.imul(b, 668265263) | 0; q = Math.imul(q ^ q >>> 13, 1274126177); return ((q ^ q >>> 16) >>> 0) / 4294967296; }, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  if (th > 0) for (let y = 1; y < FN - 1; y++) for (let x = 1; x < FN - 1; x++) { const k = (y * 4) * N + x * 4, h = H[k]; if (h < 7 || h > hi) continue; const sl = Math.hypot(H[k + 2] - H[k - 2], H[k + 2 * N] - H[k - 2 * N]) / 20; if (sl > .85) continue; const n = ns(x / 22, y / 22) * .6 + ns(x / 8, y / 8) * .4 + flow[k] / 255 * .18; const d = Math.min(1, Math.max(0, (n - (1 - th)) * 6)) * Math.min(1, (h - 7) / 12) * Math.min(1, (hi - h) / 60) * Math.min(1, (.85 - sl) * 4); forest[y * FN + x] = d * 255; }
  if (forestTex) forestTex.dispose(); forestTex = new THREE.DataTexture(forest, FN, FN, THREE.RedFormat, THREE.UnsignedByteType); forestTex.minFilter = forestTex.magFilter = THREE.LinearFilter; forestTex.needsUpdate = true; BIO.uFor.value = forestTex;
}
export function clearForest(x, z, r) { const c = (x / WS + .5) * FN, d = (z / WS + .5) * FN, k = r / WS * FN; for (let j = Math.floor(d - k); j <= d + k; j++) for (let i = Math.floor(c - k); i <= c + k; i++) if (i >= 0 && j >= 0 && i < FN && j < FN && Math.hypot(i - c, j - d) < k) forest[j * FN + i] = 0; forestTex.needsUpdate = true; }

function buildDetail() {
  tDet = new THREE.WebGLArrayRenderTarget(512, 512, 4, { depthBuffer: false }); const t = tDet.texture; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = gfx.q.aniso; t.type = THREE.UnsignedByteType; t.format = THREE.RGBAFormat;
  const m = pass(NOISE + `uniform int uM;float vp(vec2 p,float m){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
#define H(a,b) h21(mod(i+vec2(a,b),m)+m*13.)
return mix(mix(H(0,0),H(1,0),f.x),mix(H(0,1),H(1,1),f.x),f.y);}
vec2 wv(vec2 p,float m){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=vec2(x,y),q=mod(i+k,m);vec2 r=k+vec2(h21(q+m*5.),h21(q+m*3.+7.))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
float fb(vec2 u,float m,int n){float a=.5,r=0.;for(int i=0;i<n;i++){r+=a*vp(u*m,m);m*=2.;a*=.5;}return r;}
float rd(vec2 u,float m,int n){float a=.5,r=0.,p=1.;for(int i=0;i<n;i++){float v=1.-abs(2.*vp(u*m,m)-1.);v*=v;r+=a*v*p;p=v;m*=2.;a*=.55;}return r;}
float hg(vec2 u){u=fract(u);if(uM==0){vec2 w=u+.045*vec2(fb(u,4.,4),fb(u+.37,4.,4));vec2 c=wv(fract(w)*vec2(6.,6.),6.),d=wv(fract(w)*17.,17.);float cr=smoothstep(.0,.16,c.y-c.x),c2=smoothstep(0.,.2,d.y-d.x);return clamp(rd(w,3.,6)*.62+fb(u,7.,5)*.35+cr*.16+c2*.07-.08+c.x*.12,0.,1.);}
if(uM==1){float a=fb(u,9.,5);float b=0.;vec2 w=u+.02*fb(u,6.,3);b=pow(vp(w*vec2(96.,60.),1e4)*.0+vp(fract(w)*90.,90.),1.2)*.5+vp(fract(w)*170.,170.)*.3;vec2 c=wv(fract(w)*26.,26.);return clamp(a*.55+b*.45+.28*(.5-c.x),0.,1.);}
if(uM==2){float a=fb(u,5.,4);float r=sin((u.y*22.+a*2.6)*6.2832)*.5+.5;return clamp(r*.35+a*.35+vp(u*200.,200.)*.25,0.,1.);}
float a=rd(u+.03*fb(u,3.,3),2.,4);return clamp(a*.7+fb(u,16.,4)*.3,0.,1.);}
void main(){float e=1./512.,h=hg(vUv),k=uM==0?7.:uM==1?5.:uM==2?4.:5.;vec2 d=vec2(hg(vUv+vec2(e,0.))-hg(vUv-vec2(e,0.)),hg(vUv+vec2(0.,e))-hg(vUv-vec2(0.,e)))*k;vec3 n=normalize(vec3(-d,1.));o=vec4(h,n.xy*.5+.5,fb(vUv+.5,5.,5));}`, { uM: 0 });
  for (let i = 0; i < 4; i++) { m.uniforms.uM.value = i; draw(m, tDet, i); } BIO.uDet.value = t;
}
function patch() { const n = gfx.q.terr, p = [], ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) p.push(i / n, 0, j / n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; (i + j) & 1 ? ix.push(a, c, b, b, c, d) : ix.push(a, c, d, a, d, b); } const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); inst = new THREE.InstancedBufferAttribute(new Float32Array(MAXI * 4), 4); inst.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iN', inst); g.instanceCount = 0; return g; }
function build() {
  mt = mat({ uniforms: { ...BIO, uHt: null, uNm: null, uGn: gfx.q.terr }, vs: /* glsl */`in vec3 position;in vec4 iN;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 uCam;uniform sampler2D uHt;uniform float uGn;out vec3 vP;
float hh(vec2 p){return textureLod(uHt,p/10240.+.5,0.).r;}
void main(){vec2 g=position.xz,p=iN.xy+g*iN.z;float h=hh(p);float d=distance(uCam,vec3(p.x,h,p.y));float rg=iN.w;float m=smoothstep(rg*.72,rg*.98,d);vec2 fr=fract(g*uGn*.5)*2./uGn;g-=fr*m;p=iN.xy+g*iN.z;h=hh(p);float r=distance(p,uCam.xz);vP=vec3(p.x,h-r*r/(2.*9.0e6),p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, fs: ROCK + FSH });
  mesh = new THREE.Mesh(patch(), mt); mesh.frustumCulled = false; scene.add(mesh); gfx.hooks.pre.push(select);
}
export function quality() { if (!mesh) return; mesh.geometry.dispose(); mesh.geometry = patch(); mt.uniforms.uGn.value = gfx.q.terr; }
export const setVisible = v => mesh && (mesh.visible = v);
const fr = new THREE.Frustum(), bx = new THREE.Box3();
function select() {
  if (!mm.length) return; fr.setFromProjectionMatrix(gfx.cam.VP); const c = G.uCam.value, a = inst.array, L0 = gfx.q.terr >= 32 ? 420 : 330; let n = 0; const half = WS / 2;
  const rec = (l, i, j) => { const [mn, mx, s] = mm[l], k = j * s + i; if (mx[k] < -1.5) return; const sz = WS / s, x = i * sz - half, z = j * sz - half; bx.min.set(x, Math.max(mn[k], -30) - 60, z); bx.max.set(x + sz, mx[k] + 1, z + sz); if (!fr.intersectsBox(bx)) return; bx.min.y += 55; const rg = L0 * 2 ** l;
    if (l > 0 && bx.distanceToPoint(c) < rg * .5) { rec(l - 1, 2 * i, 2 * j); rec(l - 1, 2 * i + 1, 2 * j); rec(l - 1, 2 * i, 2 * j + 1); rec(l - 1, 2 * i + 1, 2 * j + 1); return; }
    if (n < MAXI) { a[n * 4] = x; a[n * 4 + 1] = z; a[n * 4 + 2] = sz; a[n++ * 4 + 3] = l === mm.length - 1 ? 1e9 : rg; } };
  rec(mm.length - 1, 0, 0); mesh.geometry.instanceCount = n; inst.needsUpdate = true;
}
export function rockMat() { return mat({ uniforms: { ...BIO }, vs: `in vec3 position,normal;in float aAo;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vP,vN;out float vO;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;vO=aAo;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fs: ROCK + `in vec3 vP,vN;in float vO;out vec4 o;void main(){vec3 V=uCam-vP;float L=length(V);V/=L;vec3 n=normalize(vN),gn=n;vec3 al;float ro,h;rockSurf(vP,n,L,al,ro,h);vec4 g1=dt(vP.xz/6.3,1.);float m=fbm2(vP.xz*.03);float v=smoothstep(.62,.86,gn.y+(h-.5)*.35+(m-.5)*.3)*smoothstep(4.,14.,vP.y);vec3 gr=mix(uGrA,uGrB,smoothstep(.3,.7,m))*(.5+g1.x);al=mix(al,gr,v);n=normalize(mix(n,gn+vec3(g1.y*2.-1.,0.,g1.z*2.-1.)*.4,v));float sn=smoothstep(-60.,90.,vP.y-uSnow+120.)*smoothstep(.5,.75,gn.y);al=mix(al,vec3(.8,.85,.92),sn);float wt=max(smoothstep(4.5,.5,vP.y+m*3.),uWet*.75);al*=1.-.55*wt;ro=mix(ro,.28,wt*.8);o=vec4(pbr(vP+gn*.3,n,V,al,0.,ro,vO*(.6+.5*h),sunVis(vP,gn)),1.);}` }); }

export function heightAt(x, z) { const u = (x / WS + .5) * N - .5, v = (z / WS + .5) * N - .5; if (u < 0 || v < 0 || u >= N - 1 || v >= N - 1 || !H) return -40; const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * N + i; return (H[k] * (1 - f) + H[k + 1] * f) * (1 - g) + (H[k + N] * (1 - f) + H[k + N + 1] * f) * g; }
export function normalAt(x, z, o) { const e = 7; return o.set(heightAt(x - e, z) - heightAt(x + e, z), 2 * e, heightAt(x, z - e) - heightAt(x, z + e)).normalize(); }
export function lineClear(a, b) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.min(60, Math.ceil(d / 45)); for (let i = 1; i < n; i++) { const t = i / n; if (heightAt(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t) > a.y + (b.y - a.y) * t) return false; } return true; }
