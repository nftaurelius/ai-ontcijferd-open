// Oceaan: drie golfcascades (directe synthese van een JONSWAP-achtig spectrum), schuim, breking, reflectie en branding.
import { THREE, G, RT, pass, mat, draw, waterScene, targets, cam, size, hooks } from './gfx.js';
import * as gfx from './gfx.js';
const LEN = [487, 83, 17.3]; let rts = [], mW, tWave, mesh, mt; export const oc = { uChop: { value: 1.1 }, uAmp: { value: 1 } };
let waves = [], spec = { wind: 9, dir: .6, amp: 1 };
export function init() {
  const N = gfx.q.wave; rts = LEN.map(() => { const r = RT(N, N, { count: 2, mips: true, wrap: THREE.RepeatWrapping, aniso: gfx.q.aniso }); return r; });
  tWave = new THREE.DataTexture(new Float32Array(64 * 3 * 4), 64, 3, THREE.RGBAFormat, THREE.FloatType);
  mW = pass(`layout(location=1) out vec4 o1;uniform sampler2D tW;uniform int uC,uN;uniform float uT,uL,uChop;void main(){vec3 D=vec3(0.);vec2 S=vec2(0.);float xx=0.,zz=0.,xz=0.;for(int i=0;i<uN;i++){vec4 w=texelFetch(tW,ivec2(i,uC),0);vec2 k=w.xy*6.2831853/uL;float kl=length(k);if(w.z==0.)continue;float om=sqrt(9.81*kl);float p=6.2831853*dot(w.xy,vUv)-om*uT+w.w;float s=sin(p),c=cos(p),a=w.z;vec2 n=k/kl;D.y+=a*c;D.xz-=n*a*s*uChop;S-=k*a*s;xx-=n.x*k.x*a*c*uChop;zz-=n.y*k.y*a*c*uChop;xz-=n.x*k.y*a*c*uChop;}
float J=(1.+xx)*(1.+zz)-xz*xz;o=vec4(D,J);o1=vec4(S,xx,zz);}`, { tW: tWave, uC: 0, uN: 56, uT: 0, uL: 1, uChop: oc.uChop });
  setSpectrum(spec);
  const cs = { uD0: rts[0].textures[0], uD1: rts[1].textures[0], uD2: rts[2].textures[0], uS0: rts[0].textures[1], uS1: rts[1].textures[1], uS2: rts[2].textures[1] };
  mt = mat({ defines: { SSR: gfx.q.ssr }, uniforms: { ...cs, uAmp: oc.uAmp, uH: { value: null }, uDeep: new THREE.Vector3(.004, .03, .045), uShal: new THREE.Vector3(.05, .3, .28), uAbs: new THREE.Vector3(.35, .09, .06), uFoam: 1, uBio: 0, tC: null, tDp: null, uIVP: cam.iVP, uVP: cam.VP, uPx: new THREE.Vector2(), uWk: Array.from({ length: 4 }, () => new THREE.Vector4()) },
    vs: /* glsl */`in vec3 position;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 uCam;uniform float uAmp;uniform sampler2D uD0,uD1,uH;out vec3 vP;out vec2 vG;out float vA;
void main(){vec2 g=uCam.xz+position.xz;float r=length(position.xz),sp=position.y;float h=textureLod(uH,g/10240.+.5,0.).r;if(any(greaterThan(abs(g),vec2(5100.))))h=-40.;float sh=mix(.12,1.,smoothstep(0.,-26.,h))*uAmp;
 vec3 D=textureLod(uD0,g/487.,log2(max(sp/1.9,1.))).xyz*smoothstep(6500.,1500.,r);D+=textureLod(uD1,g/83.,log2(max(sp/.32,1.))).xyz*smoothstep(900.,200.,r);D*=sh;vG=g;vA=sh;vec3 p=vec3(g.x+D.x,D.y,g.y+D.z);p.y-=r*r/(2.*9.0e6);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fs: /* glsl */`in vec3 vP;in vec2 vG;in float vA;out vec4 o;uniform sampler2D uD0,uD1,uD2,uS0,uS1,uS2,uH,tC,tDp;uniform vec3 uDeep,uShal,uAbs;uniform float uFoam,uBio;uniform mat4 uIVP,uVP;uniform vec2 uPx;uniform vec4 uWk[4];
vec3 wp(vec2 uv,float z){vec4 q=uIVP*vec4(uv*2.-1.,z*2.-1.,1.);return q.xyz/q.w;}
void main(){vec2 uv=gl_FragCoord.xy*uPx;vec3 V=uCam-vP;float L=length(V);V/=L;
 vec4 s0=texture(uS0,vG/487.),s1=texture(uS1,vG/83.),s2=texture(uS2,vG/17.3);vec4 s0b=texture(uS1,vG.yx/331.+.37);
 float f1=exp(-L/2600.),f2=exp(-L/420.);vec4 s=(s0+s1*(.35+.65*f1)+s2*f2)*vA+s0b*.35*vA*(1.-f1*.6);
 {float w=smoothstep(500.,2600.,L);if(w>0.){vec2 r=vec2(.8192*vG.x-.5736*vG.y,.5736*vG.x+.8192*vG.y);vec4 q=texture(uS0,r/811.+.13);vec2 k=vec2(.8192*q.x+.5736*q.y,-.5736*q.x+.8192*q.y);vec2 r2=vec2(.2588*vG.x+.9659*vG.y,-.9659*vG.x+.2588*vG.y);vec4 p=texture(uS0,r2/1373.+.61);vec2 m=vec2(.2588*p.x-.9659*p.y,.9659*p.x+.2588*p.y);s.xy=mix(s.xy,(s.xy*.42+(k*.8+m*.7)*vA)*exp(-L/15000.),w);s.zw*=1.-w;}s*=mix(1.,.62+.7*vn(vG/640.+uTime*.01)+.25*vn(vG/170.),smoothstep(150.,900.,L));}
 vec2 sl=s.xy/max(1.+s.zw,.35);
 for(int i=0;i<4;i++){if(uWk[i].z<=0.)continue;vec2 d=vP.xz-uWk[i].xy;float r=length(d);float R=uWk[i].z;float rp=sin(r*1.9-uTime*13.)*exp(-pow((r-R*.45)/(R*.5),2.))*uWk[i].w;sl+=d/(r+.1)*rp*.5+(vec2(vn(vP.xz*2.6+uTime*6.),vn(vP.zx*2.6-uTime*6.))-.5)*1.3*uWk[i].w*exp(-r*r/(R*R*.4));}
 if(uWet>.5){vec2 g=vP.xz*.9;vec2 i=floor(g);float h=h21(i),t=fract(uTime*1.3+h);vec2 c=g-i-.5;float r=length(c);sl+=c/(r+.01)*sin(r*34.-t*20.)*smoothstep(.42*t+.1,.42*t,r)*(1.-t)*.5*f2;}
 vec3 N=normalize(vec3(-sl.x,1.,-sl.y));if(dot(N,V)<.02)N=normalize(N+V*(.04-dot(N,V)));
 float hT=textureLod(uH,vG/WS+.5,0.).r;if(any(greaterThan(abs(vG),vec2(5100.))))hT=-40.;float dep=max(vP.y-hT,0.);
 // brekingsbeeld
 vec2 ru=uv+N.xz*.05*sat(dep*.2)/(1.+L*.012);float z=texture(tDp,ru).r;vec3 B=wp(ru,z);if(distance(B,uCam)<L){ru=uv;z=texture(tDp,ru).r;B=wp(ru,z);}
 float th=z>=1.?200.:max(distance(B,vP),0.);vec3 bg=z>=1.?vec3(0.):texture(tC,ru).rgb;vec3 Tr=exp(-uAbs*th);
 float cs=cloudVis(vP)*terrVis(vP);float vis=uSmOn>.5?sunVis(vP,N):cs;
 vec3 amb=irr(vec3(0,1,0));vec3 sun=uSunCol*cs*max(uSunDir.y,.05);float shl=exp(-dep*.13);vec3 sc=mix(uDeep,uShal,shl);
 vec4 d0=texture(uD0,vG/487.);float crest=sat((vP.y+.4)*.32);float back=pow(max(dot(V,-normalize(vec3(uSunDir.x,-.12,uSunDir.z))),0.),3.);
 vec3 sss=uShal*(uSunCol*cs)*(crest*(.05+.35*back)*pow(1.-max(dot(N,V),0.),1.5));
 vec3 body=sc*(amb*2.4+sun*.75)+sss*.9;
 for(int i=0;i<6;i++){float R=uPL[i].w;if(R<=0.)continue;vec3 l=uPL[i].xyz-vP;float d2=dot(l,l);if(d2<R*R)body+=uPLc[i]*sc*pow(1.-d2/(R*R),2.)/(1.+d2*.002)*.5;}
 vec3 wat=bg*Tr+body*(1.-Tr);
 // reflectie
 vec3 Rr=reflect(-V,N);Rr.y=abs(Rr.y)+.004;Rr=normalize(Rr);float ro=mix(.1,.34,1.-exp(-L/3800.));vec3 ref=envL(Rr,ro*.75);
#if SSR>0
 {float st=3.+L*.02;vec3 p=vP+Rr*st*(.4+.6*ign(gl_FragCoord.xy+uTime*43.));float hit=0.;vec2 hu2;for(int i=0;i<SSR;i++){vec4 q=uVP*vec4(p,1.);vec2 u=q.xy/q.w*.5+.5;if(q.w<0.||any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))break;float zz=texture(tDp,u).r;if(zz<1.){vec3 w=wp(u,zz);float a=distance(uCam,p)-distance(uCam,w);if(a>0.&&a<st*3.+8.&&w.y>.3){hit=1.;hu2=u;break;}}p+=Rr*st;st*=1.28;}
 if(hit>0.){vec2 e=smoothstep(vec2(0.),vec2(.1),hu2)*smoothstep(vec2(1.),vec2(.9),hu2);ref=mix(ref,min(texture(tC,hu2).rgb,vec3(20.)),e.x*e.y);}}
#endif
 float nv=max(dot(N,V),0.);float F=.02+.98*pow(1.-nv,5.)*(1.-.55*ro);
 vec3 H=normalize(V+uSunDir);float nh=max(dot(N,H),0.);float a=mix(.0035,.045,1.-exp(-L/2600.));float Dd=D_G(nh,sqrt(a)*.75);float Fs=.02+.98*pow(1.-max(dot(H,V),0.),5.);vec3 spec=uSunCol*vis*min(Dd*Fs*.25/max(nv,.12),60.)*step(0.,uSunDir.y);
 spec+=beamL(vP)*.03;
 for(int i=0;i<6;i++){float R=uPL[i].w*2.5;if(R<=0.)continue;vec3 l=uPL[i].xyz-vP;float d=length(l);if(d<R){vec3 h=normalize(V+l/d);spec+=uPLc[i]*D_G(max(dot(N,h),0.),.12)*(1.-d/R)*.012;}}
 if(uFlash.w>0.){vec3 h=normalize(V+normalize(uFlash.xyz-vP));spec+=vec3(.7,.8,1.)*uFlash.w*(.05+D_G(max(dot(N,h),0.),.2)*.1);}
 vec3 c=mix(wat,ref,F)+spec;
 // schuim
 float J=texture(uD0,vG/487.).w+(texture(uD1,vG/83.).w-1.)*.6*vA;float ft=vn(vG*1.7+uTime*.12)*.5+vn(vG*4.3-uTime*.2)*.3+vn(vG*.31)*.5;float fm=smoothstep(.72,.2,J)*uFoam;float lace=smoothstep(.35,.95,ft);float foam=fm*lace;
 float wv=sin(dep*1.15+uTime*.95+vn(vG*.035)*6.)*.5+.5;float shore=smoothstep(7.5,.4,dep)*step(-1.,hT+30.);foam=max(foam,shore*smoothstep(.55,.98,wv*.55+ft*.42)*.95);foam=max(foam,smoothstep(1.7,.1,min(dep,th*.8))*smoothstep(.25,.65,ft));
 for(int i=0;i<4;i++){if(uWk[i].z<=0.)continue;float r=distance(vP.xz,uWk[i].xy);foam=max(foam,uWk[i].w*smoothstep(uWk[i].z,uWk[i].z*.2,r)*smoothstep(.45,.8,ft)*.8);}
 foam*=exp(-L/9000.);vec3 fc=vec3(.82)*(amb+uSunCol*vis*max(dot(N,uSunDir),.1)/PI*.95);c=mix(c,fc,sat(foam));
 if(uBio>0.){float g=sat(fm*lace*1.4+shore*smoothstep(.5,1.,wv*.5+ft*.5)*.3+.02);for(int i=0;i<4;i++)if(uWk[i].z>0.)g+=uWk[i].w*smoothstep(uWk[i].z*1.3,0.,distance(vP.xz,uWk[i].xy))*ft*1.6;c+=vec3(.02,.42,.5)*g*uBio*exp(-L/1500.);}
 o=vec4(c,1.);}` });
  buildMesh();
  hooks.pre.push(() => { const u = mt.uniforms; u.tC.value = targets.A.texture; u.tDp.value = targets.A.depthTexture; u.uPx.value.set(1 / size.w, 1 / size.h); update(); });
}
function buildMesh() {
  const Rn = gfx.q.ocR, S = gfx.q.ocS, r0 = 1.2, r1 = 42000, g = Math.pow(r1 / r0, 1 / (Rn - 1)), pos = new Float32Array((Rn * S + 1) * 3), idx = new Uint32Array((Rn - 1) * S * 6 + S * 3); let k = 3, n = 0;
  pos[1] = .5; for (let i = 0; i < Rn; i++) { const r = r0 * g ** i; for (let j = 0; j < S; j++) { const a = (j + (i & 1) * .5) / S * Math.PI * 2; pos[k++] = Math.cos(a) * r; pos[k++] = Math.max(r * (g - 1), r * 2 * Math.PI / S); pos[k++] = Math.sin(a) * r; } }
  for (let j = 0; j < S; j++) idx.set([0, 1 + (j + 1) % S, 1 + j], (n += 3) - 3);
  for (let i = 0; i < Rn - 1; i++) for (let j = 0; j < S; j++) { const a = 1 + i * S + j, b = 1 + i * S + (j + 1) % S, c = a + S, d = b + S; idx.set([a, b, c, b, d, c], (n += 6) - 6); }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(pos, 3)); ge.setIndex(new THREE.BufferAttribute(idx, 1)); if (mesh) { waterScene.remove(mesh); mesh.geometry.dispose(); } mesh = new THREE.Mesh(ge, mt); mesh.frustumCulled = false; mt.side = THREE.DoubleSide; waterScene.add(mesh);
}
export function quality() { mt.defines.SSR = gfx.q.ssr; mt.needsUpdate = true; buildMesh(); }
export function setSpectrum(s) { // wind m/s, richting rad, amp-factor
  spec = s; const d = tWave.image.data, N = 64; let seed = 1234; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; waves = [];
  const wp = 9.81 * .87 / s.wind, band = [[1, 12], [2, 14], [3, 22]];
  for (let c = 0; c < 3; c++) { const L = LEN[c], [k0, k1] = band[c]; let sum = 0; const used = new Set(), list = [];
    for (let i = 0; i < N; i++) { let kx, kz, tries = 0; do { const m = k0 * Math.pow(k1 / k0, (i + rnd()) / N), g = (rnd() + rnd() + rnd() - 1.5) * (1.1 + .35 * c) + (rnd() < .12 ? 2.2 : 0); kx = Math.round(Math.cos(s.dir + g) * m); kz = Math.round(Math.sin(s.dir + g) * m); } while ((used.has(kx + ',' + kz) || (!kx && !kz)) && tries++ < 20); used.add(kx + ',' + kz);
      const k = Math.hypot(kx, kz) * 2 * Math.PI / L, w = Math.sqrt(9.81 * k), S = .0081 * 96 * Math.pow(w, -5) * Math.exp(-1.25 * Math.pow(wp / w, 4)); const dw = w * .5 * Math.log(k1 / k0) / N; const a = Math.sqrt(2 * S * dw) * 1.05 * s.amp * [1, 1.5, 1.9][c]; list.push([kx, kz, a, rnd() * 6.283]); }
    list.sort((a, b) => b[2] * Math.hypot(b[0], b[1]) - a[2] * Math.hypot(a[0], a[1])); list.forEach((w, i) => { d.set(w, (c * N + i) * 4); if (c < 2) waves.push([w[0] * 2 * Math.PI / L, w[1] * 2 * Math.PI / L, w[2], w[3]]); }); }
  waves.sort((a, b) => b[2] - a[2]); waves.length = 24; tWave.needsUpdate = true;
}
export function setup(e, hTex) { const u = mt.uniforms; setSpectrum(e.sea || { wind: 9, dir: .6, amp: 1 }); u.uH.value = hTex; const w = e.water || {}; u.uDeep.value.fromArray(w.deep || [.004, .03, .045]); u.uShal.value.fromArray(w.shal || [.05, .3, .28]); u.uAbs.value.fromArray(w.abs || [.35, .09, .06]); u.uFoam.value = w.foam ?? 1; u.uBio.value = w.bio || 0; mt.uniforms.uWk.value.forEach(v => v.set(0, 0, 0, 0)); }
export function update() { const t = G.uTime.value; for (let c = 0; c < 3; c++) { const u = mW.uniforms; u.uC.value = c; u.uN.value = gfx.q.waveN; u.uT.value = t; u.uL.value = LEN[c]; draw(mW, rts[c]); } }
export const wakes = () => mt.uniforms.uWk.value;
export function heightAt(x, z) { let h = 0; const t = G.uTime.value; for (const w of waves) h += w[2] * Math.cos(w[0] * x + w[1] * z - Math.sqrt(9.81 * Math.hypot(w[0], w[1])) * t + w[3]); return h; }
