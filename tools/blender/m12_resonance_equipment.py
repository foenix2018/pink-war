"""Resonance service bays: detailed triage equipment and optical bench."""
import bpy,bmesh,json,math,pathlib,subprocess,sys
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
root=pathlib.Path(__file__).resolve().parents[2]
bays=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {RESONANCE_BAYS} from './dist/m12-resonance-bays.js';console.log(JSON.stringify(RESONANCE_BAYS))"],cwd=root,text=True))
a=Asset('AEGIS / équipement de Résonance');a.bevel=False
def pt(u,h,v):return (b['x']+b['facing']*v,16+h,b['z']-b['facing']*u)
def block(m,u,h,v,w,H,d):a.box(m,pt(u,h,v),(d,H,w))
def bar(m,A,B,r,seg=6):a.bar(m,pt(*A),pt(*B),r,seg)
def pipe(m,P,r,bend=.09,seg=6):a.pipe(m,[pt(*p) for p in P],r,bend,seg)
def profile(m,u,h,v,w,H,d,c):
 q=[(-w/2+c,-d/2),(w/2-c,-d/2),(w/2,-d/2+c),(w/2,d/2-c),(w/2-c,d/2),(-w/2+c,d/2),(-w/2,d/2-c),(-w/2,-d/2+c)]
 bm=a.bm(m);lo,hi=[[bm.verts.new(G(*pt(u+x,h+dy,v+z))) for x,z in q] for dy in [-H/2,H/2]]
 for j in range(8):
  k=(j+1)%8;bm.faces.new([lo[j],lo[k],hi[k],hi[j]])
 bm.faces.new(lo[::-1]);bm.faces.new(hi)
for b in bays:
 if b['id']=='triage':
  for u in [-1.03,1.03]:
   for v in [-1.36,.30]:
    for s in [-1,1]:
     x=u+s*.264
     a.cyl('rubber',pt(x,.114,v),.112,.074,seg=12,axis='z')
     a.cyl('metal',pt(x+s*.04,.114,v),.053,.035,seg=8,axis='z')
     bar('metal',(x,.18,v),(u+s*.29,.65,v+( .14 if v<0 else -.14)),.038)
    bar('metal',(u-.26,.35,v),(u+.26,.35,v),.034)
   for s in [-1,1]:
    pipe('metal',[(u+s*.282,.27,-1.36),(u+s*.282,.525,-1.14),(u+s*.282,.525,.13),(u+s*.282,.28,.30)],.027)
   profile('metal',u,.668,-.52,.715,.102,2.18,.084)
   profile('foam',u,.748,-.52,.652,.106,2.08,.099)
   profile('enamel',u,.83,-1.232,.52,.094,.48,.12)
   for s in [-1,1]:
    pipe('metal',[(u+s*.336,.66,-1.22),(u+s*.336,.91,-1.19),(u+s*.336,.91,-.44),(u+s*.336,.66,-.41)],.027)
   block('accent',u,.645,.575,.34,.118,.043)
  for u in [-1.50,1.50]:
   # Twin bottles carried by a shelf and a retaining strap, not floating against the wall.
   block('metal',u,1.37,-1.819,.57,.047,.31)
   block('rubber',u,1.63,-1.964,.56,.47,.049)
   for s in [-1,1]:
    bar('metal',(u+s*.21,1.16,-1.94),(u+s*.21,1.368,-1.694),.028)
    a.lathe('enamel',pt(u+s*.119,1.38,-1.81),[(.038,0),(.080,.024),(.087,.052),(.087,.30),(.064,.35),(.035,.38),(.027,.385)],seg=10)
    a.cyl('metal',pt(u+s*.119,1.792,-1.81),.040,.070,seg=8)
    block('rubber',u+s*.119,1.57,-1.713,.159,.041,.022)
   block('metal',u,1.57,-1.706,.505,.039,.036)
   pipe('rubber',[(u-.119,1.82,-1.80),(u-.10,1.91,-1.76),(u+.19,1.91,-1.78),(u+.265,1.74,-1.84),(u+.24,1.56,-1.88)],.014,.042)
   profile('accent',u,.93,-1.959,.41,.26,.048,.03)
 else:
  profile('metal',0,.987,-1.45,3.55,.106,.95,.08)
  for u in [-1.60,1.60]:
   for v in [-1.78,-1.12]:
    block('rubber',u,.035,v,.19,.07,.155)
    bar('metal',(u,.06,v),(u,.929,v),.052)
   pipe('metal',[(u,.39,-1.76),(u,.39,-1.22),(u,.76,-1.18)],.028)
  profile('rubber',0,.821,-1.52,2.95,.16,.51,.035)
  for u in [-1.02,0,1.02]:
   # Three bolted axis modules, each with a recessed lens and locking cradle.
   profile('metal',u,1.044,-1.46,.60,.044,.48,.043)
   for s in [-1,1]:
    block('metal',u+s*.242,1.105,-1.46,.053,.104,.378)
    for v in [-1.60,-1.32]:a.cyl('enamel',pt(u+s*.250,1.157,v),.018,.023,seg=6)
   bar('metal',(u,1.157,-1.46),(u,1.269,-1.46),.109,8)
   bar('rubber',(u,1.265,-1.69),(u,1.265,-1.29),.156,14)
   for v in [-1.62,-1.39]:
    bar('enamel',(u,1.265,v),(u,1.265,v+.057),.177,14)
   bar('cyan',(u,1.265,-1.286),(u,1.265,-1.277),.109,14)
   profile('accent',u,1.092,-1.214,.22,.07,.034,.015)
   pipe('rubber',[(u,1.25,-1.70),(u,1.14,-1.81),(u,.816,-1.81),(u,.816,-1.74)],.021,.067)
  # Stationary inverter: cable connects into the bench, hugging the back edge.
  u=-1.29
  profile('metal',u,.067,.7,.76,.134,.76,.084)
  profile('rubber',u,.491,.7,.653,.745,.653,.10)
  profile('metal',u,.907,.7,.621,.14,.614,.08)
  for h in [.26,.36,.46,.56,.66]:block('metal',u,h,1.037,.43,.037,.036)
  profile('cyan',u,.909,1.027,.34,.042,.022,.007)
  pipe('rubber',[(u,.164,.362),(-1.54,.09,.19),(-1.72,.05,.06),(-1.72,.05,-1.47),(-1.60,.14,-1.62),(-1.60,.76,-1.62)],.047,.113,8)
  for v in [-.25,-.64,-1.06]:
   block('metal',-1.72,.023,v,.137,.045,.054)
pal={'metal':(.48,.57,.61),'rubber':(.083,.103,.119),'enamel':(.76,.80,.77),'foam':(.24,.49,.43),'accent':(.65,.27,.15),'cyan':(.25,.57,.68)}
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
   uv.data[li].uv=((v if axis==0 else u)*.73,(v if axis==2 else h)*.73)
print(json.dumps(export_pwm(objs,root/'dist/assets/m12/resonance-equipment.pwm.gz',{m:{'alpha':1} for m in pal},'m12_resonance_equipment.py')))
