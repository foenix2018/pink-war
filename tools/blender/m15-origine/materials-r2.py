"""M15 matière photographiée 2026-12-25. Sources exactes de N1 et de la campagne, pas de nouveau téléchargement."""
from pathlib import Path
import numpy as np,sys,json
from PIL import Image,ImageDraw,ImageFilter
base,out=map(Path,sys.argv[1:3]);original=Path(sys.argv[3]) if len(sys.argv)>3 else out;s=384;P=s+12;W=P*8;H=P*4
paths={'pierre':'m01/mat-pierre','parpaing':'m01/mat-parpaing','tole':'m01/mat-tole','rouille':'m01/mat-rouille','planche':'m01/mat-planche','pave':'m01/mat-pave','rock':'cc0-m13/rocky_terrain','concrete':'cc0/concrete_floor','paint':'cc0/rusty_painted_metal','steel':'ligne9/l9-metal_plate','tile':'ligne9/l9-long_white_tiles','grate':'ligne9/l9-rusty_metal_grid','gravel':'cc0-m15/forest_ground_04'}
def raw(k,c,size):
 if k=='rock':
  # Existing chapter's close-up geological rock, not the mossy cobblestone scan.
  p=base/'pw-geology/fault-packed.webp';a=np.asarray(Image.open(p).convert('RGBA').resize((size,size),Image.Resampling.BICUBIC),float)
  g=raw('gravel',c,size)
  if c=='c':
   l=a[:,:,:3].mean(axis=2);v=g.mean(axis=2);m=.72*l/l.mean()+.28*v/v.mean();return np.repeat(m[:,:,None]*128,3,axis=2)
  if c=='n':
   h=a[:,:,3]/255;dx=(np.roll(h,-1,1)-np.roll(h,1,1))*1.8;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*1.8;N=np.stack((-dx,dy,np.ones_like(h)),2);N/=np.linalg.norm(N,axis=2,keepdims=True)
   return .84*(N*127+128)+.16*g
  return .8*a[:,:,3:4]+.2*g
 name=paths[k]
 if name.startswith('m01/'):p=base/(name+'-'+{'c':'c','n':'n','r':'r'}[c]+'.webp')
 else:p=base/(name+'_'+{'c':'diff','n':'normal' if name.startswith('cc0/') else 'nor','r':'rough'}[c]+'_512.jpg')
 return np.asarray(Image.open(p).convert('RGB').resize((size,size),Image.Resampling.LANCZOS),dtype=float)
def img(a):return Image.fromarray(np.uint8(np.clip(a,0,255)))
def bake(k,size,tint,rough,metal,contrast=1.,normal=1.):
 a,n,r=[raw(k,c,size) for c in ('c','n','r')];mean=a.mean((0,1));lum=a.mean(axis=2,keepdims=True);factor=np.clip((.92*lum/lum.mean()+.08*a/mean)**contrast,.56,1.55);rgb=factor*np.array(tint)
 n[:,:,:2]=128+(n[:,:,:2]-128)*normal;n[:,:,2]=np.sqrt(np.maximum(0,127**2-(n[:,:,0]-128)**2-(n[:,:,1]-128)**2))+128
 q=r.mean(axis=2);v=rough*255+(q-q.mean())*.82;orm=np.stack((np.full_like(q,255),np.clip(v,rough*255-35,min(255,rough*255+35)),np.full_like(q,metal*255)),axis=-1)
 return [img(rgb),img(n),img(orm)]
# Distinct photographed matter drives enamel flaws, scratches, weathered cladding, real seams and mineral grains.
atlas=[('concrete',(118,121,118),.88,.01,1.1,.9),('rouille',(78,95,96),.79,.16,.92,.6),('rouille',(139,150,155),.48,.76,.53,.45),('rouille',(45,53,60),.62,.52,.62,.45),('parpaing',(172,176,174),.85,.02,.72,.44),('concrete',(171,182,185),.81,.04,.58,.40),('grate',(75,79,80),.75,.52,.90,.85),('rouille',(117,132,142),.72,.47,.54,.39),('planche',(115,105,91),.81,.02,1.5,.9),('paint',(180,137,53),.72,.20,.75,.70),('rouille',(135,93,64),.71,.66,.85,.85),('rouille',(80,97,111),.74,.35,.55,.45),('tole',(63,73,82),.76,.39,.86,.82),('paint',(123,66,72),.78,.24,.98,.85),('steel',(207,220,224),.35,.03,.45,.2),('rock',(100,102,100),.97,.01,1.25,1)]
atlasMaps=[Image.new('RGB',(W,H)) for k in range(3)];emit=Image.new('RGB',(W,H))
signR1=Image.open(original/'albedo.webp').convert('RGB');orN=Image.open(original/'normal.webp').convert('RGB');orO=Image.open(original/'orm.webp').convert('RGB')
for j,(k,*p) in enumerate(atlas):
 baked=bake(k,s,*p)
 for a,im in zip(atlasMaps,baked):
  dat=np.asarray(im);dat=np.pad(dat,((6,6),(6,6),(0,0)),mode='wrap');a.paste(Image.fromarray(dat),((j%8)*P,(j//8)*P))
 if j==14:ImageDraw.Draw(emit).rectangle(((j%8)*P,(j//8)*P,(j%8+1)*P-1,(j//8+1)*P-1),fill=(160,181,185))
for j in range(16,32):
 for a,m in zip(atlasMaps,[signR1,orN,orO]):
  t=m.width//8;im=m.crop(((j%8)*t,(j//8)*t,(j%8+1)*t,(j//8+1)*t)).resize((s,s),Image.Resampling.LANCZOS);a.paste(Image.fromarray(np.pad(np.array(im),((6,6),(6,6),(0,0)),mode='edge')),((j%8)*P,(j//8)*P))
# Large source data retained in Blender. Compact atlas uses the same spatial frequencies at 192 per material; no arbitrary image-size enlargement in mobile.
for name,map in zip(['albedo','normal','orm'],atlasMaps):
 map.save(out/(name+'.webp'),'WEBP',method=6,quality=91 if name=='albedo' else 88)
 map.resize((W//2,H//2),Image.Resampling.LANCZOS).save(out/(name+'-compact.webp'),'WEBP',method=6,quality=90)
emit.resize((8,4),Image.Resampling.BOX).save(out/'emit.webp','WEBP',lossless=True)
# Compact maps for the native architecture and floor. PBR roughness maps are kept in linear space.
for name,k,clr,r,m,c,nn in [
 ('floor-lab','concrete',(122,132,135),.90,.02,1.05,.51),
 ('floor-archives','planche',(130,126,118),.92,.025,1.13,.72),
 ('floor-steel','steel',(93,103,112),.86,.38,.76,.65),
 ('rock','rock',(139,140,146),.98,0,1.03,.82),
 ('concrete','parpaing',(151,154,154),.91,.01,1.18,.78),
 ('paint','rouille',(148,154,158),.79,.32,.95,.8)]:
 for ch,im in zip(['c','n','orm'],bake(k,768,clr,r,m,c,nn)):
  im.save(out/('r2-'+name+'-'+ch+'.webp'),'WEBP',quality=90 if ch=='c' else 87,method=6)
