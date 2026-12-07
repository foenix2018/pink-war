"""Pink Wars crowd ensembles: tailored clothing and photometric vertex-colour faces."""
import bpy, math, sys, json, os, gzip
import numpy as np
from pathlib import Path
from mathutils import Vector
from math import cos,sin,pi
repo=Path(__file__).resolve().parents[2]
out=repo/'dist/assets/campaign-crowd'
wardrobe=json.loads((repo/'tools/characters/crowd-wardrobe.json').read_text())
pack=sys.argv[sys.argv.index('--')+1]
sources=Path(sys.argv[sys.argv.index('--')+2])
assert pack in wardrobe

bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,c,r=.85,m=0):
 a=bpy.data.materials.new(name);a.diffuse_color=(*c,1);a.use_nodes=True
 n=a.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*c,1)
 n.inputs['Roughness'].default_value=r;n.inputs['Metallic'].default_value=m
 return a
weave=mat('Tissu · arêtes',(.19,.178,.14))
boot=mat('Équipement · caoutchouc',(.035,.045,.050))
steel=mat('Équipement · boucles',(.36,.34,.28),.45,.63)
pale=mat('Détails · rétro-réfléchissant',(.58,.52,.33),.52)
hair=mat('Cheveux · brun',(.073,.047,.034))
def empty(name,parent=None,pos=(0,0,0)):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=pos;return o
def mesh(name,verts,faces,parent,m,soft=True):
 data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update()
 o=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(o);o.parent=parent;o.data.materials.append(m)
 for p in data.polygons:p.use_smooth=soft
 return o
def loft(parent,name,rings,m,n=10):
 verts=[]
 for z,w,d,x,y in rings:
  for i in range(n):
   a=2*pi*i/n;verts.append((x+w*cos(a),y+d*sin(a),z+.0035*cos(a*3+z*13)))
 faces=[tuple(reversed(range(n)))]+[(r*n+i,r*n+(i+1)%n,(r+1)*n+(i+1)%n,(r+1)*n+i) for r in range(len(rings)-1) for i in range(n)]
 faces.append(tuple((len(rings)-1)*n+i for i in range(n)))
 return mesh(name,verts,faces,parent,m)
def bead(parent,name,pos,scale,m,n=10):
 x,y,z=pos;w,d,h=scale
 return loft(parent,name,[(z+h*f,w*r,d*r,x,y) for f,r in [(-.98,.25),(-.66,.72),(0,1),(.67,.78),(.98,.26)]],m,n)
def band(parent,name,a,b,w,d,m):
 a,b=Vector(a),Vector(b);delta=b-a
 axis=delta.normalized();normal=Vector((0,-1,0));side=axis.cross(normal).normalized()
 corners=[tuple(p+q*side*w+t*normal*d) for p in [a,b] for q,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 return mesh(name,corners,[(1,0,3,2),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],parent,m,False)
def bind_cases(parent):
 reed=mat('Sac · tissu armé',(.16,.135,.093),.91)
 case=loft(parent,'Sac de soins rembourré',[(.02,.16,.07,0,.0),(.05,.18,.09,0,0),(.25,.16,.09,0,0),(.30,.135,.065,0,0)],reed,10)
 for sx in (-.11,.11):band(parent,'Sangle', (sx,-.091,.055),(sx,-.081,.254),.018,.006,boot)
 band(parent,'Bande claire',(0,-.093,.21),(0,-.094,.12),.053,.009,pale)
 band(parent,'Poignée',(0,-.017,.301),(0,-.018,.344),.046,.012,weave)
def color(hexcode):
 return tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in [int(hexcode[i:i+2],16)/255 for i in [0,2,4]])
def pixels(material, cache):
 node=next((v for v in material.node_tree.nodes if v.type=='TEX_IMAGE'),None)
 if not node: return None
 im=node.image
 if im.name not in cache:
  w,h=im.size
  rgba=np.empty(w*h*4,dtype=np.float32);im.pixels.foreach_get(rgba)
  cache[im.name]=rgba.reshape((h,w,4))
 return cache[im.name]
def face_source(key):
 before=set(bpy.data.objects)
 bpy.ops.import_scene.gltf(filepath=str(sources/(key+'.glb')))
 imported=set(bpy.data.objects)-before
 body=next(o for o in imported if o.type=='MESH' and len(o.material_slots)>0)
 arm=next(o for o in imported if o.type=='ARMATURE')
 head=arm.matrix_world@arm.data.bones['Head'].head_local
 verts=np.array([tuple(body.matrix_world@v.co) for v in body.data.vertices])
 materials=[m.material for m in body.material_slots]
 tags=[m.name.split('.')[0] for m in materials]
 groups={i for i,v in enumerate(body.vertex_groups) if v.name in ('Head','HeadTop_End','Neck')}
 weights=[sum(w.weight for w in v.groups if w.group in groups) for v in body.data.vertices]
 uv=body.data.uv_layers.active.data
 cache={}; points=[];faces=[];cols=[];mapping={}
 # Keep the actual head, ears, mouth lining and eyes. The collar is tailored separately.
 for poly in body.data.polygons:
  if poly.material_index>=len(tags):continue
  tag=tags[poly.material_index]
  if tag not in ('Skin','Eyes','Teeth'):continue
  if tag=='Skin' and not all(weights[v]>.34 and verts[v][2]>head.z-.131 for v in poly.vertices):continue
  if tag=='Teeth' and not all(verts[v][1]<head.y-.108 and abs(verts[v][0])<.034 for v in poly.vertices):continue
  mat=materials[poly.material_index];img=pixels(mat,cache)
  ids=[]
  for j,i in zip(poly.loop_indices,poly.vertices):
   u,v=uv[j].uv;ix=(i,poly.material_index,round(u,5),round(v,5))
   if ix not in mapping:
    mapping[ix]=len(points);points.append(verts[i])
    if img is None: rgb=tuple(mat.diffuse_color)[:3]
    else:
     hh,ww=img.shape[:2]
     rgb=img[min(hh-1,int((v%1)*(hh-1))),min(ww-1,int((u%1)*(ww-1))),:3]
    cols.append(tuple(rgb)+(1,))
   ids.append(mapping[ix])
  faces.append(tuple(ids))
 for o in imported:bpy.data.objects.remove(o,do_unlink=True)
 pts=np.array(points);x0,y0,z0=pts.min(axis=0);x1,y1,z1=pts.max(axis=0)
 # Preserve genuine proportions between eyes, nose, jaw and ears.
 scale=.276/(z1-z0)
 pts=(pts-np.array([(x0+x1)/2,y0*.30+y1*.70,z0]))*scale
 return pts,faces,cols
heads={k:face_source(k) for k in sorted({row[1] for row in wardrobe[pack]})}
for name,key,role,jacket,pants,accent,h,hairstyle in wardrobe[pack]:
 C=mat(name+' · manteau PBR',color(jacket),.86);P=mat(name+' · pantalon PBR',color(pants),.89)
 A=mat(name+' · passepoil',color(accent),.84)
 H=mat(name+' · coiffe',color('35352f' if key in ['elder','milo'] else '24201d'))
 S=mat(name+' · peau',tuple(np.median(np.array(heads[key][2])[:450,:3],axis=0)),.78)
 root=empty(name);root.scale=(h/1.81,)*3
 pelvis=empty(name+'_Pelvis',root,(0,0,.89))
 loft(pelvis,'Taille du vêtement',[(-.047,.206,.110,0,.009),(-.014,.210,.113,0,.009),(.075,.201,.111,0,.012),(.151,.178,.098,0,0),(.173,.163,.090,0,0)],C,18)
 body=empty(name+'_Chest',pelvis,(0,0,.15))
 loft(body,'Manteau matelassé',[(0,.192,.105,0,0),(.11,.178,.108,0,0),(.25,.211,.116,0,0),(.365,.218,.108,0,.005),(.406,.211,.100,0,.008),(.448,.183,.095,0,.017),(.48,.131,.083,0,.012),(.501,.103,.072,0,.007)],C,20)
 loft(body,'Col isolant',[(.439,.112,.090,0,.003),(.469,.109,.083,0,.003),(.495,.100,.074,0,.003),(.505,.091,.069,0,.003)],weave,16)
 # Closures follow the seams. Only travellers wear a dorsal pack.
 for si in [-1,1]:
  band(body,'Glissière centrale',(.006*si,-.120,.065),(.006*si,-.107,.436),.0055,.0031,weave)
  for j in range(3):
   band(body,'Surpiqûre et couture latérale',(si*(.181-j*.012),-.080,.10+j*.082),(si*(.192-j*.012),-.076,.161+j*.082),.0035,.003,weave)
  z=.18+(.075 if si>0 else 0)
  band(body,'Poche biais',(si*.10,-.103,z),(si*.163,-.087,z+.042),.012,.003,weave)
  if role in ('parka','epars','medic','work','aegis'):
   band(body,'Sangle avant',(si*.151,-.086,.075),(si*.136,-.093,.432),.011,.006,boot)
  if role in ('epars','parka','work'):
   band(body,'Renfort d’épaule',(si*.183,-.058,.414),(si*.126,-.086,.452),.028,.009,A)
 if role in ('parka','epars'):
  bead(body,'Sac dorsal textile',(0,.124,.240),(.148,.097,.223),weave,10)
 if role in ('lab','medic','aegis','work'):
  band(body,'Badge de service',(0.108,-.123,.337),(0.155,-.116,.346),.023,.008,A)
  band(body,'Clip du badge',(0.136,-.129,.353),(0.144,-.128,.373),.004,.003,steel)
 if role=='apron':
  apron=mesh('Tablier / toile de cuisine',[(-.139,-.120,-.044),(.139,-.120,-.044),(.121,-.128,.20),(.101,-.118,.365),(-.101,-.118,.365),(-.121,-.128,.20)],[(0,1,2,3,4,5)],body,A)
  sol=apron.modifiers.new('Bords cousus','SOLIDIFY');sol.thickness=.008
  bpy.context.view_layer.objects.active=apron;bpy.ops.object.modifier_apply(modifier=sol.name)
  for si in [-1,1]:band(body,'Bretelle du tablier',(si*.096,-.119,.354),(si*.103,-.063,.481),.010,.007,A)
  band(body,'Poche du tablier',(-.096,-.129,.117),(.101,-.129,.117),.029,.006,weave)
 if role=='lab':
  for si in [-1,1]:band(body,'Revers de la blouse',(si*.014,-.124,.244),(si*.092,-.095,.473),.023,.007,A)
  loft(pelvis,'Ourlet de blouse',[(-.17,.218,.120,0,.009),(-.11,.217,.117,0,.009),(.04,.205,.116,0,.009)],C,14)
 if role=='medic':
  band(body,'Bande de secours',(-.193,-.065,.36),(-.171,-.082,.35),.021,.009,A)
 head=empty(name+'_Head',body,(0,-.005,.517))
 fv,ff,fc=heads[key]
 native=mesh('Visage MakeHuman / '+key,fv,ff,head,S)
 vc=native.data.color_attributes.new(name='Source',type='BYTE_COLOR',domain='POINT')
 vc.data.foreach_set('color',[q for c in fc for q in c])
 xw=max(abs(fv[:,0]));yf=min(fv[:,1]);yb=max(fv[:,1])
 loft(head,'Cou et base de mâchoire',[(-.090,xw*.43,.045,0,.018),(-.028,xw*.47,.056,0,.009),(.031,xw*.52,.056,0,.006)],S,10)
 yc=(yf+yb)/2
 if hairstyle=='hood':
  # Two side panels and a rear fold; keep the face opening clear.
  for si in [-1,1]:
   loft(head,'Capuche doublée',[(.004,xw*.29,.051,si*xw*.85,yc+.045),(.10,xw*.27,.074,si*xw*.95,yc+.024),(.20,xw*.37,.064,si*xw*.72,yc+.014),(.256,xw*.46,.040,si*xw*.32,yc+.010)],C,12)
  loft(head,'Empiècement arrière de capuche',[(.028,xw*.84,.034,0,yb-.006),(.148,xw*1.04,.031,0,yb),(.236,xw*.78,.048,0,yb-.027),(.268,xw*.42,.046,0,yc+.025)],C,12)
 else:
  # Fit to the brow, side and occipital contour of each actual face, not a generic ball.
  H2=A if hairstyle=='wrap' else P if hairstyle=='cap' else H
  top=.302 if hairstyle in ('cap','wrap') else .291
  base=.178 if hairstyle in ('cap','wrap') else .194
  rings=[]
  for z,expand in [(base,1.12),(base+.015,1.11),(.230,1.12),(.254,1.12),(.273,1.16)]:
   strip=fv[np.abs(fv[:,2]-z)<.023]
   if len(strip)<8:strip=fv[np.abs(fv[:,2]-.247)<.030]
   x2=max(abs(strip[:,0]));near=float(min(strip[:,1]));far=float(max(strip[:,1]))
   rings.append((z,max(.031,x2*expand)+.005,max(.042,(far-near)*.50*expand)+.006,0,(near+far)/2))
  rings.append((top,rings[-1][1]*.45,rings[-1][2]*.59,0,rings[-1][4]))
  loft(head,'Coiffure ajustée / '+hairstyle,rings,H2,20)
  if hairstyle=='swept':
   loft(head,'Mèche asymétrique',[(.149,xw*.15,.027,-xw*.66,yc-.013),(.192,xw*.36,.049,-xw*.42,yc-.024),(.224,xw*.50,.044,-xw*.21,yc-.019),(.251,xw*.24,.039,-xw*.051,yc-.014)],H,12)
   bead(head,'Cheveux noués',(0,yb+.006,.135),(xw*.54,.047,.067),H,12)
 for i,si in enumerate([-1,1]):
  tag='L' if si<0 else 'R'
  arm=empty(name+'_Upper'+tag,body,(si*.213,.009,.397))
  loft(arm,'Manche épaule',[(-.267,.067,.062,si*.052,-.007),(-.176,.071,.067,si*.046,0),(-.081,.086,.079,si*.038,0),(-.006,.082,.074,si*.020,.003),(.038,.065,.060,si*.004,.004),(.072,.041,.046,-si*.017,.003)],C,14)
  elbow=empty(name+'_Elbow'+tag,arm,(si*.051,-.002,-.269))
  loft(elbow,'Manche avant-bras',[(-.218,.044,.043,0,.0),(-.165,.052,.050,0,.0),(-.051,.065,.060,0,.0),(.017,.065,.059,0,.0),(.045,.054,.051,0,.0)],C,14)
  if role in ('work','aegis','epars'):
   band(elbow,'Couture de renfort avant-bras',(si*.028,-.049,-.167),(si*.035,-.054,-.074),.006,.004,A)
  loft(elbow,'Poignet de tissu',[(-.231,.043,.04,0,0),(-.194,.047,.043,0,0)],weave,8)
  bead(elbow,'Main',(.001,-.004,-.256),(.047,.031,.061),S,10)
  bead(elbow,'Pouce',(-si*.026,-.026,-.242),(.026,.015,.029),S,8)
  if name=='M12_SANA' and si>0:bind_cases(empty('Poignée saisie',elbow,(.003,-.03,-.59)))
  leg=empty(name+'_Thigh'+tag,pelvis,(si*.105,0,-.015))
  loft(leg,'Pantalon toile',[(-.418,.062,.060,0,0),(-.384,.078,.077,0,0),(-.31,.085,.084,0,.004),(-.18,.096,.096,0,.006),(-.02,.106,.102,0,.0),(.047,.103,.097,0,0)],P,10)
  knee=empty(name+'_Knee'+tag,leg,(0,-.006,-.40))
  loft(knee,'Bas de toile',[(-.421,.061,.061,0,.023),(-.287,.073,.069,0,.02),(-.142,.081,.087,0,.017),(-.03,.079,.075,0,.005),(.019,.065,.060,0,.003)],P,14)
  foot=empty(name+'_Foot'+tag,knee,(0,.012,-.394))
  loft(foot,'Chaussure à semelle crantée',[(-.077,.081,.131,0,-.057),(-.042,.082,.132,0,-.057),(-.018,.073,.126,0,-.052),(.040,.068,.093,0,-.027),(.088,.063,.071,0,0)],boot,12)
  for n in range(3):band(foot,'Laçage',(-.037,-.078+n*.017,.036+n*.01),(.038,-.078+n*.017,.041+n*.01),.0035,.0029,weave)
# One vertex-colored mesh per moving pivot. Tailor materials remain legible
# without 100 small draws or an atlas fetched over the network.
shared=mat('Vestiaire AEGIS · textile et peau',(.96,.96,.96),.78)
node=shared.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Veste et peau'
shared.node_tree.links.new(node.outputs['Color'],shared.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
for pv in [o for o in bpy.context.scene.objects if o.type=='EMPTY']:
 old=[o for o in pv.children if o.type=='MESH']
 if len(old)<1: continue
 verts=[];faces=[];normals=[];cols=[]
 for o in old:
  offset=len(verts);c=tuple(o.data.materials[0].diffuse_color)
  verts.extend(tuple(o.matrix_basis@v.co) for v in o.data.vertices)
  source=o.data.color_attributes.get('Source')
  if source:cols.extend(tuple(v.color) for v in source.data)
  else:
   cloth=any(x in o.data.materials[0].name for x in ('manteau','pantalon','passepoil','Tissu','retro'))
   for v in o.data.vertices:
    x,y,z=v.co
    variation=1+(.09*sin(49*z+18*x)*cos(y*29)+.055*sin(x*91+z*24) if cloth else 0)
    cols.append(tuple(max(0,min(1,q*variation)) for q in c[:3])+(1,))
  faces.extend(tuple(offset+j for j in f.vertices) for f in o.data.polygons)
  normals.extend(f.use_smooth for f in o.data.polygons)
 combined=mesh(pv.name+' · volume',verts,faces,pv,shared)
 colors=combined.data.color_attributes.new(name='Veste et peau',type='BYTE_COLOR',domain='POINT')
 combined.data.color_attributes.active_color=colors
 colors.data.foreach_set('color',[v for c in cols for v in c])
 for poly,soft in zip(combined.data.polygons,normals):poly.use_smooth=soft
 for o in old:bpy.data.objects.remove(o,do_unlink=True)
out.mkdir(parents=True,exist_ok=True)
# Remove unreferenced imported image data; the bundles contain no textures.
path=out/(pack+'.glb')
bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=path.read_bytes()
(path.with_suffix('.glb.gz')).write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
path.unlink()
print('CROWD_BYTES',pack,len(raw))
