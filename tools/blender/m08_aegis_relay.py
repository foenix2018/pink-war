"""Rebuild the fictional AEGIS relay (visual asset, dimensions in game metres).
Usage: blender -b -t 2 -P tools/blender/m08_aegis_relay.py -- <output directory>
"""
import bpy, math, sys, pathlib, json
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm

OUT=pathlib.Path(sys.argv[sys.argv.index('--')+1]);OUT.mkdir(parents=True,exist_ok=True)
PALETTE={
 'aegisBase':(.19,.235,.28), 'aegisGunmetal':(.29,.335,.39), 'aegisSteel':(.63,.70,.74),
 'aegisFace':(.56,.64,.70), 'aegisFacet':(.47,.55,.62), 'aegisSeal':(.050,.065,.075),
 'aegisCyan':(.24,.79,.92),'aegisAmber':(.84,.55,.18),
}
def g(v):return (v[0],-v[2],v[1])
def build(low):
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 mats={}
 for n,rgb in PALETTE.items():
  m=bpy.data.materials.get(n) or bpy.data.materials.new(n);m.diffuse_color=(*rgb,1);mats[n]=m
 def prepare(o,n,mat):
  o.name=n;o.data.materials.append(mats[mat]);return o
 def body(n,mat,center,ww,bevel=.02):
  bpy.ops.mesh.primitive_cube_add(size=1,location=g(center));o=bpy.context.object
  o.dimensions=(ww[0],ww[2],ww[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
  if bevel:
   mod=o.modifiers.new('Arrondi usiné','BEVEL');mod.width=bevel;mod.segments=1 if low else 2
   mod=o.modifiers.new('Normales de surface','WEIGHTED_NORMAL');mod.keep_sharp=True
  return prepare(o,n,mat)
 def cyl(n,mat,a,b,r1,r2=None,seg=None):
  u,v=Vector(g(a)),Vector(g(b));d=v-u
  bpy.ops.mesh.primitive_cone_add(vertices=seg or (14 if low else 24),radius1=r1,radius2=r1 if r2 is None else r2,depth=d.length,location=(u+v)*.5)
  o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y')
  for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
  return prepare(o,n,mat)
 def shell(n,mat,verts,faces,smooth=False):
  mesh=bpy.data.meshes.new(n);mesh.from_pydata([g(p) for p in verts],[],faces);mesh.update()
  o=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(o)
  for p in mesh.polygons:p.use_smooth=smooth
  return prepare(o,n,mat)
 def tube(n,mat,points,r,sides=None):
  sides=sides or (6 if low else 9);verts=[];faces=[]
  for i,p in enumerate(points):
   q=Vector(p);d=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(i-1,0)]);d.normalize()
   u=d.cross(Vector((0,1,0)))
   if u.length<.05:u=d.cross(Vector((0,0,1)))
   u.normalize();v=d.cross(u)
   for k in range(sides):
    a=math.tau*k/sides;verts.append(tuple(q+r*(math.cos(a)*u+math.sin(a)*v)))
   if i:
    for k in range(sides):faces.append(((i-1)*sides+k,(i-1)*sides+(k+1)%sides,i*sides+(k+1)%sides,i*sides+k))
  return shell(n,mat,verts,faces,True)
 # Foot, bearing seals, serviced gear column, side yoke with individual end caps.
 cyl('Platine boulonnée','aegisBase',(0,0,0),(0,.14,0),1.43,seg=20 if low else 32)
 cyl('Bague de socle','aegisSteel',(0,.126,0),(0,.199,0),1.25,1.20)
 cyl('Joint d’étanchéité','aegisSeal',(0,.193,0),(0,.246,0),1.127)
 cyl('Couronne motorisée','aegisGunmetal',(0,.24,0),(0,.52,0),1.10,.88)
 cyl('Colonne cannelée','aegisBase',(0,.49,0),(0,1.53,0),.67,.53)
 cyl('Bride supérieure','aegisSteel',(0,1.49,0),(0,1.62,0),.65,.69)
 body('Traverse du berceau','aegisGunmetal',(0,1.68,-.46),(1.85,.22,.79),.06)
 cyl('Arbre du berceau','aegisSteel',(-.81,2.13,-.53),(.81,2.13,-.53),.109)
 for side in (-1,1):
  x=side*.79
  body('Joue renforcée','aegisGunmetal',(x,1.99,-.50),(.25,.68,.49),.058)
  cyl('Axe et chapeau de palier','aegisSteel',(side*.68,2.13,-.53),(side*1.015,2.13,-.53),.245,.203)
  cyl('Obturateur','aegisSeal',(side*1.011,2.13,-.53),(side*1.066,2.13,-.53),.128)
  cyl('Chemise du vérin','aegisBase',(side*.58,.56,.45),(side*.64,1.24,.22),.116)
  cyl('Tige du vérin','aegisSteel',(side*.64,1.24,.22),(side*.76,1.73,-.348),.057)
  tube('Faisceau souple','aegisSeal',[(side*.76,.37,.31),(side*1.04,.59,.19),(side*1.14,.91,.11),(side*1.10,1.56,-.26),(side*.84,1.91,-.51)],.041)
 for k in range(10 if low else 18):
  t=math.tau*k/(10 if low else 18);x=1.255*math.cos(t);z=1.255*math.sin(t)
  cyl('Ancrage hexagonal','aegisSteel',(x,.145,z),(x,.215,z),.052,seg=6)
  if k%2==0:
   a=math.hypot(x,z);v=(x/a,z/a)
   cyl('Calage périphérique','aegisBase',(x*.48,.6,z*.48),(v[0]*1.18,.18,v[1]*1.18),.072,seg=6)
 # Front and side service fittings, including the actual plate the game's label sits on.
 body('Boîtier de service','aegisBase',(-.50,.27,1.24),(1.14,.45,.48),.064)
 body('Façade AEGIS','aegisGunmetal',(-.50,.302,1.49),(1.03,.333,.032),.024)
 body('Voyant balisé','aegisCyan',(-.49,.429,1.510),(.27,.026,.008),.006)
 for i in range(4):body('Aération du socle','aegisSeal',(.21+i*.095,.85,.586),(.042,.23,.02),.006)
 # Thick concave reflector, segmented upper skin and a continuous backing.
 th=math.radians(54);s,c=math.sin(th),math.cos(th)
 radius=1.908
 def local(x,y,z):
  return (x,2.157+y*c-z*s,-.22+y*s+z*c)
 def p(a,r,offset=0):
  return local(math.cos(a)*r,.056+.162*r*r+offset,math.sin(a)*r)
 def annular(n,mat,r0,r1,a0,a1,nr,na,dy=0,reverse=False):
  verts=[p(a0+(a1-a0)*j/na,r0+(r1-r0)*i/nr,dy) for i in range(nr+1) for j in range(na+1)]
  faces=[]
  for i in range(nr):
   for j in range(na):
    v=i*(na+1)+j
    q=(v,v+1,v+na+2,v+na+1)
    faces.append(q[::-1] if reverse else q)
  return shell(n,mat,verts,faces,True)
 annular('Dossier continu','aegisBase',.022,radius,0,math.tau,7 if low else 12,48 if low else 88,-.055,True)
 annular('Fond de joints','aegisSeal',.018,radius,0,math.tau,7 if low else 12,48 if low else 88,-.012)
 N=12
 for k in range(N):
  a,b=k*math.tau/N,(k+1)*math.tau/N
  annular('Panneau réflecteur '+str(k),'aegisFace' if k%3 else 'aegisFacet',.207,radius-.019,a+.0028,b-.0028,7 if low else 13,5 if low else 9,.004)
  # Rear ribs run on the solid backing rather than floating in the aperture.
  tube('Nervure du réflecteur','aegisGunmetal',[p(a,r,-.097) for r in (.19,.48,.83,1.18,1.59,1.84)],.039 if k%2 else .054)
 for r,thick,mat in [(radius-.003,.053,'aegisSteel'),(1.48,.027,'aegisGunmetal'),(.20,.037,'aegisSteel')]:
  tube('Anneau de renfort',mat,[p(math.tau*j/(72 if low else 120),r,.003 if r>1.8 else -.062) for j in range((72 if low else 120)+1)],thick)
 cyl('Collecteur / support arrière','aegisGunmetal',local(0,-.38,0),local(0,.27,0),.284,.255)
 for k in range(3):
  a=.58+k*math.tau/3; b=p(a,1.61,.045)
  cyl('Pied de hauban','aegisGunmetal',p(a,1.61,.009),p(a,1.61,.13),.089,seg=6)
  cyl('Hauban rigide','aegisSteel',b,local(0,1.041,.0),.041,.031,seg=8)
 cyl('Tête de réception','aegisGunmetal',local(0,.99,0),local(0,1.36,0),.177,.202)
 cyl('Bague du collecteur','aegisSteel',local(0,1.35,0),local(0,1.43,0),.207,.193)
 cyl('Face du collecteur','aegisBase',local(0,1.428,0),local(0,1.47,0),.166,.152)
 cyl('Témoin de réception','aegisCyan',local(0,1.467,0),local(0,1.478,0),.060,.047,seg=12)
 meta={k:{'alpha':1} for k in mats}
 f='aegis-relay-compact.pwm.gz' if low else 'aegis-relay-detail.pwm.gz'
 if not low:bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'AEGIS_Relais_Source.blend'))
 return export_pwm(list(bpy.context.scene.objects),OUT/f,meta,'Blender 4.3.2 / AEGIS relay')
print(json.dumps({'detail':build(False),'compact':build(True)}))
