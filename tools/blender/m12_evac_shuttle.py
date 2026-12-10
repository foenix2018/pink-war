"""Aero-rescue C-07R, N12: bpy source in game metres. Optional PW_BLEND_DIR."""
import bpy,bmesh,json,math,os,pathlib,subprocess,sys
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
root=pathlib.Path(__file__).resolve().parents[2]
ship=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {SHUTTLE} from './dist/m12-evac-shuttle-plan.js';console.log(JSON.stringify(SHUTTLE))"],cwd=root,text=True))
x,y,z=[ship[k] for k in ('x','y','z')]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
a=Asset('AEGIS / C-07R navette sanitaire');a.bevel=False
pal={'shell':(.68,.72,.69),'metal':(.27,.33,.36),'glass':(.11,.23,.32),'dark':(.061,.08,.105),'red':(.29,.037,.035),'lamp':(.74,.52,.24)}
mm={};meta={}
for typ,col in pal.items():
 m=bpy.data.materials.new(typ);m.diffuse_color=(*col,1);mm[typ]=m;meta[typ]={'alpha':1}
def p(u,h,v):return (x+u,y+h,z+v)
def slab(mat,rings,closed=True):
 bm=a.bm(mat);rs=[[bm.verts.new(G(*p(*vv))) for vv in row] for row in rings]
 for A,B in zip(rs,rs[1:]):
  for j in range(len(A)):
   k=(j+1)%len(A);bm.faces.new([A[j],A[k],B[k],B[j]])
 if closed:bm.faces.new(rs[0][::-1]);bm.faces.new(rs[-1])
def panel(mat,poly):
 bm=a.bm(mat);bm.faces.new([bm.verts.new(G(*p(*vv))) for vv in poly])
# Sectioned, low-profile nose, widened patient bay, inset ramp and clipped belly.
hull=[(-4.14,.38,1.36,.40),(-3.48,1.03,1.80,.70),(-2.40,1.49,2.52,.74),(-1.28,1.76,2.96,.79),
      (1.81,1.78,2.96,.79),(3.46,1.62,2.71,.89),(4.13,1.30,2.29,.92)]
sections=[]
for v,w,hi,lo in hull:
 r=hi-lo
 sections.append([(u*w,lo+h*r,v) for u,h in [(-.56,0),(.56,0),(.93,.22),(1,.57),(.78,.89),(.48,1),(-.48,1),(-.78,.89),(-1,.57),(-.93,.22)]])
slab('shell',sections)
for s in [-1,1]:
 # Windshield is laid on the exact loft facets with a dark frame, not over a curved bubble.
 def pane(rows,i):
  ks=[6,7,8] if s<0 else [5,4,3]
  for j in range(len(ks)-1):
   k,l=ks[j:j+2]
   src=[sections[rows][k],sections[rows+1][k],sections[rows+1][l],sections[rows][l]]
   mid=[sum(v[d] for v in src)/4 for d in range(3)]
   for typ,scale,shift in [('dark',.88,.022),('glass',.783,.038)]:
    poly=[]
    for u,h,v in src:
     poly.append((mid[0]+(u-mid[0])*scale+s*shift,mid[1]+(h-mid[1])*scale+shift,mid[2]+(v-mid[2])*scale))
    panel(typ,poly if s<0 else poly[::-1])
 for i in [1,2]:pane(i,i)
 # Cargo door and access handle, in a recessed gasket bordered by rescue red.
 a.box('dark',p(s*1.735,1.91,.73),(.088,1.29,1.67))
 a.box('red',p(s*1.784,1.91,.73),(.058,1.19,1.53))
 a.box('shell',p(s*1.814,2.03,.73),(.04,.77,1.43))
 for v in [.14,1.25]:a.bar('metal',p(s*1.844,1.41,v),p(s*1.844,1.61,v),.06,seg=6)
 a.bar('dark',p(s*1.854,1.80,.38),p(s*1.854,1.80,.70),.046,seg=7)
 # Fixed wing assembly, rotating elements stay in their protected duct.
 w0=[(s*1.61,2.19,-.92),(s*3.64,2.10,-1.23),(s*4.74,2.10,-.71),(s*4.42,2.11,1.18),(s*1.59,2.08,1.90)]
 slab('metal',[[ (u,h+dh,v) for u,h,v in w0] for dh in [-.15,.17]])
 u=s*4.48;v=.15
 profile=[(.94,-.24),(1.05,-.30),(1.21,-.28),(1.31,-.17),(1.31,.10),(1.25,.25),(1.12,.28),(.97,.22),(.94,.13),(.94,-.24)]
 a.lathe('shell',p(u,2.18,v),profile,seg=20)
 a.lathe('dark',p(u,2.18,v),[(.94,.09),(.99,.16),(.99,.29),(.94,.26),(.94,.09)],seg=20)
 a.cyl('metal',p(u,2.14,v),.228,.34,seg=12,r2=.161)
 for i in range(7):
  t=i*math.tau/7
  a.bar('dark',p(u+.19*math.cos(t),2.17,v+.19*math.sin(t)),p(u+.91*math.cos(t+.18),2.12,v+.91*math.sin(t+.18)),.061,seg=6,square=True)
 a.box('lamp',p(u+s*1.316,2.19,v),(.064,.119,.26))
 for v in [-2.27,2.23]:
  # Folded landing legs supported by replaceable soles.
  a.bar('metal',p(s*1.20,.95,v*.81),p(s*1.48,.20,v),.123,seg=9)
  a.bar('dark',p(s*1.17,.98,v*.81),p(s*1.48,.27,v),.059,seg=7)
  a.box('dark',p(s*1.48,.062,v),(.34,.124,.67))
 a.pipe('metal',[p(s*1.48,.25,-2.91),p(s*1.48,.172,-2.48),p(s*1.48,.172,2.46),p(s*1.48,.25,2.83)],.105,.13,9)
 # Heel fin: part of the medical shuttle silhouette, not a featureless box.
 tail=[(s*.74,2.43,2.25),(s*1.08,2.44,4.01),(s*1.05,3.26,4.01),(s*.77,3.40,3.17)]
 slab('shell',[[ (u+du,h,v) for u,h,v in tail] for du in [-.065,.065]])
# Rear hatch; embossed lip, not an inaccessible fake doorway.
a.box('metal',p(0,1.56,4.153),(2.14,1.09,.088));a.box('dark',p(0,1.56,4.204),(1.96,.94,.037))
a.box('shell',p(0,1.60,4.231),(1.85,.81,.039));a.box('red',p(0,1.58,4.259),(1.7,.171,.024))
for u in [-.83,.83]:
 a.box('lamp',p(u,2.08,4.215),(.16,.109,.063))
a.bar('metal',p(-.36,1.14,4.275),p(.36,1.14,4.275),.038,seg=8)
obs=[]
for (typ,_),bm in a.parts.items():
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 me=bpy.data.meshes.new(a.name+' / '+typ);bm.to_mesh(me);bm.free()
 o=bpy.data.objects.new(me.name,me);bpy.context.collection.objects.link(o);me.materials.append(mm[typ]);obs.append(o)
 uv=me.uv_layers.new();me.update()
 for poly in me.polygons:
  axis=max(range(3),key=lambda j:abs(poly.normal[j]))
  for j in poly.loop_indices:
   u,v,h=me.vertices[me.loops[j].vertex_index].co
   uv.data[j].uv=((v if axis==0 else u)*.83,(v if axis==2 else h)*.83)
dst=root/'dist/assets/m12/evac-shuttle.pwm.gz';dst.parent.mkdir(parents=True,exist_ok=True)
if os.environ.get('PW_BLEND_DIR'):
 out=pathlib.Path(os.environ['PW_BLEND_DIR'])/'AEGIS_C07R.blend';out.parent.mkdir(parents=True,exist_ok=True)
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
print(json.dumps(export_pwm(obs,dst,meta,'m12_evac_shuttle.py')))
