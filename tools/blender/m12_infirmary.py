"""N12 civilian infirmary: two suspended lamps and a coherent treatment station."""
import bpy,bmesh,json,pathlib,subprocess,sys
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset
root=pathlib.Path(__file__).resolve().parents[2]
q=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {INFIRMARY as i} from './dist/m12-infirmary-plan.js';console.log(JSON.stringify(i))"],cwd=root,text=True))
a=Asset('AEGIS / poste de soins')
def p(u,h,v):return (q['x']+u,q['y']+h,q['z']+v)
def box(m,u,h,v,w,t,d):a.box(m,p(u,h,v),(w,t,d))
def tube(m,coords,r):a.pipe(m,[p(*v) for v in coords],r,.065,7)
c=q['console'];w,d,v=c['w'],c['d'],c['v']
# Four feet, continuous plinth and stiffening frame support a closed, cleanable cabinet.
for u in [-.615,.615]:
 for z in [v-.177,v+.177]:
  box('rubber',u,.030,z,.113,.053,.104)
  box('steel',u,.088,z,.066,.081,.056)
box('rubber',0,.159,v,w-.11,.084,d-.089)
box('shell',0,.542,v,w-.039,.752,d-.046)
box('steel',0,.944,v,w,.086,d)
box('steel',0,1.014,v-.245,w,.056,.04)
# Two different banks of drawers; inset gaps stay below the countertop.
for u in [-.374,.374]:
 for h in [.28,.49,.719]:
  box('rubber',u,h,v+.237,.709,.182,.030)
  box('shell',u,h,v+.258,.674,.156,.016)
  tube('steel',[(u-.120,h+.012,v+.260),(u-.120,h+.012,v+.280),(u+.120,h+.012,v+.280),(u+.120,h+.012,v+.260)],.012)
# A closed field case and a compact diagnostic screen with its own mounting bracket.
box('rubber',-.416,1.016,v+.035,.374,.060,.281)
box('shell',-.416,1.075,v+.035,.372,.059,.278)
for u in [-.525,-.306]:box('steel',u,1.067,v+.176,.033,.055,.021)
box('steel',.359,1.011,v-.049,.355,.047,.240)
box('rubber',.359,1.097,v-.114,.115,.143,.070)
box('steel',.359,1.194,v-.105,.415,.196,.067)
box('rubber',.359,1.194,v-.066,.375,.150,.016)
box('lens',.354,1.204,v-.056,.318,.102,.008)
for u in [.201,.227,.259]:box('shell',u,1.128,v-.052,.012,.013,.012)
# The oxygen bottle occupies its existing collision footprint, with a foot,
# vertical yoke and short line returning to the sill rather than floating.
u,oz=2.34,-2.23
def cyl(m,h,r,d,r2=None):a.cyl(m,p(u,h,oz),r,d,seg=12,r2=r2)
box('rubber',u,.043,oz,.249,.075,.246)
cyl('steel',.440,.106,.75)
cyl('steel',.867,.106,.104,.065)
cyl('shell',.970,.058,.103)
cyl('steel',1.045,.031,.067)
cyl('shell',1.099,.062,.032)
for h in [.26,.64]:
 cyl('rubber',h,.110,.039)
 box('steel',u,h,oz-.126,.193,.055,.074)
tube('rubber',[(u,1.05,oz),(u-.13,1.04,oz),(u-.22,.94,oz-.094),(u-.22,.77,oz-.11)],.011)
# Ceiling section at h=3.16, so the lamp feet seat against it.
for lamp in q['lights']:
 u,h,z=lamp['u'],lamp['h'],lamp['v']
 for dz in [-.65,.65]:
  box('steel',u,3.124,z+dz,.264,.075,.143)
  box('rubber',u,3.146,z+dz,.216,.020,.112)
 box('steel',u,h,z,.239,.088,1.58)
 box('rubber',u,h-.051,z,.215,.024,1.49)
 for s in [-1,1]:box('lens',u+s*.053,h-.065,z,.068,.018,1.32)
 tube('steel',[(u,3.137,z-.76),(u,3.137,-2.015),(u,2.93,-2.360),(u,2.33,-2.360)],.017)
 box('steel',u,2.297,-2.330,.122,.151,.093)
 box('rubber',u,2.301,-2.279,.055,.037,.018)
pal={'shell':(.39,.48,.44),'steel':(.53,.57,.60),'rubber':(.051,.066,.069),'lens':(.79,.88,.86)}
objs=[]
for (mat,_),bm in a.parts.items():
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free()
 m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
 o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objs.append(o)
 uv=me.uv_layers.new();me.update()
 for poly in me.polygons:
  axis=max(range(3),key=lambda j:abs(poly.normal[j]))
  for li in poly.loop_indices:
   u,v,h=me.vertices[me.loops[li].vertex_index].co
   uv.data[li].uv=((v if axis==0 else u)*.69,(v if axis==2 else h)*.69)
print(json.dumps(export_pwm(objs,root/'dist/assets/m12/infirmary.pwm.gz',{m:{'alpha':1} for m in pal},'m12_infirmary.py')))
