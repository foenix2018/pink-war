"""AEGIS | station d'inspection, outils et valise de service, géométrie originale.
Blender : blender -b -P build-workshop.py -- [dossier]
Les coordonnées de dessin sont celles du jeu (X droite, Y haut, Z avant).
Le .blend est en mètres et les collections gardent leurs pièces éditables.
Aucune physique, câblage actif, arme, ressource réseau ou texture.
"""
import bpy,bmesh,sys,math,base64,json,struct
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv and len(sys.argv)>sys.argv.index('--')+1 else Path(__file__).parent
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
palette={
 'boot':('Elastomère de protection','252c31'), 'rim':('Joint élastomère','38454a'),
 'shell':('Composite vert cendré','65756c'), 'lip':('Rebord ardoise','879898'),
 'alu':('Aluminium satiné','b9c9c7'), 'tool':('Acier bleui','748889'),
 'paper':('Marquage ivoire','d5d9bb'), 'plate':('Émail tabac','bc804b'),
 'red':('Gaine rouge brique','a65a50'), 'blue':('Gaine bleu pétrole','4a888f'),
 'glass':('Verre fumé','1e353a'), 'phos':('Trace cyan','8ce3cf'), 'signal':('Voyant ambre','e6b56c')}
def lin(x):x=int(x,16)/255;return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
mats={}
for k,(name,code) in palette.items():
 c=[lin(code[i:i+2]) for i in [0,2,4]]
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=.55 if k in ['alu','tool','lip'] else .1;p.inputs['Roughness'].default_value=.38 if k in ['alu','glass'] else .63
 if k=='phos':p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=.35
 mats[k]=m
cols={}; model=None
def role(s):
 global model
 model=s;c=bpy.data.collections.new('AEGIS | '+s);sc.collection.children.link(c);cols[s]=c
def mesh(name,vs,fs,k,detail=False):
 # Blender Z-up to game Y-up proper rotation, no negative scale
 vs=[(p[0],-p[2],p[1]) for p in vs]
 g=bpy.data.meshes.new(name);g.from_pydata(vs,[],fs);g.update()
 o=bpy.data.objects.new(name,g);cols[model].objects.link(o);o.data.materials.append(mats[k]);o['palette']=k;o['low_omit']=detail
 bm=bmesh.new();bm.from_mesh(g);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(g);bm.free();g.update()
 return o
def perimeter(w,d,cut):
 x=w*.5;s=d*.5;c=min(cut,x*.9,s*.9)
 return [(-x+c,-s),(x-c,-s),(x,-s+c),(x,s-c),(x-c,s),(-x+c,s),(-x,s-c),(-x,-s+c)]
def loops(name,rings,k,detail=False):
 n=len(rings[0]);rr=len(rings);vs=sum(rings,[])
 fs=[tuple(reversed(range(n))),tuple(range((rr-1)*n,rr*n))]
 for j in range(rr-1):
  a=j*n;b=a+n
  for i in range(n):q=(i+1)%n;fs.append((a+i,a+q,b+q,b+i))
 return mesh(name,vs,fs,k,detail)
def hull(name,x,z,layers,k,detail=False):return loops(name,[[(x+dx,y,z+dz) for dx,dz in perimeter(w,d,c)] for y,w,d,c in layers],k,detail)
def slab(name,x,y,z,w,h,d,c,k,detail=False):return hull(name,x,z,[(y,w,d,c),(y+h,w,d,c)],k,detail)
def face(name,x,z,poly,depth,k,detail=False):
 # silhouette in XY extruded along viewing axis: genuine open contours and re-entrant lips
 return loops(name,[[(x+a,y,z+t) for a,y in poly] for t in [-depth/2,depth/2]],k,detail)
def frontPanel(name,x,y,z,w,h,depth,c,k,detail=False):
 return face(name,x,z,[(a,y+b) for a,b in perimeter(w,h,c)],depth,k,detail)
def disc(name,x,y,z,r,depth,k,sides=12,axis='z',detail=False):
 pts=[(r*cos(2*pi*i/sides),r*sin(2*pi*i/sides)) for i in range(sides)]
 return loops(name,[[(x+a,y+b,z+t) if axis=='z' else (x+a,y+t,z+b) for a,b in pts] for t in [-depth/2,depth/2]],k,detail)
def path(name,points,r,k,n=6,detail=False):
 ring=[];old=None
 for i,p in enumerate(points):
  t=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(i-1,0)])).normalized()
  ref=Vector((0,1,0)) if old is None else old
  if abs(t.dot(ref))>.94:ref=Vector((1,0,0))
  v=(ref-t*ref.dot(t)).normalized();u=t.cross(v).normalized();old=v
  ring.append([tuple(Vector(p)+r*(cos(a*2*pi/n)*v+sin(a*2*pi/n)*u)) for a in range(n)])
 return loops(name,ring,k,detail)
def lay(name,poly,y,h,k,x=0,z=0,ang=0,detail=False):
 return loops(name,[[(x+u*cos(ang)-v*sin(ang),Y,z+u*sin(ang)+v*cos(ang)) for u,v in poly] for Y in [y,y+h]],k,detail)
role('case')
# Service valise: low silhouette, stepped split line and guards, two over-centre catches,
# fixed recessed bow handle with a fully open centre; all elements inside the hull envelope.
hull('Coque moulée | talon et épaulement',0,0,[(0,.625,.375,.047),(.032,.657,.399,.057),(.175,.675,.408,.056),(.190,.675,.408,.056)],'shell')
hull('Joint comprimé | lèvre de fermeture',0,0,[(.185,.681,.418,.058),(.198,.682,.419,.058),(.204,.674,.412,.055)],'boot')
hull('Coiffe | décrochement du couvercle',0,0,[(.204,.674,.411,.052),(.245,.658,.396,.052),(.263,.630,.373,.046)],'shell')
for s in [-1,1]:
 for t in [-1,1]:
  # Molded opposing channels create corner feet rather than four cubes.
  x=s*.276;z=t*.145
  hull('Patin de coin | flanc nervuré',x,z,[(.002,.097,.100,.021),(.028,.110,.113,.025),(.110,.103,.109,.022),(.185,.080,.091,.020)],'rim',True)
 for x in [s*.210]:
  face('Grenouillère | bride articulée',x,.207,[(-.031,.216),(.031,.216),(.033,.183),(.027,.142),(.020,.137),(-.020,.137),(-.027,.142),(-.032,.178)],.021,'alu')
  frontPanel('Grenouillère | languette',x,.176,.220,.041,.046,.006,.007,'boot',True)
  face('Charnière arrière | charnon',x,-.207,[(-.037,.214),(.036,.214),(.036,.183),(.026,.174),(-.025,.174),(-.037,.185)],.015,'tool',True)
 # low ribs on lid, extending almost to bevel
 slab('Nervure du couvercle',s*.224,.262,-.008,.034,.011,.293,.012,'lip',True)
# front handle in one yoke extrusion, cut-out open on its top, hinges seated on face.
poly=[(-.113,.171),(-.082,.171),(-.080,.131),(-.067,.120),(.067,.120),(.080,.131),(.082,.171),(.113,.171),(.113,.121),(.087,.093),(-.087,.093),(-.113,.121)]
face('Poignée de portage | anse évidée',0,.218,poly,.040,'boot')
frontPanel('Bague de poignée | prise texturée',0,.106,.236,.127,.025,.004,.006,'rim',True)
slab('Cartouche de suivi | champ sérigraphié',-.108,.263,.056,.139,.002,.058,.007,'paper')
for i,w in enumerate([.067,.041,.078]):
 slab('Cartouche | barrette de lot',-.120,.265,.042+i*.011,w,.001,.005,.0015,'tool',True)
role('instrument')
# Compact electronics scanner, cable soles and sloped display fascia aimed at operator.
hull('Béquille basse du contrôleur',0,-.013,[(0,.365,.198,.026),(.018,.385,.206,.029),(.037,.365,.180,.027)],'boot')
# Main casing slopes only the front deck; scarfed top corners read from doorway.
loops('Capot en fonte | profil incliné',[
 [(a,.023,-.010+b) for a,b in perimeter(.399,.211,.028)],
 [(a,.069,-.010+b) for a,b in perimeter(.405,.213,.029)],
 [(a,.211,-.041+b) for a,b in perimeter(.387,.157,.028)],
 [(a,.225,-.041+b) for a,b in perimeter(.365,.144,.024)]],'shell')
# Sloped front-face mapping, face at approx z=.103 - .38*(y-.055)
def screen(name,x,y,w,h,d,offset,k,c=.004,detail=False):
 def plane(a,b,t):return (x+a,y+b,.108-.387*(y+b-.052)+offset+t)
 return loops(name,[[plane(a,b,t) for a,b in perimeter(w,h,c)] for t in [0,d]],k,detail)
screen('Joint périphérique écran',-.058,.142,.220,.111,.005,.001,'boot',.009)
screen('Lecture verre encastré',-.058,.143,.198,.088,.002,.006,'glass',.006)
# trace is an actual filled vector path on the inclined panel, no bitmap
pts=[(-.143,.144),(-.111,.144),(-.103,.153),(-.092,.131),(-.077,.169),(-.065,.117),(-.054,.151),(-.044,.143),(-.029,.146),(-.014,.144),(.022,.144)]
path('Trace instantanée | lecture simulée',[(x,y,.108-.387*(y-.052)+.011) for x,y in pts],.0018,'phos',4)
for i in range(3):screen('Mémoire écran | graduations',-.130+i*.024,.111,.013,.002,.001,.010,'blue',.0005,True)
disc('Sélecteur encastré | enjoliveur',.115,.137,.077,.037,.015,'boot',12)
disc('Sélecteur | molette crénelée',.115,.137,.093,.028,.022,'alu',12)
frontPanel('Index de réglage',.115,.147,.105,.004,.013,.003,.001,'boot')
for i,k in enumerate(['signal','paper','blue']):
 screen('Touches de sélection | butée',.067+i*.042,.082,.030,.018,.006,.004,k,.005)
for i in range(6):
 # dark lateral recessed slots along top exhaust land, far cheaper than alpha textures
 slab('Évents de mesure',.062+i*.019,.225,-.036,.008,.0018,.062,.002,'rim',True)
for x in [-.10,-.04,.02]:
 disc('Douilles de test en façade',x,.056,.107,.012,.008,'tool',8,detail=True)
 disc('Logement isolant',x,.056,.112,.006,.003,'boot',8,detail=True)
# Thin service tools with visibly different silhouettes (not a row of rods).
def spanner(name,x,y,z,L,ang=0):
 # Offset open jaw each end, shouldered shank. Authored polygon, not an overlapping ring.
 pts=[(-.102,.021),(-.084,.033),(-.063,.030),(-.043,.012),(.053,.010),(.065,.023),(.083,.027),(.096,.018),(.081,.012),(.079,-.002),(.090,-.013),(.104,-.010),(.097,-.026),(.082,-.030),(.063,-.021),(.051,-.009),(-.042,-.010),(-.056,-.024),(-.080,-.029),(-.101,-.017),(-.084,-.014),(-.072,-.002),(-.079,.012),(-.099,.010)]
 s=L/.206
 return lay(name,[(a*s,b*s) for a,b in pts],y,.009*s,'alu',x,z,ang)
def pliers(x,y,z,ang=0):
 def shape(name,p,y,h,col):return lay(name,p,y,h,col,x,z,ang)
 for sign in [-1,1]:
  def s(p):return [(a,sign*b) for a,b in p]
  shape('Pince | branche chrome traversante',s([(-.098,.023),(-.041,.016),(-.011,-.006),(.016,-.010),(.077,-.003),(.096,-.001),(.089,-.007),(.030,-.022),(.006,-.022),(-.010,-.014),(-.044,.003),(-.101,.012)]),y+(.004 if sign>0 else 0),.010,'tool')
  shape('Pince | gaine à garde',s([(-.110,.017),(-.109,.026),(-.105,.031),(-.075,.029),(-.048,.022),(-.033,.017),(-.027,.023),(-.024,.016),(-.031,.006),(-.044,.002),(-.074,.013),(-.102,.014)]),y+.002,.014,'blue')
 disc('Pince | pivot affleurant',x,y+.016,z,.012,.007,'alu',10,'y')
def driver(x,y,z,k):
 path('Tournevis | soie hexagonale',[(x-.111,y+.010,z),(x+.044,y+.010,z)],.0045,'alu',6)
 path('Tournevis | manchon sculpté',[(x+.010,y+.010,z),(x+.018,y+.010,z),(x+.040,y+.010,z),(x+.087,y+.010,z)],.011,k,7)
 disc('Tournevis | embout pivotant',x+.087,y+.010,z,.010,.018,'boot',8,'y',True)
role('handTray')
hull('Plateau antistatique | base emboutie',0,0,[(0,.466,.224,.022),(.008,.484,.237,.025),(.011,.483,.236,.024)],'tool')
slab('Insert fibre | fond',0,.011,0,.454,.004,.208,.016,'boot')
# Two low stamped rails protect catches (not a box full of spill-over geometry)
for s in [-1,1]:slab('Plateau | retour plié',0,.011,s*.109,.448,.009,.010,.003,'lip')
spanner('Clé plate forgée à fourches décalées',-.109,.016,-.044,.194,-.10)
pliers(-.104,.016,.047,.05)
driver(.132,.017,-.044,'red');driver(.132,.017,.041,'blue')
role('toolStand')
# Socketed, portable vertical instrument stand, feet remain wholly on worktop.
hull('Support mobile | patin et piètement',0,0,[(0,.420,.150,.020),(.019,.426,.160,.024),(.032,.395,.139,.017)],'boot')
face('Support mobile | dosseret replié',0,-.045,[(-.199,.027),(.199,.027),(.199,.288),(.176,.319),(-.178,.319),(-.199,.287)],.018,'shell')
frontPanel('Support mobile | rail de serrage',0,.214,-.017,.385,.026,.043,.005,'tool')
for x in [-.14,-.045,.055,.145]:
 # hooked saddles actually carry their items, rather than distant ghost tools
 path('Support mobile | crochet double',[(x-.018,.219,-.024),(x-.018,.218,.001),(x-.013,.228,.008),(x+.013,.228,.008),(x+.018,.218,.001),(x+.018,.218,-.024)],.0035,'alu',5)
# vertical fork profiles rest on hook
for x,sz in [(-.140,1.),(-.046,.82)]:
 poly=[(-.009,.070),(.008,.066),(.013,.079),(.012,.205),(.026,.217),(.031,.236),(.018,.257),(.014,.238),(.004,.228),(-.008,.234),(-.013,.248),(-.006,.264),(-.024,.251),(-.028,.229),(-.019,.211),(-.008,.203)]
 face('Clé en attente | fourche ouverte',x,-.008,[(a*sz,.219+(b-.219)*sz) for a,b in poly],.009,'alu')
for x,k in [(.053,'red'),(.146,'blue')]:
 path('Sonde rangée | point de touche',[(x,.082,-.008),(x,.192,-.008)],.004,'tool',6)
 frontPanel('Sonde rangée | prise isolée',x,.216,-.008,.022,.103,.015,.006,k)
frontPanel('Étiquette service | onglet',0,.290,-.032,.154,.018,.006,.003,'paper')
# Draw-ready batches (positions rounded to .1 mm, normals SNORM8, face palette).
# Repeated geometry is indexed across shared vertices with the same normal/color.
def lpt(v):
 return (v[0],v[2],-v[1])
pack=lambda arr:base64.b64encode(arr).decode('ascii')
data={};bounds={}
for r,c in cols.items():
 verts=[];idx=[];trim=[];ranges=[];mapped={};aabb=[[1e9]*3,[-1e9]*3]
 objects=sorted(c.objects,key=lambda o:o.name);caseDims=[.682,.273,.466]
 for o in objects:
  start=len(idx);g=o.data;g.calc_loop_triangles();co=list(palette).index(o['palette'])
  for f in g.loop_triangles:
   normal=lpt(f.normal)
   if Vector(normal).length_squared<.1:continue
   tri=[]
   # Rendering units: case normalized to 1x1x1 after measuring envelope. Other components use SI.
   for i in f.vertices:
    p=lpt(g.vertices[i].co)
    record=tuple(round(q*1e4) for q in p)+tuple(max(-127,min(127,round(v*127))) for v in normal)+(co,)
    j=mapped.get(record)
    if j is None:j=len(verts);mapped[record]=j;verts.append(record)
    tri.append(j)
    for k in range(3):aabb[0][k]=min(p[k],aabb[0][k]);aabb[1][k]=max(p[k],aabb[1][k])
   idx+=tri
   if not o['low_omit']:trim+=tri
  if not o['low_omit'] and len(idx)>start:
   if ranges and sum(ranges[-1])==start:ranges[-1][1]+=len(idx)-start
   else:ranges.append([start,len(idx)-start])
 bounds[r]=[[round(x,5) for x in v] for v in aabb]
 vbytes=b''.join(struct.pack('<hhhbbbB',*v) for v in verts)
 ibytes=lambda arr:b''.join(struct.pack('<H',i) for i in arr)
 data[r]={'v':pack(vbytes),'i':pack(ibytes(idx)),'l':ranges if len(idx)!=len(trim) else None, 'b':bounds[r], 'triangles':len(idx)//3,'compact':len(trim)//3,'vertices':len(verts)}
params=json.dumps({k:{z:v for z,v in d.items() if z not in ['v','i','l']}for k,d in data.items()},indent=2)
(out/'workshop-metrics.json').write_text(params)
source="""// Generated from authored editable Blender meshes. No imports, WebGL allocation, texture or IO at import.
// Dispose returned geometries/material once; pass the same geometry to every instance.
const D="""+json.dumps(data,separators=(',',':'))+";\nconst C="+json.dumps([int(v[1],16) for v in palette.values()])+""";
export const WORKSHOP_TOOL_ROLES=Object.freeze(Object.keys(D));
export function createWorkshopMaterial(T){return new T.MeshStandardMaterial({name:'AEGIS / atelier — surfaces peintes',vertexColors:true,metalness:.24,roughness:.62});}
function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
export function createWorkshopGeometry(T,role,{low=false}={}){
 const a=D[role];if(!a)throw new Error('Rôle d’atelier inconnu : '+role);
 const raw=bytes(a.v),v=new DataView(raw.buffer),n=a.vertices;
 const pos=new Float32Array(n*3),nor=new Int8Array(n*3),col=new Uint8Array(n*3);
 const colors=C.map(hex=>{const c=new T.Color(hex);return [c.r,c.g,c.b].map(x=>Math.max(0,Math.min(255,Math.round(255*x))));});
 const size=a.b[1].map((x,i)=>x-a.b[0][i]),mid=a.b[0].map((x,i)=>i===1?x:(x+a.b[1][i])/2),normCase=role==='case';
 for(let j=0;j<n;j++){
  const t=j*10;let L=0;const nn=[0,0,0];
  for(let k=0;k<3;k++){
   let x=v.getInt16(t+2*k,true)/10000;
   pos[j*3+k]=normCase?(x-mid[k])/size[k]:x;
   nn[k]=v.getInt8(t+6+k)*(normCase?size[k]:1);L+=nn[k]*nn[k];
  }
  L=Math.sqrt(L)||1;for(let k=0;k<3;k++)nor[j*3+k]=Math.round(127*nn[k]/L);
  col.set(colors[v.getUint8(t+9)],j*3);
 }
 const rawI=bytes(a.i),vi=new DataView(rawI.buffer),ix=new Uint16Array((low?a.compact:a.triangles)*3);let dest=0;
 for(const [start,count] of low&&a.l?a.l:[[0,rawI.length/2]])for(let j=start;j<start+count;j++)ix[dest++]=vi.getUint16(j*2,true);
 const g=new T.BufferGeometry();g.name='Blender / atelier / '+role;g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('normal',new T.BufferAttribute(nor,3,true));g.setAttribute('color',new T.BufferAttribute(col,3,true));g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingBox();g.computeBoundingSphere();return g;
}
"""
(out/'aegis-workshop-tools-authored.js').write_text(source)
# Four independent editable collections in the source; gallery offsets are NOT baked into models.
for r,delta in {'case':(-.37,.17,0),'instrument':(.24,.27,0),'handTray':(.27,-.11,0),'toolStand':(-.40,-.22,0)}.items():
 for o in cols[r].objects:o.location=delta
# Studio catalog lighting; actual game captures to be made by integrator.
def area(name,pt,power,color,size):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.color=color;d.shape='DISK';d.size=size
 o=bpy.data.objects.new(name,d);sc.collection.objects.link(o);o.location=pt;o.rotation_euler=(Vector((0,0,.07))-o.location).to_track_quat('-Z','Y').to_euler()
area('Grande fenêtre atelier',(-1.6,-2.2,2.4),165,(1,.91,.80),2.)
area('Retour froid',(.7,1.3,1.9),135,(.71,.89,1),1.6)
area('Réflecteur',(.6,-1.7,.9),45,(.72,.88,1),1.4)
sc.world=bpy.data.worlds.new('Studio');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.16,.20,.24,1);sc.world.node_tree.nodes['Background'].inputs[1].default_value=.30
def floor():
 g=bpy.data.meshes.new('Socle de présentation');g.from_pydata([(-100,-100,-.001),(100,-100,-.001),(100,100,-.001),(-100,100,-.001)],[],[(0,1,2,3)]);o=bpy.data.objects.new('Socle | présentation seulement',g);sc.collection.objects.link(o)
 m=bpy.data.materials.new('Fond graphite');m.diffuse_color=(.034,.046,.054,1);o.data.materials.append(m)
floor()
d=bpy.data.cameras.new('Objectif orthographique');d.type='ORTHO';d.ortho_scale=1.91;cam=bpy.data.objects.new('Catalogue outils',d);sc.collection.objects.link(cam);cam.location=(1.03,-2.9,1.94);cam.rotation_euler=(Vector((-.035,0,.10))-cam.location).to_track_quat('-Z','Y').to_euler();sc.camera=cam
sc.render.engine='CYCLES';sc.cycles.samples=22;sc.cycles.use_denoising=False;sc.render.resolution_x=1000;sc.render.resolution_y=664;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';sc.render.filepath=str(out/'outillage-blender.png')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'outillage-aegis.blend'),compress=True)
if '--no-render' not in sys.argv:bpy.ops.render.render(write_still=True)
print('WORKSHOP_METRICS',params)
