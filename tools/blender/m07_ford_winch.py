"""Pink Wars N7 – forest ford winch, scenery with no interaction geometry.
blender -b -t 2 -P m07_ford_winch.py -- source.blend standard.glb compact.glb
"""
import bpy
import bmesh
import math
import sys
from pathlib import Path
from mathutils import Vector

X,Y,Z=-14.0,2.0400841861881593,7.45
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
 '01 · Fondations, ancrages et longrines',
 '02 · Tambour, câble et guide',
 '03 · Motoréducteur et frein',
 '04 · Carter de pluie et appui de commande',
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
 bpy.context.scene['station stays external']=(X,2.7766467415020355,7.90)

def W(x,y,z):
 return (X+x,-Z-z,Y+y)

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

def foundations():
 # The bottom faces follow the surveyed bank slope, always below the ground.
 for side in (-1,1):
  xx=side*.406
  for front in (-1,1):
   zz=.237*front
   mid=-.038-.041*xx-.055*zz
   vv=[(xx+u*.181,dy,zz+w*.163) for u,dy,w in [(-1,mid+.014,-1),(1,mid-.001,-1),(1,mid-.021,1),(-1,mid-.006,1)]]
   vv+=[(xx+u*.163,.109,zz+w*.149) for u,w in [(-1,-1),(1,-1),(1,1),(-1,1)]]
   mesh('Massif rugueux partiellement enterré','WinchConcrete',vv,
        [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],0,.028)
   box('Platine galvanisée du massif','WinchSteel',xx,.132,zz,.263,.056,.254,0,.020)
   for x2 in (-.089,.089):
    for z2 in (-.084,.084):
     pin('Tête de goujon scellé','WinchOxide',(xx+x2,.147,zz+z2),(xx+x2,.179,zz+z2),.024,6)
  box('Ski caissonné perforé','WinchCast',xx,.192,0,.169,.132,.735,0,.017)
  box('Rebord de longrine','WinchSteel',xx,.249,0,.212,.049,.731,0,.013)
 for xx in (-.326,.286):
  box('Traverse à profil bas','WinchCast',xx,.271,0,.137,.089,.641,0,.018)
 # Visible central guard under the horizontal machinery; its raised edge shields the shaft.
 box('Bac inférieur sous les motoréducteurs','WinchSteel',0,.311,-.118,.915,.064,.412,0,.022)

def drum():
 # Free contact: top edge nearest the player is not screened off.
 cy,cz=.986,-.030
 d0,d1=-.390,.125
 profile('Corps de tambour creux, à rayons','WinchCast',(d0,cy,cz),(d1,cy,cz),[(0,.161),(.09,.174),(.92,.174),(1,.159)],16 if COMPACT else 22,1)
 for side in (-1,1):
  x=d0 if side==-1 else d1
  profile('Flasque emboutie et jante en acier','WinchSteel',(x-.036,cy,cz),(x+.036,cy,cz),[(0,.223),(.14,.248),(.35,.252),(.65,.252),(.89,.247),(1,.222)],16 if COMPACT else 22,1)
  hoop('Bande d’usure périphérique','WinchOxide',x,cy,cz,.254,.023,.014,'x',1,False,16 if COMPACT else 22)
  pin('Moyeu central fretté','WinchCast',(x-side*.016,cy,cz),(x+side*.082,cy,cz),.123,16,1)
  for i in range(5):
   a=math.tau*i/5
   dy,dz=.163*math.cos(a),.163*math.sin(a)
   pin('Vis de la joue du tambour','WinchSteel',(x+side*.036,cy+dy,cz+dz),(x+side*.061,cy+dy,cz+dz),.020,6,1,True)
 # One continuous helical cable plus captured fairlead and stowage hook. No
 # geometry escapes the collision box and no line intersects the access.
 count=12 if COMPACT else 19; turns=9 if COMPACT else 13
 cable_r=.0195 if COMPACT else .0152
 centre=[]
 angle0=-math.pi*.30
 for i in range(turns*count+1):
  t=i/(turns*count)
  a=angle0+math.tau*turns*t
  centre.append((.079-.423*t,cy+.189*math.cos(a),cz+.189*math.sin(a)))
 last=centre[-1]
 centre += [(-.352,1.076,-.251),(-.357,.981,-.287),(-.359,.877,-.281),(-.378,.800,-.236),(-.405,.737,-.163)]
 route('Câble acier torsadé — une seule longueur','WinchCable',centre,cable_r,4 if COMPACT else 6,1)
 for x in (-.415,-.297):
  pin('Guide à rouleaux — galets latéraux','WinchSteel',(x,.809,-.289),(x,.986,-.289),.029,8,1)
 for y in (.806,.990):
  pin('Guide à rouleaux — axes transversaux','WinchCast',(-.438,y,-.289),(-.260,y,-.289),.041,12,1)
 box('Support boulonné de guide-câble','WinchOxide',-.428,.885,-.307,.073,.256,.139,1,.022)
 # Tapered keeper and retained stowage eye.
 end=centre[-1]
 pin('Terminaison sertie du câble','WinchSteel',(-.396,.762,-.184),end,.031,10,1)
 hoop('Anneau de remise sur le châssis','WinchSteel',-.429,.706,-.151,.053,.041,.016,'z',1,False,12)
 box('Oreille d’arrêt du câble','WinchCast',-.476,.686,-.173,.137,.123,.068,1,.011)

def motor():
 cy,cz=.986,-.030
 for x in (-.471,.206):
  prism('Montant de palier à base élargie','WinchPaint',
       [(x-.093,.307),(x+.107,.307),(x+.095,.899),(x+.075,1.094),(x-.048,1.132),(x-.092,.913)],-.211,.138,2,.017)
  box('Raidisseur inférieur peint','WinchOxide',x,.414,-.091,.191,.213,.285,2,.020)
  box('Aile de fixation de palier','WinchSteel',x,.319,.035,.337,.064,.248,2,.015)
  for z in (-.155,.079):
   pin('Vis de pied de carter','WinchSteel',(x,.338,z),(x,.380,z),.026,6,2,True)
 profile('Carter d’engrenages étagé','WinchCast',(.188,cy,cz),(.333,cy,cz),
         [(0,.164),(.15,.202),(.41,.202),(.53,.171),(.86,.171),(1,.146)],14 if COMPACT else 18,2)
 profile('Bloc moteur cylindrique caréné','WinchPaint',(.309,cy,cz),(.565,cy,cz),
         [(0,.127),(.13,.141),(.84,.141),(1,.125)],14 if COMPACT else 18,2)
 for i in range(6):
  x=.343+i*.032
  pin('Ailette du moteur extérieur','WinchCast',(x,cy,cz),(x+.017,cy,cz),.157,14,2,i%2==1)
 profile('Flasque avant à nervure moulée','WinchSteel',(.525,cy,cz),(.599,cy,cz),
         [(0,.147),(.14,.164),(.63,.164),(1,.145)],16,2)
 pin('Fond de grille en retrait','WinchGrease',(.592,cy,cz),(.601,cy,cz),.127,16,2)
 for i,dy in enumerate((-.088,-.050,-.012,.027,.067)):
  sz=2*math.sqrt(.121**2-dy**2)
  box('Ouïe du carter moteur','WinchSteel',.603,cy+dy,cz,.018,.012,sz,2,.004,i%2==1)
 profile('Frein à ressort sous carter','WinchOxide',(-.602,cy,cz),(-.434,cy,cz),
         [(0,.119),(.2,.152),(.72,.152),(1,.111)],16,2)
 pin('Bouchon de visite du frein','WinchSteel',(-.621,cy,cz),(-.591,cy,cz),.071,10,2)
 box('Boîtier moteur étanche','WinchCast',.381,.728,.044,.294,.218,.230,2,.026)
 box('Lèvre du boîtier de jonction','WinchSteel',.381,.728,.164,.248,.181,.050,2,.016)
 route('Raccord du câble moteur','WinchGrease',[(.454,.838,.091),(.472,.850,.112),(.486,.883,.137),(.486,.932,.104)],.021,5,2)
 pin('Presse-étoupe moteur','WinchSteel',(.486,.919,.104),(.486,.947,.087),.038,6,2)

def stationhood():
 # Keep the original .39 x .27 command backing plate and interactive rotary.
 # The extremity of the new panel is z=7.8725, in front of but mating with the
 # backing of the original switch mount at z=7.870.
 for x in (-.204,.204):
  box('Montant de commande à pli raidi','WinchSteel',x,.506,.319,.106,.483,.105,3,.019)
  box('Jambe de maintien du pupitre','WinchPaint',x,.343,.285,.211,.085,.173,3,.018)
  for y in (.535,.722):
   pin('Boulon de maintien du pupitre','WinchOxide',(x,y,.367),(x,y,.395),.022,6,3,True)
 box('Platine d’appui du poste conservé','WinchPaint',0,.736563,.3835,.414,.322,.078,3,.015)
 box('Bandeau inférieur de commande','WinchSteel',0,.552,.378,.451,.070,.075,3,.013)
 route('Descente de gaine sous le pupitre','WinchGrease',[(.176,.573,.276),(.169,.491,.291),(.198,.461,.269),(.262,.448,.209),(.373,.521,.183),(.416,.627,.161)],.022,5,3)
 # Hood cage has three uprights and a folded rain deflector open toward the
 # player. The cable remains visible above the exact original switch.
 for x in (-.503,.242):
  box('Montant du pare-pluie arrière','WinchSteel',x,.875,-.311,.067,1.042,.066,3,.012)
  box('Platine d’arrêt du pare-pluie','WinchOxide',x,.349,-.308,.179,.080,.158,3,.014)
  pin('Fixation de potence du pare-pluie','WinchSteel',(x,.372,-.310),(x,.406,-.310),.030,6,3)
  route('Console coudée du capot','WinchSteel',[(x,1.126,-.311),(x,1.350,-.208),(x,1.405,-.101),(x,1.405,.019)],.026,5,3,True)
 verts=[(-.556,1.403,-.388),(.296,1.403,-.388),(.296,1.431,-.260),(.279,1.463,.098),(-.539,1.463,.098),(-.556,1.431,-.260)]
 n=len(verts)
 lower=[(x,y-.031,z) for x,y,z in verts]
 mesh('Déflecteur de pluie à tôle pliée et bords coupés','WinchPaint',verts+lower,
      [(0,1,2,5),(5,2,3,4),(n+5,n+2,n+1,n),(n+4,n+3,n+2,n+5)]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],3,.012)
 box('Bord roulé du déflecteur de pluie','WinchSteel',-.13,1.443,.101,.818,.040,.035,3,.012)
 for x in (-.441,-.143,.174):
  pin('Rivet de déflecteur','WinchSteel',(x,1.456,.061),(x,1.472,.061),.018,6,3,True)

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
  bpy.context.object.name=f'FordWinch0_{variant}_{mat}'
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_apply=True,export_yup=True)

def assembly():
 foundations();drum();motor();stationhood()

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
