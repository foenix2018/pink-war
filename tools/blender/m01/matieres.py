# matières photographiées propres au chapitre 1 (ambientCG, CC0) → dist/assets/m01/mat-*.webp ; les autres viennent de assets/m18
from PIL import Image;import numpy as np,os
D='../../../dist/assets/m01/';os.makedirs(D,exist_ok=True)
S={'brique':('Bricks059',.7),'brique2':('Bricks090',.6),'parpaing':('Bricks066',.6),'pierre':('Bricks075A',.6),'rouille':('Rust003',.7),'tole':('CorrugatedSteel009',.45),'pave':('PavingStones138',.7),'planche':('Planks021',.5),'mousse':('Moss002',.8),'tissu':('Fabric030',.3),'laque':('PaintedMetal006',0)}
for k,(a,w) in S.items():
    if k=='laque': continue
    f=lambda s:Image.open(f'tex/{a}/{a}_1K-JPG_{s}.jpg').resize((1024,1024))
    l=(np.asarray(f('Color').convert('RGB'),'f4')/255)**2.2;m=l.mean((0,1));g=l.mean(2,keepdims=True);l=(g/g.mean())*(1-w)+w*(l/m);l=np.clip(l*.5,0,1)
    q=dict(quality=82,method=6);Image.fromarray((l**(1/2.2)*255+.5).astype('u1')).save(D+f'mat-{k}-c.webp',**q);Image.fromarray(np.asarray(f('NormalGL').convert('RGB'))).save(D+f'mat-{k}-n.webp',quality=84,method=6)
    r=np.asarray(f('Roughness').convert('L'),'f4')/255;r=r/r.mean();r=np.clip(r*.5,0,1);Image.fromarray((r*255).astype('u1')).convert('RGB').save(D+f'mat-{k}-r.webp',quality=78,method=6)
    c=(np.asarray(f('Color').convert('RGB'),'f4')/255)**2.2;c=c.mean((0,1));print(k,''.join('%02x'%int(255*v**(1/2.2)) for v in c))
for f in sorted(os.listdir(D)):
    if f.startswith('mat-') and f[-7:] in('-c.webp','-r.webp'): Image.open(D+f).resize((512,512),Image.LANCZOS).save(D+f[:-5]+'-m.webp',quality=82,method=6)
print(sum(os.path.getsize(D+f) for f in os.listdir(D))//1024,'Ko')
