"""Original model for Pink Wars 18 bis / core access bulkhead. Blender 4.3."""
import bpy, math, sys, tempfile, gzip
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
palette={
 'acier':((.145,.168,.204),.36,.63),'anthracite':((.085,.106,.129),.28,.72),
 'email':((.37,.43,.45),.10,.54),'joint':((.031,.039,.045),.02,.86),
 'laiton':((.37,.26,.15),.62,.51),
 'veille':((.46,.06,.24),.32,.42),
 'fonte':((.106,.120,.148),.32,.73),
}
def xyz(p):return (p[0],-p[2],p[1])
def bind(k,o):
 m=bpy.data.materials.get(k)
 if m is None:
  rgb,metal,rough=palette[k]
  m=bpy.data.materials.new(k);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF')
  s.inputs['Base Color'].default_value=(*rgb,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=rough
  if k=='veille':
   s.inputs['Emission Color'].default_value=(1,.044,.38,1);s.inputs['Emission Strength'].default_value=1.38
 o.data.materials.append(m)
def box(k,p,d,r=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(p));o=bpy.context.object;o.scale=(d[0],d[2],d[1])
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  mod=o.modifiers.new('arêtes de tôle','BEVEL');mod.width=min(r,min(d)*.30);mod.segments=1
  bpy.ops.object.modifier_apply(modifier=mod.name)
 bind(k,o)
# Segmented circular door: three rings of separate, chamfered steel sectors.
def polar(r,a):
 # Preserve the machined inner circles. The outer armor blends into the
 # eight planar sides of the concept profile as it reaches the frame.
 t=max(0,min(1,(r-3.80)/1.70))
 s=math.cos(math.pi/8)/math.cos((a+math.pi/8)%(math.pi/4)-math.pi/8)
 k=r*(1+t*(s*1.078-1))
 return (k*math.cos(a),k*math.sin(a))
def profile(k,poly,z0,z1,bevel=.020):
 n=len(poly);vertices=[xyz((x,y,z)) for z in [z0,z1] for x,y in poly]
 faces=[tuple(range(n-1,-1,-1)),tuple(n+i for i in range(n))]
 for i in range(n):
  j=(i+1)%n;faces.append((i,j,n+j,n+i))
 mesh=bpy.data.meshes.new(k);mesh.from_pydata(vertices,[],faces);mesh.update()
 o=bpy.data.objects.new(k,mesh);bpy.context.collection.objects.link(o)
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
 bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 if bevel:
  mod=o.modifiers.new('chant usiné','BEVEL');mod.segments=1;mod.width=bevel
  bpy.ops.object.modifier_apply(modifier=mod.name)
 bind(k,o)
def segment(k,ri,ro,a,b,z0,z1,n=3,bevel=.020):
 poly=[polar(ro,a+(b-a)*i/n) for i in range(n+1)]+[polar(ri,a+(b-a)*i/n) for i in range(n,-1,-1)]
 profile(k,poly,z0,z1,bevel)
# Two leaves share the joint but are built as separate blocks of steel.
# Successive radii have distinct offsets; the flanges and clamps break the flat face.
for side in [-1,1]:
 a0=-math.pi/2 if side>0 else math.pi/2
 a1=a0+math.pi
 profile('joint',[polar(5.755,a0+.009+(math.pi-.018)*j/24) for j in range(25)],-.62,-.28,.027)
 for i in range(4):
  a=a0+math.pi*i/4;b=a+math.pi/4
  da=.021 if i in (0,3) else .009
  for j,(ri,ro,face) in enumerate([(1.30,2.52,.101),(2.62,4.14,.026),(4.27,5.48,-.012)]):
   k=('anthracite' if i==3 else 'fonte') if (i+j)%3==0 else 'acier'
   segment(k,ri,ro,a+da,b-da,-.30,face,n=4,bevel=.043)
   for rad, ang in [(ri+.13,a+.105),(ro-.14,b-.115)]:
    u,v=polar(rad,ang)
    box('fonte',(u,v,face+.012),(.136,.129,.072),.014)
    box('anthracite',(u,v,face+.048),(.067,.064,.035),.009)
 # Two narrow inlaid flange strips run between radii of the armour sections.
 for i in range(6):
  a=a0+i*math.pi/6
  for radius,lip in [(2.51,.18),(4.16,.104)]:
   segment('anthracite',radius,radius+.123,a+.018,a+math.pi/6-.018,-.22,lip,n=3,bevel=.024)
  segment('fonte',5.50,5.72,a+.011,a+math.pi/6-.011,-.35,.174,n=4,bevel=.030)
 # Long double bevel on the seam and two separate guide channels.
 for y,h in [(3.38,4.13),(-3.38,4.09)]:
  box('fonte',(side*.175,y,.122),(.216,h,.287),.049)
  box('joint',(side*.134,y,.275),(.107,h-.15,.055),.012)
  box('veille',(side*.117,y,.307),(.045,h-.25,.033),.009)
  for dy in [-1.25,1.30]:
   box('anthracite',(side*.26,y+dy,.227),(.152,.216,.144),.022)
 # Stepped replaceable plates and recessed fasteners, aligned to the side guides.
 for y in [-3.02,3.03]:
  poly=[(side*2.88,y-.12),(side*3.35,y-.32),(side*4.52,y-.34),(side*4.81,y-.06),(side*4.48,y+.19),(side*3.26,y+.24)]
  profile('fonte',poly,-.12,.17,.029)
  profile('anthracite',[(side*3.18,y-.09),(side*3.46,y-.21),(side*4.47,y-.24),(side*4.57,y-.08),(side*4.37,y+.088),(side*3.44,y+.136)],.144,.215,.025)
  for rad in [3.69,4.18]:box('acier',(side*rad,y-.035,.242),(.154,.101,.054),.013)
 for y in [-.76,.76]:
  box('fonte',(side*5.35,y,.055),(.320,.595,.37),.038)
  box('anthracite',(side*5.42,y,.221),(.228,.442,.105),.025)
  box('acier',(side*5.45,y,.272),(.128,.184,.078),.016)
# Layered rotor and glass ring stay readable without bleaching the rest of the leaf.
for i in range(8):
 a=i*math.tau/8
 segment('fonte',1.03,1.34,a+.021,a+math.pi/4-.021,-.20,.24,n=4,bevel=.057)
 segment('anthracite',.88,1.052,a+.012,a+math.pi/4-.012,.15,.315,n=4,bevel=.019)
 if i not in (2,6):segment('veille',.892,.955,a+.155,a+math.pi/4-.083,.318,.347,n=4,bevel=.008)
profile('anthracite',[polar(.882,j*math.tau/18) for j in range(18)],.052,.226,.030)
profile('fonte',[(-.52,-.30),(.52,-.30),(.69,0),(.52,.30),(-.52,.30),(-.69,0)],.20,.303,.025)
box('joint',(0,0,.316),(.100,10.96,.041),.010)
items={}
for o in bpy.context.scene.objects:items.setdefault(o.data.materials[0].name,[]).append(o)
for k,group in items.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=k
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for o in bpy.context.scene.objects:
 uv=o.data.uv_layers.new(name='Serrurerie');o.data.uv_layers.active=uv;uv.active_render=True
 for loop in o.data.loops:
  v=o.data.vertices[loop.vertex_index].co
  uv.data[loop.index].uv=(v.x/2.5,v.z/2.5)
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'coeur-porte.glb'
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
 (out/'coeur-porte.glb.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0))
