"""AEGIS | secteur 02. Blender 4.3+, mètres. +Z dans Three.js = -Y Blender."""
import bpy, math, sys, os, gzip, random, colorsys
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
rng=random.Random(9217)
root=Path(__file__).resolve().parents[2]; dest=root/'artwork/refuge-rd'; media=root.parent/'z2-nox-proof'/'blender';media.mkdir(exist_ok=True,parents=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene; s.unit_settings.system='METRIC';s.render.engine='CYCLES';s.cycles.samples=52;s.cycles.use_denoising=False;s.render.resolution_x=1160;s.render.resolution_y=720;s.render.resolution_percentage=100
s.render.threads_mode='FIXED';s.render.threads=3;s.view_settings.view_transform='AgX';s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.24,.30,.39,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.16
def col(n):
 c=bpy.data.collections.new(n);s.collection.children.link(c);return c
bridge=col('01 · Passerelle des deux cavités');cave=col('02 · Parois des sédiments');lab=col('03 · Verrière et atelier');nano=col('04 · Section N | cuves');armor=col('05 · Section A | bancs'); signs=col('06 · Identité et repérage');render=col('07 · Caméras et éclairage studio');doors=col('08 · Sas / vantaux identifiables');cells=col('09 · Cellules vitrées et équipements');C=bridge
def mt(n,color,metal=0,rough=.52,emit=0):
 m=bpy.data.materials.new(n);m.diffuse_color=(*color,1);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 if emit:p.inputs['Emission Color'].default_value=(*color,1);p.inputs['Emission Strength'].default_value=emit
 return m
metal=mt('Graphite | acier thermolaqué',(.07,.105,.13),.65,.4); edge=mt('Titane | bord machiné',(.16,.19,.205),.66,.35); dark=mt('Joints EPDM',(.014,.025,.034),0,.68); floor=mt('Ciment taloché',(.16,.18,.175),.08,.72); orange=mt('Laque orange de sécurité',(.77,.21,.038),.33,.47);paper=mt('Sérigraphie ivoire',(.79,.81,.74),.1,.5);lamp=mt('Tube opalin',(.91,.82,.59),.05,.25,2.4);cyan=mt('Signal nanites',(.06,.68,.76),.2,.26,1.9);pink=mt('Diode témoin',(.91,.18,.38),.16,.22,.85);glass=mt('Verre enfumé émaillé',(.022,.073,.085),.32,.23); armorplate=mt('Céramique segmentée',(.26,.32,.32),.58,.38); brass=mt('Collecteur cuivre',(.35,.15,.062),.73,.37)
rocks=[mt('Schiste / %02d'%i,tuple(a*(.78+.11*i) for a in (.135,.155,.16)),.06,.87) for i in range(6)]
shale=[mt('Faille / couche %02d'%i,tuple(a*(.7+.17*i) for a in (.14,.105,.085)),.08,.84) for i in range(4)]
def cv(x,z,y):return (x,-z,y)
def obj(n,vs,fs,m,ids=None):
 mesh=bpy.data.meshes.new(n);mesh.from_pydata([cv(*p) for p in vs],[],fs);mesh.update();o=bpy.data.objects.new(n,mesh);C.objects.link(o)
 for mm in (m if isinstance(m,list) else [m]):mesh.materials.append(mm)
 if ids:
  for f,i in zip(mesh.polygons,ids):f.material_index=i
 return o
def poly(n,vs,fs,m,ids=None): return obj(n,vs,fs,m,ids)
def box(n,x,z,y,w,d,h,m,corner=.025):
 b=min(corner,w*.25,d*.25);a=w/2;t=d/2;outline=[(-a+b,-t),(a-b,-t),(a,-t+b),(a,t-b),(a-b,t),(-a+b,t),(-a,t-b),(-a,-t+b)]
 # Reversed winding due to conversion to Blender coordinates.
 v=[(x+i,z+j,y+k) for k in (-h/2,h/2) for i,j in outline]
 f=[tuple(range(8)),tuple(range(15,7,-1))]+[(i,i+8,(i+1)%8+8,(i+1)%8) for i in range(8)]
 return obj(n,v,f,m)
def lathe(n,x,z,levels,m,N=24):
 v=[(x+rx*cos(a*2*pi/N),z+rz*sin(a*2*pi/N),h) for h,rx,rz in levels for a in range(N)]
 f=[tuple(range(N)),tuple(range(len(v)-1,len(v)-N-1,-1))]+[(i*N+j,(i+1)*N+j,(i+1)*N+(j+1)%N,i*N+(j+1)%N) for i in range(len(levels)-1) for j in range(N)];return obj(n,v,f,m)
def drum(n,x,z,h,r,th,m,N=22,rz=None):return lathe(n,x,z,[(h-th/2,r,rz or r),(h+th/2,r,rz or r)],m,N)
def line(n,pts,r,m,N=7):
 p=[Vector(cv(*a)) for a in pts];v=[]
 for j,c in enumerate(p):
  q=(p[min(j+1,len(p)-1)]-p[max(0,j-1)]).normalized();a=q.cross(Vector((0,0,1)) if abs(q.z)<.94 else Vector((0,1,0))).normalized();b=q.cross(a)
  for k in range(N):
   u=c+r*(a*cos(2*pi*k/N)+b*sin(2*pi*k/N));v.append((u.x,-u.y,u.z))
 fs=[tuple(reversed(range(N))),tuple(range(len(v)-N,len(v)))]+[(i*N+k,i*N+(k+1)%N,(i+1)*N+(k+1)%N,(i+1)*N+k) for i in range(len(p)-1) for k in range(N)];return obj(n,v,fs,m)
def text(n,word,x,z,h,size,m):
 c=bpy.data.curves.new(n,'FONT');c.body=word;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.extrude=.002;c.materials.append(m);o=bpy.data.objects.new(n,c);C.objects.link(o);o.location=cv(x,z,h);o.rotation_euler=(pi/2,0,pi); # normal +Blender Y = entrance
 # X axis mirrors if using both turns; use rotation +90 about X then 180 about local Y equivalently word faces entry from x positive side.
 o.rotation_euler=(-pi/2,0,pi); # normal points -Y; corrected with quaternion below
 from mathutils import Matrix
 # Viewed toward local +z (Blender -Y), camera right is -X, up +Z; normal +Y.
 o.rotation_euler=Matrix(((-1,0,0),(0,0,1),(0,1,0))).to_euler()
 return o
# Bridge industrial H-girders and continuous raised clamp-deck.
C=bridge
for side in [-1,1]:
 x=side*2.52
 for yy,ww,hh in [(-.04,.22,.13),(-.29,.085,.45),(-.56,.34,.1)]: box('Longeron porteur',x,10,yy,ww,20.15,hh,metal)
 for j in range(10):
  z=j*2+.1; box('Platine garde corps',x,z,.04,.24,.25,.08,edge);line('Montant carré serti',[(x,z,.04),(x,z,.84),(x-side*.07,z,1.17)],.065,metal,4)
  line('Contreventement en V',[(x,z,-.08),(x,z+1,-.60),(x,z+2,-.08)],.065,edge,4)
  if j%2==0:
   box('Lampe de seuil',x-side*.07,z+.13,.59,.19,.3,.22,dark);box('Diffuseur latéral',x-side*.17,z+.13,.59,.03,.24,.11,lamp)
 for h in [.48,1.14]:line('Main courante double',[(x-side*.07,0,h),(x-side*.07,20,h)],.052 if h>1 else .035,edge)
for j in range(20):
 box('Dalle acier',0,j+.50,-.08,4.95,.99,.15,metal,.05)
 for side in (-1,1):
  box('Liseré bandes',side*2.23,j+.48,.002,.07,.83,.008,orange)
  for k in range(6):box('Fentes drainage',side*1.6,j+.13+k*.145,.001,.79,.035,.01,dark,.014)
 if j%2==0:box('Traverse portante',0,j+.10,-.42,5.25,.18,.29,edge)
# Finition du débouché réel : les deux peaux de la caverne existante sont
# traversées par un chemisage continu, laissant pont, vide et garde-corps visibles après 9 m.
for sg in (-1,1):
 box('Doublage de la brèche',sg*2.7,4.52,1.98,.16,9.43,4.15,metal,.08)
 for k in range(5):
  zz=.1+k*2.12
  box('Pied scellé',sg*2.58,zz,.18,.18,.34,.36,edge)
  line('Cadre de porche',[(sg*2.60,zz,.08),(sg*2.60,zz,3.54),(sg*2.18,zz,4.01),(0,zz,4.01)],.095,edge,4)
  box('Applique de passage',sg*2.59,zz+.64,2.52,.04,.48,.12,lamp)
box('Plafond du raccord roche',0,4.52,4.08,5.61,9.43,.17,metal,.11)
box('Plaque de seuil | jonction',0,0,-.035,5.40,.63,.08,edge,.035)
# The access vestibule is part of the existing steel connector. Two separately
# animated prop doors are authored in closed position, and kept as named nodes.
redsig=mt('Sas | témoin fermé',(.72,.035,.042),.25,.25,3)
for dz,code,label in [(2.4,'A','Z1 / SAS'),(7.6,'B','SAS / Z2')]:
 C=bridge
 for sg in (-1,1):
  x=sg*2.23
  box('Sas | jambage renforcé',x,dz,1.88,.66,.48,3.75,metal,.11)
  box('Sas | seuil de cadre',sg*1.94,dz,1.8,.14,.57,3.6,edge,.04)
  for face in [-1,1]:
   zz=dz+face*.30
   box('Sas | lecteur de commande',sg*2.07,zz,1.29,.29,.12,.43,dark,.08)
   box('Sas | écran du lecteur',sg*2.07,zz+face*.07,1.37,.19,.015,.19,cyan)
   drum('Sas | poussoir',sg*2.07,zz+face*.07,1.19,.06,.10,edge,12)
   for yy in [.43,2.1,2.66]:box('Sas | plaque de service',sg*2.37,zz,yy,.18,.07,.34,edge,.035)
 box('Sas | linteau blindé',0,dz,3.70,5.27,.48,.66,metal,.10)
 box('Sas | lisse d’avertissement',0,dz-.27,3.45,3.95,.05,.06,orange)
 box('Sas | acier affleurant',0,dz,.01,4.0,.38,.025,edge)
 text('Identification du sas',label,0,dz-.26,3.82,.29,paper)
 # Same geometry is exposed for both directions, outboard status lamp.
 C=doors
 before=list(C.objects)
 for face in (-1,1):
  box('Etat sas',0,dz+face*.32,3.58,.44,.09,.13,redsig,.025)
 grp=[o for o in C.objects if o not in before]
 bpy.ops.object.select_all(action='DESELECT')
 for o in grp:o.select_set(True)
 bpy.context.view_layer.objects.active=grp[0];bpy.ops.object.join();grp[0].name='RD_Indicator_'+code
 for sg,lr in [(-1,'L'),(1,'R')]:
  before=list(C.objects);x=sg*.95
  box('Vantail profilé',x,dz,1.675,1.90,.26,3.35,metal,.095)
  for face in (-1,1):
   zz=dz+face*.145
   box('Panneau central',x,zz,1.75,1.65,.055,2.81,edge,.14)
   box('Plaque basse',x,zz,0.31,1.68,.064,.38,dark,.07)
   for j in range(5):box('Nervure',x,zz+face*.026,1.03+j*.34,1.55,.045,.09,metal,.02)
   box('Repère verrou',sg*.14,zz+face*.02,2.87,.17,.055,.34,orange,.03)
  box('Joint de rencontre',sg*.024,dz,1.67,.048,.29,3.32,dark,.012)
  grp=[o for o in C.objects if o not in before];bpy.ops.object.select_all(action='DESELECT')
  for o in grp:o.select_set(True)
  bpy.context.view_layer.objects.active=grp[0];bpy.ops.object.join();grp[0].name='RD_Door_'+code+'_'+lr
 C=bridge
# Strip approach rock to make a bounded second cavern. Interior surfaces triangulated,
# deterministic rock facets organised into strata in convex wall boundaries.
C=cave
def surface(n,points,material,rev=False):
 rows=len(points);cols=len(points[0]);f=[];ids=[]
 for j in range(rows-1):
  for i in range(cols-1):
   a=j*cols+i;b=a+1;c=a+cols;d=c+1
   for tri in ([(a,b,c),(b,d,c)] if (i+j)%2==0 else [(a,b,d),(a,d,c)]):
    f.append(tri[::-1] if rev else tri);ids.append(rng.choices(range(len(material)),weights=[2,4,8,7,5,2] if len(material)==6 else None)[0])
 o=poly(n,sum(points,[]),f,material,ids)
 for mat in material:mat.use_backface_culling=False
 return o
def wall(axis,start,end,fixed,sgn,ymin=-.8,ymax=12):
 rows=[];nn=max(3,round((end-start)/1.2));hh=[ymin,.06,1.1,2.0,3.8,5.1,6.8,8.35,10.15,ymax]
 for j,h in enumerate(hh):
  r=[]
  for i in range(nn+1):
   t=start+(end-start)*i/nn;offset=(.08 if j<2 else .25+rng.random()*.54);u=fixed+sgn*(offset+.45*sin(t*.4+j*.54)**2)
   r.append((u,t,h+(0 if j in [0,len(hh)-1] else rng.random()*.48)) if axis=='x' else (t,u,h+(0 if j in [0,len(hh)-1] else rng.random()*.48)))
  rows.append(r)
 surface('Strate de roche | '+str(fixed),rows,rocks)
exec(compile((dest/'cavern_shell.py').read_text(),'cavern_shell.py','exec'))
# Ravine beneath the bridge, with two walls and roof well above the bridge.
for sgn in [-1,1]:wall('x',.5,20,sgn*5.7,sgn,-7,11.8)
pts=[[(x,z,7.3+1.6*(1-abs(x)/6)+.45*sin(z*.6+x*.84)) for x in range(-6,7,2)] for z in range(1,21)]
surface('Tunnel de raccord | voûte sur faille',pts,rocks)
surface('Fond de faille',[[(-6+i,z,-6.5+.25*sin(i*z)) for i in range(13)] for z in range(0,21,2)],shale)
# Rock hanging above exit arch; clear 5.2m wide x 4m high at portal.
for i in [-1,1]:line('Renfort rocheux | ancrage portail',[(i*3.1,20.15,-.15),(i*3.1,20.15,3.9),(i*2.45,20.15,4.6),(0,20.15,4.6)],.17,edge,6)
surface('Linteau naturel au débouché',[[(-4.05+k*1.35,19.65+.24*sin(k+j),4.92+j*2.18+.13*cos(k)) for k in range(7)] for j in range(6)],rocks)
# Natural abutment closes the under-deck sightline (no void behind the slab).
bedrock=[]
for k in range(6):
 y=-7.55+k*1.48
 bedrock.append([(-16+j,20.06+.29*sin(j*.64+k*.35),y+.08*cos(j)) for j in range(33)])
surface('Culée naturelle sous le palier',bedrock,rocks)
def outcrop(x,z,y,rx,rz,ry):
 n=11;v=[];fs=[];mi=[];rot=rng.random()*pi
 for ring,(h,sc) in enumerate([(0,.72),(.18,1),(.52,.92),(.82,.6),(1,.19)]):
  for j in range(n):
   a=j*2*pi/n+rot+.09*ring;f=sc*(.83+.28*rng.random())
   v.append((x+rx*f*cos(a)+.21*ring,z+rz*f*sin(a),y+ry*(h+.034*rng.random())))
 for k in range(4):
  for j in range(n):
   a=k*n+j;b=k*n+(j+1)%n;c=a+n;d=b+n
   fs.extend([(a,c,b),(b,c,d)]);mi.extend([rng.randrange(6),rng.randrange(6)])
 fs.extend([tuple(range(n)),tuple(range(len(v)-1,len(v)-n-1,-1))]);mi.extend([2,3]);obj('Roche de faille | arête brisée',v,fs,rocks,mi)
for sg in (-1,1):
 for z in [2.4,6.6,11.1,14.7,18.3]:
  outcrop(sg*(4.32+rng.random()*.55),z,-6.8,1.56,2.4,3.8+rng.random()*1.9)
 for j in range(3):outcrop(sg*(4.3+j*2.7),19.6,-6.9,1.6,1.9,6.4+rng.random()*2.9)
# Floor build and drainage inside distinct refuge.
for j in range(10):
 for i in range(6):box('Dalle de soutènement',-12.5+i*5,22+j*4,-.115,4.98,3.98,.23,floor,.04)
# Underfloor backing visible through joints.
box('Radier continu',0,40,-.32,30.5,40.5,.4,dark)
for x in [-12.95,12.95]:
 for j in range(20):box('Grille de collecte',x,21+j*2,.011,.25,1.95,.022,metal)
for x in [-11.9,11.9]:
 for z in [24,30,36,43]:
  box('Plot lumineux',x,z,.05,.23,.47,.10,metal);box('Opale',x,z,.108,.13,.32,.02,lamp)
# Distinct future expansion fronts: closed, no fake usable exits.
for x in [-12.9]:
 for z in [27.5,45.1]:
  drum('Embase de balise',x,z,.11,.24,.2,metal);drum('Mât de relevé',x,z,.64,.06,1.05,orange);drum('Voyant',x,z,1.18,.08,.08,lamp)
# Lab canopy with saw-tooth corners, service piping and open work apron.
C=lab
# Coated floor in the building only: darker and more polished than the cave slab.
labfloor=mt('Sol industriel R&D | epoxy graphite',(.075,.085,.092),.50,.36)
for ix in range(8):
 for j in range(4):
  x=-11.4+(ix+.5)*2.85;z=33.32+(j+.5)*2.68
  box('Dalle antistatique | joints fins',x,z,.008,2.833,2.663,.016,labfloor,.05)
for x in [-1.4,1.4]:
 box('Joint clair allée de visite',x,38.04,.018,.055,9.40,.007,edge,.01)

for x in [-11.5,11.5]:
 for z in [33.3,44]:
  box('Socle de portique',x,z,.12,.65,.7,.24,metal)
  box('Poteau de verrière',x,z,1.90,.26,.38,3.6,edge)
  line('Jambe de force',[(x,z,2.85),(x*.9,z,3.85)],.095,metal,4)
for z in [33.3,38.5,44]:
 box('Poutre de section',0,z,3.86,23.4,.29,.26,metal,.08)
 for x in [-8.7,-2.9,2.9,8.7]:
  box('Caisson de lumière',x,z,3.68,3.5,.26,.14,metal)
  box('Diffuseur de paillasse',x,z,3.60,3.08,.15,.035,lamp)
for x in [-11.5,-5.7,0,5.7,11.5]:box('Lisse haute',x,38.6,3.95,.16,10.98,.18,edge)
for x in [-8.6,-2.86,2.86,8.6]:
 for z in [35.9,41.25]:box('Brise roche plafond | panneau alvéolé',x,z,4.04,5.51,5.05,.095,metal,.22)
for x in [-10.3,10.3]:
 line('Collecteur suspendu',[(x,33.5,3.27),(x,43.2,3.27),(x-.4,43.7,3.03),(x-.4,43.7,.45)],.11,brass,12)
 for z in [34.3,36.4,38.5,40.6,42.7]:line('Suspente',[(x,z,3.28),(x,z,3.92)],.038,edge)
for x in [-8.15,-2.75,2.75,8.15]:
 box('Panneau dorsal',x,44.1,1.78,5.31,.16,3.45,metal,.11)
 for k in range(12):box('Louvre technique',x-2.22+k*.40,43.99,.64,.21,.13,.67,dark)
for x in [-11.55,11.55]:
 # service pilasters span these areas, deliberately off paths
 for z in [38.55]:box('Poteau intercalaire',x,z,1.97,.18,.29,3.84,edge)
for x in [-9.9,9.9]:
 z=35.5
 for xx in [-.96,.96]:
  box('Piétement d’établi',x+xx,z,.48,.23,.82,.88,metal)
 box('Plateau arrondi',x,z,.94,2.7,1.15,.14,edge,.15)
 box('Pupitre rétroéclairé',x,z+.1,1.17,.82,.28,.36,dark,.055)
 box('Interface du pupitre',x,z-.05,1.18,.67,.014,.21,glass)
 for i in range(4):box('Repère LED',x-.21+i*.13,z-.065,1.2,.075,.011,.022,cyan)
 for i in range(3):drum('Cartouche échantillon',x-.93+i*.16,z+.13,1.14,.056,.25,brass,N=10)
# Fully enclosed stand-alone research building, leaving the central avenue outside.
# Façade faces the free avenue: permanently retracted door leaves at the central threshold.
vitrage=mt('Verre de façade | laminé',(.030,.064,.073),.04,.10)
vitrage.diffuse_color=(.030,.064,.073,.09)
vp=vitrage.node_tree.nodes.get('Principled BSDF');vp.inputs['Alpha'].default_value=.09
vp.inputs['IOR'].default_value=1.28
vp.inputs['Specular IOR Level'].default_value=.22
vitrage.surface_render_method='DITHERED'
for a,b in [(-11.5,-1.6),(1.6,11.5)]:
 n=4
 for j in range(n):
  l=a+(b-a)*j/n;r=a+(b-a)*(j+1)/n;x=(l+r)/2;w=r-l
  box('Soubassement façade',x,33.23,.52,w-.03,.19,.98,metal,.11)
  box('Vitrage frontal laminé',x,33.23,2.14,w-.105,.045,2.11,vitrage,.015)
  for yy in [1.035,3.2]:box('Traverse de vitrage',x,33.23,yy,w,.18,.10,edge)
  box('Montant de façade vissé',l,33.23,2.06,.12,.19,2.29,edge)
  box('Panneau haut de façade perforé',x,33.23,3.47,w-.045,.17,.42,metal,.06)
  box('Appui fenêtre à joint',x,33.17,1.08,w-.12,.27,.12,dark)
  for k in range(3):box('Nervure de soubassement',x-.75+k*.74,33.10,.51,.025,.035,.67,edge)
 box('Jambage de façade',b,33.23,2.12,.13,.2,3.55,edge)
for x in [-11.55,11.55]:
 for j in range(4):
  z=33.3+(44.1-33.3)*(j+.5)/4;d=2.7
  box('Soubassement pignon',x,z,.56,.19,d-.035,1.08,metal,.09)
  box('Fenêtre latérale blindée',x,z,2.12,.045,d-.18,1.97,vitrage,.01)
  box('Pignon haut',x,z,3.45,.19,d-.03,.47,metal,.075)
  for yy in [1.11,3.16]:box('Profil de pignon',x,z,yy,.17,d,.11,edge)
  box('Montant de pignon',x,z-d/2,2.2,.19,.12,3.15,edge)
 box('Montant final de pignon',x,44.1,2.2,.19,.12,3.15,edge)
for sg in [-1,1]:
 x=sg*1.6
 box('Cadre de porte industrielle',x,33.12,1.78,.23,.31,3.54,metal)
 box('Porte coulissante ouverte | vantail rangé',sg*2.15,33.3,1.72,.80,.14,3.2,edge,.10)
 box('Feu accès laboratoire',sg*1.59,32.96,2.83,.08,.04,.32,cyan)
box('Linteau accès libre',0,33.12,3.43,3.53,.29,.26,edge,.07)
box('Rail de porte au seuil affleurant',0,33.17,.005,3.05,.26,.012,edge)
# Micro-analysis bench and bottled samples, inspired by the approved concept.
C=lab
nanopink=mt('Nanites roses | émission',(.82,.09,.38),.16,.22,2.4)
for j in range(2):
 for i in range(5):
  x=-11.0+i*.225;z=35.28+j*.27;ink=nanopink if (i+j)%3==0 else cyan
  drum('Bocal nano | fond',x,z,1.055,.084,.055,edge,16)
  drum('Bocal nano | verre',x,z,1.19,.076,.24,vitrage,20)
  drum('Bocal nano | bouchon sériel',x,z,1.325,.085,.043,metal,18)
  drum('Nano matières | volume',x,z,1.135,.059,.12,ink,16)
  for k in range(5):
   a=k*2*pi/5+i;drum('Nano point',x+.046*cos(a),z+.046*sin(a),1.2+.013*(k%3),.007,.014,ink,6)
# Optical laboratory microscope with articulated eyepieces, stage and reading console.
x=-9.30;z=35.64
box('Microscope | embase lourde',x,z,1.075,.44,.48,.12,edge,.08)
line('Microscope | col articulé',[(x,z+.14,1.14),(x,z+.15,1.46),(x,z+.08,1.64),(x,z-.09,1.67)],.079,armorplate,8)
box('Microscope | platine de lecture',x,z,1.32,.29,.25,.06,dark,.045)
drum('Microscope | lentille',x,z-.045,1.50,.048,.17,edge,18)
line('Microscope | oculaire incliné',[(x,z-.09,1.59),(x,z-.14,1.77),(x,z+.02,1.86)],.053,dark,12)
box('Banc nano | boîtier écran',-8.98,35.86,1.45,.54,.11,.44,metal,.075)
box('Banc nano | dalle optique',-8.98,35.79,1.45,.47,.018,.35,glass,.045)
for j in range(6):box('Banc nano | spectre LED',-9.16+j*.07,35.775,1.40,.036,.009,.08+.02*(j%3),cyan if j%2 else nanopink)
C=nano
for idx,x in enumerate([-8.8,-5.7,-2.6]):
 z=40.5
 lathe('Cuve %02d | embase'%(idx+1),x,z,[(.02,1.1,1.1),(.12,1.1,1.1),(.18,1.,1.),(.38,.9,.9)],metal,32)
 for h in [.27,.43,.63,2.32,2.45,2.58]:
  r=.89 if h<.7 else .96;drum('Bride de visite',x,z,h,r,.095,edge,32)
 drum('Réservoir | chambre optique',x,z,1.49,.79,1.72,glass,40)
 for i in range(12):
  a=i*2*pi/12;xx=x+.85*cos(a);zz=z+.85*sin(a);drum('Tirant',xx,zz,1.49,.026,1.88,edge,8);drum('Écrou hexagonal',xx,zz,2.56,.055,.10,metal,6)
 for i in range(3):
  a=2*pi*i/3;pts=[(x+.803*cos(a+j*.32),z+.803*sin(a+j*.32),.81+.049*j) for j in range(27)]
  line('Nanites | filet hélicoïdal',pts,.012,cyan,5)
 lathe('Tête de mesure',x,z,[(2.56,.93,.93),(2.65,.88,.88),(2.79,.61,.61),(2.83,.32,.32)],metal,32)
 line('Conduit haut vers nourrice',[(x,z,2.8),(x,z,3.01),(x,z+.18,3.18),(x,43.12,3.18),(x,43.39,2.94),(x,43.39,2.38)],.085,brass,12)
 line('Flexible retour de masse',[(x+.62,z+.55,.4),(x+.88,z+.96,.23),(x+.9,z+1.26,.14),(x+.62,43.7,.14),(x+.62,43.9,.63)],.046,dark)
 box('Étiquette de lot',x,z-.92,.42,.71,.04,.17,dark);text('Lot','N / 0%d'%(idx+1),x,z-.95,.42,.12,paper)
C=armor
# Actual hero rigs are mounted at runtime; only the real floor-mounted
# articulated testing support is baked here, so no outdated generic plates
# can be mistaken for an official outfit.
for idx,x in enumerate([2.6,5.7,8.8]):
 z=40.5
 box('Gabarit ancré | embase',x,z,.10,1.8,1.55,.20,metal,.24)
 box('Lit étalonnage',x,z,.25,1.55,1.25,.12,edge,.16)
 for dx in [-.65,.65]:
  line('Châssis de test',[(x+dx,z+.47,.24),(x+dx,z+.47,2.43),(x+dx*.7,z+.47,2.65),(x,z+.47,2.65)],.068,edge,8)
  box('Fixation de banc',x+dx,z+.43,.39,.14,.16,.17,metal,.04)
  for dy in [.7,1.45,2.13]:box('Rail de réglage | cran',x+dx,z+.45,dy,.11,.08,.08,brass,.02)
 for dx in [-.52,.52]:box('Liseré de positionnement',x+dx,z-.11,.317,.055,.82,.014,cyan,.01)
 box('Repère inspection',x,z-.76,.19,.5,.035,.12,dark)
 text('Légende','A / 0%d'%(idx+1),x,z-.79,.18,.10,paper)
C=cells
thermal=mt('Cellule thermique | rubans de lumière',(.85,.21,.035),.12,.24,3.3)
impact=mt('Cellule impacts | halo de simulation',(.16,.42,.90),.17,.23,2.4)
for x,n,ink in [(4.2,'IMPACTS',impact),(9.1,'THERMIQUE',thermal)]:
 # A decorative, non-functional scientific display with framed glazing.
 z=40.5
 box('Cellule | socle technique',x,z,.09,4.4,5.0,.18,metal,.12)
 box('Cellule | dalle de présentation',x,z,.19,4.18,4.75,.055,edge,.18)
 box('Cellule | plafond opaque ventilé',x,z,3.26,4.4,5.0,.24,metal,.14)
 box('Cellule | panneau arrière',x,42.92,1.67,4.35,.17,3.17,metal,.12)
 box('Cellule | vitrage frontal étanche',x,38.04,1.78,4.04,.04,2.75,vitrage,.07)
 for sgn in [-1,1]:
  xx=x+sgn*2.08
  box('Cellule | longeron inférieur',xx,z,.41,.19,4.8,.53,metal,.09)
  box('Cellule | longeron supérieur',xx,z,3.05,.20,4.8,.35,metal,.06)
  box('Cellule | vitrage latéral',xx,z,1.76,.04,4.57,2.45,vitrage,.03)
  for zz in [38.12,40.5,42.86]:
   box('Cellule | montant vissé',xx,zz,1.74,.19,.18,2.85,edge,.035)
  line('Cellule | LED d’inspection',[ (xx-sgn*.1,38.13,.53),(xx-sgn*.1,38.13,2.91),(xx-sgn*.1,42.8,2.91)],.03,ink,6)
  box('Cellule | poignée scellée',xx-sgn*.11,37.98,1.49,.12,.11,.28,edge,.04)
 box('Cellule | plinthe de visée',x,38.0,.43,4.26,.17,.53,metal,.08)
 box('Cellule | bandeau avant',x,37.98,3.16,4.35,.23,.49,metal,.1)
 box('Cellule | ligne de lecture',x,37.84,2.98,3.78,.04,.05,ink,.02)
 text('Cellule / cartouche',n,x,37.835,3.18,.27,paper)
 # Decorative monitor and pulse strips on the rear wall; no real-world testing apparatus.
 for j in range(4):
  box('Simulation | panneau de mesure',x-1.42+j*.95,42.8,2.18,.72,.07,.74,dark,.08)
  for k in range(5):box('Simulation | tracé lumineux',x-1.65+j*.95+k*.10,42.745,2.09,.055,.017,.19+.061*((j+k)%4),ink,.01)
 if n=='THERMIQUE':
  for j in range(9):box('Décor thermique | LED ambre',x-1.76+j*.44,42.77,1.08,.061,.04,.97,thermal,.015)
 else:
  for j in range(5):line('Décor impacts | arc holographique',[(x+.92*cos(a*pi/12),41.53+.92*sin(a*pi/12),.55+j*.43) for a in range(13)],.013,impact,5)
C=signs
# High fascia sits behind all equipment, facing arrival.
for x,title,sub,ink in [(-6.5,'NANO  /  CUVERIE','SYNTHÈSE   •   STABILISATION',cyan),(6.5,'ARMURES  /  ESSAIS','TISSAGE   •   CALIBRATION',orange)]:
 box('Enseigne section',x,43.95,2.92,7.95,.12,.88,dark,.085);text('Intitulé section',title,x,43.87,3.00,.44,paper);text('Sous-titre',sub,x,43.86,2.68,.145,ink)
box('Cartouche enseigne entrée',0,33.15,3.93,8.3,.19,.69,metal,.11);text('Nom du bâtiment','AEGIS Z2     /     RECHERCHE + DÉVELOPPEMENT',0,33.03,3.94,.26,paper)
exec(compile((dest/'workbenches.py').read_text(),'workbenches.py','exec'))
# Detached diagnostic head: hidden when the authentic complete NOX leaves the bench.
diag=col('13 · NOX-1 | diagnostic amovible')
for o in list(lab.objects):
 if o.type=='MESH' and o.name.startswith('NOX-1 |'):
  diag.objects.link(o);lab.objects.unlink(o)
assert len(diag.objects)>0, 'Tête de diagnostic absente'
# Rotate the complete building 90 degrees in plan and move it to the lateral plot.
# old coordinates (x,z) -> (z-29.7,34-x) ; clear avenue for |x| <= 3 m.
from mathutils import Matrix
transform=Matrix.Translation(Vector((-29.7,-34,0))) @ Matrix.Rotation(pi/2,4,'Z')
bpy.context.view_layer.update()
for cc in [lab,nano,armor,signs,cells,diag]:
 for o in cc.objects:o.matrix_world=transform@o.matrix_world
# Consolidate into a single optional node; layer order/face materials preserved.
bpy.ops.object.select_all(action='DESELECT')
diagparts=list(diag.objects)
for o in diagparts:o.select_set(True)
bpy.context.view_layer.objects.active=diagparts[0];bpy.ops.object.join();diagparts[0].name='RD_NOX_DIAGNOSTIC'
C=signs
box('Repérage pont',0,20.08,4.61,4.72,.17,.57,metal,.08);text('Marquage pont','02   /   ANNEXE EST',0,19.94,4.62,.29,paper)
exec(compile((dest/'service_hall.py').read_text(),'service_hall.py','exec'))
exec(compile((dest/'goeland.py').read_text(),'goeland.py','exec'))
s19=col('12 · Goéland | transport AEGIS original')
import_goeland(s19,root/'dist/assets/m19-ile/drone.bin.gz',center=(-9.05,48.4))
# Merge repeated physical details by area+material for GLB/mobile, keep 3 distinct
# tank stations and armor collections identifiable in source labels/material batches.
for cc in [bridge,cave,lab,nano,armor,signs,cells,hall,bay,s19]:
 for o in list(cc.objects):
  if o.type=='FONT':
   bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH')
 groups={}
 for o in list(cc.objects):
  if o.type=='MESH':
   if len(o.data.materials)==0:o.data.materials.append(metal)
   groups.setdefault(tuple(m.name for m in o.data.materials),[]).append(o)
 for mm,grp in groups.items():
  if len(grp)>1:
   bpy.ops.object.select_all(action='DESELECT')
   for o in grp:o.select_set(True)
   bpy.context.view_layer.objects.active=grp[0];bpy.ops.object.join()
  grp[0].name=cc.name[:2]+' | '+(mm[0] if mm else 'Matière neutre')
# Original tileable PBR maps. Three.js consumes the exact same baked pixels
# as Blender; no external texture services, licensed downloads or network runtime.
import numpy as np
N=512
yp,xp=np.mgrid[0:N,0:N]/N
rr=np.random.default_rng(815)
def filt(sx,sy):
 arr=rr.standard_normal((N,N));kx=np.fft.fftfreq(N)[None,:];ky=np.fft.fftfreq(N)[:,None]
 out=np.fft.ifft2(np.fft.fft2(arr)*np.exp(-2*np.pi**2*(sx*sx*kx*kx+sy*sy*ky*ky))).real
 return (out-out.mean())/(out.std()+1.e-6)
def tex(name,pix,raw=False):
 im=bpy.data.images.new(name,N,N,alpha=False);im.colorspace_settings.name='Non-Color' if raw else 'sRGB'
 rgba=np.ones((N,N,4),dtype='float32');rgba[:,:,:3]=np.clip(pix,0,1);im.pixels.foreach_set(rgba.ravel());im.pack();return im
def texset(name,base,h,vals):
 dy=(np.roll(h,-1,0)-np.roll(h,1,0))*2;dx=(np.roll(h,-1,1)-np.roll(h,1,1))*2
 v=np.stack((-dx,-dy,np.ones_like(h)),axis=2);v=v/np.linalg.norm(v,axis=2)[:,:,None]
 return (tex(name+' | albédo',vals[:,:,None]*np.array(base)[None,None,:]),tex(name+' | normales',v*.5+.5,True))
broad=filt(12,5);mid=filt(4,.9);fine=filt(.55,.45);phase=2*np.pi*(xp*2+yp*11)+filt(9,8)*1.45
ridges=(1-np.abs(np.sin(phase)))**5
rockmap=texset('Schiste brun-beige | veine minérale',(.370,.309,.268),.11*mid+.035*fine+.27*ridges,np.clip(.88+.25*broad+.10*mid+.025*fine+.12*ridges,.40,1.30))
# Unique slab field: seams, slight laitance and accumulated graphite under equipment.
xx=-16+xp*32;zz=19+yp*42
dist_x=np.abs((xx+15+2.5)%5-2.5);dist_z=np.abs((zz-20+2)%4-2)
seam=np.exp(-(np.minimum(dist_x,dist_z)/.061)**2)
shade=.15*np.exp(-((np.abs(xx)-3.5)/.43)**2)+.18*np.exp(-((xx+8.1)/1.2)**2)*(zz>26.7)*(zz<38.6)
grain=filt(.55,.65);cloud=filt(11,7);swirls=filt(4,17);slab=(np.sin(np.floor((xx+15)/5)*9+np.floor((zz-20)/4)*1.7)+1)*.025
base=np.clip(.92+.09*cloud+.045*swirls+.025*grain+slab-.31*seam-shade,.46,1.12)
cementmap=texset('Béton gris | joints & usure des allées',(.245,.264,.272),.008*grain+.015*swirls-.10*seam,base)
def applymap(m,im):
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');t=n.new('ShaderNodeTexImage');t.image=im[0];l.new(t.outputs['Color'],p.inputs['Base Color']);t=n.new('ShaderNodeTexImage');t.image=im[1];bump=n.new('ShaderNodeNormalMap');bump.inputs['Strength'].default_value=.73;l.new(t.outputs['Color'],bump.inputs['Color']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
for m in rocks+shale:applymap(m,rockmap)
applymap(floor,cementmap)
for cc in [bridge,cave,lab,nano,armor,signs,cells,hall,bay,s19]:
 for o in cc.objects:
  if o.type!='MESH':continue
  if not any(m in rocks+shale+[floor] for m in o.data.materials):continue
  me=o.data;uv=me.uv_layers.new(name='Surface_Metres')
  for f in me.polygons:
   axis=max(range(3),key=lambda j:abs(f.normal[j]));a,b=((1,2),(0,2),(0,1))[axis]
   for li in f.loop_indices:
    pos=o.matrix_world@me.vertices[me.loops[li].vertex_index].co;uv.data[li].uv=((pos.x+16)/32,(-pos.y-19)/42) if o.data.materials[f.material_index]==floor else (pos[a]/4.8,pos[b]/2.6)
# Lighting, render cameras (not included as glTF lamps; runtime supplies local lighting).
def aim(o,to):o.rotation_euler=(Vector(cv(*to))-o.location).to_track_quat('-Z','Y').to_euler()
def source(n,pos,target,power,size,rgb):
 data=bpy.data.lights.new(n,'AREA');data.energy=power;data.shape='DISK';data.size=size;data.color=rgb;o=bpy.data.objects.new(n,data);render.objects.link(o);o.location=cv(*pos);aim(o,target)
def camera(n,pos,to,lens):
 d=bpy.data.cameras.new(n);d.lens=lens;d.clip_end=160;o=bpy.data.objects.new(n,d);render.objects.link(o);o.location=cv(*pos);aim(o,to);return o
def labpos(x,z,y):return (z-29.7,34-x,y)
def labsrc(n,pos,to,*rest):source(n,labpos(*pos),labpos(*to),*rest)
for x in [-8,-2,4,9]:
 labsrc('Lumière laboratoire',(x,38.4,3.57),(x,40.6,1.2),410,1.65,(.94,.97,1))
labsrc('Retour cuverie',(-7,42.3,3.1),(-6,40.3,1),250,2,(.30,.73,.85));labsrc('Spill armures',(6,42.4,3.2),(6,40,1.2),240,2.3,(.38,.55,.95))
for z in [4,13,22,28,34,41]:source('Indirect de la voûte',(-4.4,z,6),(0,z+2,0),350,2.3,(.76,.83,.94))
labsrc('Impact ambiance',(4.2,40.0,2.8),(4.2,40.5,1.1),165,2,(.35,.60,1));labsrc('Thermique ambiance',(9.1,40.2,2.8),(9.1,40.5,.9),210,2,(1,.35,.08))
source('Sas / éclairage contrôle',(0,1.05,3.1),(0,2.4,1.4),240,2,(.68,.81,.94));source('Sas / intérieur',(0,5,3.5),(0,7.6,1.6),270,2,(.71,.86,1))
source('WASH / galerie',(-4.3,25,5.6),(2.3,34,1),620,2.1,(1,.91,.77));source('Façade',(-4,36,6.5),(6,36,2),780,2.2,(.82,.91,1))
cams=[camera('01 / Franchissement',(-.75,.05,1.7),(0,2.4,1.76),20),camera('02 / Grotte',(-7,21.5,3.8),(2.8,38.5,2.05),23),camera('03 / Cuves',labpos(-6.0,34.43,1.73),labpos(-9,37.9,1.35),23),camera('04 / Test armure',labpos(6.65,34.13,1.85),labpos(6.65,39.05,1.66),17),camera('05 / Paillasse nano',labpos(-10.55,33.85,1.95),labpos(-9.93,35.55,1.19),30),camera('06 / Vue intérieure',labpos(10.3,34.3,2.05),labpos(-6.3,39.5,1.75),21)]
for z in [24.5,31.0,37.5,44.0]:
 for sg in [-1,1]:source('Bain blanc | plafond',(sg*3,z,5.25),(sg*6,z+1,.6),650,1.75,(.95,.98,1))
for lx in [-9.5,-1,7.8]:
 source('Lumière indirecte chaude / coupe de roche',(lx,30,6.6),(lx*1.14,31,11.8),490,1.1,(1.0,.81,.62))
source('Baie Goéland / éclairage blanc',(-6.3,46.4,5.6),(-9.05,48.4,1.30),1700,2.1,(.86,.94,1))
source('Fond / seuil industriel',(-4.3,52.4,7.1),(-7,55,2.7),1170,2.7,(.88,.94,1))
for z in [22,31.6,41.2]:
 source('Rasant latéral roche',(-12.2,z,4.1),(-14.8,z+1,7.9),580,1.5,(1,.85,.66))
for z in [23,32,41]:
 source('Liseré indirect AEGIS',(2.85,z,.16),(3.48,z,.6),14,.6,(1,.037,.20))
cams.extend([camera('07 / Axe du programme',(0,19.65,2.1),(0,39.2,2.2),18),camera('08 / Distribution',(-3.9,24.5,1.72),(-8.6,32,1.83),24),camera('09 / Hangar',(-1.6,42.6,2.65),(-7.9,50.2,2.05),20),camera('10 / Trois métiers',labpos(-7.5,33.66,1.76),labpos(1.0,35.7,1.12),22)])
s.camera=cams[6];s.cycles.samples=128;bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'AEGIS_RD.blend'),compress=True)
bpy.ops.object.select_all(action='DESELECT')
for cc in [bridge,cave,lab,nano,armor,signs,cells,doors,hall,bay,s19,diag]:
 for o in cc.objects:o.select_set(True)
# The master keeps the two service collections independently editable. For the
# runtime only, weld per-material batches across adjacent static service bays.
groups={}
for cc in [hall,bay,bridge,cave,lab,signs,cells]:
 for o in cc.objects:
  if o.type=='MESH':
   if len(o.data.materials)==0:o.data.materials.append(metal)
   groups.setdefault(tuple(m.name for m in o.data.materials),[]).append(o)
for grp in groups.values():
 if len(grp)<2:continue
 bpy.ops.object.select_all(action='DESELECT')
 for o in grp:o.select_set(True)
 bpy.context.view_layer.objects.active=grp[0];bpy.ops.object.join()
bpy.ops.object.select_all(action='DESELECT')
for cc in [bridge,cave,lab,nano,armor,signs,cells,doors,hall,bay,s19,diag]:
 for o in cc.objects:o.select_set(True)
raw=media/'AEGIS_RD.glb';bpy.ops.export_scene.gltf(filepath=str(raw),export_format='GLB',use_selection=True,export_yup=True,export_texcoords=True,export_normals=True,export_animations=False,export_cameras=False)
b=raw.read_bytes();p=root/'dist/assets/aegis-rd/aile-rd.glb.gz';p.write_bytes(gzip.compress(b,compresslevel=9,mtime=0));print('RD_MODEL_BYTES',len(b),p.stat().st_size,flush=True)
if '--preview' in sys.argv or '--entry' in sys.argv:
 for i,(name,cam) in enumerate(zip(['passerelle','grotte','cuves','armures','paillasse','interieur'],cams)):
  if '--entry' in sys.argv and i>1:continue
  s.camera=cam;s.render.filepath=str(media/('blender-'+name+'.png'));bpy.ops.render.render(write_still=True)
