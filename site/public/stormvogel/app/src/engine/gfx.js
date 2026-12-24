// Kern van de renderer: render targets, fullscreen-passes, frame-opbouw en postprocessing.
import * as THREE from '../../vendor/three.module.min.js';
import { HEAD, GLOB, FSV, NOISE } from './glsl.js';
export { THREE };
const V3 = THREE.Vector3, V4 = THREE.Vector4, M4 = THREE.Matrix4;

export const Q = { // kwaliteitsprofielen
  laag:   { scale: .6, cSteps: 26, cLight: 3, cDiv: 3, sm: 1024, trees: 9000, ocR: 130, ocS: 256, wave: 128, ssr: 0, waveN: 32, aniso: 2, vol: 5, terr: 24 },
  midden: { scale: .8, cSteps: 40, cLight: 4, cDiv: 2, sm: 1536, trees: 22000, ocR: 190, ocS: 384, wave: 256, ssr: 10, waveN: 44, aniso: 4, vol: 7, terr: 32 },
  hoog:   { scale: 1, cSteps: 56, cLight: 5, cDiv: 2, sm: 2048, trees: 42000, ocR: 250, ocS: 512, wave: 256, ssr: 18, waveN: 56, aniso: 8, vol: 10, terr: 32 },
  ultra:  { scale: 1.25, cSteps: 80, cLight: 6, cDiv: 2, sm: 3072, trees: 60000, ocR: 320, ocS: 640, wave: 512, ssr: 28, waveN: 64, aniso: 16, vol: 14, terr: 48 },
};

export const G = {}; // gedeelde uniforms
const u = (k, v) => (G[k] = { value: v });
u('uTime', 0); u('uWet', 0); u('uNight', 0); u('uCam', new V3()); u('uSunDir', new V3(0, 1, 0)); u('uSunCol', new V3(1, 1, 1));
u('uFog', new V4(1e-4, 400, 0, 1)); u('uFogTint', new V3(.7, 1, 1.5)); u('uSky', null); u('uEnv', null); u('uShH', null); u('uCloudSh', null);
u('uSH', Array.from({ length: 9 }, () => new V3())); u('uCloudAmt', 1); u('uSm0', null); u('uSm1', null); u('uSmM0', new M4()); u('uSmM1', new M4()); u('uSmOn', 1);
u('uPL', Array.from({ length: 6 }, () => new V4(0,0,0,0))); u('uPLc', Array.from({ length: 6 }, () => new V3()));
u("uBeamP", Array.from({ length: 3 }, () => new V4(0,0,0,0))); u('uBeamD', Array.from({ length: 3 }, () => new V4())); u("uFlash", new V4(0,0,0,0));

export let R; export let q = Q.hoog; export const camera = new THREE.PerspectiveCamera(62, 1, 2, 42000);
export const scene = new THREE.Scene(), waterScene = new THREE.Scene(), fxScene = new THREE.Scene();
scene.matrixWorldAutoUpdate = true;
export const cam = { V: new M4(), P: new M4(), VP: new M4(), iVP: new M4(), pVP: new M4(), jit: new THREE.Vector2(), pPos: new V3() };
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const fsScene = new THREE.Scene(), fsCam = new THREE.Camera(), fsMesh = new THREE.Mesh(tri); fsMesh.frustumCulled = false; fsScene.add(fsMesh);

export function mat(o) { // RawShaderMaterial met kop + globale uniforms
  const { vs, fs, glob = true, uniforms = {}, defines = {}, noise = false, ...rest } = o;
  const uf = {}; if (glob) Object.assign(uf, G); for (const k in uniforms) uf[k] = uniforms[k] && uniforms[k].value !== undefined ? uniforms[k] : { value: uniforms[k] };
  const pre = HEAD + (noise || glob ? NOISE : '') + (glob ? GLOB : '');
  const vpre = HEAD + (noise ? NOISE : '');
  return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vpre + vs, fragmentShader: pre + fs, uniforms: uf, defines, ...rest });
}
export const pass = (fs, uniforms = {}, o = {}) => mat({ vs: FSV, fs: 'in vec2 vUv;' + (o.raw ? '' : 'layout(location=0) out vec4 o;') + fs, glob: false, uniforms, depthTest: false, depthWrite: false, ...o });
export function draw(m, rt = null, layer = 0) { fsMesh.material = m; R.setRenderTarget(rt, layer); R.render(fsScene, fsCam); }
export function RT(w, h, o = {}) {
  const { count = 1, type = THREE.HalfFloatType, format = THREE.RGBAFormat, filter = THREE.LinearFilter, mips = false, wrap = THREE.ClampToEdgeWrapping, depth = false, aniso = 1 } = o;
  const t = new THREE.WebGLRenderTarget(w, h, { count, type, format, magFilter: filter, minFilter: mips ? THREE.LinearMipmapLinearFilter : filter, generateMipmaps: mips, wrapS: wrap, wrapT: wrap, depthBuffer: !!depth, anisotropy: aniso, colorSpace: THREE.NoColorSpace });
  if (depth) { t.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType); t.depthTexture.format = THREE.DepthFormat; }
  return t;
}
export function shadowRT(n) { const t = new THREE.WebGLRenderTarget(n, n, { type: THREE.UnsignedByteType, depthBuffer: true }); const d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; t.depthTexture = d; return t; }

const T = {}; let sm0, sm1; const smCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000); const casters = new Set();
export const post = { exposure: 1, key: .18, bloom: .06, sat: 1, contrast: 1, lift: new V3(0, 0, 0), gain: new V3(1, 1, 1), vig: .35, blur: 0, ca: 0, hit: 0, fade: 0, rays: .5, dof: 0, dofDist: 20, flare: 1, rain: 0, white: 0, grain: 1, desat: 0 };
export const player = { on: false, pos: new V3(), rad: 14, m: new M4(), pm: new M4() };
const M = {};

export function init(canvas, quality) {
  q = Q[quality];
  R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false; R.info.autoReset = false; R.debug.checkShaderErrors = !!window.__dev;
  if (!R.extensions.get('EXT_color_buffer_float') && !R.extensions.get('EXT_color_buffer_half_float')) throw new Error('float');
  R.extensions.get('OES_texture_float_linear');
  sm0 = shadowRT(q.sm); sm1 = shadowRT(q.sm); G.uSm0.value = sm0.depthTexture; G.uSm1.value = sm1.depthTexture;
  buildPost();
}
export function setQuality(k) { q = Q[k]; sm0.setSize(q.sm, q.sm); sm1.setSize(q.sm, q.sm); size.w = 0; }
export const size = { w: 0, h: 0, dyn: 1, pr: 1, cw: 0, ch: 0 };
export function resize(w, h, force) {
  const pr = Math.min(window.devicePixelRatio || 1, 2), cw = Math.round(w * pr), ch = Math.round(h * pr);
  let rw = cw * q.scale * size.dyn, rh = ch * q.scale * size.dyn; const lim = { laag: 1.1e6, midden: 2.1e6, hoog: 3.7e6, ultra: 8.3e6 }[Object.keys(Q).find(k => Q[k] === q)]; const f = Math.min(1, Math.sqrt(lim / (rw * rh)));
  rw = Math.max(320, Math.round(rw * f / 2) * 2); rh = Math.max(200, Math.round(rh * f / 2) * 2);
  if (!force && rw === size.w && rh === size.h && cw === size.cw && ch === size.ch) return;
  Object.assign(size, { w: rw, h: rh, cw, ch }); R.setPixelRatio(1); R.setSize(cw, ch, false); camera.aspect = w / h;
  for (const k in T) if (T[k].dispose) T[k].dispose();
  T.A = RT(rw, rh, { depth: true }); T.B = RT(rw, rh, { depth: true }); T.C = RT(rw, rh);
  T.h0 = RT(rw, rh); T.h1 = RT(rw, rh); const cw2 = Math.ceil(rw / q.cDiv), ch2 = Math.ceil(rh / q.cDiv);
  for (const k of ['c0', 'c1', 'c2']) T[k] = RT(cw2, ch2, { count: 2 });
  T.bl = []; let bw = rw >> 1, bh = rh >> 1; for (let i = 0; i < 7 && bw > 3 && bh > 3; i++) { T.bl.push(RT(bw, bh)); bw >>= 1; bh >>= 1; }
  T.bl.dispose = () => T.bl.forEach(t => t.dispose()); T.rays = RT(rw >> 2, rh >> 2); T.rays2 = RT(rw >> 2, rh >> 2);
  T.e0 = T.e0 && T.e0.width ? RT(1, 1) : RT(1, 1); T.e1 = RT(1, 1); T.reset = 3; T.ph = RT(rw, rh);
}
export const targets = T;

export const clouds = { march: null }; // ingevuld door clouds.js
let frame = 0; export const frameNo = () => frame;

function buildPost() {
  const U = (o) => { const r = {}; for (const k in o) r[k] = { value: o[k] }; return r; };
  // --- hemel + kopie van opaque (schrijft ook diepte) ---
  M.sky = mat({ vs: FSV, depthTest: true, depthFunc: THREE.AlwaysDepth, depthWrite: true, uniforms: { tC: null, tD: null, uIVP: cam.iVP, uStars: 0, uAur: 0, uSunSize: .9996, uSunI: 1, uMoon: 0, uSkyMul: 1 }, fs: /* glsl */`
in vec2 vUv;out vec4 o;uniform sampler2D tC,tD;uniform mat4 uIVP;uniform float uStars,uAur,uSunSize,uSunI,uMoon,uSkyMul;
float star(vec3 d,float s,float th){vec3 p=d*s;ivec3 i=ivec3(floor(p));vec3 r=h33i(i);if(r.x<th)return 0.;vec3 c=vec3(i)+.25+.5*h33i(i+71);float q=length(cross(normalize(c),d))*s;return exp(-q*q*90.)*(r.y*r.y*2.+.15)*(.75+.25*sin(uTime*(2.+5.*r.z)+r.y*40.));}
vec3 aurora(vec3 d,float dn){vec3 c=vec3(0.);if(d.y<.03)return c;float n=0.;for(int i=0;i<26;i++){float h=1.+float(i)*.055+dn*.055;vec2 p=d.xz/(d.y+.12)*h;p.x+=uTime*.012;
 float w=fbm2(p*.9+vec2(uTime*.02,0.));float cur=abs(sin(p.x*.8+w*7.+sin(p.y*.55+uTime*.03)*2.));float s=pow(1.-cur,9.)*smoothstep(.2,.7,vn(p*.35+3.));float ray=.55+.45*vn(vec2(p.x*9.+w*20.,uTime*.4));
 float t=float(i)/26.;vec3 k=mix(vec3(.08,1.,.5),vec3(.45,.14,.95),smoothstep(.12,.85,t));c+=k*s*ray*exp(-t*2.1);}return c*.085*smoothstep(.03,.2,d.y)*(1.-.5*d.y);}
void main(){float z=texture(tD,vUv).r;gl_FragDepth=z;if(z<1.){o=vec4(texture(tC,vUv).rgb,1.);return;}
 vec4 w=uIVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(w.xyz/w.w-uCam);vec3 c=skyLut(d)*uSkyMul;
 if(uStars>0.&&d.y>-.02){float s=star(d,290.,.9)*1.3+star(d,520.,.9)*.8;vec3 mw=normalize(vec3(.4,.35,.85));float b=abs(dot(d,mw));float band=exp(-b*b*14.);float n=fbm2(d.xz*5./(abs(d.y)+.6)+4.);s+=star(d.zxy,760.,.8)*band;c+=uStars*sat(d.y*6.)*(s*mix(vec3(.75,.85,1.),vec3(1.,.85,.7),h21(floor(d.xy*160.)))+band*n*n*vec3(.09,.1,.16));}
 if(uAur>0.)c+=uAur*aurora(d,ign(gl_FragCoord.xy+uTime*47.));
 float sd=dot(d,uSunDir);float m=smoothstep(uSunSize,uSunSize+(1.-uSunSize)*.35,sd);
 if(uMoon>.5){vec3 r=normalize(cross(uSunDir,vec3(0,1,0))),up=cross(r,uSunDir);vec2 q=vec2(dot(d,r),dot(d,up))/sqrt(1.-uSunSize*uSunSize);float l=.55+.6*fbm2(q*2.3+7.)*smoothstep(1.2,.2,length(q));c=mix(c,vec3(1.,.96,.88)*l*uSunI,m*smoothstep(-.01,.01,d.y));}
 else c+=uSunCol*uSunI*m*smoothstep(-.02,.01,d.y);
 o=vec4(c,1.);}` });
  // --- wolken + mist samenvoegen ---
  M.comp = mat({ vs: FSV, depthTest: false, depthWrite: false, uniforms: { tC: null, tD: null, tCl: null, tCd: null, uIVP: cam.iVP, uCs: new THREE.Vector2() }, fs: /* glsl */`
in vec2 vUv;out vec4 o;uniform sampler2D tC,tD,tCl,tCd;uniform mat4 uIVP;uniform vec2 uCs;
void main(){float z=texture(tD,vUv).r;vec4 w=uIVP*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 p=w.xyz/w.w;vec3 v=p-uCam;float L=length(v);vec3 d=v/L;if(z>=1.)L=60000.;
 vec2 st=vUv*uCs-.5;vec2 b=floor(st),f=st-b;vec4 cl=vec4(0.);vec2 cd=vec2(0.);float ws=1e-5;
 for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1);ivec2 t=ivec2(clamp(b+k,vec2(0.),uCs-1.));vec4 a=texelFetch(tCd,t,0);float dl=min(a.z,60000.);float w=(k.x>0.?f.x:1.-f.x)*(k.y>0.?f.y:1.-f.y)+.01;w*=1./(.02+abs(dl-L)/(L+1.));cl+=texelFetch(tCl,t,0)*w;cd+=a.xy*w;ws+=w;}
 cl/=ws;cd/=ws;vec3 c=texture(tC,vUv).rgb;
 if(z<1.){vec3 T=fogT(fogOD(uCam,p));c=c*T+fogCol(d,cd.y)*(1.-T);}
 o=vec4(c*cl.a+cl.rgb,1.);}` });
  // --- TAA ---
  M.taa = pass(/* glsl */`uniform sampler2D tC,tH,tD;uniform mat4 uIVP,uPVP,uPl;uniform vec4 uPp;uniform vec2 uPx;uniform float uRst;uniform vec2 uJit;
vec3 yc(vec3 c){return vec3(.25*c.r+.5*c.g+.25*c.b,.5*c.r-.5*c.b,-.25*c.r+.5*c.g-.25*c.b);}vec3 rg(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
vec3 tm(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 it(vec3 c){return c/max(1e-4,1.-max(c.r,max(c.g,c.b)));}
vec3 cr(sampler2D t,vec2 uv){vec2 s=1./uPx;vec2 p=uv*s,c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);vec2 w12=w1+w2,t0=(c-1.)*uPx,t3=(c+2.)*uPx,t12=(c+w2/w12)*uPx;
 vec4 r=vec4(texture(t,vec2(t12.x,t0.y)).rgb,1.)*w12.x*w0.y+vec4(texture(t,vec2(t0.x,t12.y)).rgb,1.)*w0.x*w12.y+vec4(texture(t,t12).rgb,1.)*w12.x*w12.y+vec4(texture(t,vec2(t3.x,t12.y)).rgb,1.)*w3.x*w12.y+vec4(texture(t,vec2(t12.x,t3.y)).rgb,1.)*w12.x*w3.y;return max(r.rgb/r.a,0.);}
void main(){vec3 cur=tm(max(texture(tC,vUv).rgb,0.));vec3 m1=vec3(0.),m2=vec3(0.);float zm=1.;vec2 zo=vec2(0.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 e=vec2(x,y)*uPx;vec3 s=yc(tm(max(texture(tC,vUv+e).rgb,0.)));m1+=s;m2+=s*s;float z=texture(tD,vUv+e).r;if(z<zm){zm=z;zo=e;}}
 m1/=9.;vec3 sg=sqrt(max(m2/9.-m1*m1,0.));vec4 w=uIVP*vec4((vUv+zo)*2.-1.,zm*2.-1.,1.);vec3 p=w.xyz/w.w;
 if(uPp.w>0.&&distance(p,uPp.xyz)<uPp.w)p=(uPl*vec4(p,1.)).xyz;
 vec4 q=uPVP*vec4(p,1.);vec2 uv=q.xy/q.w*.5+.5-zo;vec2 vel=(vUv-uv)/uPx;
 if(uRst>.5||q.w<=0.||any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.)))){o=vec4(it(cur),1.);return;}
 vec3 h=yc(tm(cr(tH,uv)));float g=mix(1.35,.9,sat(length(vel)*.03));vec3 lo=m1-sg*g,hi=m1+sg*g;vec3 c=(lo+hi)*.5,e=(hi-lo)*.5+1e-5;vec3 v=h-c;vec3 a=abs(v/e);float mx=max(a.x,max(a.y,a.z));if(mx>1.)h=c+v/mx;
 float k=mix(.08,.2,sat(length(vel)*.02));vec3 r=rg(mix(h,yc(cur),k));o=vec4(it(max(r,0.)),1.);}`,
    U({ tC: null, tH: null, tD: null, uIVP: cam.iVP, uPVP: cam.pVP, uPl: new M4(), uPp: new V4(), uPx: new THREE.Vector2(), uRst: 0, uJit: cam.jit }));
  // --- bloom ---
  M.down = pass(/* glsl */`uniform sampler2D tC;uniform vec2 uPx;uniform float uF;vec3 s(vec2 e){vec3 c=min(texture(tC,vUv+e*uPx).rgb,vec3(400.));return uF>.5?c/(1.+max(c.r,max(c.g,c.b))*.06):c;}
void main(){vec3 a=s(vec2(0))*.125;a+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125;a+=(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625;a+=(s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.03125;o=vec4(a,1.);}`, U({ tC: null, uPx: new THREE.Vector2(), uF: 0 }));
  M.up = pass(/* glsl */`uniform sampler2D tC;uniform vec2 uPx;uniform float uW;vec3 s(float x,float y){return texture(tC,vUv+vec2(x,y)*uPx).rgb;}
void main(){vec3 a=s(0.,0.)*4.+2.*(s(-1.,0.)+s(1.,0.)+s(0.,-1.)+s(0.,1.))+s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.);o=vec4(a/16.*uW,1.);}`, U({ tC: null, uPx: new THREE.Vector2(), uW: 1 }), { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
  // --- belichting (1x1, adaptief) ---
  M.exp = pass(/* glsl */`uniform sampler2D tC,tP;uniform float uDt,uKey,uRst;void main(){float s=0.,w=0.;for(int y=0;y<8;y++)for(int x=0;x<8;x++){vec2 uv=(vec2(x,y)+.5)/8.;float k=1.-.6*length(uv-.5);vec3 c=texture(tC,uv).rgb;s+=log(max(dot(c,vec3(.2126,.7152,.0722)),1e-4))*k;w+=k;}
float l=exp(s/w);float e=clamp(uKey/l,.45,1.9);e=mix(1.,e,.65);float p=texture(tP,vec2(.5)).r;o=vec4(uRst>.5?e:mix(p,e,1.-exp(-uDt*1.6)));}`, U({ tC: null, tP: null, uDt: .016, uKey: .18, uRst: 0 }));
  // --- lichtbundels vanuit de zon ---
  M.rmask = pass(/* glsl */`uniform sampler2D tC,tD,tCl;uniform vec2 uS;void main(){float z=texture(tD,vUv).r;float a=texture(tCl,vUv).a;vec2 d=(vUv-uS)*vec2(1.7,1.);float g=exp(-dot(d,d)*11.);o=vec4((z>=1.?a:0.)*g);}`, U({ tC: null, tD: null, tCl: null, uS: new THREE.Vector2() }));
  M.rays = pass(/* glsl */`${NOISE}uniform sampler2D tC;uniform vec2 uS;uniform float uT;void main(){vec2 d=(uS-vUv);float j=ign(gl_FragCoord.xy+uT*31.);float a=0.,w=0.;for(int i=0;i<40;i++){float t=(float(i)+j)/40.;float k=1.-t*.75;a+=texture(tC,vUv+d*t*.95).r*k;w+=k;}o=vec4(a/w);}`, U({ tC: null, uS: new THREE.Vector2(), uT: 0 }));
  // --- eindbeeld ---
  M.fin = pass(/* glsl */`${NOISE}uniform sampler2D tC,tB,tE,tR,tD;uniform vec2 uPx,uS;uniform vec3 uLift,uGain,uSunC;uniform float uExp,uBl,uSat,uCon,uVig,uBlur,uCA,uHit,uFade,uRays,uT,uFlare,uRain,uWhite,uGrain,uDof,uDofD,uAsp,uDes;
vec3 agx(vec3 c){const mat3 a=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);c=a*max(c,0.);c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);
 vec3 x2=c*c,x4=x2*x2;return 15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;}
vec3 agxI(vec3 c){const mat3 m=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return m*c;}
float lz(float d){return 2.*2.*42000./(42002.-(2.*d-1.)*41998.);}
vec2 rain(vec2 uv,float t){vec2 r=vec2(0.);for(int k=0;k<2;k++){float s=k==0?9.:17.;vec2 g=uv*vec2(s*uAsp,s*.55);float col=floor(g.x);g.y+=t*(.5+h21(vec2(col,k))*1.3)+h21(vec2(col,3.))*9.;vec2 i=floor(g),f=fract(g)-.5;float h=h21(i+float(k)*37.);if(h>.62){vec2 c=vec2((h-.8)*1.4,sin(h*80.)*.2);vec2 q=(f-c)*vec2(1.,.45);float d=length(q);r+=q*smoothstep(.13,.02,d)*2.2;}}return r;}
void main(){vec2 uv=vUv;if(uRain>0.)uv+=rain(vUv,uT)*.09*uRain;vec2 c=uv-.5;vec3 col;
 if(uBlur>.001||uCA>.0001){col=vec3(0.);float j=ign(gl_FragCoord.xy+uT*59.);float ws=0.;float r2=dot(c,c);for(int i=0;i<10;i++){float t=(float(i)+j)/10.;vec2 e=c*(1.-t*uBlur*r2*2.4);vec2 a=c*uCA*r2;col+=vec3(texture(tC,e+a+.5).r,texture(tC,e+.5).g,texture(tC,e-a+.5).b);}col/=10.;}
 else {col=texture(tC,uv).rgb;vec3 n=texture(tC,uv+vec2(0,uPx.y)).rgb,s=texture(tC,uv-vec2(0,uPx.y)).rgb,e=texture(tC,uv+vec2(uPx.x,0)).rgb,w=texture(tC,uv-vec2(uPx.x,0)).rgb;vec3 mn=min(col,min(min(n,s),min(e,w))),mx=max(col,max(max(n,s),max(e,w)));vec3 a=sqrt(sat(min(mn,2.-mx)/max(mx,1e-3)))*-.17;col=max((col+(n+s+e+w)*a)/(1.+4.*a),0.);}
 if(uDof>0.){float z=lz(texture(tD,uv).r);float r=clamp(abs(z-uDofD)/z*uDof,0.,1.)*14.;if(r>.7){vec3 a=vec3(0.);float w=0.;for(int i=0;i<32;i++){float t=(float(i)+.5)/32.;float an=float(i)*2.39996+ign(gl_FragCoord.xy)*6.28;vec2 e=vec2(cos(an),sin(an))*sqrt(t)*r*uPx;float zz=lz(texture(tD,uv+e).r);float rr=clamp(abs(zz-uDofD)/zz*uDof,0.,1.)*14.;float k=rr>=sqrt(t)*r-1.?1.:.06;vec3 s=texture(tC,uv+e).rgb;a+=s*k;w+=k;}col=a/w;}}
 vec3 b=texture(tB,uv).rgb;col=mix(col,b,uBl);
 if(uRays>0.){float r=texture(tR,uv).r;col+=uSunC*r*r*1.6*uRays;}
 if(uFlare>0.){vec2 s=uS-.5;vec2 p=(uv-.5);float vis=texture(tR,clamp(uS,0.,1.)).r*uFlare;vec2 as=vec2(uAsp,1.);vec3 f=vec3(0.);
  for(int i=0;i<5;i++){float k=-.35-.42*float(i)+(i>2?1.9:0.);vec2 q=(p-s*k)*as;float R=.035+.03*float((i*7)%4);float d=length(q);f+=smoothstep(R,R*.82,d)*(.25+.75*smoothstep(R*.3,R,d))*mix(vec3(.3,.7,1.),vec3(1.,.55,.25),fract(float(i)*.37))*.05;}
  vec2 q=(p-s)*as;f+=vec3(.5,.7,1.)*exp(-abs(q.y)*190.)*exp(-abs(q.x)*2.6)*.35;float hr=length((p+s*.9)*as);f+=vec3(.6,.35,.2)*exp(-pow((hr-.42)*26.,2.))*.06;col+=uSunC*f*vis*.35;}
 col*=uExp*texture(tE,vec2(.5)).r;col*=uGain;col=agx(col);col=pow(max(col,0.),vec3(uCon*1.13));float l=dot(col,vec3(.2126,.7152,.0722));col=l+uSat*1.16*(col-l);col+=uLift*(1.-l);col=agxI(col);col=max(col,0.);
 float v=1.-uVig*pow(length(c*vec2(1.05,1.15))*1.25,2.6);col*=v;l=dot(col,vec3(.3,.6,.1));col=mix(col,vec3(l)*vec3(.9,.95,1.05),uDes);
 float hv=smoothstep(.25,.85,length(c*1.5));col=mix(col,vec3(.75,.05,.02)*(.25+l),hv*uHit);
 float g=(h21(gl_FragCoord.xy+fract(uT*7.13)*vec2(913.,517.))-.5);col+=g*.022*uGrain*(1.-l*.6);col=mix(col,vec3(1.),uWhite);col*=1.-uFade;o=vec4(col,1.);}`,
    U({ tC: null, tB: null, tE: null, tR: null, tD: null, uPx: new THREE.Vector2(), uS: new THREE.Vector2(), uLift: post.lift, uGain: post.gain, uSunC: G.uSunCol.value, uExp: 1, uBl: .06, uSat: 1, uCon: 1, uVig: .3, uBlur: 0, uCA: 0, uHit: 0, uFade: 0, uRays: 0, uT: 0, uFlare: 0, uRain: 0, uWhite: 0, uGrain: 1, uDof: 0, uDofD: 20, uAsp: 1, uDes: 0 }));
}
export const mats = M;

// --- schaduwwerpers ---
export function addCaster(o, depthMat, far = true) { o.userData.dm = depthMat; o.userData.far = far; casters.add(o); }
export function removeCaster(o) { casters.delete(o); }
const vis = (o) => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
const _v = new V3(), _r = new V3(), _u = new V3(), smV = new M4(), bias = new M4();
const shScene = { list: [] };
function shadowPass(rt, center, ext, uM, near) {
  const L = G.uSunDir.value; smCam.left = smCam.bottom = -ext; smCam.right = smCam.top = ext; smCam.near = 1; smCam.far = near ? 900 : 6000; const D = near ? 400 : 3000;
  smCam.up.set(0, 1, 0); if (Math.abs(L.y) > .98) smCam.up.set(1, 0, 0); smCam.position.copy(center).addScaledVector(L, D); smCam.lookAt(center); smCam.updateMatrixWorld();
  // vastklikken op texels tegen flikkeren
  const tx = 2 * ext / q.sm; _v.copy(center).applyMatrix4(smCam.matrixWorldInverse); const dx = _v.x - Math.round(_v.x / tx) * tx; _r.setFromMatrixColumn(smCam.matrixWorld, 0); _u.setFromMatrixColumn(smCam.matrixWorld, 1);
  const wx = smCam.position.dot(_r), wy = smCam.position.dot(_u); smCam.position.addScaledVector(_r, Math.round(wx / tx) * tx - wx).addScaledVector(_u, Math.round(wy / tx) * tx - wy); smCam.updateMatrixWorld(); smCam.updateProjectionMatrix();
  uM.multiplyMatrices(smCam.projectionMatrix, smCam.matrixWorldInverse);
  R.setRenderTarget(rt); R.clear(true, true, false); const sw = [];
  for (const o of casters) if ((near || o.userData.far) && vis(o)) { sw.push(o, o.material); o.material = o.userData.dm; o.layers.enable(1); }
  smCam.layers.set(1); R.render(scene, smCam);
  for (let i = 0; i < sw.length; i += 2) { sw[i].material = sw[i + 1]; sw[i].layers.disable(1); }
}
const DEPTHV = (inst, sway) => `in vec3 position;${inst ? 'in mat4 instanceMatrix;' : ''}${inst === 2 ? 'in vec2 uv;out vec2 vU;' : ''}uniform mat4 modelMatrix,viewMatrix,projectionMatrix;void main(){${inst === 2 ? 'vU=uv;' : ''}gl_Position=projectionMatrix*viewMatrix*modelMatrix*${inst ? 'instanceMatrix*' : ''}vec4(position,1.);}`;
let _dm, _dmi; export const depthMat = () => _dm || (_dm = mat({ vs: DEPTHV(0), fs: 'out vec4 o;void main(){o=vec4(1.);}', glob: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }));
export const depthMatI = () => _dmi || (_dmi = mat({ vs: DEPTHV(1), fs: 'out vec4 o;void main(){o=vec4(1.);}', glob: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }));

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
export const hooks = { pre: [] }; const _s = new V3(), _pd = new M4();
export const shadowFocus = new V3(); export let shadowSkip = 0;

export function render(dt) {
  frame++; const w = size.w, h = size.h, t = G.uTime.value; R.info.reset();
  camera.updateProjectionMatrix(); const j = (frame % 8) + 1; cam.jit.set((halton(j, 2) - .5) / w * 2, (halton(j, 3) - .5) / h * 2);
  scene.updateMatrixWorld(); camera.updateMatrixWorld(); G.uCam.value.setFromMatrixPosition(camera.matrixWorld);
  cam.V.copy(camera.matrixWorldInverse); const nVP = new M4().multiplyMatrices(camera.projectionMatrix, cam.V); // zonder jitter, voor reprojectie
  camera.projectionMatrix.elements[8] += cam.jit.x; camera.projectionMatrix.elements[9] += cam.jit.y; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  cam.P.copy(camera.projectionMatrix); cam.VP.multiplyMatrices(cam.P, cam.V); cam.iVP.copy(cam.VP).invert(); if (T.reset) cam.pVP.copy(nVP);
  for (const f of hooks.pre) f(dt);
  // schaduwen
  const f = shadowFocus; camera.getWorldDirection(_v);
  shadowPass(sm0, player.on ? player.pos : f, 17, G.uSmM0.value, true);
  if (frame % 2 || T.reset) shadowPass(sm1, _s.copy(G.uCam.value).addScaledVector(_v, 520).setY(Math.max(0, G.uCam.value.y * .4)), 760, G.uSmM1.value, false);
  // opaque
  R.setRenderTarget(T.A); R.setClearColor(0, 0); R.clear(true, true, false); R.render(scene, camera);
  M.sky.uniforms.tC.value = T.A.texture; M.sky.uniforms.tD.value = T.A.depthTexture; R.setRenderTarget(T.B); draw(M.sky, T.B);
  if (waterScene.visible) { R.setRenderTarget(T.B); R.render(waterScene, camera); }
  // wolken
  clouds.march && clouds.march(T, frame, dt);
  const cu = M.comp.uniforms; cu.tC.value = T.B.texture; cu.tD.value = T.B.depthTexture; cu.tCl.value = T.c1.textures[0]; cu.tCd.value = T.c1.textures[1]; cu.uCs.value.set(T.c1.width, T.c1.height); draw(M.comp, T.C);
  R.setRenderTarget(T.C); R.render(fxScene, camera);
  // TAA
  const tu = M.taa.uniforms; tu.tC.value = T.C.texture; tu.tH.value = T.h0.texture; tu.tD.value = T.B.depthTexture; tu.uPx.value.set(1 / w, 1 / h); tu.uRst.value = T.reset ? 1 : 0;
  if (player.on) { _pd.copy(player.m).invert(); tu.uPl.value.multiplyMatrices(player.pm, _pd); tu.uPp.value.set(player.pos.x, player.pos.y, player.pos.z, player.rad); player.pm.copy(player.m); } else tu.uPp.value.w = 0;
  draw(M.taa, T.h1);[T.h0, T.h1] = [T.h1, T.h0]; const src = T.h0.texture;
  // bloom
  let s = src; T.bl.forEach((b, i) => { M.down.uniforms.tC.value = s; M.down.uniforms.uPx.value.set(1 / (i ? T.bl[i - 1].width : w), 1 / (i ? T.bl[i - 1].height : h)); M.down.uniforms.uF.value = i ? 0 : 1; draw(M.down, b); s = b.texture; });
  const eu = M.exp.uniforms; eu.tC.value = T.bl[Math.min(4, T.bl.length - 1)].texture; eu.tP.value = T.e0.texture; eu.uDt.value = dt; eu.uKey.value = post.key / post.exposure; eu.uRst.value = T.reset ? 1 : 0; draw(M.exp, T.e1);[T.e0, T.e1] = [T.e1, T.e0];
  for (let i = T.bl.length - 1; i > 0; i--) { M.up.uniforms.tC.value = T.bl[i].texture; M.up.uniforms.uPx.value.set(1 / T.bl[i].width, 1 / T.bl[i].height); M.up.uniforms.uW.value = 1; draw(M.up, T.bl[i - 1]); }
  // zonnestralen
  _s.copy(G.uSunDir.value).multiplyScalar(1000).add(G.uCam.value).applyMatrix4(cam.V); const front = _s.z < 0; _s.applyMatrix4(cam.P); const sx = _s.x * .5 + .5, sy = _s.y * .5 + .5; let rs = 0;
  if (front && post.rays > 0 && Math.abs(_s.x) < 1.7 && Math.abs(_s.y) < 1.7) { rs = Math.min(1, (1.7 - Math.max(Math.abs(_s.x), Math.abs(_s.y))) * 2); M.rmask.uniforms.tD.value = T.B.depthTexture; M.rmask.uniforms.tCl.value = T.c1.textures[0]; M.rmask.uniforms.uS.value.set(sx, sy); draw(M.rmask, T.rays2); M.rays.uniforms.tC.value = T.rays2.texture; M.rays.uniforms.uS.value.set(sx, sy); M.rays.uniforms.uT.value = t; draw(M.rays, T.rays); }
  const fu = M.fin.uniforms; fu.tC.value = src; fu.tB.value = T.bl[0].texture; fu.tE.value = T.e0.texture; fu.tR.value = T.rays.texture; fu.tD.value = T.B.depthTexture; fu.uPx.value.set(1 / w, 1 / h); fu.uS.value.set(sx, sy);
  fu.uExp.value = post.exposure; fu.uBl.value = post.bloom / T.bl.length * 2.2; fu.uSat.value = post.sat; fu.uCon.value = post.contrast; fu.uVig.value = post.vig; fu.uBlur.value = post.blur; fu.uCA.value = post.ca; fu.uHit.value = post.hit; fu.uFade.value = post.fade; fu.uRays.value = rs * post.rays; fu.uT.value = t % 100; fu.uFlare.value = rs * post.flare; fu.uRain.value = post.rain; fu.uWhite.value = post.white; fu.uGrain.value = post.grain; fu.uDof.value = post.dof; fu.uDofD.value = post.dofDist; fu.uAsp.value = w / h; fu.uDes.value = post.desat;
  R.setViewport(0, 0, size.cw, size.ch); draw(M.fin, null);
  cam.pVP.copy(nVP); cam.pPos.copy(G.uCam.value); if (T.reset) T.reset--;
}
