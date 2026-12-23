# matières propres au Creuset (ambientCG, CC0) → dist/assets/creuset/mat-*.webp
from PIL import Image;import numpy as np,os
D='../../../dist/assets/creuset/';T='tex/';N='../m01/tex/'
S={'roche':(T,'Rock035',.10),'refract':(T,'Bricks097',.45),'larmee':(N,'DiamondPlate009',.2)}
for k,(R,a,w) in S.items():
    f=lambda s:Image.open(f'{R}{a}/{a}_1K-JPG_{s}.jpg').resize((1024,1024))
    l=(np.asarray(f('Color').convert('RGB'),'f4')/255)**2.2;m=l.mean((0,1));g=l.mean(2,keepdims=True);g=(g/g.mean())**(.55 if k=='roche' else 1.);l=(g/g.mean())*(1-w)+w*(l/m);
    if k=='roche': # la couleur photographiée est un lichen uniforme : fissures, arêtes et creux viennent du relief
        from scipy.ndimage import gaussian_filter as G
        n=np.asarray(f('NormalGL').convert('RGB'),'f4')/127.5-1;h=np.asarray(f('Displacement').convert('L'),'f4')/255;o=np.asarray(f('AmbientOcclusion').convert('L'),'f4')/255
        W=lambda x,q:G(x,q,mode='wrap');jour=np.clip(.62+.55*n[...,1]-.22*n[...,0],.12,1.5);creux=np.clip(1+5.*(h-W(h,9)),.35,1.6);lit=np.clip(1+1.3*(h-h.mean()),.6,1.4);c=np.clip(W(g[...,0],5),.6,1.5)
        l=(jour*creux*lit*o**1.6*c**.5)[...,None]*(l/np.maximum(l.mean(2,keepdims=True),1e-6));l=l/l.mean()
    l=np.clip(l*.5,0,1)
    Image.fromarray((l**(1/2.2)*255+.5).astype('u1')).save(D+f'mat-{k}-c.webp',quality=82,method=6);Image.fromarray(np.asarray(f('NormalGL').convert('RGB'))).save(D+f'mat-{k}-n.webp',quality=84,method=6)
    r=np.asarray(f('Roughness').convert('L'),'f4')/255;r=np.clip(r/r.mean()*.5,0,1);Image.fromarray((r*255).astype('u1')).convert('RGB').save(D+f'mat-{k}-r.webp',quality=78,method=6)
    for q in 'cr': Image.open(D+f'mat-{k}-{q}.webp').resize((512,512),Image.LANCZOS).save(D+f'mat-{k}-{q}-m.webp',quality=82,method=6)
e=Image.open(T+'Lava004/Lava004_1K-JPG_Emission.jpg').convert('RGB').resize((1024,1024));e.save(D+'lave.webp',quality=84,method=6);e.resize((512,512),Image.LANCZOS).save(D+'lave-m.webp',quality=82,method=6)
# caillebotis pressé : mailles 33 × 33 mm, plats porteurs, huit mailles par répétition
n=512;a=np.zeros((n,n,4),'u1');p=n//8
y,x=np.mgrid[0:n,0:n];u=(x%p)/p;v=(y%p)/p;plat=np.abs(u-.5)<.15;fil=np.abs(v-.5)<.09;m=plat|fil;t=np.where(plat,190-150*np.abs(u-.5)*2,150-200*np.abs(v-.5));a[...,:3]=np.where(m,t,60)[...,None];a[...,3]=np.where(m,255,0);Image.fromarray(a).save(D+'caillebotis.webp',quality=90,method=6)
print(sum(os.path.getsize(D+f) for f in os.listdir(D))//1024,'Ko')
