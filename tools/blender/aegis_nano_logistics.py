# AEGIS N-07 – chariot de collecte et récupérateur central, Blender 4.3.
import bpy, math, sys, os, struct, gzip, json
from mathutils import Vector
from math import sin, cos, pi
os.chdir(sys.argv[-1] if '--' in sys.argv else os.path.dirname(os.path.abspath(__file__)))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
palette={'floor':('#393e3e',.05,.8,0),'rubber':('#242b2c',.06,.87,0),'dark':('#303c42',.58,.44,0),'frame':('#47565b',.65,.39,0),'steel':('#8e9da0',.79,.31,0),'chrome':('#c2cacc',.9,.21,0),'shell':('#a6b0ad',.40,.43,0),'edge':('#7a847c',.74,.34,0),'brass':('#a38355',.67,.43,0),'red':('#aa553d',.48,.46,0),'amber':('#f5a450',.18,.27,1.15),'pink':('#ee6990',.18,.24,1.17),'blue':('#76d1cd',.19,.25,1.05),'lens':('#325c60',.38,.22,0),'glass':('#9daea9',.04,.12,0),'mark':('#d7d6bc',.12,.60,0),'ink':('#293737',.18,.62,0),'orange':('#d5804c',.40,.46,0),'cell':('#609a94',.50,.34,0),'grain':('#c99e74',.48,.55,0)}
keys=list(palette);mats={}
def col(s):
 def l(x):return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
 return tuple(l(int(s[i:i+2],16)/255) for i in [1,3,5])+(1,)
for k,(h,m,r,e) in palette.items():
 mat=bpy.data.materials.new(k);mat.use_nodes=True;col4=col(h);mat.diffuse_color=col4
 p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=col4;p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=r
 p.inputs['Emission Color'].default_value=col4;p.inputs['Emission Strength'].default_value=e
 if k=='glass':p.inputs['Alpha'].default_value=.20;mat.surface_render_method='DITHERED'
 mats[k]=mat
buckets={}; OBJS=[];COLLS={};zone='';grp=0;assembly=''
def select(z,g=0,n=None):
 global zone,grp,assembly;zone=z;grp=g;assembly=n or z
def bag():
 key=(zone,assembly,grp)
 if key not in buckets:buckets[key]=[[],[],[],[]]
 return buckets[key]
def geo(v,f,m,s=False):
 verts,faces,mi,sm=bag();off=len(verts);verts.extend([tuple(a) for a in v]);faces.extend([tuple(i+off for i in aa) for aa in f]);mi.extend([keys.index(m)]*len(f));sm.extend([bool(s)]*len(f))
def loft(loops,m,smooth=False,caps=True):
 k=len(loops[0]);f=[]
 for j in range(len(loops)-1):
  for i in range(k):f.append((j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i))
 if caps:f.extend([tuple(range(k-1,-1,-1)),tuple(range((len(loops)-1)*k,len(loops)*k))])
 geo([q for ring in loops for q in ring],f,m,smooth)
def cross(A,B,c):
 c=max(.00001,min(c,A*.70,B*.70))
 return [(-A+c,-B),(A-c,-B),(A,-B+c),(A,B-c),(A-c,B),(-A+c,B),(-A,B-c),(-A,-B+c)]
def mapper(a,p,axis):
 u,v,w=a
 if axis=='x':return(p[0]+w,p[1]+u,p[2]+v)
 if axis=='y':return(p[0]+v,p[1]+w,p[2]+u)
 return(p[0]+u,p[1]+v,p[2]+w)
def body(p,d,m='shell',c=.08,b=.018):
 x,y,z=d;b=max(.00001,min(b,x*.12,y*.12,z*.22));rings=[]
 for dz,inset in [(-z/2,b),(-z/2+b,0),(z/2-b,0),(z/2,b)]:
  rings.append([(p[0]+a,p[1]+v,p[2]+dz) for a,v in cross(x/2-inset,y/2-inset,max(c-inset*.33,.0001))])
 loft(rings,m)
def skin(p,rings,m,axis='z'):loft([[mapper((a,b,z),p,axis) for a,b in cross(w/2,h/2,c)] for z,w,h,c in rings],m)
def lathe(p,profile,m,axis='z',n=24,phase=0,smo=True):
 rings=[]
 for z,r in profile:rings.append([mapper((r*cos(2*pi*i/n+phase),r*sin(2*pi*i/n+phase),z),p,axis) for i in range(n)])
 loft(rings,m,smooth=smo,caps=True)
def flange(p,r,l,axis='z',mat='steel',n=28):lathe(p,[(-l*.5,r*.90),(-l*.35,r),(l*.35,r),(l*.5,r*.90)],mat,axis,n,smo=False)
def bolt(p,r=.046,h=.037,axis='y'):flange(p,r,h,axis,'chrome',6)
def pipe(pts,r,m='steel',n=8,rounding=.11):
 path=[Vector(pts[0])]
 for i in range(1,len(pts)-1):
  a,b,c=map(Vector,(pts[i-1],pts[i],pts[i+1])); ra=min(rounding,(a-b).length*.31,(c-b).length*.31);d=b+(a-b).normalized()*ra;e=b+(c-b).normalized()*ra
  for j in range(5):t=j/4;path.append(d*(1-t)**2+2*t*(1-t)*b+e*t*t)
 path+=[Vector(pts[-1])];loops=[];prev=None
 for i,p in enumerate(path):
  v=(path[min(len(path)-1,i+1)]-path[max(0,i-1)]).normalized();ref=Vector((0,0,1)) if abs(v.z)<.88 else Vector((.1,1,0))
  ex=(ref-v*v.dot(ref)).normalized() if prev is None else (prev-v*v.dot(prev)).normalized()
  if ex.length<.05:ex=(ref-v*v.dot(ref)).normalized()
  ey=v.cross(ex).normalized();prev=ex;loops.append([p+r*(ex*cos(2*pi*j/n)+ey*sin(2*pi*j/n)) for j in range(n)])
 loft(loops,m,True)
def rod(a,b,r,m='frame',n=8):pipe([a,b],r,m,n)
def band(x,y,z,w=.63):
 for j in range(5):
  xx=x+(j-2)*w/5;geo([(xx-.046,y,z-.042),(xx+.015,y,z-.042),(xx+.072,y,z+.042),(xx+.010,y,z+.042)],[(0,1,2,3)],'orange')
def plate(x,y,z,w,h,m='dark'):body((x,y,z),(w,.045,h),m,.055,.008)
def label(t,x,y,z,size=.1,mat='mark',align='CENTER'):
 curve=bpy.data.curves.new('Gravure '+t,'FONT');curve.body=t;curve.align_x=align;curve.align_y='CENTER';curve.size=size;curve.resolution_u=2
 ob=bpy.data.objects.new(t,curve);collection(zone).objects.link(ob);ob.location=(x,y,z);ob.rotation_euler=(pi/2,0,0);ob.data.materials.append(mats[mat]);ob['groupe']=grp;OBJS.append(ob)
def collection(n):
 if n not in COLLS:COLLS[n]=bpy.data.collections.new(n);bpy.context.scene.collection.children.link(COLLS[n])
 return COLLS[n]


def B(x,z,h,w,d,sz,m='shell',c=.05,b=.015):body((x,-z,h),(w,d,sz),m,c,b)
def L(x,z,h,xx,zz,hh,r,m='steel',n=8):rod((x,-z,h),(xx,-zz,hh),r,m,n)
def tag(text,x,z,h,size=.13,m='mark',face='front'):
 label(text,x,-z,h,size,m);ob=OBJS[-1]
 if face=='front':ob.rotation_euler=(pi/2,0,pi)
 if face=='side':ob.rotation_euler=(pi/2,0,-pi/2)
def mounting(x,z,y):
 B(x,z,y,.21,.23,.055,'steel',.025,.008)
 for dx in(-.064,.064):
  for dz in(-.078,.078):bolt((x+dx,-z+dz,y+.035),.025,.022,'z')
select('CH-07 | chariot de traitement nano',0,'CART_BODY')
B(0,0,.28,1.44,1.56,.19,'dark',.15,.033)
B(0,0,.40,1.40,1.47,.085,'steel',.14,.020)
B(0,0,.443,1.34,1.40,.035,'frame',.10,.008)
for i in range(5):
 for j in range(3):B(-.46+j*.46,-.53+i*.265,.469,.32,.045,.016,'rubber',.014,.003)
for side in(-1,1):
 B(side*.718,0,.315,.09,1.39,.14,'shell',.04,.012)
 B(side*.749,0,.24,.05,1.31,.075,'edge',.028,.009)
 for z in(-.52,-.17,.17,.52):bolt((side*.770,-z,.315),.029,.025,'x')
 for z in(-.59,.59):
  B(side*.58,z,.21,.22,.33,.15,'dark',.045,.012);mounting(side*.58,z,.235)
  for dz in(-.12,.12):B(side*.58,z+dz,.143,.18,.045,.18,'steel',.018,.006)
for z in(-.63,.63):
 B(0,z,.32,1.33,.12,.19,'frame',.055,.019)
 for x in(-.41,.41):B(x,z,.29,.26,.15,.035,'orange',.019,.005)
 B(0,z,.395,1.16,.045,.12,'rubber',.035,.010)
for x in(-.48,.48):
 L(x,-.65,.43,x,-.89,.94,.045,'steel',10);L(x,-.89,.94,x,-.96,1.02,.04,'steel',10)
L(-.48,-.96,1.02,.48,-.96,1.02,.039,'steel',12)
for x in(-.30,.30):L(x-.135,-.96,1.02,x+.135,-.96,1.02,.055,'rubber',14)
B(.29,-.88,1.08,.22,.19,.09,'frame',.036,.012);B(.29,-.89,1.134,.15,.13,.025,'ink',.023,.006)
B(.24,-.91,1.153,.050,.050,.018,'blue',.016,.005);B(.34,-.91,1.153,.050,.050,.018,'orange',.016,.005)
B(-.32,0,.18,.53,.74,.13,'dark',.06,.02);B(-.32,-.36,.21,.46,.05,.15,'steel',.032,.006)
for x in(-.50,-.40,-.30,-.20,-.10):B(x,-.39,.21,.043,.018,.095,'rubber',.01,.003)
B(0,-.71,.31,1.11,.03,.16,'ink',.035,.008);tag('CH-07 // AEGIS',0,-.735,.315,.105)
for x in(-.50,.50):L(x,.62,.48,x,.82,.62,.032,'chrome',10)
L(-.50,.82,.62,.50,.82,.62,.033,'steel',12)
for z in(-.52,.52):
 B(.665,z,.97,.135,.18,1.12,'dark',.035,.009);B(.731,z,.96,.045,.145,1.1,'steel',.015,.005)
 for h in(.57,1.25,1.47):B(.75,z,h,.038,.18,.065,'chrome',.012,.004)
B(.66,0,.52,.13,1.15,.13,'frame',.032,.009);B(.66,0,1.50,.12,1.15,.14,'frame',.033,.009)
B(.73,.03,.90,.05,.28,.28,'orange',.025,.009);tag('LEVAGE',.763,.03,.91,.095,'mark','side')
select('CH-07 | chariot de traitement nano',1,'CART_MAST_STAGE2')
for z in(-.52,.52):
 B(.664,z,1.03,.095,.105,1.27,'chrome',.032,.009);B(.666,z,.52,.098,.105,.15,'dark',.019,.006)
B(.668,0,1.68,.105,1.15,.085,'frame',.028,.007)
select('CH-07 | chariot de traitement nano',2,'CART_LIFT')
B(.64,0,.53,.16,1.14,.23,'frame',.045,.012)
for z in(-.43,.43):B(.73,z,.50,.14,.18,.17,'steel',.022,.008)
B(.73,0,.56,.05,.47,.12,'ink',.028,.006);B(.765,0,.56,.022,.28,.038,'blue',.015,.005)
select('CH-07 | chariot de traitement nano',3,'CART_FORK')
for z in(-.33,.33):
 B(.23,z,.474,.49,.16,.07,'steel',.035,.013);B(.31,z,.514,.33,.12,.025,'rubber',.023,.005)
 B(.49,z,.468,.09,.16,.035,'chrome',.02,.004)
 for xx in(.09,.30):bolt((xx,-z,.525),.022,.014,'z')
B(.04,0,.47,.13,.82,.09,'frame',.035,.012)
select('CH-07 | chariot de traitement nano',4,'CART_NOSE')
B(0,.15,.45,1.18,.34,.06,'frame',.07,.014)
for x in[-.48,-.24,0,.24,.48]:B(x,.155,.486,.075,.29,.028,'steel',.022,.006)
for i,(sx,sz) in enumerate([(-1,-1),(1,-1),(-1,1),(1,1)]):
 select('CH-07 | chariot de traitement nano',5+i,'CART_WHEEL_'+str(i))
 lathe((0,0,0),[(-.075,.114),(-.06,.137),(.06,.137),(.075,.114)],'rubber','x',24,smo=True)
 flange((0,0,0),.089,.158,'x','steel',18)
 for sign in(-1,1):
  flange((sign*.084,0,0),.055,.026,'x','frame',16);flange((sign*.102,0,0),.030,.025,'x','chrome',8)
 for j in range(12):
  a=2*pi*j/12
  geo([(-.059,.137*cos(a-.045),.137*sin(a-.045)),(.059,.137*cos(a-.045),.137*sin(a-.045)),(.059,.140*cos(a+.045),.140*sin(a+.045)),(-.059,.140*cos(a+.045),.140*sin(a+.045))],[(0,1,2,3)],'edge')
select('RC-07 | récupérateur mural',0,'RECEIVER_BODY')
B(0,.10,.14,1.82,1.00,.28,'dark',.14,.038)
B(0,.24,.82,1.70,.69,1.28,'frame',.13,.028)
for x in(-.81,.81):
 B(x,.035,1.22,.19,.91,2.36,'dark',.065,.017);B(x,-.435,1.19,.13,.08,2.16,'steel',.045,.011)
 B(x,.35,.34,.21,.35,.51,'steel',.06,.018)
 for y in(.35,.76,1.49,2.04):bolt((x,.470,y),.04,.032,'y')
B(0,-.33,.56,1.38,.13,.70,'shell',.10,.018)
for x in(-.46,.46):
 B(x,-.409,.52,.49,.035,.43,'edge',.06,.01)
 for i in range(5):B(x,-.432,.37+i*.061,.34,.018,.027,'rubber',.01,.004)
B(0,-.414,.86,1.20,.045,.095,'orange',.022,.006)
select('RC-07 | récupérateur mural',0,'RECEIVER_CHUTE')
v=[(-.70,.40,.96),(.70,.40,.96),(.70,-.31,1.23),(-.70,-.31,1.23),(-.70,.40,.89),(.70,.40,.89),(.70,-.31,1.16),(-.70,-.31,1.16)]
geo(v,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],'steel')
for x in(-.60,.60):
 L(x,-.42,1.24,x,.28,1.01,.035,'chrome',10);B(x,-.39,1.22,.18,.23,.06,'edge',.03,.008)
B(0,.4,1.5,1.46,.12,.83,'rubber',.11,.026)
for x in(-.68,.68):B(x,.005,1.48,.10,.75,.70,'edge',.045,.017)
B(0,.05,1.92,1.76,.91,.24,'frame',.11,.025)
B(0,-.43,2.12,1.54,.12,.24,'ink',.045,.012);tag('RC-07 / RÉSERVE NANO',0,-.511,2.12,.112,'mark')
B(0,-.42,2.30,1.18,.08,.105,'steel',.03,.008)
for x in(-.50,.50):
 B(x,.34,2.14,.22,.40,.39,'steel',.05,.014);L(x,.22,2.20,x,.50,2.46,.09,'frame',12)
B(-.38,-.47,.975,.22,.07,.095,'ink',.02,.006);tag('ENTRÉE',-.38,-.52,.975,.072,'mark')
select('RC-07 | récupérateur mural',0,'RECEIVER_STATUS')
for x in(-.32,0,.32):B(x,-.507,1.79,.15,.065,.060,'blue',.02,.006)
for (z,n,g),(v,f,mi,sm) in buckets.items():
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(v,[],f)
 for k in keys:mesh.materials.append(mats[k])
 for poly,mid,s in zip(mesh.polygons,mi,sm):poly.material_index=mid;poly.use_smooth=s
 mesh.update();ob=bpy.data.objects.new(n,mesh);collection(z).objects.link(ob);ob['groupe']=g;ob['name']=n;OBJS.append(ob)
 if n.startswith('CART_WHEEL_'):
  idx=int(n[-1]);sx,sz=[(-1,-1),(1,-1),(-1,1),(1,1)][idx];ob.location=(sx*.58,-sz*.59,.137)
 elif n=='CART_FORK':ob.location.x=.62
 elif n=='CART_NOSE':ob.location.y=-.67
for ob in OBJS:
 if ob.type=='FONT':
  bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=ob;ob.select_set(True);ob['name']=ob.name;bpy.ops.object.convert(target='MESH');ob.select_set(False)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('n07-collecte-nox.blend'),compress=True)
for name,filename in [('CH-07 | chariot de traitement nano','n07-chariot.glb'),('RC-07 | récupérateur mural','n07-recuperateur.glb')]:
 bpy.ops.object.select_all(action='DESELECT')
 for ob in COLLS[name].objects:ob.select_set(True)
 bpy.ops.export_scene.gltf(filepath=os.path.abspath(filename),export_format='GLB',use_selection=True,export_extras=True,export_yup=True,export_cameras=False,export_lights=False)
 print(filename,sum(len(o.data.polygons) for o in COLLS[name].objects if o.type=='MESH'))

