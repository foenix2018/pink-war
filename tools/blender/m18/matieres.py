# matières partagées (ambientCG, CC0) → dist/assets/m18/mat-*.webp : couleur ramenée à une moyenne neutre, relief, rugosité
from PIL import Image;import numpy as np,os
D='../../../dist/assets/m18/';os.makedirs(D,exist_ok=True)
S={'sol':('Concrete034',.55,1),'beton':('Concrete046',.55,1),'platre':('Plaster003',.8,1),'metal':('Metal032',.6,1),'asphalte':('Asphalt031',.5,1),'herbe':('Ground003',.45,1),'coffrage':('Concrete031',.55,1),'bois':('Wood067',.6,1),'parquet':('WoodFloor051',.6,1),'carreau':('Tiles107',.7,1),'ecorce':('Bark012',.8,1),'gravier':('Gravel022',.7,1),'terrazzo':('Terrazzo003',.6,1)}
for k,(a,v,_) in S.items():
    f=lambda s:Image.open(f'tex/{a}/{a}_1K-JPG_{s}.jpg').resize((1024,1024))
    c=np.asarray(f('Color').convert('RGB'),'f4')/255;l=c**2.2;m=l.mean((0,1));g=l.mean(2,keepdims=True);w={'herbe':1,'beton':.5,'parquet':.6,'ecorce':.8,'gravier':.7,'bois':.4}.get(k,.25);l=(g/g.mean())*(1-w)+w*(l/m if k!='herbe' else l/m.mean());l=1+(l-1)*{'metal':.38,'platre':.7,'gravier':.55}.get(k,1);l=np.clip(l*.5,0,1)
    Image.fromarray((l**(1/2.2)*255+.5).astype('u1')).save(D+f'mat-{k}-c.webp',quality=82,method=6);Image.fromarray(np.asarray(f('NormalGL').convert('RGB'))).save(D+f'mat-{k}-n.webp',quality=84,method=6)
    r=np.asarray(f('Roughness').convert('L'),'f4')/255;r=r/r.mean();r=np.clip((1+(r-1)*(.45 if k=='metal' else 1))*.5,0,1);Image.fromarray((r*255).astype('u1')).convert('RGB').save(D+f'mat-{k}-r.webp',quality=78,method=6)
for f in sorted(os.listdir(D)):
    if f.startswith('mat-') and f[-7:] in('-c.webp','-r.webp'): Image.open(D+f).resize((512,512),Image.LANCZOS).save(D+f[:-5]+'-m.webp',quality=82,method=6)
print(sum(os.path.getsize(D+f) for f in os.listdir(D))//1024,'Ko')
