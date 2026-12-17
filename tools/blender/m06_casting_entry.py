"""Interior face of the gate and first casting station; game units are metres."""
import bpy, math, sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'walkSlab':(.31,.33,.33),'wornFloor':(.35,.34,.33),'seal':(.12,.13,.14),'plate':(.23,.24,.25),'oxidised':(.23,.19,.16),'steel':(.36,.39,.39),'grid':(.20,.23,.23),'servicePaint':(.58,.42,.18),'soot':(.09,.08,.08),'rust':(.25,.18,.13),'entryLight':(.64,.74,.72)}
mats={}
for k,c in colors.items():
 m=bpy.data.materials.new(k);m.diffuse_color=(*c,1);mats[k]=m
def W(x,y,z):return (x,-z,y)
def make(n,m,vs,fs,b=0):
 data=bpy.data.meshes.new(n);data.from_pydata([W(*v) for v in vs],[],fs);data.update()
 ob=bpy.data.objects.new(n,data);bpy.context.collection.objects.link(ob);ob.data.materials.append(mats[m])
 if b:
  mod=ob.modifiers.new('Chanfrein','BEVEL');mod.width=b;mod.segments=1
  mod=ob.modifiers.new('Normales pondérées','WEIGHTED_NORMAL');mod.keep_sharp=True
 return ob
def box(n,m,x,y,z,w,h,d,b=.016):
 a=w/2;e=h/2;c=d/2
 vs=[(x+i*a,y+j*e,z+k*c) for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
 return make(n,m,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],b)
def rect(n,m,x,y,z,w,d):
 a=w/2;c=d/2
 return make(n,m,[(x-a,y,z-c),(x-a,y,z+c),(x+a,y,z+c),(x+a,y,z-c)],[(0,1,2,3)])
def rod(n,m,a,b,r=.04,count=8):
 A,B=Vector(a),Vector(b); axis=(B-A).normalized()
 u=axis.cross(Vector((0,1,0)))
 if u.length<.05:u=axis.cross(Vector((1,0,0)))
 u.normalize();v=axis.cross(u)
 vs=[list(C+r*(u*cos(2*pi*k/count)+v*sin(2*pi*k/count))) for C in (A,B) for k in range(count)]
 fs=[(k,(k+1)%count,(k+1)%count+count,k+count) for k in range(count)]
 fs.extend([tuple(range(count-1,-1,-1)),tuple(range(count,count*2))])
 return make(n,m,vs,fs)
# Jointed slab field meets the existing outer V97 strip at 65.09 exactly.
rows=[51.32,54.1,56.35,58.98,61.55,63.31,65.09]
for i,(a,b) in enumerate(zip(rows,rows[1:])):
 xs=[-3.78,-1.47,.72,3.83] if i%2==0 else [-3.78,-.31,1.63,3.83]
 for j,(u,v) in enumerate(zip(xs,xs[1:])):
  y=.019 if i==len(rows)-2 else .018
  rect('Dalle de passage grise','wornFloor' if (i+j*2)%4==2 else 'walkSlab',(u+v)/2,y,(b+a)/2,v-u-.028,b-a-.026)
  if j>0:rect('Joint de retrait décalé','seal',u,.021,(b+a)/2,.018,b-a-.035)
 rect('Joint transversal repris','seal',.025,.021,a,7.58,.017)
rect('Seuil brossé au ras du sol','steel',0,.024,64.974,5.92,.17)
for z in [64.916,65.042]:rect('Rainure de dilatation','seal',0,.026,z,5.80,.014)
for s in (-1,1):
 x=3.33*s
 rect('Cadre de caniveau','seal',x,.023,61.70,.47,5.26)
 rect('Peigne de drainage','grid',x,.025,61.70,.393,5.17)
 for j in range(24):rect('Fente de grille transversale','soot',x,.026,59.24+j*.213,.36,.026)
 for j in range(4):rect('Séparateur de cassette','steel',x,.027,59.49+j*1.43,.422,.052)
 for i,(z,lenz) in enumerate([(54.07,.59),(56.48,1.02),(57.78,.40),(60.09,1.07),(62.41,.63)]):
  rect('Marquage usé de la zone de manutention','servicePaint',s*2.83,.023,z,.075 if i!=3 else .055,lenz)
 # All new above-floor pieces along the front wall stay behind the gate
 # leaf plane, and entirely outboard of the six-metre aperture.
 x=s*3.58
 for yy,h in [(.38,.66),(1.44,1.31),(3.00,1.72),(4.89,1.97)]:
  box('Habillage intérieur démontable de jambage','oxidised' if h<1.6 else 'plate',x,yy,65.779,.61,h,.102,.016)
 for yy in (.16,.65,1.98,3.92,5.75):
  box('Patte d’appui de jambage','steel',x,yy,65.696,.619,.076,.094)
  for u in (-.198,.195):rod('Tête d’ancrage du jambage','soot',(x+u,yy,65.617),(x+u,yy,65.662),.025,count=6)
 box('Protection basse renforcée','plate',x,.30,65.639,.66,.55,.16,.022)
 box('Socle de protection fixé au dallage','steel',x,.053,65.54,.70,.075,.29)
 # Local electrical distribution mounted on the existing wall, not free-standing.
 xx=s*5.12
 box('Platine murale de dérivation','steel',xx,1.74,65.81,.69,.74,.062)
 box('Boîtier atelier en tôle','plate',xx,1.75,65.679,.51,.60,.213,.035)
 box('Capot d’accès vissé','oxidised',xx,1.74,65.549,.44,.505,.042)
 box('Indication tension protégée','grid',xx,1.88,65.522,.13,.065,.037)
 for side in (-1,1):box('Fixation de coffret','steel',xx+side*.185,1.55,65.526,.031,.034,.044)
 for off in (-.105,.104):
  xoff=xx+off
  rod('Tube vertical mural','oxidised',(xoff,2.0,65.692),(xoff,5.45,65.692),.042)
  rod('Crochet de dérivation','steel',(xoff,5.45,65.692),(xoff-s*.28,5.71,65.692),.041)
  rod('Tube de dérivation','oxidised',(xoff-s*.28,5.71,65.692),(s*3.83,5.71,65.692),.041)
  for y in (2.31,3.38,4.78):box('Collier scellé','steel',xoff,y,65.722,.135,.048,.119)
 lx=s*4.29
 box('Support boulonné de luminaire','steel',lx,4.365,65.807,.79,.41,.094)
 box('Luminaire mural blindé','oxidised',lx,4.368,65.634,.735,.32,.256,.027)
 box('Diffuseur de luminaire','entryLight',lx,4.354,65.479,.594,.137,.060,.019)
 for j in range(5):box('Grille de protection du diffuseur','steel',lx-.259+j*.128,4.35,65.439,.028,.204,.043,.005)
# Header is above the existing 6 m opening, on the inside wall only.
for y,m in [(6.303,'oxidised'),(6.492,'steel')]:
 box('Retour de linteau au-dessus de la grille',m,0,y,65.751,7.319,.144,.146,.012)
for x in (-2.85,-1.46,0,1.47,2.85):
 box('Éclisse de linteau','plate',x,6.389,65.636,.094,.334,.11,.013)
# Two existing rack slots at z50, with real cavities and handles.
def ring(n,m,x,y,z,w,d):
 # The same sealed channel is shaded through geometry rather than a black decal.
 corners=[(-1,-1),(1,-1),(1,1),(-1,1)]
 p=[(.45,.926,.924),(.87,1,1),(1.046,.978,.978),(1.046,.73,.68),(.682,.62,.56),(.657,.54,.49)]
 vs=[(x+u*w*.5*a,yy,z+v*d*.5*b) for yy,a,b in p for u,v in corners]
 fs=[]
 for j in range(len(p)-1):
  for k in range(4):fs.append((j*4+k,j*4+(k+1)%4,(j+1)*4+(k+1)%4,(j+1)*4+k))
 fs.extend([(3,2,1,0),(20,21,22,23)])
 # Contour starts bottom at clockwise viewing from above in game X/Z plane.
 return make(n,m,vs,[tuple(reversed(f)) for f in fs],.024)
for rack in (-4,8):
 for dx in (-1.88,-.02,1.79):
  x=rack+dx;z=50
  box('Semelle du moule','steel',x,.13,z,1.66,.25,2.24,.035)
  box('Support du moule en acier oxydé','oxidised',x,.406,z,1.575,.297,1.98,.037)
  ring('Moule de coulée à cavité','plate',x,0,z,1.70,2.12)
  box('Fond réfractaire du moule','soot',x,.662,z,.90,.021,1.04,.01)
  for s in (-1,1):
   box('Oreille de prise du moule','steel',x,.79,z+s*1.025,.413,.18,.138,.025)
   box('Traverse de manutention du moule','oxidised',x,.546,z+s*1.003,1.52,.118,.089)
   for xx in (x-.543,x+.543):
    box('Gousset de moule','oxidised',xx,.50,z+s*.893,.128,.26,.15,.014)
args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.save_as_mainfile(filepath=args[0],compress=True)
bpy.ops.export_scene.gltf(filepath=args[1],export_format='GLB',export_apply=True)
