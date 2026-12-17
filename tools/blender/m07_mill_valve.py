"""Pink Wars N7 – hydraulic valve backplate and service lines at the old mill.
blender -b -t 2 -P m07_mill_valve.py -- source.blend standard.glb compact.glb
"""
import bpy
import bmesh
import math
import sys
from pathlib import Path
from mathutils import Vector

X,Y,Z=8.55,2.3773099917993754,-23.40
COMPACT=False
MATERIALS={
 'WinchSteel': ((.26,.30,.30),.81,.42,.13),
 'WinchCast': ((.106,.108,.100),.55,.65,.25),
 'WinchPaint': ((.106,.168,.126),.34,.72,.24),
 'WinchConcrete': ((.202,.192,.172),.02,.92,.4),
 'WinchCable': ((.102,.098,.081),.58,.69,.19),
 'WinchGrease': ((.024,.028,.026),.27,.64,.20),
 'WinchOxide': ((.221,.121,.064),.51,.76,.31),
}
SECTIONS=(
 '01 · Platine de maçonnerie et appui du poste existant',
 '02 · Distributeur hydraulique sous le poste',
 '03 · Conduites de travail et coudes encastrés',
 '04 · Liaisons pilotes et colliers',
)

def reset():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 for name,(color,metal,rough,bump) in MATERIALS.items():
  mat=bpy.data.materials.new(name)
  mat.diffuse_color=(*color,1);mat.use_nodes=True
  n=mat.node_tree.nodes
  bs=n.get('Principled BSDF')
  bs.inputs['Base Color'].default_value=(*color,1)
  bs.inputs['Metallic'].default_value=metal
  bs.inputs['Roughness'].default_value=rough
  noise=n.new('ShaderNodeTexNoise');noise.label='Microrelief de la finition dans Blender'
  noise.inputs['Scale'].default_value=112 if name=='WinchConcrete' else 162
  noise.inputs['Detail'].default_value=2.1
  coord=n.new('ShaderNodeTexCoord')
  bn=n.new('ShaderNodeBump');bn.inputs['Strength'].default_value=bump
  bn.inputs['Distance'].default_value=.008 if name=='WinchConcrete' else .0012
  mat.node_tree.links.new(coord.outputs['Object'],noise.inputs['Vector'])
  mat.node_tree.links.new(noise.outputs['Fac'],bn.inputs['Height'])
  mat.node_tree.links.new(bn.outputs['Normal'],bs.inputs['Normal'])
 for name in SECTIONS:
  col=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(col)
 bpy.context.scene['game-world centre']=(X,Y,Z)
 bpy.context.scene['existing rotary control remains']=(X,Y+1.27,-23.468)
 bpy.context.scene['wall clearance max outward metres']=.18

def W(x,y,z):
 return (X+x,-Z+z,Y+y)

def mesh(name,mat,v,f,section=0,bevel=0,detail=False,smooth_mesh=False):
 data=bpy.data.meshes.new(name)
 data.from_pydata([W(*a) for a in v],[],f)
 bm=bmesh.new();bm.from_mesh(data)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 bm.to_mesh(data);bm.free();data.update()
 ob=bpy.data.objects.new(name,data)
 bpy.context.scene.collection.children[section].objects.link(ob)
 data.materials.append(bpy.data.materials[mat])
 ob['detail']=detail
 if smooth_mesh:
  for p in data.polygons:p.use_smooth=len(p.vertices)==4
 if bevel and (not COMPACT or bevel>.012):
  mod=ob.modifiers.new('Bords mécaniques cassés','BEVEL')
  mod.width=bevel;mod.segments=1;mod.affect='EDGES';mod.angle_limit=.4
  normals=ob.modifiers.new('Normales de surface pondérées','WEIGHTED_NORMAL')
  normals.keep_sharp=True
 return ob

def box(name,mat,x,y,z,sx,sy,sz,section=0,bevel=.012,detail=False):
 v=[(x+i*sx/2,y+j*sy/2,z+k*sz/2) for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
 return mesh(name,mat,v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],section,bevel,detail)

def prism(name,mat,face,z1,z2,section=0,bevel=.015,detail=False):
 n=len(face)
 v=[(x,y,z) for z in (z1,z2) for x,y in face]
 return mesh(name,mat,v,[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],section,bevel,detail)

def profile(name,mat,a,b,rings,n=16,section=0,detail=False,smooth=True,closed=True):
 A,B=Vector(a),Vector(b)
 normal=(B-A).normalized()
 u=normal.cross(Vector((0,1,0)))
 if u.length<.05:u=normal.cross(Vector((1,0,0)))
 u.normalize(); v=normal.cross(u)
 verts=[]
 loop=not closed and rings[0]==rings[-1]
 if loop:rings=rings[:-1]
 for along,r in rings:
  P=A.lerp(B,along)
  verts.extend(list(P+r*(u*math.cos(2*math.pi*i/n)+v*math.sin(2*math.pi*i/n))) for i in range(n))
 faces=[(j*n+i,j*n+(i+1)%n,((j+1)%len(rings))*n+(i+1)%n,((j+1)%len(rings))*n+i) for j in range(len(rings) if loop else len(rings)-1) for i in range(n)]
 if closed: faces += [tuple(reversed(range(n))),tuple(range((len(rings)-1)*n,len(rings)*n))]
 return mesh(name,mat,verts,faces,section,0,detail,smooth)

def pin(name,mat,a,b,r,n=10,section=0,detail=False):
 return profile(name,mat,a,b,[(0,r),(1,r)],max(6,2*int(n*.375)) if COMPACT else n,section,detail,False)

def hoop(name,mat,x,y,z,r,depth,w,axis='z',section=2,detail=False,n=16):
 a,b=((x,y,z-depth/2),(x,y,z+depth/2)) if axis=='z' else (((x-depth/2,y,z),(x+depth/2,y,z)) if axis=='x' else ((x,y-depth/2,z),(x,y+depth/2,z)))
 return profile(name,mat,a,b,[(0,r),(1,r),(1,r-w),(0,r-w),(0,r)],n,section,detail,False,False)

def route(name,mat,points,r,n=6,section=3,detail=False):
 data=[];nl=len(points)
 tangents=[(Vector(points[min(nl-1,j+1)])-Vector(points[max(0,j-1)])).normalized() for j in range(nl)]
 # Pick one reference for the complete cable. This keeps the section from
 # abruptly turning a quarter of a revolution at each pass around the drum.
 refs=[Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))]
 ref=max(refs,key=lambda r:min(t.cross(r).length_squared for t in tangents))
 for centre,normal in zip(map(Vector,points),tangents):
  u=normal.cross(ref).normalized();v=normal.cross(u)
  data.extend(list(centre+r*(u*math.cos(2*math.pi*i/n)+v*math.sin(2*math.pi*i/n))) for i in range(n))
 faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(nl-1) for i in range(n)]
 return mesh(name,mat,data,faces+[tuple(reversed(range(n))),tuple(range((nl-1)*n,nl*n))],section,0,detail,True)

def backing():
 # Local p is positive towards the passage, perpendicular to the wall at -23.4.
 # Behind the existing rotary (x ±.216, y .934..1.606) stay below .0395 m:
 # this is its existing back face, not the player-facing cap.
 for x in (-.208,.208):
  face=[(x-.067,.479),(x+.061,.479),(x+.061,1.533),(x+.012,1.605),(x-.040,1.584),(x-.067,1.506)]
  prism('Bande de scellement irrégulière, pierre et chaux','WinchConcrete',face,-.037,.018,0,.014)
 for x in (-.214,.214):
  box('Oméga de montage boulonné au mur','WinchCast',x,1.042,.016,.095,1.050,.042,0,.013)
  for y in (.586,1.082,1.515):
   pin('Goujon de fixation dans la maçonnerie','WinchOxide',(x,y,-.040),(x,y,.037),.023,6,0)
   if not COMPACT:
    hoop('Rondelle du goujon','WinchSteel',x,y,.026,.031,.011,.010,'z',0,True,10)
 face=[(-.257,1.039),(-.239,1.008),(.230,1.008),(.256,1.040),(.256,1.503),(.230,1.528),(-.232,1.528),(-.257,1.500)]
 prism('Platine porte-commande derrière le pupitre d’origine','WinchPaint',face,.006,.038,0,.010)
 # Lateral borders sit fully OUTSIDE the switch's original 0.432 m width.
 for x in (-.238,.238):
  box('Jonc de platine latéral, hors de la commande','WinchSteel',x,1.268,.038,.020,.465,.023,0,.008)

def manifold():
 x,y=0,.663
 # Formed cast distributor with an octagonal gasket, bound below the old switch.
 shells=[
  (.016,.225,.165,.027),(.035,.237,.174,.035),(.059,.240,.175,.038),
  (.103,.216,.147,.033),(.121,.191,.124,.027)
 ]
 verts=[]
 for p,w,h,b in shells:
  face=[(-w+b,-h),(w-b,-h),(w,-h+b),(w,h-b),(w-b,h),(-w+b,h),(-w,h-b),(-w,-h+b)]
  verts.extend([(x+u,y+v,p) for u,v in face])
 faces=[]
 for j in range(len(shells)-1):
  a=j*8
  faces.extend([(a+k,a+((k+1)%8),a+8+((k+1)%8),a+8+k) for k in range(8)])
 faces.extend([tuple(reversed(range(8))),tuple(range((len(shells)-1)*8,len(shells)*8))])
 mesh('Corps octogonal en fonte moulée sous le poste','WinchCast',verts,faces,1)
 gl=[(-.199,.566),(-.162,.531),(.159,.531),(.195,.558),(.195,.753),(.164,.782),(-.163,.782),(-.199,.747)]
 prism('Joint plat comprimé','WinchGrease',gl,.116,.128,1,.005)
 lc=[(-.195,.564),(-.158,.534),(.157,.534),(.192,.560),(.192,.748),(.163,.779),(-.160,.779),(-.195,.753)]
 prism('Couvercle bombé à bord relevé','WinchPaint',lc,.126,.158,1,.013)
 for x in (-.157,.157):
  for y in (.571,.741):
   pin('Tête hexagonale du couvercle','WinchSteel',(x,y,.153),(x,y,.174),.022,6,1)
 for y in (.609,.654,.699):
  box('Nervure du couvercle en fonte','WinchCast',0,y,.153,.213,.026,.041,1,.010)
 if not COMPACT:
  box('Emplacement gravé de la fiche de service','WinchSteel',0,.748,.153,.105,.032,.018,1,.006,True)
 # Real attachment to the rails; top and bottom shank pass through feet.
 for x in (-.220,.220):
  box('Consoles du distributeur boulonnées aux omégas','WinchSteel',x,.663,.028,.079,.257,.069,1,.012)
  for y in (.550,.771):
   pin('Écrou d’appui du distributeur','WinchOxide',(x,y,.057),(x,y,.080),.024,6,1)
 # Both end flanges define the hydraulic entries.
 for side in (-1,1):
  def a(d):return (side*d,.657,.079)
  profile('Bride de raccordement usinée','WinchSteel',a(.196),a(.292),[(0,.068),(.28,.071),(.69,.070),(1,.061)],8 if COMPACT else 12,1)
  pin('Filetage à pans du raccord','WinchOxide',a(.292),a(.337),.051,8,1)
  pin('Joint contre-écrou du raccord','WinchGrease',a(.331),a(.346),.045,8,1)

def plumbing():
 # Coudes formés adjacent to the stone without any free-standing standpipe.
 for side in (-1,1):
  x=side*.473
  pts=[(side*.333,.657,.079),(side*.395,.657,.079),(side*.434,.645,.079),(side*.457,.623,.079),
       (x,.574,.079),(x,.417,.078),(x,.365,.071),(x,.330,.044),(x,.308,-.032)]
  route('Conduite acier cintrée, ressort dans le mur','WinchSteel',pts,.029,6 if COMPACT else 10,2)
  prof=[(0,.067),(.16,.069),(.62,.067),(1,.058)]
  profile('Rosace du tuyau noyée dans le mur','WinchCast',(x,.302,-.019),(x,.302,.038),prof,8 if COMPACT else 12,2)
  # A visible heel under each pipe transfers weight to the original wall.
  box('Cheville murale du collier','WinchConcrete',x,.454,.004,.119,.086,.038,2,.014)
  pin('Entretoise du collier mural','WinchCast',(x,.456,.023),(x,.456,.063),.025,8,2)
  hoop('Collier démontable sur la conduite','WinchOxide',x,.456,.079,.044,.036,.014,'y',2,False,8 if COMPACT else 12)
  if not COMPACT:
   pin('Tirant du collier','WinchSteel',(x+side*.046,.457,.049),(x+side*.046,.457,.101),.014,6,2,True)

def pilots():
 # Only tiny signal lines from the distributor up to the old case. Above the
 # bottom edge of the old control, both lines enter behind its original back.
 for side in (-1,1):
  x=side*.094
  points=[(x,.790,.092),(x,.836,.096),(x,.862,.090),(x,.897,.064),
          (x,.913,.040),(x,.926,.021),(x,.970,.021)]
  route('Gaine pilote étanche vers la commande conservée','WinchCable',points,.013,5 if COMPACT else 7,3)
  pin('Presse-étoupe de sortie','WinchSteel',(x,.787,.094),(x,.826,.094),.023,6,3)

def pack(path,compact):
 bins={}
 for ob in list(bpy.context.scene.objects):
  if compact and ob.get('detail'):
   bpy.data.objects.remove(ob,do_unlink=True);continue
  mat=ob.data.materials[0].name
  bins.setdefault((mat,'detail' if ob.get('detail') else 'solid'),[]).append(ob)
 for (mat,variant),items in sorted(bins.items()):
  bpy.ops.object.select_all(action='DESELECT')
  for o in items:o.select_set(True)
  bpy.context.view_layer.objects.active=items[0]
  bpy.ops.object.convert(target='MESH')
  if len(items)>1:bpy.ops.object.join()
  bpy.context.object.name=f'MillValve0_{variant}_{mat}'
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_apply=True,export_yup=True)

def assembly():
 backing();manifold();plumbing();pilots()

if __name__=='__main__':
 args=sys.argv[sys.argv.index('--')+1:]
 reset()
 assembly()
 bpy.ops.wm.save_as_mainfile(filepath=str(Path(args[0]).resolve()),compress=True)
 pack(Path(args[1]).resolve(),False)
 if len(args)>2:
  COMPACT=True
  reset();assembly()
  pack(Path(args[2]).resolve(),True)
