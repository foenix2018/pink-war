"""Refuge AEGIS: defence post and three barriers (authored coordinates)."""
import bpy,bmesh,json,pathlib,subprocess,sys
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
root=pathlib.Path(__file__).resolve().parents[2]
layout=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {midChapterSpaces} from './dist/m12-layout.js'; const p=midChapterSpaces();console.log(JSON.stringify({s:p.shelters.find(s=>s.id==='s12-assaut-0'),w:p.walls.filter(w=>w.room==='assaut')}));"""],cwd=root,text=True))
s=layout['s'];x,y,z=(s[k] for k in ('x','y','z'))
a=Asset('AEGIS / poste de défense');a.bevel=False
def p(u,h,v):return (x+u,y+h,z+v)
def slab(mat,A,B):
 b=a.bm(mat)
 U=[b.verts.new(G(*q)) for q in A];V=[b.verts.new(G(*q)) for q in B]
 for i in range(len(U)):
  j=(i+1)%len(U);b.faces.new((U[i],U[j],V[j],V[i]))
 b.faces.new(U[::-1]);b.faces.new(V)
for w in layout['w']:
 if w['kind']=='ceiling':continue
 xx,zz,yy,dx,dz,hh=(w[k] for k in ('x','z','y','w','d','h'))
 a.box('shell',(xx,yy+hh*.5,zz),(dx,hh,dz))
 if hh>1:
  u=xx-x;v=zz-z
  if dx>dz:
   sign=-1 if v<0 else 1
   for uu in [-2.7,-1.34,0,1.34,2.7]:
    a.box('frame',p(uu,.11,v+sign*.118),(.20,.22,.07))
    slab('frame',[p(uu-.065,h,v+sign*d) for h,d in [(.20,.123),(.38,.222),(2.99,.179),(3.27,.123)]],
                 [p(uu+.065,h,v+sign*d) for h,d in [(.20,.123),(.38,.222),(2.99,.179),(3.27,.123)]])
   for h in [.15,3.19]:a.box('frame',p(0,h,v+sign*.119),(6.37,.15,.058))
  elif u>0:
   a.box('dark',p(u+.123,2.32,v),(.044,.54,.91))
   for j in range(5):a.box('frame',p(u+.158,2.11+j*.105,v),(.067,.041,.86),tilt=('X',.26))
# Seam-welded folded roof, capped ends and retained interior underside.
section=[(-2.904,3.40),(-2.904,3.55),(-1.59,3.77),(1.59,3.77),(2.904,3.55),(2.904,3.40)]
slab('frame',[p(-3.31,h,v) for v,h in section],[p(3.31,h,v) for v,h in section])
for u in [-2.75,-1.28,1.27,2.75]:
 for (v0,h0),(v1,h1) in zip(section[1:5],section[2:5]):
  a.bar('metal',p(u,h0+.023,v0),p(u,h1+.023,v1),.027,seg=6)
# Door frame follows outer jambs; no model crosses inside 2.80 m opening.
for v in [-1.46,1.46]:
 a.box('frame',p(3.33,1.36,v),(.24,2.72,.10))
 a.box('metal',p(3.464,.82,v),(.034,.49,.091))
a.box('frame',p(3.34,2.815,0),(.30,.215,2.94))
a.box('dark',p(3.49,2.817,0),(.034,.12,1.73))
a.box('amber',p(3.512,2.819,0),(.022,.048,1.46))
a.box('frame',p(.14,3.355,0),(2.33,.102,.22))
a.box('amber',p(.14,3.296,0),(2.18,.025,.10))
# Back-wall patch cabinet and physical conduit, mounted above furniture height.
for v in [-1.81,1.76]:
 a.box('frame',p(-3.014,1.82,v),(.174,.94,.57))
 a.box('dark',p(-2.92,1.88,v),(.034,.54,.42))
 for j in range(3):a.box('amber',p(-2.899,2.041-j*.108,v),(.02,.031,.18))
 a.pipe('metal',[p(-3.026,2.22,v),p(-3.026,2.99,v),p(-3.026,2.99,0)],.045,.12,7)
# Welded barriers with layered feet, sloped concrete and recessed lift eyes.
for bx,bz in [(35,-32),(48,-48),(54,-32)]:
 def b(u,h,v):return (bx+u,16+h,bz+v)
 poly=[(-.321,0),(-.321,.18),(-.255,.26),(-.208,.69),(-.179,.94),(-.145,1.057),(.145,1.057),(.179,.94),(.208,.69),(.255,.26),(.321,.18),(.321,0)]
 slab('shell',[b(-1.196,h,v) for v,h in poly],[b(1.196,h,v) for v,h in poly])
 for u in [-1.02,1.02]:
  a.box('frame',b(u,.101,0),(.33,.19,.648))
  a.box('frame',b(u,1.078,0),(.35,.076,.294))
  a.box('amber',b(u,.106,.328),(.112,.04,.019))
 for u in [-.70,.70]:
  a.pipe('metal',[b(u-.11,1.054,0),b(u-.06,1.107,0),b(u+.06,1.107,0),b(u+.11,1.054,0)],.017,0,6)
pal={'shell':(.43,.48,.48),'frame':(.16,.23,.27),'metal':(.48,.52,.53),'dark':(.051,.062,.083),'amber':(.84,.62,.34)}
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
   uv.data[li].uv=((v if axis==0 else u)*.77,(v if axis==2 else h)*.77)
print(json.dumps(export_pwm(objs,root/'dist/assets/m12/defence-yard.pwm.gz',{m:{'alpha':1} for m in pal},'m12_defence_yard.py')))
