"""Generate edited stair-edge steelwork without changing player/shot collision.
Run: blender -b -t 4 --python-exit-code 1 --python tools/blender/m11_climb.py
"""
import bpy,bmesh,json,math,pathlib,subprocess,sys
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from m04_assets import Asset,G
from pwm_export import export_pwm
ROOT=pathlib.Path(__file__).resolve().parents[2]
spans=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 'import {m11ClimbSpans} from "./dist/m11-climb-frame.js";console.log(JSON.stringify(m11ClimbSpans()))'],cwd=ROOT,text=True))
spec={
 'steel':(.34,.38,.38,.66,.54),'paint':(.19,.235,.215,.77,.39),'edge':(.17,.20,.19,.54,.67),
 'dark':(.029,.034,.035,.68,.43),'gold':(.33,.21,.115,.64,.46),'warm':(1,.67,.36,.48,0)}
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
mats={};meta={}
for key,(*color,rough,metal) in spec.items():
 m=bpy.data.materials.new(key);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1)
 p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 if key=='warm':p.inputs['Emission Color'].default_value=(*color,1);p.inputs['Emission Strength'].default_value=.9
 mats[key]=m;meta[key]={'alpha':1}
objects=[]
for index,span in enumerate(spans):
 a,b=span['a'],span['b'];length=span['length'];dx,dy,dz=[v-u for u,v in zip(a,b)]
 def at(t,s,h):return (a[0]+t*dx-dz*s/length,a[1]+t*dy+h,a[2]+t*dz+dx*s/length)
 def step(t,d):return max(0,min(1,t+d/length))
 A=Asset('Limon '+str(index+1));A.bevel=False
 yaw=math.atan2(-dz,dx)
 def profile(mat,begin,end,outline):
  bm=A.bm(mat)
  ends=[[bm.verts.new(G(*at(u,s,h))) for s,h in outline] for u in (begin,end)]
  for i in range(len(outline)):
   j=(i+1)%len(outline);bm.faces.new([ends[0][i],ends[0][j],ends[1][j],ends[1][i]])
  bm.faces.new(ends[0]);bm.faces.new(ends[1][::-1])
 # A real rolled channel with open side, back web and return flanges.
 profile('paint',0,1,[(-.095,-.070),(.081,-.070),(.081,-.109),(-.054,-.109),(-.054,-.290),(.081,-.290),(.081,-.330),(-.095,-.330)])
 profile('edge',0,1,[(-.071,-.708),(.071,-.708),(.086,-.765),(.071,-.828),(-.071,-.828),(-.086,-.765)])
 panels=math.ceil(length/2.95)
 for j in range(panels+1):
  t=j/panels
  # The recessed web remains visible through the gaps between saddles.
  A.box('dark',at(t,0,-.194),(.192,.288,.218),yaw=yaw)
  A.box('steel',at(t,0,-.445),(.114,.571,.174),yaw=yaw)
  for s in (-1,1):
   for h in (-.15,-.268,-.617):
    A.bar('edge',at(t,s*.103,h),at(t,s*.120,h),.024,seg=6)
  if j<panels:
   u=(j+1)/panels
   A.bar('steel',at(t,0,-.744),at(u,0,-.278),.050,square=True)
   for k,h in [(t,-.744),(u,-.278)]:
    A.box('paint',at(k,0,h),(.195,.145,.145),yaw=yaw)
 posts=math.ceil(length/3)
 for j in range(0,posts,2):
  t=j/posts
  h=.185 if j==0 else .19
  A.bevel=True
  A.box('dark',at(t,0,h),(.213,.225,.153),yaw=yaw)
  A.box('dark',at(t,-.035,.053),(.084,.095,.082),yaw=yaw)
  A.bevel=False
  for s in (-1,1):
   for q in (-.077,.077):
    A.bar('edge',at(step(t,q),s*.073,h+.050),at(step(t,q),s*.092,h+.050),.013,seg=6)
   A.box('gold',at(t,s*.078,h+.017),(.142,.092,.019),yaw=yaw)
   A.box('warm',at(t,s*.089,h+.019),(.108,.053,.008),yaw=yaw)
  A.bar('dark',at(t,-.035,.012),at(step(t,.091),-.035,-.103),.012,seg=6)
 for (key,bevel),bm in A.parts.items():
  bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
  me=bpy.data.meshes.new(A.name+' / '+key);bm.to_mesh(me);bm.free()
  ob=bpy.data.objects.new(me.name,me);bpy.context.collection.objects.link(ob)
  me.materials.append(mats[key]);uv=me.uv_layers.new();me.update()
  tile={'steel':1.9,'paint':2}.get(key,1)
  for p in me.polygons:
   axis=max(range(3),key=lambda i:abs(p.normal[i]))
   for i in p.loop_indices:
    x,y,z=me.vertices[me.loops[i].vertex_index].co
    u,v=(y,z) if axis==0 else (x,z) if axis==1 else (x,y)
    uv.data[i].uv=(u/tile,v/tile)
  if bevel:
   mod=ob.modifiers.new('Bords arrondis des boîtiers','BEVEL');mod.width=.014;mod.segments=1;mod.limit_method='ANGLE'
  objects.append(ob)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene['spans']=json.dumps(spans)
scene['scope']='Trois limons de la montée civile, hors surface de marche; géométrie seule'
target=ROOT/'dist/assets/m11/montee-civile.pwm.gz';target.parent.mkdir(parents=True,exist_ok=True)
source=ROOT/'assets/m11/Montee_Civile.blend';source.parent.mkdir(parents=True,exist_ok=True)
bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(source),compress=True)
stats=export_pwm(objects,target,meta,'Montee_Civile.blend')
print(json.dumps(stats))
