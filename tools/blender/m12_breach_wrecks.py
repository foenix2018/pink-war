"""Collapsed utility casings on the AEGIS decks."""
import bpy,bmesh,json,math,pathlib,subprocess,sys
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
root=pathlib.Path(__file__).resolve().parents[2]
sites=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {M12_WRECKS} from './dist/m12-breach-wrecks-plan.js';console.log(JSON.stringify(M12_WRECKS))"],cwd=root,text=True))
a=Asset('Brèche AEGIS / épaves de matériel');a.bevel=False
for i,w in enumerate(sites):
 c,s=math.cos(w['yaw']),math.sin(w['yaw'])
 def p(u,h,v):return w['x']+u*c+v*s,w['y']+h,w['z']-u*s+v*c
 def sheet(mat,xy,offset=.032):
  bm=a.bm(mat)
  f=[bm.verts.new(G(*p(*v))) for v in xy]
  b=[bm.verts.new(G(*p(v[0],v[1]-offset,v[2]))) for v in xy]
  for j in range(len(f)):
   k=(j+1)%len(f);bm.faces.new((f[j],f[k],b[k],b[j]))
  bm.faces.new(f[::-1]);bm.faces.new(b)
 def tube(mat,points,r=.021):
  a.pipe(mat,[p(*v) for v in points],r,.078,6)
 # Charred slab faces and two supports; neither hollow cladding nor flakes float.
 for z in [-.31,.31]:
  tube('dark',[(-.88,.055,z),(.78,.055,z)],.048)
 sheet('skin',[(-.70,.107,-.36),(.68,.104,-.37),(.86,.162,.13),(.43,.090,.40),(-.58,.116,.34)])
 sheet('skin',[(-.85,.039,.13),(-.68,.36-i*.031,.13),(-.20,.33,.32),(.03,.094,.36),(-.52,.055,.49)])
 sheet('steel',[(.06,.08,-.32),(.58,.373,-.27),(.80,.32,-.05),(.73,.097,.34),(.38,.095,.33)])
 sheet('dark',[(-.59,.108,-.30),(.52,.116,-.27),(.35,.124,.11),(-.48,.118,.15)])
 for n in range(4):
  x=-.58+n*.237
  tube('steel',[(x,.13,-.30),(x+.065,.18,-.21),(x+.025,.153,.045)],.017)
 tube('steel',[(-.76,.04,-.43),(-.60,.23,-.38),(-.36,.27,-.32),(-.30,.105,-.18)],.026)
 tube('steel',[(.81,.04,.34),(.54,.18,.27),(.17,.142,.27),(.02,.118,.08)],.025)
 for j in range(3):
  x=-.22+j*.21
  sheet('ember',[(x,.134,.05),(x+.08,.135,-.001),(x+.19,.131,.083),(x+.02,.136,.116)],.007)
pal={'skin':(.23,.26,.24),'dark':(.051,.06,.062),'steel':(.43,.40,.34),'ember':(.49,.12,.028)}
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
   uv.data[li].uv=((v if axis==0 else u)*.58,(v if axis==2 else h)*.58)
print(json.dumps(export_pwm(objs,root/'dist/assets/m12/breach-wrecks.pwm.gz',{m:{'alpha':1} for m in pal},'m12_breach_wrecks.py')))
