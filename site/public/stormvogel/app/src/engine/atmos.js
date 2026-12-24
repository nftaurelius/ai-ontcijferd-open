// Fysische atmosfeer (Rayleigh/Mie/ozon, meervoudige verstrooiing), omgevingslicht en volumetrische wolken.
import { THREE, G, RT, pass, mat, draw, mats, cam, post } from './gfx.js';
import * as gfx from './gfx.js';
import { NOISE, GLOB, HEAD, FSV } from './glsl.js';

const ATM = /* glsl */`const float Rg=6360e3,Rt=6460e3;const vec3 bR=vec3(5.802,13.558,33.1)*1e-6,bO=vec3(.650,1.881,.085)*1e-6;uniform float uMie;
void med(float h,out vec3 sR,out float sM,out vec3 ex){float r=exp(-h/8000.),m=exp(-h/1200.);sR=bR*r;sM=3.996e-6*uMie*m;ex=sR+sM*1.11+bO*max(0.,1.-abs(h-25000.)/15000.);}
float hit(vec3 o,vec3 d,float R){float b=dot(o,d),c=dot(o,o)-R*R;float D=b*b-c;if(D<0.)return -1.;D=sqrt(D);float a=-b-D;if(a>0.)return a;a=-b+D;return a>0.?a:-1.;}`;
const TLUT = /* glsl */`uniform sampler2D tT;vec3 Tr(float h,float mu){return textureLod(tT,vec2(mu*.5+.5,sqrt(clamp(h/100e3,0.,1.))),0.).rgb;}`;
const MSL = /* glsl */`uniform sampler2D tM;vec3 Ms(float h,float mu){return textureLod(tM,vec2(mu*.5+.5,clamp(h/100e3,0.,1.)),0.).rgb;}`;
const PH = `float pR(float c){return 3./(16.*PI)*(1.+c*c);}float pM(float c){float g=.8;return 3./(8.*PI)*((1.-g*g)*(1.+c*c))/((2.+g*g)*pow(1.+g*g-2.*g*c,1.5));}`;

let tT, tM, tS, tEnv, tEnvS, mT, mM, mS, mEnv, mEnvS, n3, weather, mCs, tCs, mMarch, mTemp;
export const cl = { uCB: { value: 900 }, uCT: { value: 2300 }, uCov: { value: .5 }, uDen: { value: .03 }, uWind: { value: new THREE.Vector2() }, uN3: { value: null }, uW: { value: null }, uEye: { value: new THREE.Vector4(0, 0, 0, 0) }, uCtint: { value: new THREE.Vector3(1, 1, 1) }, uAmb: { value: 1 } };

const DENS = /* glsl */`uniform sampler3D uN3;uniform sampler2D uW;uniform float uCB,uCT,uCov,uDen,uAmb;uniform vec2 uWind;uniform vec4 uEye;uniform vec3 uCtint;
float rm(float v,float a,float b,float c,float d){return c+(v-a)/(b-a)*(d-c);}
float covAt(vec2 xz,out float ty){vec4 w=textureLod(uW,(xz+uWind)/26000.,0.);ty=w.g;float c=sat(rm(w.r,1.-uCov,1.,0.,1.)*1.5);if(uEye.w>0.){vec2 e=xz-uEye.xy;float d=length(e);float a=atan(e.y,e.x);d+=260.*sin(a*3.+d*.0016+uWind.x*.0006)+170.*sin(a*7.-d*.003);float wall=smoothstep(uEye.z,uEye.z*1.22,d);c=max(c*wall,wall*smoothstep(uEye.z*2.3,uEye.z*1.25,d)*.95);ty=mix(ty,1.,wall*smoothstep(uEye.z*2.2,uEye.z*1.4,d));}return c;}
float dens(vec3 p,bool hi){float h=(p.y-uCB)/(uCT-uCB);if(h<0.||h>1.)return 0.;float ty;float c=covAt(p.xz+h*vec2(220.,90.),ty);if(c<.01)return 0.;
 float top=mix(.3,1.,ty);float g=smoothstep(0.,.09,h)*smoothstep(top,top*.55,h);vec3 q=p;q.xz+=uWind;q.y*=1.15;vec4 n=textureLod(uN3,q/4300.,0.);float b=n.r*g;
 float d=sat(rm(b,1.-c,1.,0.,1.))*c;if(d<=0.)return 0.;
 if(hi){vec4 e=textureLod(uN3,q/690.+vec3(0.,uTime*.0009,0.),0.);float w=mix(e.g,1.-e.g,sat(h*5.))*.55+mix(e.b,1.-e.b,sat(h*5.))*.45;d=sat(rm(d,w*.42,1.,0.,1.));}
 else d=sat(d-.07);
 return d*(.5+1.2*h);}
`;
const LIGHTF = /* glsl */`
float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(4.*PI*k*sqrt(k));}
float lod2(vec3 p,int n){float s=55.,od=0.;vec3 q=p;for(int i=0;i<n;i++){q+=uSunDir*s;od+=dens(q,i<2)*s;s*=1.9;}return od*uDen;}
vec3 lit(vec3 p,float od,float c,float h){float a=1.,b=1.,k=1.,s=0.;for(int i=0;i<3;i++){s+=a*(mix(hg(c,.78*k),hg(c,-.22*k),.35))*exp(-od*b);a*=.55;b*=.32;k*=.5;}
 vec3 am=mix(irr(vec3(0.,-1.,0.))*1.1,irr(vec3(0.,1.,0.)),sat(h*1.3+.12))*uAmb;vec3 L=uSunCol*s*PI*1.05*uCtint+am;
 if(uFlash.w>0.){float d=distance(p.xz,uFlash.xz);L+=vec3(.7,.78,1.)*uFlash.w*(1.6*exp(-d/900.)+.12);}
 for(int i=0;i<3;i++){float R=uPL[i].w;if(R>0.)L+=uPLc[i]*.05*exp(-distance(p,uPL[i].xyz)/R*3.);}
 return L;}
`;

export function init() {
  tT = RT(256, 64); tM = RT(32, 32); tS = RT(384, 192); tS.texture.wrapS = THREE.RepeatWrapping; tEnv = RT(512, 256, { mips: true }); tEnv.texture.wrapS = THREE.RepeatWrapping; tEnvS = RT(64, 32);
  const mie = { value: 1 }; cl.mie = mie;
  mT = pass(ATM + `void main(){float h=vUv.y*vUv.y*100e3,mu=vUv.x*2.-1.;vec3 p=vec3(0.,Rg+h+1.,0.),d=vec3(sqrt(max(0.,1.-mu*mu)),mu,0.);if(hit(p,d,Rg)>0.){o=vec4(0.);return;}float L=hit(p,d,Rt);vec3 od=vec3(0.);for(int i=0;i<48;i++){float t=(float(i)+.5)/48.;t=t*t*L;float dt=2.*(float(i)+.5)/48./48.*L;vec3 q=p+d*t,sR,e;float sM;med(length(q)-Rg,sR,sM,e);od+=e*dt;}o=vec4(exp(-od),1.);}`, { uMie: mie });
  mM = pass(ATM + TLUT + PH + `void main(){float h=vUv.y*100e3+1.,mu=vUv.x*2.-1.;vec3 p=vec3(0.,Rg+h,0.),s=vec3(sqrt(max(0.,1.-mu*mu)),mu,0.);vec3 Lt=vec3(0.),ft=vec3(0.);for(int k=0;k<64;k++){float a=float(k)*2.39996,z=1.-2.*(float(k)+.5)/64.;vec3 d=vec3(cos(a)*sqrt(1.-z*z),z,sin(a)*sqrt(1.-z*z));float g=hit(p,d,Rg),L=g>0.?g:hit(p,d,Rt);vec3 T=vec3(1.),Lk=vec3(0.),fk=vec3(0.);float dt=L/20.;for(int i=0;i<20;i++){vec3 q=p+d*(float(i)+.5)*dt,sR,e;float sM;float r=length(q);med(r-Rg,sR,sM,e);vec3 st=exp(-e*dt);vec3 sc=sR+sM;vec3 su=Tr(r-Rg,dot(q/r,s));Lk+=T*sc*su*(1.-st)/max(e,1e-9)/(4.*PI);fk+=T*sc*(1.-st)/max(e,1e-9);T*=st;}
if(g>0.){vec3 n=normalize(p+d*g);Lk+=T*Tr(0.,dot(n,s))*max(dot(n,s),0.)*.1/PI;}Lt+=Lk/64.;ft+=fk/64.;}o=vec4(Lt/(1.-ft),1.);}`, { uMie: mie, tT: tT.texture });
  mS = pass(ATM + TLUT + MSL + PH + `uniform vec3 uS,uI,uAdd,uZen;void main(){float az=(vUv.x-.5)*2.*PI,v=vUv.y*2.-1.;float el=sign(v)*v*v*.5*PI;vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az));vec3 p=vec3(0.,Rg+450.,0.);float g=hit(p,d,Rg),L=g>0.?g:hit(p,d,Rt);float c=dot(d,uS);vec3 T=vec3(1.),C=vec3(0.);const int N=40;for(int i=0;i<N;i++){float t0=float(i)/float(N),t1=(float(i)+1.)/float(N);t0*=t0;t1*=t1;float dt=(t1-t0)*L;vec3 q=p+d*(t0*L+dt*.5),sR,e;float sM;float r=length(q);float h=r-Rg;med(h,sR,sM,e);float mu=dot(q/r,uS);vec3 st=exp(-e*dt);vec3 S=(sR*pR(c)+sM*pM(c))*Tr(h,mu)+(sR+sM)*Ms(h,mu);C+=T*S*(1.-st)/max(e,1e-9);T*=st;}
if(g>0.){C+=T*Tr(0.,uS.y)*max(uS.y,0.)*.06/PI;}C*=uI;C+=uAdd*exp(-max(d.y,0.)*3.)+uZen*sat(d.y);o=vec4(C,1.);}`, { uMie: mie, tT: tT.texture, tM: tM.texture, uS: G.uSunDir.value, uI: new THREE.Vector3(10, 10, 10), uAdd: new THREE.Vector3(), uZen: new THREE.Vector3() });
  // 3D-ruis: R=perlin-worley, G/B=worley-fbm
  const N3 = gfx.q.cSteps < 30 || window.__fast ? 64 : 96; n3 = new THREE.WebGL3DRenderTarget(N3, N3, N3, { depthBuffer: false }); const t = n3.texture; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType;
  const mN = pass(NOISE + `uniform float uZ;vec3 hm(ivec3 i,int m){return h33i(((i%m)+m)%m);}
float wl(vec3 p,int m){p*=float(m);ivec3 i=ivec3(floor(p));vec3 f=fract(p);float d=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec3 k=ivec3(x,y,z);vec3 r=vec3(k)+hm(i+k,m)-f;d=min(d,dot(r,r));}return 1.-sqrt(min(d,1.));}
float gd(ivec3 i,int m,vec3 f){vec3 g=hm(i,m)*2.-1.;return dot(normalize(g+1e-4),f);}
float pn(vec3 p,int m){p*=float(m);ivec3 i=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
#define g(a,b,c) gd(i+ivec3(a,b,c),m,f-vec3(a,b,c))
return mix(mix(mix(g(0,0,0),g(1,0,0),u.x),mix(g(0,1,0),g(1,1,0),u.x),u.y),mix(mix(g(0,0,1),g(1,0,1),u.x),mix(g(0,1,1),g(1,1,1),u.x),u.y),u.z);}
void main(){vec3 p=vec3(vUv,uZ);float pf=0.,a=.5;int m=4;for(int i=0;i<4;i++){pf+=a*pn(p,m);m*=2;a*=.5;}pf=clamp(pf*1.15+.5,0.,1.);float w4=wl(p,4),w8=wl(p,8),w16=wl(p,16),w32=wl(p,32);float wf=w4*.625+w8*.25+w16*.125;float pw=wf+(1.-wf)*0.+pf*(1.-wf)*.9;pw=clamp((pw-.32)/.6,0.,1.);o=vec4(pw,w8*.625+w16*.25+w32*.125,w16*.65+w32*.35,pf);}`, { uZ: 0 });
  for (let i = 0; i < N3; i++) { mN.uniforms.uZ.value = (i + .5) / N3; draw(mN, n3, i); } cl.uN3.value = t;
  weather = RT(512, 512, { wrap: THREE.RepeatWrapping, type: THREE.UnsignedByteType });
  draw(pass(NOISE + `float vp(vec2 p,float m){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(a,b) h21(mod(i+vec2(a,b),m)+m*13.)
return mix(mix(H(0,0),H(1,0),f.x),mix(H(0,1),H(1,1),f.x),f.y);}
float wp(vec2 p,float m){vec2 i=floor(p),f=fract(p);float d=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=vec2(x,y),q=mod(i+k,m);vec2 r=k+vec2(h21(q+m),h21(q+m*3.+7.))-f;d=min(d,dot(r,r));}return 1.-sqrt(d);}
void main(){float a=0.,s=.5,m=5.;vec2 w=vUv+.03*vec2(vp(vUv*7.,7.),vp(vUv*7.+3.,7.));for(int i=0;i<5;i++){a+=s*vp(fract(w)*m,m);m*=2.;s*=.5;}float c=wp(fract(w)*9.,9.)*.6+wp(fract(w)*17.,17.)*.4;float t=vp(vUv*6.+9.,6.)*.6+vp(vUv*13.,13.)*.4;o=vec4(clamp(a*.55+c*.55,0.,1.),smoothstep(.2,.75,t),0.,1.);}`), weather); cl.uW.value = weather.texture;
  // wolkenschaduw
  tCs = RT(512, 512); G.uCloudSh.value = tCs.texture;
  mCs = mat({ vs: FSV, uniforms: cl, depthTest: false, depthWrite: false, fs: DENS + `in vec2 vUv;out vec4 o;void main(){vec2 q=(vUv-.5)*14000.;float sy=max(uSunDir.y,.06);float od=0.;for(int i=0;i<10;i++){float h=(float(i)+.5)/10.;float y=mix(uCB,uCT,h);vec3 p=vec3(q.x+uSunDir.x/sy*y,y,q.y+uSunDir.z/sy*y);od+=dens(p,false);}od*=(uCT-uCB)/10./max(sy,.25)*uDen;float e=smoothstep(.5,.42,max(abs(vUv.x-.5),abs(vUv.y-.5)));o=vec4(mix(1.,.12+.88*exp(-od*.55),e));}` });
  // omgevingspanorama
  mEnv = mat({ vs: FSV, uniforms: { ...cl, uGr: new THREE.Vector3(.02, .05, .07), uSkyMul: 1 }, depthTest: false, depthWrite: false, fs: DENS + LIGHTF + `in vec2 vUv;out vec4 o;uniform vec3 uGr;uniform float uSkyMul;void main(){float az=(vUv.x-.5)*2.*PI,el=(vUv.y-.5)*PI;vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az));vec3 c=skyLut(d)*uSkyMul;float m=max(dot(d,uSunDir),0.);c+=uSunCol*(.1*pow(m,300.)+.012*pow(m,24.));
if(d.y>.015){vec3 O=vec3(uCam.x,30.,uCam.z);float t0=(uCB-30.)/d.y,t1=(uCT-30.)/d.y;t1=min(t1,t0+9000.);if(t0<30000.){float T=1.;vec3 C=vec3(0.);float dt=(t1-t0)/14.;for(int i=0;i<14;i++){vec3 p=O+d*(t0+(float(i)+ign(gl_FragCoord.xy))*dt);float D=dens(p,false);if(D>0.){float h=(p.y-uCB)/(uCT-uCB);vec3 L=lit(p,lod2(p,3),dot(d,uSunDir),h);float a=1.-exp(-D*uDen*dt);C+=T*a*L;T*=1.-a;}}float f=exp(-t0*.00007);c=mix(c,c*T+C,f);}}
else c=mix(c,(irr(vec3(0,1,0))+uSunCol*max(uSunDir.y,0.)*.3)*uGr,smoothstep(.015,-.12,d.y));o=vec4(c,1.);}` });
  mEnvS = pass(`uniform sampler2D tC;void main(){o=textureLod(tC,vUv,3.);}`, { tC: tEnv.texture });
  // hoofdmars
  mMarch = mat({ vs: FSV, uniforms: { ...cl, tD: null, uIVP: cam.iVP, uFr: 0 }, depthTest: false, depthWrite: false, defines: { CS: gfx.q.cSteps, CLS: gfx.q.cLight, VS: gfx.q.vol }, fs: DENS + LIGHTF + `in vec2 vUv;layout(location=0) out vec4 o;layout(location=1) out vec4 o1;uniform sampler2D tD;uniform mat4 uIVP;uniform float uFr;
void main(){ivec2 sz=textureSize(tD,0);float z=texelFetch(tD,ivec2(vUv*vec2(sz)),0).r;vec4 w=uIVP*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 v=w.xyz/w.w-uCam;float L=length(v);vec3 d=v/L;if(z>=1.)L=60000.;
 float j=fract(ign(gl_FragCoord.xy)+uFr*.61803399);
 float Lm=min(L,11000.),li=0.,lw=0.;for(int i=0;i<VS;i++){float t=(float(i)+j)/float(VS);t=t*t*Lm+20.;vec3 p=uCam+d*t;float k=exp(-max(p.y,0.)/uFog.y)*sqrt(t);li+=k*terrVis(p)*cloudVis(p);lw+=k;}li/=max(lw,1e-6);
 float t0=0.,t1=L;float a=(uCB-uCam.y)/d.y,b=(uCT-uCam.y)/d.y;if(abs(d.y)<1e-4){if(uCam.y<uCB||uCam.y>uCT)t1=-1.;}else{t0=max(min(a,b),0.);t1=min(max(a,b),L);}t1=min(t1,30000.);
 vec3 C=vec3(0.);float T=1.,md=0.,mw=0.;
 if(t1>t0){float k=56./float(CS);float t=t0+j*max(40.,t0*.02)*k;float c=dot(d,uSunDir);
  for(int i=0;i<CS*3/2;i++){if(t>t1||T<.01)break;float s=max(42.,t*.021)*k;vec3 p=uCam+d*t;float D=dens(p,t<9000.);
   if(D>.001){float h=(p.y-uCB)/(uCT-uCB);float od=lod2(p,CLS);vec3 S=lit(p,od,c,h);S*=mix(1.,1.-exp(-D*18.),.35);float e=exp(-D*uDen*min(s,t1-t+1.));C+=T*(1.-e)*S;md+=T*(1.-e)*t;mw+=T*(1.-e);T*=e;t+=s;}else t+=s*1.7;}}
 float m=mw>1e-3?md/mw:min(L,30000.);if(mw>1e-3){vec3 F=fogT(fogOD(uCam,uCam+d*m)+m*2.2e-5);C=C*F+fogCol(d,1.)*(1.-F)*(1.-T);}
 o=vec4(C,T);o1=vec4(m,li,L,1.);}` });
  mTemp = pass(`layout(location=1) out vec4 o1;uniform sampler2D tC,tD,hC,hD;uniform mat4 uIVP,uPVP;uniform float uRst;uniform vec3 uCam;void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(tC,0)-1;vec4 c=texelFetch(tC,p,0),d=texelFetch(tD,p,0);vec4 lo=c,hi=c;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 s=texelFetch(tC,clamp(p+ivec2(x,y),ivec2(0),m),0);lo=min(lo,s);hi=max(hi,s);}
vec4 w=uIVP*vec4(vUv*2.-1.,1.,1.);vec3 r=normalize(w.xyz/w.w-uCam);vec4 q=uPVP*vec4(uCam+r*min(d.x,d.z),1.);vec2 uv=q.xy/q.w*.5+.5;if(uRst>.5||q.w<=0.||any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.)))){o=c;o1=d;return;}
vec4 h=texture(hC,uv),k=texture(hD,uv);vec4 e=(hi-lo)*.25+.004;h=clamp(h,lo-e,hi+e);float a=.09;if(abs(k.z-d.z)>.25*d.z)a=.5;o=mix(h,c,a);o1=vec4(mix(k.x,d.x,.2),mix(k.y,d.y,a),d.z,1.);}`, { tC: null, tD: null, hC: null, hD: null, uIVP: cam.iVP, uPVP: cam.pVP, uRst: 0, uCam: G.uCam.value });
  gfx.clouds.march = (T, fr) => {
    if (fr % 6 === 1 || T.reset) draw(mCs, tCs);
    const U = mMarch.uniforms; U.tD.value = T.B.depthTexture; U.uFr.value = fr % 64; draw(mMarch, T.c2);
    const V = mTemp.uniforms; V.tC.value = T.c2.textures[0]; V.tD.value = T.c2.textures[1]; V.hC.value = T.c1.textures[0]; V.hD.value = T.c1.textures[1]; V.uRst.value = T.reset ? 1 : 0; draw(mTemp, T.c0);[T.c0, T.c1] = [T.c1, T.c0];
  };
}
export function quality() { mMarch.defines.CS = gfx.q.cSteps; mMarch.defines.CLS = gfx.q.cLight; mMarch.defines.VS = gfx.q.vol; mMarch.needsUpdate = true; }

function sunTrans(el, mie) { // CPU-versie van de transmissie-integraal
  const Rg = 6360e3, Rt = 6460e3, d = [Math.cos(el), Math.sin(el)], p = Rg + 300, b = p * d[1], L = -b + Math.sqrt(b * b - p * p + Rt * Rt), N = 80, od = [0, 0, 0];
  for (let i = 0; i < N; i++) { const t = ((i + .5) / N) ** 2 * L, dt = 2 * (i + .5) / N / N * L, x = d[0] * t, y = p + d[1] * t, h = Math.hypot(x, y) - Rg, r = Math.exp(-h / 8000), m = Math.exp(-h / 1200) * 4.44e-6 * mie, o = Math.max(0, 1 - Math.abs(h - 25000) / 15000); od[0] += (5.802e-6 * r + m + .65e-6 * o) * dt; od[1] += (13.558e-6 * r + m + 1.881e-6 * o) * dt; od[2] += (33.1e-6 * r + m + .085e-6 * o) * dt; }
  return od.map(x => Math.exp(-x));
}
// e: beschrijving van licht en weer (zie game/world.js)
export function setup(e) {
  const el = e.sunEl * Math.PI / 180, az = e.sunAz * Math.PI / 180; G.uSunDir.value.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  cl.mie.value = e.mie ?? 1; const I = e.sunI ?? 10, st = e.sunTint || [1, 1, 1], tr = sunTrans(el, cl.mie.value); G.uSunCol.value.set(tr[0] * I * st[0], tr[1] * I * st[1], tr[2] * I * st[2]);
  const U = mS.uniforms; const si = e.skyI ?? I, kt = e.skyTint || [1, 1, 1]; U.uI.value.set(si * kt[0], si * kt[1], si * kt[2]); U.uAdd.value.fromArray(e.skyAdd || [0, 0, 0]); U.uZen.value.fromArray(e.zenAdd || [0, 0, 0]);
  draw(mT, tT); draw(mM, tM); draw(mS, tS); G.uSky.value = tS.texture;
  cl.uCB.value = e.cBase; cl.uCT.value = e.cTop; cl.uCov.value = e.cov; cl.uDen.value = e.cDen ?? .03; cl.uAmb.value = e.cAmb ?? 1; cl.uCtint.value.fromArray(e.cTint || [1, 1, 1]); G.uCloudAmt.value = e.cShadow ?? .85; cl.uEye.value.fromArray(e.eye || [0, 0, 0, 0]);
  G.uFog.value.set(e.fog, e.fogH, e.fogK || 0, e.fogMie ?? 1); G.uFogTint.value.fromArray(e.fogTint || [.75, 1, 1.35]); G.uNight.value = e.night || 0; G.uWet.value = e.wet || 0;
  const S = mats.sky.uniforms; S.uStars.value = e.stars || 0; S.uAur.value = e.aurora || 0; S.uMoon.value = e.moon ? 1 : 0; S.uSunSize.value = e.sunSize ?? .99985; S.uSunI.value = e.discI ?? 12;
  mEnv.uniforms.uGr.value.fromArray(e.ground || [.02, .05, .07]);
  for (let i = 0; i < 9; i++) G.uSH.value[i].set(0, 0, 0); G.uCam.value.set(0, 100, 0); updateEnv(); updateEnv(); // tweede keer: wolken krijgen nu omgevingslicht
}
const px = new Uint16Array(64 * 32 * 4);
export function updateEnv() {
  draw(mEnv, tEnv); G.uEnv.value = tEnv.texture; draw(mEnvS, tEnvS); gfx.R.readRenderTargetPixels(tEnvS, 0, 0, 64, 32, px);
  const L = Array.from({ length: 9 }, () => [0, 0, 0]), f = THREE.DataUtils.fromHalfFloat;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) { const el = ((y + .5) / 32 - .5) * Math.PI, a = ((x + .5) / 64 - .5) * 2 * Math.PI, dw = Math.cos(el) * (Math.PI / 32) * (2 * Math.PI / 64), X = Math.cos(el) * Math.cos(a), Y = Math.sin(el), Z = Math.cos(el) * Math.sin(a), k = (y * 64 + x) * 4;
    const B = [.282095, .488603 * Y, .488603 * Z, .488603 * X, 1.092548 * X * Y, 1.092548 * Y * Z, .315392 * (3 * Z * Z - 1), 1.092548 * X * Z, .546274 * (X * X - Y * Y)];
    for (let c = 0; c < 3; c++) { const v = Math.min(f(px[k + c]), 60) * dw; for (let i = 0; i < 9; i++) L[i][c] += v * B[i]; } }
  const C = [.282095, .488603, .488603, .488603, 1.092548, 1.092548, .315392, 1.092548, .546274], A = [1, 2 / 3, 2 / 3, 2 / 3, .25, .25, .25, .25, .25];
  for (let i = 0; i < 9; i++) G.uSH.value[i].set(L[i][0] * C[i] * A[i], L[i][1] * C[i] * A[i], L[i][2] * C[i] * A[i]);
}
export function tick(dt, wind = 9) { cl.uWind.value.x += dt * wind; cl.uWind.value.y += dt * wind * .35; }
