import os, math, bpy
from mathutils import Vector
from math import sin,cos,pi
OUT=os.environ.get('PW_JANUS_OUTPUT','/tmp/pw-r17-blender')
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.context.scene.unit_settings.system='METRIC'
M={};C=None
def mat(n,c,r,m,emit=0):
 a=bpy.data.materials.new(n);a.use_nodes=True;a.diffuse_color=(*c,1)
 p=a.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m
 if emit:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emit
 M[n]=a
mat('Wet cast iron',(.058,.063,.064),.42,.66)
mat('Worn graphite',(.151,.166,.169),.52,.62)
mat('Urban oxide',(.193,.097,.053),.72,.38)
mat('Chipped repair mortar',(.210,.204,.174),.85,.06)
mat('Weathered dark limestone',(.108,.105,.094),.88,.05)
mat('Drain slot depth',(.015,.017,.016),.98,.02)
mat('Scuffed zinc',(.375,.413,.421),.44,.71)
mat('Mineral streak',(.34,.298,.225),.77,.22)
A,ZN,DK,ST,NB,OC,W,COLD=M.keys()
def group(n):
 global C;C=bpy.data.collections.new(n);bpy.context.scene.collection.children.link(C)
def X(p):return (p[0],-p[2],p[1])
def mesh(n,vs,fs,k):
 m=bpy.data.meshes.new(n);m.from_pydata([X(p) for p in vs],[],fs);m.update()
 o=bpy.data.objects.new(n,m);C.objects.link(o);o.data.materials.append(M[k]);return o
def bevel(o,b):
 if b:
  q=o.modifiers.new('Machined edges','BEVEL');q.width=b;q.segments=1;q.limit_method='ANGLE';q.harden_normals=True
  q=o.modifiers.new('Hard surface normals','WEIGHTED_NORMAL');q.keep_sharp=True
 return o
def slab(n,xy,z,d,k,b=.004):
 vs=[(x,y,z+c*d/2) for c in (-1,1) for x,y in xy];N=len(xy)
 fs=[tuple(range(N-1,-1,-1)),tuple(range(N,2*N))]
 fs.extend((i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N))
 return bevel(mesh(n,vs,fs,k),b)
def box(n,x,y,z,w,h,d,k,b=.008):
 return slab(n,[(x-w/2,y-h/2),(x+w/2,y-h/2),(x+w/2,y+h/2),(x-w/2,y+h/2)],z,d,k,b)
def along(n,a,b,section,k,ed=0):
 va,vb=Vector(a),Vector(b);t=(vb-va).normalized();s=t.cross(Vector((0,0,1))) if abs(t.z)<.7 else t.cross(Vector((0,1,0)))
 s.normalize();q=t.cross(s)
 V=[tuple(p+s*v+q*w) for p in (va,vb) for v,w in section];L=len(section)
 faces=[tuple(range(L-1,-1,-1)),tuple(range(L,2*L))]
 faces.extend((i,(i+1)%L,(i+1)%L+L,i+L) for i in range(L))
 return bevel(mesh(n,V,faces,k),ed)
def beam(n,a,b,h,w,k,ed=.004):
 s=[(-h/2,-w/2),(h/2,-w/2),(h/2,w/2),(-h/2,w/2)]
 return along(n,a,b,s,k,ed)
def ibeam(n,a,b,h,w,v,f,k):
 H=h/2;W=w/2;V=v/2
 q=[(-H,-W),(-H+f,-W),(-H+f,-V),(H-f,-V),(H-f,-W),(H,-W),(H,W),(H-f,W),(H-f,V),(-H+f,V),(-H+f,W),(-H,W)]
 return along(n,a,b,q,k,.004)
def tube(n,a,b,r,k,N=10):
 q=[(r*cos(j*2*pi/N),r*sin(j*2*pi/N)) for j in range(N)]
 return along(n,a,b,q,k)
def boltz(x,y,z,r=.022):
 q=.017 if z>0 else -.017
 tube('Hex head', (x,y,z),(x,y,z+q),r,ST,6)
def bolty(x,y,z,r=.020):
 tube('Hex fixing stud',(x,y-.012,z),(x,y+.012,z),r,ST,6)
def cable(n,points,r,k):
 for a,b in zip(points,points[1:]):tube(n,a,b,r,k,8)
def export(name):
 bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.update()
 dg=bpy.context.evaluated_depsgraph_get();batches={}
 for o in C.objects:
  ev=o.evaluated_get(dg);mesh=ev.to_mesh();k=o.data.materials[0]
  P,F,N,S=batches.setdefault(k,([],[],[],[]))
  j=len(P);P.extend(o.matrix_world@v.co for v in mesh.vertices)
  nm=o.matrix_world.to_3x3().inverted_safe().transposed()
  for f in mesh.polygons:
   F.append([j+v for v in f.vertices]);N.extend([(nm@mesh.corner_normals[l].vector).normalized() for l in f.loop_indices]);S.append(f.use_smooth)
  ev.to_mesh_clear()
 temp=[]
 for k,(P,F,N,S) in batches.items():
  g=bpy.data.meshes.new(name+' / '+k.name);g.from_pydata(P,[],F);g.update()
  for f,s in zip(g.polygons,S):f.use_smooth=s
  g.normals_split_custom_set(N)
  o=bpy.data.objects.new(g.name,g);C.objects.link(o);o.data.materials.append(k);o.select_set(True);temp.append(o)
 bpy.context.view_layer.objects.active=temp[0]
 bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,name+'.glb'),export_format='GLB',use_selection=True,export_yup=True,export_apply=True,export_animations=False)
 for o in temp:
  g=o.data;bpy.data.objects.remove(o,do_unlink=True);bpy.data.meshes.remove(g)

def shape_xz(n,xy,y0,y1,k,b=0):
 v=[(x,y,z) for y in (y0,y1) for x,z in xy];N=len(xy)
 F=[tuple(range(N)),tuple(range(2*N-1,N-1,-1))]
 F.extend((i,i+N,(i+1)%N+N,(i+1)%N) for i in range(N))
 return bevel(mesh(n,v,F,k),b)

group('Vesper 17 / flush cast storm grate')
# The rectangular throat is dark sunk below the physically separate cast
# grate. Jagged cement edges remain inside the promised overall footprint.
edges=[
 [(-.287,-.142),(-.222,-.151),(-.192,-.143),(-.135,-.149),(-.051,-.144),(.012,-.151),(.082,-.147),(.168,-.151),(.225,-.141),(.279,-.148),(.286,-.111),(-.286,-.112)],
 [(-.284,.111),(.286,.112),(.279,.137),(.246,.149),(.178,.144),(.127,.151),(.063,.147),(-.023,.151),(-.085,.144),(-.141,.151),(-.198,.147),(-.247,.150),(-.286,.133)],
 [(-.286,-.108),(-.259,-.111),(-.257,.113),(-.285,.111),(-.290,.051),(-.281,.019),(-.289,-.015),(-.285,-.062)],
 [(.256,-.114),(.287,-.111),(.290,-.062),(.281,-.042),(.289,-.010),(.288,.015),(.282,.077),(.286,.116),(.255,.109)],
]
for i,xy in enumerate(edges):shape_xz('Ragged installation mortar rim '+str(i),xy,0,.020 if i%2 else .024,ST if i in (0,3) else NB,.0017)
for x,z,w,d in [(-.061,-.133,.075,.016),(.163,.138,.047,.015),(-.278,.074,.013,.024),(.273,-.039,.016,.026)]:
 shape_xz('Mortar patched with dull aggregate',[(x-w/2,z-d*.29),(x+w*.21,z-d/2),(x+w/2,z+d*.05),(x+w*.22,z+d/2),(x-w*.44,z+d*.36)],.021,.025,NB,.0015)
box('Dark recessed drain throat',0,.007,0,.504,.014,.235,OC,.004)
for z in (-.111,.111):
 box('Cast frame, deep longitudinal rail',0,.022,z,.514,.035,.038,A,.005)
 for x in (-.212,.201):box('Flat abraded tread on rim',x,.040,z,.075,.005,.028,ZN,.0018)
for x in (-.239,.239):
 box('Widened frame bridge',x,.023,0,.037,.036,.202,A,.006)
 box('Hinged dirty latch edge',x,.032,.064,.043,.018,.035,DK,.002)
 box('Hinged dirty latch edge opposite',x,.029,-.069,.041,.018,.032,DK,.002)
# Louver pitch intentionally varies, slotted right of an off-centre cross-tie.
for i,x in enumerate((-.205,-.168,-.126,-.087,-.049,-.003,.034,.078,.115,.159,.198)):
 xx=x+(.017 if i%3==1 else .005)
 for j,(zA,zB) in enumerate(((-.096,-.026),(-.011,.096))):
  a=(x,.027,zA);c=(xx,.027,zB)
  sec=[(-.008,-.012),(.007,-.009),(.014,.007),(.004,.012),(-.008,.009)]
  along('Asymmetric tapered insert, half '+str(j),a,c,sec,ZN if (i+j)%5==0 else A,.002)
box('Off-axis cast louver spine',0,.028,-.018,.450,.021,.022,A,.003)
for x,z in [(-.211,.105),(.205,-.105)]:
 tube('Recessed captive hinge head',(x,.032,z),(x,.044,z),.015,ZN,8)
 box('Slotted hinge fastener emboss',x,.044,z,.018,.002,.003,DK,.0005)
export('vesper17-storm-grate')

def loft(n,points,rings,k,S=18,hollow=.0,irregular=0):
 vs=[]; fs=[];count=len(points)
 tangents=[]
 for i,p in enumerate(points):
  aa,bb=Vector(points[max(0,i-1)]),Vector(points[min(count-1,i+1)])
  t=(bb-aa).normalized();s=t.cross(Vector((0,0,1)));s.normalize();q=t.cross(s);tangents.append((s,q,t))
 for i,P in enumerate(points):
  s,q,t=tangents[i];p=Vector(P)
  for v in range(S):
   a=2*pi*v/S;extra=(irregular*(.56+.44*sin(9*a)) if i==count-1 else 0)
   vs.append(tuple(p+s*rings[i]*cos(a)+q*rings[i]*sin(a)+t*extra))
 for i in range(count-1):
  for j in range(S):
   p=i*S+j;b=i*S+(j+1)%S;fs.append((p,b,b+S,p+S))
 if hollow:
  for i in [0,count-1]:
   P=Vector(points[i]);s,q,t=tangents[i];old=i*S;base=len(vs);rad=rings[i]-hollow
   for j in range(S):
    a=2*pi*j/S;extra=(irregular*(.56+.44*sin(9*a)) if i==count-1 else 0)
    vs.append(tuple(P+s*rad*cos(a)+q*rad*sin(a)+t*extra))
   for j in range(S):
    l=(j+1)%S
    f=(old+j,old+l,base+l,base+j);fs.append(f if i else tuple(reversed(f)))
   if i==0:
    lip=len(vs)
    for j in range(S):
     a=2*pi*j/S
     vs.append(tuple(P+s*rad*cos(a)+q*rad*sin(a)+t*.061))
    for j in range(S):
     l=(j+1)%S;fs.append((base+j,lip+j,lip+l,base+l))
  else:
   pass
 else:
  fs.extend([tuple(range(S-1,-1,-1)),tuple(range((count-1)*S,count*S))])
 return mesh(n,vs,fs,k)
def againstwall(n,x,y):
 # Back exactly z=0. Fastener slots and two mechanical clamp halves are visible.
 slab(n+' cast base wall plate',[(x-.065,y-.109),(x+.065,y-.109),(x+.074,y-.071),(x+.069,y+.106),
  (x-.064,y+.110),(x-.074,y+.073)],.011,.022,DK,.005)
 box(n+' clamp saddle',x,y,.043,.084,.085,.081,A,.008)
 for dx in (-.049,.049):
  for dy in (-.065,.063):boltz(x+dx,y+dy,.024,.016)
 for h in (y-.033,y+.033):
  loft(n+' steel collar hoop',[(x,h-.010,.102),(x,h+.01,.102)],[.061,.061],ZN,16,.007)
 for sx in (-1,1):
  box(n+' pressed clamp ears',x+sx*.055,y,.103,.038,.045,.044,ZN,.004)
  boltz(x+sx*.066,y,.126,.012)

group('Vesper 17 / broken wall rainwater stack')
path=[(-.025,.146,.155),(-.025,.174,.149),(-.022,.195,.134),(-.011,.230,.115),
 (.019,.283,.102),(.026,.335,.101),(.026,.382,.100),(.026,.575,.101),
 (.026,.805,.102),(.026,1.121,.102),(.026,1.510,.101),(.025,1.628,.102),
 (.016,1.682,.106),(-.008,1.728,.109),(-.031,1.775,.102),(-.041,1.821,.100),
 (-.041,1.868,.101),(-.042,2.173,.101)]
r=[.039,.040,.045,.047,.051,.052,.050,.051,.050,.050,.051,.053,.054,.051,.049,.048,.048,.049]
loft('Corroded zinc downspout assembly with formed bottom bend and damaged top cut',path,r,ZN,18,.006,.020)
p0=Vector(path[0]);ax=Vector(path[1])-p0;ax.normalize()
# A dark recessed interior leaves true depth below the exposed threaded metal opening.
s=p0+ax*.071
tube('Recessed pitch-dark rainwater opening',tuple(s),tuple(s+ax*.011),.033,OC,16)
def thread(n,a,b,rad,loops):
 x=Vector(a);delta=Vector(b)-x;t=delta.normalized();v=t.cross(Vector((0,0,1))).normalized();w=t.cross(v)
 pts=[tuple(x+delta*(i/(loops*12))+v*(rad*cos(i*pi/6))+w*(rad*sin(i*pi/6))) for i in range(loops*12+1)]
 for u,z in zip(pts,pts[1:]): tube(n,u,z,.0032,DK,7)
thread('Continuous external cast pipe thread',tuple(p0+ax*.003),tuple(p0+ax*.028),.039,3)
for y in (.378,1.545,1.904):
 xx=.026 if y<1.6 else -.041
 loft('Slip-over coupling socket',[(xx,y-.036,.102),(xx,y-.030,.102),(xx,y+.019,.102),(xx,y+.030,.102)],
   [.054,.058,.058,.052],A,18,.007)
 for h in (y-.027,y+.015):loft('Rolled lip on lapped coupling',[(xx,h-.008,.102),(xx,h+.004,.102)],[.06,.06],DK,16,.008)
againstwall('Lower fixed bracket',.026,.573)
againstwall('Upper fixed bracket',.026,1.393)
againstwall('High masonry clamp',-.041,1.980)
# Quiet uneven streaks down the low point. These are tiny enamel wear/oxide
# traces, not a tiled full-pipe dirt shader.
for x,y,l,rad,c in [(-.006,.489,.073,.0032,DK),(.043,.624,.056,.0024,COLD),
 (.061,.707,.123,.0025,DK),(-.002,1.22,.060,.0027,DK),(.049,1.52,.063,.0022,DK),
 (-.07,1.925,.063,.0020,COLD),(-.039,2.046,.110,.0024,DK)]:
 z=.102+(.049**2-(x-(.026 if y<1.6 else -.041))**2)**.5
 tube('Irregular mineral and oxide runoff trace',(x,y,z),(x-.001,y+l,z+.0005),rad,c,7)
export('vesper17-downspout')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'vesper17-runoff.blend'),compress=True)
