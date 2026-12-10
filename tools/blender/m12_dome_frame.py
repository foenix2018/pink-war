"""Build the AEGIS Resonance canopy from the exact game coordinates.
blender -b -t 4 --python-exit-code 1 --python tools/blender/m12_dome_frame.py
Set PW_BLEND_DIR to also save the editable .blend.
"""
import bpy,bmesh,json,math,os,pathlib,subprocess,sys
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from m04_assets import Asset,G
from pwm_export import export_pwm
root=pathlib.Path(__file__).resolve().parents[2]
spec=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {FRAME_GRID as g,frameNode,domeFrameSupports} from './dist/m12-dome-frame-plan.js';
import {nearRoute} from './dist/m12-layout.js';
console.log(JSON.stringify({g,supports:domeFrameSupports(nearRoute),rows:Array.from({length:g.rings+1},(_,j)=>Array.from({length:g.segments},(_,i)=>frameNode(i,j)))}))
"""],cwd=root,text=True))
s=spec['g']['segments'];r=spec['g']['rings']
def p(i,j):return Vector(spec['rows'][j][i%s])
def radial(i):return Vector((math.cos(i*math.tau/s),0,math.sin(i*math.tau/s)))
U=Vector((0,1,0))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
a=Asset('Charpente du dôme AEGIS');a.bevel=False
materials={};meta={}
for typ,col in {'steel':(.34,.41,.45),'zinc':(.53,.61,.65),'dark':(.105,.14,.18),'opal':(.55,.53,.44)}.items():
 mat=bpy.data.materials.new(typ);mat.diffuse_color=(*col,1)
 materials[typ]=mat;meta[typ]={'alpha':1}
def sweep(mat,points,width,depth,ref):
 bm=a.bm(mat);rows=[]
 for i,pt in enumerate(points):
  v=(points[min(i+1,len(points)-1)]-points[max(0,i-1)]).normalized()
  x=v.cross(ref).normalized();y=x.cross(v).normalized()
  border=[(-.36,-.5),(.36,-.5),(.5,-.33),(.5,.33),(.36,.5),(-.36,.5),(-.5,.33),(-.5,-.33)]
  if width<.15:border=[(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]
  rows.append([bm.verts.new(G(*(pt+x*u*width+y*w*depth))) for u,w in border])
 for row,next_row in zip(rows,rows[1:]):
  for j in range(len(row)):
   k=(j+1)%len(row);bm.faces.new([row[j],row[k],next_row[k],next_row[j]])
 bm.faces.new(rows[0][::-1]);bm.faces.new(rows[-1])
# Deep main arches slope from open lower colonnade to a bolted compression ring.
for i in range(s):
 major=i%3==0
 points=[p(i,j)-U*(.17 if major else .076) for j in range(1,r+1)]
 sweep('steel' if major else 'dark',points,.36 if major else .105,.61 if major else .13,radial(i).cross(U))
 if major:
  sweep('zinc',[q-U*.23 for q in points],.22,.19,radial(i).cross(U))
  for j in [3,6,r]:
   q=p(i,j)-U*.22
   a.cyl('zinc',q,.135,.205,8,axis='y')
 # Raised tension-ring girders and their slim intermediate glass mullions.
 for j in range(1,r+1):
  major_ring=j in (1,5,8)
  if j==2 or j==4 or j==6 or j==7:continue
  depth={1:.34,5:.22,8:.34}.get(j,.082)
  offset=U*(.11 if major_ring else .055)
  sweep('steel' if major_ring else 'dark',[p(i,j)-offset,p(i+1,j)-offset],
        .30 if major_ring else .077,depth,U)
 if i%3==0:
  for j in (5,8):
   q=p(i,j).lerp(p(i+1,j),.42)-U*.23
   o=p(i-1,j).lerp(p(i,j),.58)-U*.23
   sweep('opal',[o,q],.094,.052,U)
# Kept inside the existing platform, clear of the main approach and east exit.
for i in spec['supports']:
 q=p(i,r);base=Vector((q.x,16,q.z))
 sweep('steel',[base+U*.05,base+U*1.25,q-U*.17],.32,.32,radial(i))
 a.cyl('dark',base+U*.10,.224,.19,8,r2=.202)
 a.cyl('zinc',base+U*.24,.166,.11,8)
 cap=q-U*.28
 a.cyl('zinc',cap,.25,.24,8,r2=.20)
 # Attached gusset at the rib shoe; the angled member never descends into the corridor.
 a.bar('zinc',q-U*.92,q-radial(i)*.93+U*.22,.068,seg=6)
# Low-profile segmented roof lantern caps the compression ring.
apex=p(0,0)
a.lathe('dark',apex-U*.1,[(0,-.17),(.65,-.17),(.83,-.06),(.83,.075),(.63,.17),(0,.17)],seg=16)
for i in range(0,s,3):
 root_join=p(i,1)-U*.13
 shoe=apex+radial(i)*.78-U*.16
 sweep('zinc',[shoe,root_join.lerp(shoe,.4),root_join],.22,.21,radial(i).cross(U))
objects=[]
for (typ,_),bm in a.parts.items():
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 me=bpy.data.meshes.new(a.name+' / '+typ);bm.to_mesh(me);bm.free()
 o=bpy.data.objects.new(me.name,me);bpy.context.collection.objects.link(o);me.materials.append(materials[typ]);objects.append(o)
 uv=me.uv_layers.new();me.update()
 for poly in me.polygons:
  axis=max(range(3),key=lambda j:abs(poly.normal[j]))
  for j in poly.loop_indices:
   x,y,z=me.vertices[me.loops[j].vertex_index].co
   uv.data[j].uv=((y if axis==0 else x)*1.6,(y if axis==2 else z)*1.6)
output=root/'dist/assets/m12/dome-frame.pwm.gz';output.parent.mkdir(parents=True,exist_ok=True)
if os.environ.get('PW_BLEND_DIR'):
 path=pathlib.Path(os.environ['PW_BLEND_DIR'])/'AEGIS_Resonance_Dome.blend'
 path.parent.mkdir(parents=True,exist_ok=True)
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
print(json.dumps(export_pwm(objects,output,meta,'m12_dome_frame.py')))
