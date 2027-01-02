# Pink Wars · Atelier de traitement nano : architecture Blender 4.3.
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

# Local coordinate system follows the authored R&D GLTF x/y/z.
def B(x,z,h,w,d,sz,m='shell',c=.07,b=.017):body((x,-z,h),(w,d,sz),m,c,b)
def L(x,z,h,xx,zz,hh,r,m='steel',n=8):rod((x,-z,h),(xx,-zz,hh),r,m,n)
def boltZ(x,z,h,r=.035):bolt((x,-z,h),r,.025,'z')
def lblX(t,x,z,h,size=.2,mat='mark'):
 label(t,0,0,0,size,mat);ob=OBJS[-1];ob.location=(x,-z,h);ob.rotation_euler=(pi/2,0,-pi/2)
select('TRAITEMENT NANO | accès et structure',0,'NANO_Floor')
B(24.8,46.5,-.205,13.4,23.5,.41,'floor',.13,.027)
B(15.7,47.0,-.116,5.75,3.54,.23,'frame',.075,.022)
# Machined removable panels, no collision ridges on walkways.
for i in range(7):
 for j in range(11):
  x=19.17+i*1.86;z=35.88+j*2.08
  B(x,z,-.020,1.81,2.025,.04,'floor',.035,.007)
  for dx,dz in ((-.79,-.91),(.79,.91)):boltZ(x+dx,z+dz,.007,.023)
for i in range(11):
 x=13.1+i*.49
 B(x,47.0,-.01,.44,3.20,.025,'frame',.028,.004)
 for zz in(45.60,48.40):B(x,zz,.005,.35,.035,.012,'orange',.01,.002)
for z in [35.5+i*1.35 for i in range(17)]:
 for x in(19.05,22.17):B(x,z,.009,.064,.80,.018,'mark',.01,.002)
for z in(36.2,46.97,56.5):
 B(20.64,z,.012,2.60,.075,.025,'edge',.028,.005)
 for x in(19.5,20.15,20.8,21.45):B(x,z,.026,.29,.036,.006,'orange',.008,.001)
select('TRAITEMENT NANO | sous-salle',0,'NANO_Walls')
for x,spans in[(31.4,[(34.8,58.2)]),(18.2,[(34.8,45.30),(48.70,58.2)])]:
 for z0,z1 in spans:
  n=math.ceil((z1-z0)/2.05);step=(z1-z0)/n
  for i in range(n):
   z=z0+(i+.5)*step
   B(x,z,2.78,.24,step-.026,5.56,'frame',.12,.032)
   xx=x-(.142 if x>25 else -.142)
   for h,hh,m in[(.46,.65,'dark'),(2.35,3.03,'shell'),(4.55,1.04,'edge')]:B(xx,z,h,.08,step-.115,hh,m,.065,.016)
   for h in(.84,3.91):B(xx,z,h,.13,step-.075,.115,'steel',.022,.008)
for z in(34.8,58.2):
 for i in range(7):
  x=18.2+(i+.5)*(31.4-18.2)/7
  B(x,z,2.78,(31.4-18.2)/7-.024,.25,5.56,'frame',.10,.032)
  zz=z+(.155 if z<40 else -.155)
  B(x,zz,2.30,1.72,.085,3.26,'shell',.083,.019);B(x,zz,.52,1.72,.105,.63,'dark',.042,.011)
for z in(35.12,40.5,46.95,53.35,57.85):
 for x in(18.50,31.08):
  if x==18.50 and 45.30<z<48.70:continue
  B(x,z,2.82,.38,.45,5.62,'dark',.085,.025);B(x,z,.13,.61,.65,.25,'steel',.083,.025);B(x,z,5.30,.72,.56,.45,'edge',.055,.019)
 for x0,x1 in[(18.50,24.8),(24.8,31.08)]:
  B((x0+x1)/2,z,5.31,x1-x0+.30,.45,.43,'frame',.071,.021);L(x0,z,5.08,x1,z,5.08,.054,'steel',8)
select('TRAITEMENT NANO | sous-salle',0,'NANO_Ceiling')
for j in range(8):
 z=36.26+j*2.88;B(24.8,z,5.73,13.65,2.86,.23,'dark',.17,.029);B(24.8,z,5.58,13.42,2.78,.09,'edge',.06,.014)
for z in(36.7,40.8,44.9,49.0,53.1,57.15):
 for x in(20.3,24.8,29.3):
  B(x,z,5.22,.48,2.74,.19,'frame',.075,.019);B(x,z,5.112,.31,2.55,.055,'mark',.033,.008)
  for dz in(-.90,0,.90):B(x,z+dz,5.074,.27,.68,.038,'amber',.027,.007)
for x in(19.20,30.60,30.90):pipe([(x,-35.10,5.0),(x,-46,5.0),(x,-57.70,5.0)],.071,'frame' if x>30.8 else 'cell',10)
for z in(37.1,40.9,44.7,48.5,52.3,56.1):B(30.88,z,5.18,.45,.10,.26,'steel',.04,.012)
select('TRAITEMENT NANO | sous-salle',0,'NANO_EntranceTunnel')
for z in(45.25,48.75):
 for i in range(5):
  x=13.63+i*.91;B(x,z,1.90,.89,.24,3.82,'frame',.052,.014);zz=z+(.16 if z<47 else -.16);B(x,zz,1.91,.73,.083,3.28,'shell',.045,.013);B(x,zz,.46,.74,.105,.65,'dark',.032,.012)
  for h in(.87,3.51):B(x,zz,h,.74,.115,.10,'edge',.023,.008)
for i in range(5):
 x=13.63+i*.91;B(x,47,3.96,.89,3.78,.22,'dark',.06,.018);B(x,47,3.827,.72,3.38,.075,'edge',.044,.015)
 if i%2==0:B(x,47,3.777,.43,1.13,.038,'blue',.02,.004)
select('TRAITEMENT NANO | sous-salle',0,'NANO_PortalFrame')
for z in(45.13,48.87):
 B(13.18,z,1.99,.53,.42,3.98,'dark',.10,.027);B(12.87,z,1.95,.16,.28,3.78,'steel',.052,.016);B(12.79,z,1.94,.035,.10,3.20,'orange',.024,.005)
 B(18.10,z,2.18,.48,.41,4.36,'dark',.088,.024);B(17.83,z,2.18,.15,.23,4.05,'steel',.052,.015)
B(13.18,47,4.10,.56,4.12,.41,'frame',.11,.031);B(18.10,47,4.52,.47,4.15,.39,'frame',.11,.027)
B(12.84,47,4.11,.075,3.25,.36,'ink',.044,.013);lblX('TRAITEMENT NANO',12.797,47,4.15,.24)
B(17.82,47,4.40,.075,2.92,.31,'ink',.04,.013);lblX('ZONE B / NANO',17.778,47,4.42,.235)
for side,n in[(-1,'NANO_DOOR_L'),(1,'NANO_DOOR_R')]:
 select('TRAITEMENT NANO | porte',0,n);z=47+side*.86
 B(18.15,z,2.03,.22,1.72,4.02,'frame',.095,.025);B(17.995,z,2.04,.09,1.54,3.81,'dark',.083,.018);B(17.925,z,.80,.048,1.37,1.26,'shell',.056,.012);B(17.925,z,3.28,.048,1.37,1.10,'shell',.056,.012);B(17.925,z,2.04,.055,1.35,.93,'lens',.068,.013)
 for h in(1.48,2.66):B(17.89,z,h,.055,1.37,.10,'steel',.024,.005)
 for zz in(z-.57,z+.57):B(17.879,zz,2.04,.07,.085,1.13,'edge',.022,.008);B(17.846,zz,2.05,.037,.036,.80,'blue',.009,.003)
 B(18.135,z,4.04,.28,1.76,.11,'steel',.025,.009);B(17.88,z,1.37,.035,.35,.095,'orange',.018,.004)
select('TRAITEMENT NANO | porte',0,'NANO_STATUS')
for z in(45.55,48.45):B(17.76,z,4.07,.08,.28,.105,'pink',.024,.007)
select('TRAITEMENT NANO | sous-salle',0,'NANO_ServiceConsole')
for z in(42.0,50.8):
 B(22.48,z,.50,.53,.72,.90,'dark',.08,.022);B(22.48,z,1.21,.68,.94,.29,'frame',.095,.018);B(22.08,z,1.23,.07,.73,.21,'ink',.032,.008)
 for j in range(3):B(22.034,z-.20+j*.20,1.25,.018,.13,.032,'blue',.01,.003)
 B(22.0,z,1.071,.20,.75,.10,'shell',.03,.011)
for (z,n,g),(v,f,mi,sm) in buckets.items():
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(v,[],f)
 for k in keys:mesh.materials.append(mats[k])
 for poly,mid,s in zip(mesh.polygons,mi,sm):poly.material_index=mid;poly.use_smooth=s
 mesh.update();ob=bpy.data.objects.new(n,mesh);collection(z).objects.link(ob);ob['groupe']=g;ob['name']=n;OBJS.append(ob)
for ob in OBJS:
 if ob.type=='FONT':
  bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=ob;ob.select_set(True);ob['name']=ob.name;bpy.ops.object.convert(target='MESH');ob.select_set(False)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('nano-treatment-room.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('nano-treatment-room.glb'),export_format='GLB',export_cameras=False,export_lights=False,export_extras=True,export_yup=True)
print('NANO_ROOM',sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'),len(bpy.data.objects))
