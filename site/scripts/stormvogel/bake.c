// Terrain baker: noise -> hydraulic erosion -> height16 + flow. Usage: bake <map> <out.raw>
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
#define N 2048
#define SIZE 10240.0f
static float *H,*F,*T; static uint32_t seed=1;
static inline uint32_t hs(uint32_t x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;}
static inline uint32_t h2(int x,int y,uint32_t s){return hs((uint32_t)x*374761393u+(uint32_t)y*668265263u+s*2246822519u);}
static uint64_t rs=88172645463325252ull; static inline float rnd(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return (rs>>40)/(float)(1<<24);}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline float mix(float a,float b,float t){return a+(b-a)*t;}
static float gn(float x,float y,uint32_t s,float*dx,float*dy){ // gradient noise w/ derivs, ~[-1,1]
  int xi=floorf(x),yi=floorf(y);float fx=x-xi,fy=y-yi;
  float u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
  float du=30*fx*fx*(fx*(fx-2)+1),dv=30*fy*fy*(fy*(fy-2)+1);
  float g[4][2];for(int k=0;k<4;k++){float a=(h2(xi+(k&1),yi+(k>>1),s)&0xffff)/65536.f*6.2831853f;g[k][0]=cosf(a);g[k][1]=sinf(a);}
  float a=g[0][0]*fx+g[0][1]*fy,b=g[1][0]*(fx-1)+g[1][1]*fy,c=g[2][0]*fx+g[2][1]*(fy-1),d=g[3][0]*(fx-1)+g[3][1]*(fy-1);
  if(dx){float k=a-b-c+d;*dx=1.5f*(g[0][0]+u*(g[1][0]-g[0][0])+v*(g[2][0]-g[0][0])+u*v*(g[0][0]-g[1][0]-g[2][0]+g[3][0])+du*((b-a)+v*k));
    *dy=1.5f*(g[0][1]+u*(g[1][1]-g[0][1])+v*(g[2][1]-g[0][1])+u*v*(g[0][1]-g[1][1]-g[2][1]+g[3][1])+dv*((c-a)+u*k));}
  return 1.5f*(a+u*(b-a)+v*(c-a)+u*v*(a-b-c+d));}
static float fbm(float x,float y,int o,uint32_t s){float a=.5,r=0;for(int i=0;i<o;i++){r+=a*gn(x,y,s+i,0,0);float t=x*1.6f+y*1.2f;y=-x*1.2f+y*1.6f;x=t;a*=.5f;}return r;}
static float ero(float x,float y,int o,uint32_t s){float a=.5,r=0,dx=0,dy=0;for(int i=0;i<o;i++){float ax,ay;float n=gn(x,y,s+i,&ax,&ay);dx+=ax;dy+=ay;r+=a*(n*.5f+.5f)/(1+(dx*dx+dy*dy)*.7f);float t=x*1.6f+y*1.2f;y=-x*1.2f+y*1.6f;x=t;a*=.5f;}return r;}
static float ridg(float x,float y,int o,uint32_t s){float a=.5,r=0,p=1;for(int i=0;i<o;i++){float n=1-fabsf(gn(x,y,s+i,0,0));n*=n;r+=a*n*p;p=cl(n*1.6f,0,1);float t=x*1.6f+y*1.2f;y=-x*1.2f+y*1.6f;x=t;a*=.5f;}return r;}
typedef struct{float x,y,r,h;}Isl; typedef struct{float x,y,r,h;}Pad;
static float isl(const Isl*L,int n,float x,float y,float wr,uint32_t s,float*hh){float best=-9,h=0;for(int i=0;i<n;i++){
  float dx=x-L[i].x,dy=y-L[i].y;float d=sqrtf(dx*dx+dy*dy)/L[i].r;d+=wr*fbm(x/700+L[i].x,y/700,5,s)*1.1f*(600/(300+L[i].r)+.6f);float m=1-d;if(m>best){best=m;} float w=cl(m*2,0,1);if(w*L[i].h>h)h=w*L[i].h;}
  *hh=h;return best;}
static float cliff(float m,float h,float ch){ // coast profile: m>0 land
  if(m<0)return cl(m*160,-45,0)-2;float c=ch*ss(0,.035f,m);return c+h;}
static float gen(int map,float x,float y){float hh,m;
  float wx=x+260*fbm(x/900,y/900,4,77),wy=y+260*fbm(x/900+9,y/900+4,4,78);
  if(map==0){ // Morgenbaai: green ridge island + satellites
    static const Isl L[]={{900,-1300,2100,1},{-900,-2300,1500,.8},{2600,-300,1000,.55},{-2900,900,800,.5},{-3700,-1500,520,.4},{1200,2300,430,.32},{3700,2500,620,.5},{-1500,3000,360,.3},{-600,1500,260,.2},{4200,-2900,420,.4}};
    m=isl(L,10,wx,wy,.5,5,&hh);float r=ero(wx/1500,wy/1500,9,21);float rg=ridg(wx/1900,wy/1900,7,33);
    float h=hh*(r*330+rg*470*ss(.05,.6,m))*ss(0,.55,m);h+=hh*ss(.05,.5,m)*(ridg(wx/520,wy/520,6,311)*150+ero(wx/300,wy/300,5,331)*50-60);float ch=8+55*ss(-.1,.35,fbm(x/800,y/800,3,9));return cliff(m,h,ch);}
  if(map==1){ // Krijtkloven: chalk plateau sliced by sea canyons
    static const Isl L[]={{0,0,3300,1},{-2700,2300,1300,.8},{3100,-2300,1200,.9},{3300,2300,900,.8},{-3400,-2100,1000,.8}};
    m=isl(L,5,wx,wy,.45,15,&hh);
    float c1=fabsf(fbm(wx/1500+3,wy/1500,4,51))*1500, c2=fabsf(fbm(wx/900+13,wy/900+5,4,57))*900;
    float mv=fabsf(y-520*sinf(x/1050)-120*sinf(x/410+1));float mc=ss(62,120,mv);
    float cut=ss(55,125,c1)*mix(1,ss(34,85,c2),.92f)*mc;
    float pl=150+90*fbm(x/1400,y/1400,4,61)+26*fbm(x/200,y/200,5,63)+70*ss(.2,.8,m);
    float land=ss(0,.04,m);float h=pl*land*cut;if(h<6)return -4-26*(1-ss(0,30,h*5))-cl(-m*60,0,20);
    // strata ledges
    float st=h/34;float f=st-floorf(st);h=mix(h,(floorf(st)+ss(.55,.98,f))*34,.5*ss(.02,.3,cut)*(1-ss(.96,1,cut)));return h;}
  if(map==2){ // Vuurberg: volcano
    static const Isl L[]={{300,-900,3000,1},{-3300,1500,700,.5},{3500,1900,600,.5},{-2600,-3300,520,.5},{2600,3400,420,.4},{-1200,3300,300,.3}};
    m=isl(L,6,wx,wy,.35,25,&hh);float d=hypotf(wx-300,wy+900);float a=atan2f(wy+900,wx-300);
    float cone=940*powf(cl(1-d/3000,0,1),1.75f)*1.3f;float cr=ss(330,190,d);float rim=560*1.0f;
    float rib=fbm(a*6+20,d/900,5,83)*150*ss(3000,1500,d)*ss(250,700,d);
    float h=cone+rib*.9f+ero(x/900,y/900,8,91)*150*ss(0,.4,m)*hh;h=mix(h,fmaxf(h,0)*0+rim-150+30*fbm(x/80,y/80,4,3),cr);
    // breach + lava channel to SE
    float dir=a-.85f-.25f*sinf(d/420);dir=atan2f(sinf(dir),cosf(dir));float ch=fabsf(dir)*d;if(d>150&&d<2900)h-=70*ss(90,20,ch)*ss(2900,2300,d);
    return cliff(m,h,22);}
  if(map==3){ // Noorderfjord
    static const Isl L[]={{-1900,-900,2700,1},{2300,-1300,2300,1},{300,2900,1700,.8},{-3600,2700,900,.6},{3900,2200,1000,.7}};
    m=isl(L,5,wx,wy,.55,35,&hh);float r=ridg(wx/2100+4,wy/2100,9,101),e=ero(wx/1300,wy/1300,9,121);
    float h=hh*(powf(r,1.35f)*1500+e*260)*ss(-.02,.55,m);
    float fj=fabsf(wx-250*sinf(wy/900)-150);float f2=fabsf(wy-1100-300*sinf(wx/1300));float f=fminf(ss(150,620,fj),ss(110,520,f2));
    h+=hh*ss(.05,.5,m)*(ridg(wx/640,wy/640,6,411)*330-90);h*=f;if(m<0||h<7)return cl(fminf(m*160,h-14),-45,-2);return h-5;}
  // 4: Het Oog - ring of basalt spires
  float d=hypotf(x,y);float ring=ss(1500,2100,d)*ss(4600,3600,d);
  float best=0;int gx=floorf(x/620),gy=floorf(y/620);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t q=h2(gx+i,gy+j,7);float cx=(gx+i+.2f+.6f*(q&255)/255.f)*620,cy=(gy+j+.2f+.6f*((q>>8)&255)/255.f)*620;
    float dc=hypotf(cx,cy);float ex=ss(1500,2100,dc)*ss(4700,3700,dc);if(((q>>16)&255)>170)continue;float rr=70+150*((q>>20)&255)/255.f;
    float ddx=wx-260*fbm(cx/900,cy/900,4,77)-cx,ddy=wy-260*fbm(cx/900+9,cy/900+4,4,78)-cy;float dd=hypotf(ddx,ddy)*(1+.5f*fbm(x/90,y/90,4,q));
    float hh2=ex*(110+330*((q>>12)&255)/255.f)*powf(cl(1-dd/rr,0,1),.62f);if(hh2>best)best=hh2;}
  if(best<4)return -30+20*ring;return best+16*fbm(x/60,y/60,5,71)*ss(0,60,best);}
static void erode(int n,int drops,float rad){ // droplet erosion on n*n grid H
  int R=(int)rad;float bw[256];int bi[256],bj[256],bn=0;float sum=0;for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){float d=sqrtf(i*i+j*j);if(d<rad){bw[bn]=rad-d;bi[bn]=i;bj[bn]=j;sum+=bw[bn++];}}for(int k=0;k<bn;k++)bw[k]/=sum;
  float cell=SIZE/n;
  for(int q=0;q<drops;q++){float x=rnd()*(n-8)+3,y=rnd()*(n-8)+3;float dx=0,dy=0,sp=1,wa=1,sed=0;if(H[(int)y*n+(int)x]<2){continue;}
    for(int l=0;l<70;l++){int xi=x,yi=y;float u=x-xi,v=y-yi;int k=yi*n+xi;float a=H[k],b=H[k+1],c=H[k+n],d=H[k+n+1];
      float gx=(b-a)*(1-v)+(d-c)*v,gy=(c-a)*(1-u)+(d-b)*u;float h=a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v;
      dx=dx*.08f-gx/cell*.92f;dy=dy*.08f-gy/cell*.92f;float le=sqrtf(dx*dx+dy*dy);if(le<1e-6f)break;dx/=le;dy/=le;
      x+=dx;y+=dy;if(x<R+2||y<R+2||x>=n-R-3||y>=n-R-3)break;
      int x2=x,y2=y;float u2=x-x2,v2=y-y2;int k2=y2*n+x2;float hn=H[k2]*(1-u2)*(1-v2)+H[k2+1]*u2*(1-v2)+H[k2+n]*(1-u2)*v2+H[k2+n+1]*u2*v2;
      float dh=(hn-h)/cell;F[k]+=wa;float cap=fmaxf(-dh,.012f)*sp*wa*5.5f;
      if(sed>cap||dh>0){float dep=dh>0?fminf(dh,sed):(sed-cap)*.3f;sed-=dep;dep*=cell;H[k]+=dep*(1-u)*(1-v);H[k+1]+=dep*u*(1-v);H[k+n]+=dep*(1-u)*v;H[k+n+1]+=dep*u*v;}
      else{float er=fminf((cap-sed)*.3f,-dh);for(int z=0;z<bn;z++)H[k+bj[z]*n+bi[z]]-=er*bw[z]*cell;sed+=er;}
      sp=sqrtf(fmaxf(0,sp*sp-dh*4));if(sp>4)sp=4;wa*=.985f;if(hn<-1)break;}}}
int main(int c,char**v){int map=atoi(v[1]);H=calloc(N*N,4);F=calloc(N*N,4);T=calloc(N*N,4);
  int n=1024;for(int j=0;j<n;j++)for(int i=0;i<n;i++)H[j*n+i]=gen(map,((i+.5f)/n-.5f)*SIZE,((j+.5f)/n-.5f)*SIZE);
  static const int D1[]={500000,140000,650000,800000,60000},D2[]={1500000,500000,1600000,2000000,250000};
  erode(n,D1[map],3.2f);
  // upsample + micro detail
  memcpy(T,H,n*n*4);float*F1=malloc(n*n*4);memcpy(F1,F,n*n*4);memset(F,0,N*N*4);
  for(int j=0;j<N;j++)for(int i=0;i<N;i++){float x=cl((i+.5f)/2-.5f,1,n-3),y=cl((j+.5f)/2-.5f,1,n-3);int xi=x,yi=y;float u=x-xi,w=y-yi;
    #define CR(p,t) (.5f*((2*p[1])+(-p[0]+p[2])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(-p[0]+3*p[1]-3*p[2]+p[3])*t*t*t))
    float q[4];for(int k=0;k<4;k++){float*p=T+(yi-1+k)*n+xi-1;q[k]=CR(p,u);}float h=CR(q,w);
    float px=((i+.5f)/N-.5f)*SIZE,py=((j+.5f)/N-.5f)*SIZE;
    float sl=hypotf(T[yi*n+xi+1]-T[yi*n+xi],T[(yi+1)*n+xi]-T[yi*n+xi])/10;
    if(h>1)h+=(ridg(px/95,py/95,5,200)-.45f)*(4+26*cl(sl,0,1.2f))*ss(1,25,h);H[j*N+i]=h;F[j*N+i]=F1[yi*n+xi]*2;}
  erode(N,D2[map],2.4f);
  // pads (flat building ground): x y r h(0=auto)
  static const Pad P[5][8]={{{-560,1500,46,0},{1500,420,150,14},{3560,2500,50,0},{-2900,900,60,0}},{{-40,1500,55,0},{-2700,2300,120,0},{3100,-2300,60,0}},{{-3300,1500,60,0},{3500,1900,60,0},{1350,1250,140,16}},{{-950,1750,60,0},{1250,300,60,0},{900,2300,130,14}},{{0,0,0,0}}};
  for(int p=0;p<8;p++){Pad a=P[map][p];if(a.r<=0)continue;float cx=(a.x/SIZE+.5f)*N,cy=(a.y/SIZE+.5f)*N,r=a.r/5;float h=a.h;if(h==0){h=H[(int)cy*N+(int)cx];if(h<12)h=12;}
    for(int j=cy-r*3;j<cy+r*3;j++)for(int i=cx-r*3;i<cx+r*3;i++){float d=hypotf(i-cx,j-cy)/r;d+=.25f*fbm(i/9.f,j/9.f,3,5);float w=1-ss(.9,1.6,d);H[j*N+i]=mix(H[j*N+i],h,w);}
    fprintf(stderr,"pad %g %g h=%g\n",a.x,a.y,h);}
  float mx=0;for(int i=0;i<N*N;i++)if(H[i]>mx)mx=H[i];fprintf(stderr,"map %d max %g\n",map,mx);
  FILE*f=fopen(v[2],"wb");fwrite(H,4,N*N,f);fwrite(F,4,N*N,f);fclose(f);}
