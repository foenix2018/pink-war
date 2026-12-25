"""Atlas CC0 du dépôt et graphisme original de la station alpine. 8 × 4 cases, 2 × 4 m de panneaux au maximum."""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,sys,json
from pathlib import Path
src,out=map(Path,sys.argv[1:3]);S=192; sheets=[Image.new('RGB',(S*8,S*4),k) for k in [(48,62,70),(128,128,255),(255,145,35),(0,0,0)]]
materials=[('concrete_wall_006',(155,158,153),.88,.01),('green_metal_rust',(63,83,86),.51,.49),('metal_plate',(158,168,173),.32,.82),('metal_plate',(46,54,61),.42,.66),('concrete_wall_006',(192,192,185),.78,.02),('dirty_tiles',(176,205,211),.39,.18),('rusty_metal_grid',(47,61,68),.49,.62),('metal_plate',(138,165,177),.46,.42),('worn_tile_floor',(146,119,89),.79,.03),('anti_skid_tiles',(194,140,51),.52,.25),('metal_plate',(178,125,94),.41,.63),('metal_plate',(71,89,108),.31,.45),('metal_plate',(51,67,86),.56,.29),('green_metal_rust',(129,72,78),.54,.40),('metal_plate',(204,224,228),.27,.14),('concrete_wall_006',(81,87,86),.91,.03)]
def tex(name,ch):
 return np.asarray(Image.open(src/('l9-'+name+'_'+ch+'_512.jpg')).convert('RGB').resize((S,S),Image.Resampling.LANCZOS)).astype(float)
def paste(i,arr):
 for si,im in zip(sheets,arr):si.paste(im,(i%8*S,i//8*S))
def image(x):return Image.fromarray(np.uint8(np.clip(x,0,255)))
def font(sz,b=False):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',sz)
for i,(n,r,c,m) in enumerate(materials):
 a=tex(n,'diff').mean(axis=2);v=a/a.mean();rgb=(.67+.33*v[:,:,None])*np.array(r);rough=tex(n,'rough')[:,:,0];normal=tex(n,'nor');rgh=c*255+.30*(rough-rough.mean())
 paste(i,[image(rgb),image(normal),image(np.stack((np.full_like(a,255),rgh,np.full_like(a,m*255)),2)),Image.new('RGB',(S,S),(142,180,185) if i==14 else (0,0,0))])
signs=[('C01','CONTRÔLE / ACCÈS','POSTE DE VEILLE'),('B2','ANALYSES','BIOLOGIE CELLULAIRE'),('AR','CONSERVATION','REGISTRES / TRANSFERT'),('P/04','ASSISTANCE','SURVEILLANCE BIOLOGIQUE'),('D/7','OPTIQUE','RÉSEAU / CALCUL'),('R15','ISOLATION','CIRCUITS SECONDAIRES'),('A15','EXTRACTION','AIRE DE SERVICE'),('NYX','QUARANTAINE','ANNEXE 03'),('RF','STATION DE RELAIS','DÉGIVRAGE ANTENNE'),('HX','CIRCUIT FROID','GROUPE ÉCHANGEUR'),('TX','DISTRIBUTION','REFROIDISSEMENT'),('AE','FRET AEGIS','CONDITIONNEMENT'),('S/2','POSTE DE GARDE','PÉRIMÈTRE'),('PS','PHASE ENFANTS','GALERIE PINK'),('VT','TRANSFERT','LIAISON OPTIQUE'),('GS','SERVICE','GALERIE TECHNIQUE')]
for i,(num,head,sub) in enumerate(signs):
 im=Image.new('RGB',(384,172),(39,50,53));d=ImageDraw.Draw(im);fg=(222,231,225);gold=(209,164,92) if i not in (2,3) else (194,123,137)
 d.rounded_rectangle((4,4,379,167),7,outline=(131,151,154),width=2);d.rectangle((12,13,16,155),fill=gold);d.text((24,13),'P I N K    /    M A S S I F   1 5',font=font(15,True),fill=gold);d.text((23,38),num,font=font(55,True),fill=fg);d.text((25,109),head,font=font(21,True),fill=fg);d.text((25,138),sub,font=font(12),fill=(160,181,185))
 for j in range(14): d.rectangle((238+j*8,49,239+j*8+(j%3),79-(j%2)*2),fill=(177,194,194))
 im=im.resize((S,S),Image.Resampling.LANCZOS);paste(16+i,[im,Image.new('RGB',(S,S),(128,128,255)),Image.new('RGB',(S,S),(255,129,105)),Image.new('RGB',(S,S))])
for nam,im in zip(['albedo','normal','orm','emit'],sheets):
 im.save(out/(nam+'.webp'),'WEBP',method=6,lossless=nam in ('emit','orm'),quality=92)

