// Gedeelde GLSL-bibliotheek: ruis, hemel, mist, schaduw, PBR.
export const NOISE = /* glsl */`
uint hu(uint x){x^=x>>16u;x*=0x7feb352du;x^=x>>15u;x*=0x846ca68bu;x^=x>>16u;return x;}
float h21(vec2 p){uvec2 q=uvec2(ivec2(floor(p)));return float(hu(q.x*374761393u+q.y*668265263u)>>8u)/16777216.;}
vec3 h33i(ivec3 p){uvec3 q=uvec3(p);uint h=hu(q.x*374761393u+q.y*668265263u+q.z*2147483647u);return vec3(h&1023u,(h>>10u)&1023u,(h>>20u)&1023u)/1023.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm2(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return r;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;

export const HEAD = /* glsl */`
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;precision highp sampler2DShadow;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
`;

// Uniforms die elk materiaal deelt (zie gfx.G)
export const GLOB = /* glsl */`
uniform float uTime,uWet,uNight;uniform vec3 uCam,uSunDir,uSunCol;uniform vec4 uFog;uniform vec3 uFogTint;
uniform sampler2D uSky,uEnv,uShH,uCloudSh;uniform vec3 uSH[9];uniform float uCloudAmt;
uniform sampler2DShadow uSm0,uSm1;uniform mat4 uSmM0,uSmM1;uniform float uSmOn;
uniform vec4 uPL[6];uniform vec3 uPLc[6];uniform vec4 uBeamP[3],uBeamD[3];uniform vec4 uFlash;
const float WS=10240.;
vec2 skyUV(vec3 d){float el=asin(clamp(d.y,-1.,1.));return vec2(atan(d.z,d.x)/(2.*PI)+.5,.5+.5*sign(el)*sqrt(abs(el)/(.5*PI)));}
vec3 skyLut(vec3 d){return textureLod(uSky,skyUV(d),0.).rgb;}
vec3 envL(vec3 d,float r){return textureLod(uEnv,vec2(atan(d.z,d.x)/(2.*PI)+.5,asin(clamp(d.y,-1.,1.))/PI+.5),r*6.5).rgb;}
vec3 irr(vec3 n){return max(vec3(0.),uSH[0]+uSH[1]*n.y+uSH[2]*n.z+uSH[3]*n.x+uSH[4]*(n.x*n.y)+uSH[5]*(n.y*n.z)+uSH[6]*(3.*n.z*n.z-1.)+uSH[7]*(n.x*n.z)+uSH[8]*(n.x*n.x-n.y*n.y));}
float terrVis(vec3 p){vec2 uv=p.xz/WS+.5;if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return 1.;float h=textureLod(uShH,uv,0.).r;float s=4.+.02*max(h-p.y,0.);return smoothstep(-s,s,p.y-h+2.);}
float cloudVis(vec3 p){vec2 q=p.xz-uSunDir.xz/max(uSunDir.y,.06)*p.y;float c=textureLod(uCloudSh,q/14000.+.5,0.).r;return mix(1.,c,uCloudAmt);}
float smp(sampler2DShadow s,vec4 c,float r){vec3 q=c.xyz*.5+.5;if(any(lessThan(q,vec3(.004)))||any(greaterThan(q,vec3(.996))))return -1.;
 float a=ign(gl_FragCoord.xy+uTime*61.)*6.283;vec2 e=vec2(cos(a),sin(a))*r,f=vec2(-e.y,e.x);
 return .25*(texture(s,vec3(q.xy+e,q.z))+texture(s,vec3(q.xy-e,q.z))+texture(s,vec3(q.xy+f*.55,q.z))+texture(s,vec3(q.xy-f*.55,q.z)));}
float sunVis(vec3 p,vec3 n){float v=terrVis(p)*cloudVis(p);if(uSmOn>.5&&v>.01){float s=smp(uSm0,uSmM0*vec4(p+n*.05,1.),.0009);if(s<0.){s=smp(uSm1,uSmM1*vec4(p+n*.9,1.),.0007);if(s<0.)s=1.;}v*=s;}return v;}
float fogOD(vec3 a,vec3 b){float H=uFog.y;vec3 d=b-a;float L=length(d);float ya=max(a.y,-10.),yb=max(b.y,-10.);float dy=yb-ya;float k=abs(dy)<.5?exp(-ya/H):H*(exp(-ya/H)-exp(-yb/H))/dy;return uFog.x*L*k+uFog.z*L;}
vec3 fogT(float od){return exp(-od*uFogTint);}
vec3 fogCol(vec3 d,float lit){vec3 q=normalize(vec3(d.x,max(d.y,0.)*.7+.035,d.z));vec3 s=skyLut(q);float m=max(dot(d,uSunDir),0.);float mie=.35*pow(m,6.)+1.1*pow(m,48.);return s*(.55+.45*lit)+uSunCol*mie*.055*lit*uFog.w;}
vec3 addFog(vec3 c,vec3 p){vec3 T=fogT(fogOD(uCam,p));return c*T+fogCol(normalize(p-uCam),1.)*(1.-T);}
float D_G(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float V_S(float nv,float nl,float a){float k=a*.5;return .25/((nv*(1.-k)+k)*(nl*(1.-k)+k));}
vec3 F_S(vec3 f0,float c){return f0+(1.-f0)*pow(1.-c,5.);}
vec3 envBRDF(vec3 f0,float r,float nv){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 q=r*c0+c1;float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;vec2 ab=vec2(-1.04,1.04)*a+q.zw;return f0*ab.x+ab.y;}
vec3 beamL(vec3 p){vec3 r=vec3(0.);for(int i=0;i<3;i++){if(uBeamP[i].w<=0.)continue;vec3 d=p-uBeamP[i].xyz;float L=length(d);d/=L;float c=max(dot(d,uBeamD[i].xyz),dot(d,-uBeamD[i].xyz));r+=vec3(1.,.83,.55)*uBeamP[i].w*smoothstep(.9945,.9995,c)*3e5/(L*L+4e4);}return r;}
vec3 pbr(vec3 p,vec3 n,vec3 v,vec3 alb,float met,float ro,float ao,float vis){
 vec3 f0=mix(vec3(.04),alb,met),df=alb*(1.-met);float nv=max(dot(n,v),.02);ro=clamp(ro,.05,1.);float a=ro*ro;vec3 c=vec3(0.);
 {vec3 l=uSunDir,h=normalize(l+v);float nl=max(dot(n,l),0.);if(nl>0.&&vis>0.){vec3 F=F_S(f0,max(dot(h,v),0.));c+=uSunCol*vis*nl*(df/PI*(1.-F)+F*D_G(max(dot(n,h),0.),a)*V_S(nv,nl,a));}}
 for(int i=0;i<6;i++){float R=uPL[i].w;if(R<=0.)continue;vec3 l=uPL[i].xyz-p;float d2=dot(l,l);if(d2>R*R)continue;l*=inversesqrt(d2);float at=sat(1.-d2/(R*R));at*=at/(1.+d2*.002);c+=uPLc[i]*at*(max(dot(n,l),0.)*.8+.2)*(df/PI+f0*.25);}
 c+=beamL(p)*(df/PI)*(.4+.6*max(n.y,0.));
 vec3 R=reflect(-v,n);float hz=sat(1.+R.y*1.4);
 c+=ao*(irr(n)*df+envL(R,ro)*envBRDF(f0,ro,nv)*mix(ao,1.,.4)*mix(hz,1.,.35));
 if(uFlash.w>0.){vec3 l=normalize(uFlash.xyz-p);c+=vec3(.75,.82,1.)*uFlash.w*(max(dot(n,l),0.)+.25)*(df/PI+f0*.3);}
 return c;}
`;

export const FSV = /* glsl */`in vec3 position;out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
