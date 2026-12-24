# Berekent de vijf hoogtekaarten van Stormvogel (/stormvogel/app/): rood en groen = hoogte, blauw = waterloop.
#   gcc -O3 -o <tijdelijke map>/bake bake.c -lm && python3 bake.py <tijdelijke map> [nummers]
import numpy as np, subprocess, sys, os
from PIL import Image
out=os.path.join(os.path.dirname(__file__),'..','..','public','stormvogel','app','maps'); tmp=sys.argv[1]; names=['morgenbaai','krijtkloven','vuurberg','noorderfjord','oog']
which=[int(a) for a in sys.argv[2:]] or range(5)
ps=[subprocess.Popen([tmp+'/bake',str(m),f'{tmp}/{m}.raw']) for m in which]; [p.wait() for p in ps]
for m in which:
    a=np.fromfile(f'{tmp}/{m}.raw','<f4').reshape(2,2048,2048); h=np.maximum(a[0],-40); f=a[1]
    # underwater smoothing/quantising keeps the file small
    q=np.round((h+60)*10).astype(np.int32); u=h<-6; q[u]=(q[u]//8)*8
    fl=np.clip(np.log1p(f)/np.log(400),0,1); fl=np.where(h<0,0,fl); fl=(np.round(fl*15)*17).astype(np.uint8)
    rgb=np.stack([(q>>8).astype(np.uint8),(q&255).astype(np.uint8),fl],-1)
    p=f'{out}/{names[m]}.webp'; Image.fromarray(rgb).save(p,lossless=True,quality=100,method=6); print(names[m],os.path.getsize(p)//1024,'KB max',h.max(),'land',(h>0).mean())
    gy,gx=np.gradient(h,5.0); n=np.stack([-gx,-gy,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); L=np.array([.6,.45,.66]); s=np.clip(n@L,0,1)
    c=np.where((h>0)[...,None],np.array([200,205,190])*s[...,None],np.array([30,70,110])*(1+h[...,None]/60)); Image.fromarray(np.clip(c,0,255).astype(np.uint8)).resize((900,900)).save(f'{tmp}/prev{m}.png')
