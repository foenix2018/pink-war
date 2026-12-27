import bpy, math, os, gzip,json
from mathutils import Vector
from pathlib import Path
import sys
p=Path(sys.argv[sys.argv.index('--')+1]).resolve() if '--' in sys.argv else Path(__file__).resolve().parent
(p/'dist/assets/m19-architecture').mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
palette={'beton':(.30,.33,.32),'acier':(.14,.20,.21),'cuivre':(.48,.25,.13),'ceramique':(.64,.62,.49),'lampe':(.96,.75,.41),'verre':(.32,.54,.56)}
mats={}
for k,v in palette.items():
 m=bpy.data.materials.new(k);m.diffuse_color=(*v,1);mats[k]=m
def zone(n):
 global col;col=bpy.data.collections.new(n);bpy.context.scene.collection.children.link(col)
def pt(t):return Vector((t[0],-t[2],t[1]))
def member(n,a,b,w,d,m):
 a,b=pt(a),pt(b);v=b-a
 mesh=bpy.data.meshes.new(n);rot=v.to_track_quat('Z','Y');center=(a+b)/2
 verts=[center+rot@Vector((i*w/2,j*d/2,k*v.length/2)) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
 mesh.from_pydata(verts,[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)])
 o=bpy.data.objects.new(n,mesh);col.objects.link(o);o.data.materials.append(mats[m])
def box(n,x,y,z,w,h,d,m):
 member(n,(x,y-h/2,z),(x,y+h/2,z),w,d,m)
def rib(x,z,half,floor,height,style):
 roof=floor+height
 for sg in (-1,1):
  edge=z+sg*half; knee=z+sg*(half-4)
  member('Console encastree',(x,roof-5,edge),(x,roof-.65,knee),.6,.63,style)
  member('Semelle en applique',(x,roof-6,edge),(x,roof-.3,edge),.95,.35,'beton')
  for dz in (.38,1.3,2.2):
   zz=edge-sg*dz;member('Raidisseur',(x-.56,roof-.55,zz),(x+.56,roof-.55,zz),.11,.26,'cuivre')
 member('Poutre membrure basse',(x,roof-.62,z-half),(x,roof-.62,z+half),.45,.38,'acier')
 member('Poutre membrure haute',(x,roof+.55,z-half),(x,roof+.55,z+half),.44,.36,'acier')
 for i in range(10):
  a=z-half+2*half*i/10;b=a+half/5
  member('Ame triangulee',(x,roof+(.45 if i%2 else -.50),a),(x,roof+(-.50 if i%2 else .45),b),.24,.18,style)
def datum(xs,z,half,f,h):
 for s in (-1,1):
  edge=z+half*s
  for x in xs:
   box('Soubassement a ressaut',x,f+.55,edge,5.6,1.1,.19,'beton')
   box('Joint creux horizontal',x,f+1.18,edge-.09*s,5.52,.085,.12,'acier')
   for j in range(7):box('Lame ventilation',x,f+2.55+j*.225,edge-.07*s,4.6,.11,.21,'acier')
   box('Linteau miroir',x,f+4.4,edge-.12*s,4.86,.42,.45,'acier');box('Diffuseur encastre',x,f+4.22,edge-.29*s,3.8,.12,.17,'lampe')
def industrial(n,xs,z,hw,ht,style):
 zone(n)
 for x in xs:rib(x,z,hw,46.89,ht,style)
 datum(xs,z,hw,46.89,ht)
industrial('hall',[305,312.4,319.8,327.2,334.6,342],-344.7,15.46,12.8,'acier')
industrial('usine',[145,154,163,172,181,190],-344.7,16.58,13.2,'cuivre')
industrial('cathedrale',[82.5,91.4,100.3,109.2,118.1,127],-344.7,18.97,17.1,'ceramique')
# Thermal and hydraulic overhead spine: service runs along the existing decks, no barriers across them.
for name,zlist,y,x in [('forge',[-202,-212,-222,-232,-242],5.9,12.5),('bassin',[-250,-256,-262],5.3,12.5)]:
 zone(name)
 for s in (-1,1):
  for level in (0,.72):member('Longeron porteur',(x+4.7*s,y+level,zlist[0]+2),(x+4.7*s,y+level,zlist[-1]-2),.37,.28,'acier')
  for i,z in enumerate(zlist):
   member('Contreventement',(x+4.7*s,y,z+1.8),(x+4.7*s,y+.72,z-1.8),.24,.16,'cuivre')
   member('Suspente verticale',(x+4.7*s,y,z),(x+4.7*s,y-1.12,z),.14,.14,'acier')
   box('Caisson de ligne',x+4.7*s,y-1.2,z,1.1,.29,2.2,'acier');box('Diffuseur depoli',x+4.7*s,y-1.35,z,.88,.13,1.8,'lampe')
 for z in zlist:member('Traverse technique',(x-4.9,y+.71,z),(x+4.9,y+.71,z),.37,.42,'acier')
zone('galeries')
for z in (-308,-315,-322,-328,-337,-342):
 for sg in (-1,1):
  edge=27.55+sg*5.15
  member('Cintre de galerie',(edge,2.38,z),(edge-sg*1.1,4.55,z),.32,.32,'acier')
  member('Poutrelle de voute',(edge-sg*1.1,4.55,z),(27.55,4.78,z),.36,.42,'acier')
  box('Applique de retombee',edge-sg*.37,3.55,z,.2,.17,.75,'lampe')
zone('ascension')
for y in (4,13,22,31,40,49):
 for i in range(12):
  a,b=i*math.tau/12,(i+1)*math.tau/12
  pp=lambda angle,h:(53.3+16.7*math.cos(angle),h,-342.4+16.7*math.sin(angle))
  member('Anneau de frettage',pp(a,y),pp(b,y),.5,.57,'acier')
  if i%2==0:
   member('Pied de renfort',pp(a,y),pp(b,y+2.55),.26,.31,'cuivre')
   q=pp(a,y+.45);box('Balise de niveau',*q,.32,.6,.36,'lampe')
zone('seuil')
for x in (208,226,244,262,278):
 for sg in (-1,1):
  zz=-344.7+sg*4.74
  # The bridge's exterior structural webs sit under its deck; lower chord emerges on approach.
  member('Treillis lateral du tablier',(x,45.9,zz),(x+8,40.5,zz),.54,.56,'acier')
  member('Retour du treillis',(x+8,40.5,zz),(x+16,45.9,zz),.54,.56,'acier')
  member('Semelle du tablier',(x,45.92,zz),(x+16,45.92,zz),.63,.8,'beton')
  box('Balise de tablier',x,47.72,zz,.52,.33,.23,'lampe')
zone('ile')
# Crown the pre-existing offshore viaduct pillars, not the playable route.
for (x,z,h),(nx,nz,nh) in zip([(-27,8,20.18),(-25,-8,19.60)],[(-25,-8,19.60),(-24,-24,19.06)]):
 for sg in (-1,1):
  xx=x+sg*1.9;xx2=nx+sg*1.9
  member('Rive du viaduc',(xx,h,z),(xx2,nh,nz),.52,.62,'beton')
  member('Longrine basse',(xx,h-2.65,z),(xx2,nh-2.65,nz),.32,.45,'acier')
  for i in range(5):
   a=i/5;b=(i+1)/5;at=lambda t,yy:(xx+(xx2-xx)*t,h+(nh-h)*t+yy,z+(nz-z)*t)
   member('Contreventement du viaduc',at(a,-2.5 if i%2 else -.2),at(b,-.2 if i%2 else -2.5),.22,.21,'cuivre')
 member('Chevetre de pile',(x-2.35,h-1.0,z),(x+2.35,h-1.0,z),.68,.7,'beton')
# Hardened facades extend the existing opening, not its collision envelope.
for x,z,hw,hd,h,opening in [(-12.5,-108,5.5,4.7,4.2,3.55),(15.5,-129,6.1,4.3,4.8,3.75)]:
 base=-.7;front=z+hd+.46
 for sg in (-1,1):
  xx=x+sg*(opening/2+(hw-opening/2)/2);width=hw-opening/2-.22
  for k in range(3):box('Voussoir de facade',xx,base+.6+k*1.14,front,width,1.065,.27,'beton')
  for k in range(5):box('Jalousie pare-eclats',xx,base+2.42+k*.175,front+.18,width*.73,.112,.22,'acier')
  member('Longrine de rive',(x+sg*(hw-.35),base+h,z-hd),(x+sg*(hw-.35),base+h,front),.42,.42,'acier')
  member('Jambe de porte',(x+sg*(opening/2+.24),base+.05,front+.09),(x+sg*(opening/2+.24),base+3.45,front+.09),.3,.42,'acier')
 box('Casquette moulee',x,base+h+.08,front+.11,2*hw+.28,.62,1.16,'beton')
 box('Lampe du refuge',x,base+h-.28,front+.36,1.3,.10,.46,'lampe')
# A gallery and bearing head tie together the existing rail towers.
for x,z,w,d,h in [(-.65,-179.5,7,7.05,15),(25.5,-178.4,7.8,7.9,18.75)]:
 for j in range(3):
  box('Bandeau de tour',x,h-.77-j*3.1,z,w+.28,.58,d+.3,'beton')
  for k in range(6):box('Ecran de ventilation',x,h-.08-j*3.1+k*.18,z+d/2+.03,w*.81,.095,.15,'acier')
# Cross-grain threshold gate frames: recessed side flutes, projecting lintel; playable gap preserved.
for n,x,z,halfg,delta in [('hall',345.65,-344.7,4.18,-.9),('seuil',280.5,-344.7,4.65,-2.5)]:
 col=bpy.data.collections[n];f=46.89
 for sg in (-1,1):
  for k in range(4):
   xx=x+delta-.10;zz=z+sg*(halfg+.82+k*.72)
   box('Jambage blinde cannele',xx,f+4.4,zz,.52,8.8,.58,'acier' if k%2==0 else 'beton')
   box('Pied moulure',xx-.14,f+.48,zz,.63,.94,.68,'beton')
   box('Incrustation lumineuse',xx-.27,f+5.25,zz,.085,2.4,.085,'lampe' if k==1 else 'cuivre')
  member('Gousset de linteau',(x+delta-.2,f+7.82,z+sg*(halfg+2.1)),(x+delta-.2,f+10.2,z+sg*(halfg-.5)),.55,.65,'acier')
 box('Linteau crante',x+delta,f+10.2,z,.86,.92,2*halfg+5.9,'acier')
# Embedded drains and basal strips set the human scale and show water direction without adding arrows.
for n,f,sections in [('hall',46.89,[(305,342,-344.7,2.64)]),('usine',46.89,[(141,189,-344.7,3.3)]),('cathedrale',46.89,[(81,131,-344.7,3.0)])]:
 col=bpy.data.collections[n]
 for x0,x1,z,off in sections:
  for sg in (-1,1):
   zz=z+sg*off;box('Caniveau encastre',(x1+x0)/2,f+.022,zz,x1-x0,.035,.28,'acier')
   steps=int((x1-x0)/.42)
   for k in range(steps):box('Barrette de grille',x0+.2+k*.42,f+.046,zz,.105,.018,.225,'ceramique')
bpy.ops.wm.save_as_mainfile(filepath=str(p/'N19_Architecture.blend'),compress=True)
for c in bpy.context.scene.collection.children:
 if not list(c.objects):continue
 out={}
 for o in c.objects:
  g=o.data;g.calc_loop_triangles();name=o.data.materials[0].name
  item=out.setdefault(name,[[],[]]);v,idx=item;base=len(v)//3
  for vert in g.vertices:
   w=o.matrix_world@vert.co;v.extend([round(w.x,3),round(w.z,3),round(-w.y,3)])
  for t in g.loop_triangles:idx.extend(base+i for i in t.vertices)
 dest=p/'dist/assets/m19-architecture'/(c.name+'.json.gz')
 dest.write_bytes(gzip.compress(json.dumps(out,separators=(',',':')).encode(),mtime=0))
 print(c.name,len(c.objects),dest.stat().st_size)
