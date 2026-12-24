# Zeekaartjes voor de missiekeuze van Stormvogel, uit de hoogtekaarten. Voer uit in site/public/stormvogel/app/.
from PIL import Image, ImageFilter
import numpy as np
for f in ['morgenbaai','krijtkloven','vuurberg','noorderfjord','oog']:
    a=np.asarray(Image.open(f'maps/{f}.webp').convert('RGB')).astype(np.float32); h=(a[:,:,0]*256+a[:,:,1])/10-60
    n=1024; h=h.reshape(n,2,n,2).mean((1,3)); g=np.hypot(*np.gradient(h))+1e-3
    paper=np.array([228,218,194.]); sea=np.array([186,205,200.]); deep=np.array([150,182,182.]); ink=np.array([34,52,60.]); land=np.array([214,192,146.])
    c=np.where((h<0)[...,None], sea+(deep-sea)*np.clip(-h/60,0,1)[...,None], land+(paper-land)*np.clip(h/900,0,1)[...,None])
    def line(iv,w,al,m): 
        d=np.abs((h+iv/2)%iv-iv/2)/g; k=np.clip(w-d,0,1)*al*m; return k[...,None]
    for k in (line(100,.9,.42,h>8), line(500,1.5,.7,h>8), line(12,.8,.35,(h<-1)&(h>-57))): c=c*(1-k)+ink*k
    k=(np.clip(1.7-np.abs(h)/g,0,1)*.95)[...,None]; c=c*(1-k)+ink*k
    gy,gx=np.gradient(h); s=np.clip((gx*.7+gy*.7)*.012,-.22,.22)*(h>0); c=c*(1+s[...,None])
    y,x=np.mgrid[0:n,0:n]; k=(((x%128)<1)|((y%128)<1))*.16; c=c*(1-k[...,None])+ink*k[...,None]
    im=Image.fromarray(c.clip(0,255).astype('uint8')).crop((40,40,984,984)).resize((720,720),Image.LANCZOS); im.save(f'maps/kaart_{f}.webp',quality=80,method=6)
