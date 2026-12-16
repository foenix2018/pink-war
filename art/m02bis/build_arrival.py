"""Arrivée et dispensaire des Bas-Niveaux, dimensions en mètres."""
import bpy, math, sys, random
from pathlib import Path
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
random.seed(107)
def mat(name,c,r=.88,m=0,e=0):
 a=bpy.data.materials.new(name);a.diffuse_color=(*c,1);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m
 if e:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=e
 return a
def v(x,y,z):return (x,-z,y)
def obj(name,verts,faces,m):
 g=bpy.data.meshes.new(name);g.from_pydata(verts,[],faces);g.update()
 o=bpy.data.objects.new(name,g);S.collection.objects.link(o);g.materials.append(m);return o
def box(name,x,y,z,w,h,d,m,b=0):
 pts=[v(x+u*w*.5,y+q*h*.5,z+t*d*.5) for q in (-1,1) for u,t in ((-1,-1),(1,-1),(1,1),(-1,1))]
 o=obj(name,pts,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],m)
 if b:
  be=o.modifiers.new('Chanfrein réel','BEVEL');be.width=b;be.segments=1
 return o
def bar(name,a,b,r,m,n=8):
 a,b=Vector(v(*a)),Vector(v(*b));d=b-a
 q=d.to_track_quat('Z','Y')
 vs=[tuple(a+q@Vector((r*math.cos(j*2*math.pi/n),r*math.sin(j*2*math.pi/n),z))) for z in (0,d.length) for j in range(n)]
 return obj(name,vs,[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],m)
def text(name,message,x,y,z,size,m,fac=1):
 t=bpy.data.curves.new(name,'FONT');t.body=message;t.size=size;t.extrude=.003;t.align_x='CENTER';t.materials.append(m)
 o=bpy.data.objects.new(name,t);S.collection.objects.link(o);o.location=v(x,y,z);o.rotation_euler=(math.pi/2,0,0 if fac==1 else math.pi)
 return o
zone='BasNiveaux'
orig_obj=obj
def obj(name,verts,faces,m):return orig_obj(zone+'|'+name,verts,faces,m)
beton=mat('Patine du béton fracassé · béton des Bas-Niveaux',(.19,.198,.202),.89)
seuil=mat('Patine du béton fracassé · dalle de service',(.135,.145,.150),.56)
steel=mat('Acier brossé · inox d’hôpital',(.236,.265,.255),.48,.67)
fer=mat('Acier thermolaqué · portiques',(.060,.078,.084),.60,.53)
rust=mat('Métal nu rouille · conduites',(.23,.135,.075),.76,.41)
cer=mat('Carrelage technique · faïence du dispensaire',(.35,.422,.406),.62)
resin=mat('Résine minérale · sol continu des Épars',(.31,.36,.33),.81)
plast=mat('Résine technique vert-de-gris',(.094,.22,.21),.56)
greige=mat('Enduit minéral du dispensaire',(.52,.56,.52),.92)
cloth=mat('Tissu effiloché · matelas civil',(.382,.423,.389),.87)
linen=mat('Toile blanche froissée',(.56,.60,.525),.92)
blankets=[mat('Drap plié / '+str(i),c) for i,c in enumerate([(.197,.34,.31),(.28,.287,.208),(.245,.264,.296)])]
rubber=mat('Caoutchouc des roues',(.031,.035,.038),.88)
brass=mat('Laiton des volants',(.40,.28,.14),.60,.47)
ochre=mat('Signalisation ocre patinée',(.42,.27,.11),.82)
pink=mat('Diffuseur rose des gaines',(.74,.098,.255),.47,0,2.4)
white=mat('Diffuseur givré',(.70,.81,.76),.49,0,1.9)
amber=mat('Diffuseur jaune ancien',(.88,.52,.24),.53,0,2.1)
green=mat('Diffuseur témoin réarmement',(.14,.79,.53),.53,0,1.2)
glass=mat('Vitrage armé en feuillure',(.40,.54,.52),.40,.07)
glass.surface_render_method='BLENDED'
glass.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.31
paper=mat('Papier jauni · registre',(.63,.51,.34),.87)
wood=mat('Bois · vieux stratifié de dispensaire',(.22,.15,.09),.83)
stitch=mat('Couture du linge de soins',(.38,.47,.42),.94)
ink=mat('Encre mate · registre',(.065,.092,.084),.89)
page=mat('Papier plié · registre ouvert',(.69,.61,.43),.91)
clinic_amber=mat('Diffuseur opalin · poste de garde',(.92,.73,.47),.44,0,1.42)
tin=mat('Flacons ambrés · dispensaire',(.25,.127,.046),.42)
hygiene=mat('Céramique émaillée · zone de lavage',(.44,.55,.49),.57)
def slab(x,z,w,d,m):box('Dalle continue',x,-.128,z,w,.258,d,m,.007)
def tube(name,ps,r,m,n=8):
 for a,b in zip(ps,ps[1:]):bar(name,a,b,r,m,n)
def pillar(x,z,h=3.0):
 box('Pied renforcé et tête boulonnée',x,h*.5,z,.24,h,.28,fer,.025)
 for y in (.22,h-.21):box('Ancrage à la maçonnerie',x,y,z,.39,.09,.43,steel,.025)
def lamp(x,y,z,c,axis='x'):
 w,d=(1.34,.19) if axis=='x' else (.19,1.34)
 box('Corps de luminaire à joint',x,y,z,w,.145,d,fer,.026)
 box('Diffuseur sous châssis',x,y-.068,z,w*.94,.032,d*.77,c,.010)
def wax(x,y,z,w,h,d,m):
 # Segmented profile for a padded pillow or mattress, with a lowered edge.
 verts=[v(x+u*w*.5,y+q*h*.5,z+t*d*.5) for u,q,t in
  [(-1,-1,-.82),(1,-1,-.82),(1,-1,.82),(-1,-1,.82),(-.86,1,-1),(.86,1,-1),(.86,1,1),(-.86,1,1)]]
 o=obj('Coussin textile galbé',verts,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],m)
 b=o.modifiers.new('Rembourrage','BEVEL');b.width=.065;b.segments=2
# Floor and walls follow M02: cab at x40–46, corridor x12–40 z90–94, clinic x12–28 z80–90.
deck=mat('Arrivée · acier de platelage',(.21,.248,.251),.54,.48)
panels=mat('Arrivée · béton gris du couloir',(.225,.247,.249),.81)
latch=mat('Arrivée · inox satiné',(.29,.335,.348),.34,.78)
enamel=mat('Arrivée · émail graphite',(.075,.112,.115),.59,.19)
indicator=mat('Arrivée · optique verte fumée',(.049,.178,.161),.36,.18,.24)
slab(43,92,6,8,seuil)
# Mount the moving platform's visible steel sheets flush to the walking surface.
for j,(lo,hi) in enumerate([(40.44,42.18),(42.22,43.97),(44.01,45.79)]):
 for k,(a,b) in enumerate([(88.19,90.13),(90.17,93.83),(93.87,95.81)]):
  box('Cabine · plaque emboutie encastrée',(lo+hi)*.5,-.009,(a+b)*.5,hi-lo,.035,b-a,deck,.008)
  for x in [lo+.11,hi-.11]:
   for z in [a+.106,b-.106]:
    bar('Cabine · vis affleurante',(x,.009,z),(x,.016,z),.023,latch,6)
for x in [41.09,44.82]:
 for z in [88.31,95.69]:
  box('Cabine · bride de bord anti-arrachement',x,.029,z,.568,.046,.179,latch,.009)
slab(26,92,28,4,seuil)
# Concrete pours have a continuous under-slab and staggered expansion joints.
for z,edges in [
 (90.985,[12.08,16.36,20.18,24.51,28.27,32.78,36.16,39.75]),
 (93.015,[12.08,14.61,18.64,22.64,26.35,30.77,34.49,38.17,39.75])]:
 for a,b in zip(edges,edges[1:]):
  box('Couloir · dalle affleurante à joint creux',(a+b)*.5,-.010,z,b-a-.050,.035,1.970,panels,.008)
slab(20,85,16,10,resin)
for z in [88,96]:box('Paroi épaisse de gaine de monte-charge',43,1.8,z,6.12,3.6,.27,beton,.018)
box('Paroi arrière de cabine',46,1.8,92,.31,3.6,8.2,fer,.04)
box('Plafond et traverses de l’ascenseur',43,3.18,92,6.16,.22,8.21,fer,.033)
for z in [88.68,91.03,93.07,95.26]:
 pillar(45.75,z,3.06)
 box('Habillage nervuré d’ascenseur',45.73,1.45,z,.12,2.47,.66,steel,.025)
for z in [89.22,94.77]:
 box('Ébrasement côté gaine',40,1.8,z,.41,3.6,2.44,beton,.033)
 for x in [40.22,45.65]:
  bar('Garde-corps de plateforme', (x,.98,z-.52),(x,.98,z+.52),.047,steel)
box('Linteau mécanique à double rail',40,2.98,92,.54,.78,3.08,fer,.045)
for zz in [90.43,93.57]:box('Rail latéral du sas',40,1.36,zz,.52,2.72,.16,steel,.022)
# Existing switch sits at its canonical position, away from the opening.
cx,cz=40.39,93.62
box('Sas · boîtier de sortie moulé',cx,1.188,cz,.254,.402,.310,enamel,.021)
box('Sas · plaque de façade',cx+.126,1.184,cz,.043,.363,.274,latch,.009)
box('Sas · joint encastré',cx+.154,1.190,cz,.018,.310,.234,rubber,.006)
box('Sas · module de commande',cx+.167,1.187,cz,.022,.271,.204,enamel,.008)
box('Sas · fenêtre de signal à verre fumé',cx+.182,1.265,cz,.015,.082,.164,indicator,.006)
for z in [-.05,0,.05]:
 box('Sas · témoin lumineux derrière le verre',cx+.193,1.268,cz+z,.006,.027,.023,green,.004)
bar('Sas · collerette du bouton',(cx+.180,1.120,cz),(cx+.214,1.120,cz),.052,latch,10)
bar('Sas · touche en retrait',(cx+.212,1.120,cz),(cx+.225,1.120,cz),.032,rubber,10)
for z in [-.106,.106]:
 for y in [1.052,1.327]:
  bar('Sas · vis en façade',(cx+.153,y,cz+z),(cx+.163,y,cz+z),.012,rubber,6)
tube('Sas · câble en gaine scellée',[(cx,1.003,cz),(cx,.921,cz),(cx,.841,cz+.104),(cx,.841,cz+.306)],.022,rubber,8)
for z in [89.6,94.39]:lamp(43,2.98,z,amber)
for j in range(13):
 box('Caillebotis affleurant du seuil',40+(j-6)*.07,.006,92,.039,.017,2.92,steel,.004)
zone='LiftLeaf'
for side in [-1,1]:
 z=92+side*.738
 box('Vantail tôlé de cage',40.04,1.30,z,.16,2.56,1.455,fer,.032)
 for y in [.31,1.35,2.28]:
  box('Raidisseur de vantail',40.15,y,z,.098,.131,1.34,steel,.022)
 box('Patin de rail longitudinal',40.12,1.35,z+side*.64,.098,2.47,.11,steel,.018)
 for j in range(6):
  box('Marque au bas du vantail',40.122,.145,z+(j-2.5)*.216,.025,.13,.115,ochre,.006)
zone='BasNiveaux'
# Corridors: service pipes, paired supports, molded plates and continuous lit walkway.
box('Voile nord du couloir',26,1.62,94,28.30,3.24,.31,beton,.023)
for x,w in [(15.19,6.43),(27.00,10.96),(37.78,4.52)]:
 box('Voile sud du couloir avec baie de soins',x,1.62,90,w,3.24,.27,beton,.022)
box('Linteau de la radio',34,2.92,90,3.10,.64,.33,beton,.025)
for x in [32.43,35.57]:
 box('Dormant creusé du local radio',x,1.31,90,.16,2.61,.39,steel,.022)
zone='RadioSas'
box('Porte coulissante à double peau',34,1.271,89.98,3.014,2.57,.14,fer,.030)
for y in [.29,1.05,2.04]:
 box('Profil embouti de porte',34,y,90.078,2.82,.095,.073,steel,.016)
for x in [33.7,34.3]:
 box('Poignée de service encastrée',x,1.18,90.081,.21,.21,.027,rubber,.018)
zone='BasNiveaux'
box('Linteau du dispensaire',20,2.92,90,3.1,.64,.33,beton,.025)
for z in [90.11,93.89]:
 box('Bout de jambage du sas marché',12,1.66,z,.35,3.31,.27,beton,.029)
box('Linteau du marché',12,3.061,92,.34,.47,4.17,beton,.033)
zone='MarketEntry'
box('Porte levante du marché',12.018,1.42,92,.16,2.85,3.49,fer,.035)
for y in [.28,1.45,2.43]:
 box('Nervure du rideau',12.111,y,92,.081,.090,3.40,steel,.016)
zone='BasNiveaux'
box('Panneaux de plafond du couloir de service',26,3.27,92,28.3,.24,4.27,beton,.028)
for x in [13.3,17.05,22.72,26.35,30.05,33.71,37.40]:
 for z in [90.2,93.81]:pillar(x,z)
 box('Traverse vissée sous dalle',x,2.94,92,.32,.28,3.57,fer,.031)
 lamp(x+1.12,2.91,92.01,white if x<23 else pink)
 for z,y,r in [(93.49,2.63,.081),(93.22,2.81,.062),(90.29,2.78,.057)]:
  bar('Collier de conduit',(x-.069,y,z),(x+.069,y,z),r*1.35,steel,8)
for z,y,r,m in [(93.49,2.63,.081,rust),(93.22,2.81,.062,fer),(90.29,2.78,.057,rust)]:
 tube('Réseau posé',[(12.6,y,z),(38.55,y,z),(39.09,y-.38,z),(39.47,y-.38,z)],r,m)
for x in [16.4,23.44,31.0,35.88]:
 z=93.69
 box('Armoire · coffret plié sur patins',x,.56,z,.674,.991,.255,enamel,.024)
 box('Armoire · cadre encastré du vantail',x,.566,z-.127,.619,.911,.037,latch,.009)
 box('Armoire · porte sur joint',x,.566,z-.150,.562,.840,.026,enamel,.006)
 box('Armoire · bande de ventilation en retrait',x,.416,z-.164,.379,.271,.013,rubber,.007)
 for y in [.321,.366,.411,.456,.501]:
  box('Armoire · lamelle inclinée',x,y,z-.171,.335,.014,.032,latch,.004)
 for y in [.316,.835]:
  bar('Armoire · charnière double', (x-.261,y-.044,z-.174),(x-.261,y+.045,z-.174),.026,latch,10)
  bar('Armoire · axe de charnière',(x-.261,y+.042,z-.175),(x-.261,y+.061,z-.175),.014,rubber,8)
 tube('Armoire · poignée tirée',[(x+.168,.639,z-.165),(x+.168,.651,z-.209),(x+.168,.796,z-.209),(x+.168,.806,z-.165)],.018,latch,8)
 bar('Armoire · verrou rond',(x+.173,.585,z-.164),(x+.173,.585,z-.181),.024,latch,9)
 for dx in [-.205,.205]:
  box('Armoire · pied de scellement',x+dx,.033,z,.103,.057,.237,latch,.010)
for xx in [18.47,21.53]:
 box('Dormant réutilisé de la clinique',xx,1.29,90,.105,2.55,.29,steel,.016)
 box('Pare-chocs sanitaire',xx,.29,90.13,.14,.08,.28,plast,.016)
# Dispensary: six beds and a clear aisle to the canonical registry.
for x in [12,28]:box('Voile du dispensaire',x,1.68,85,.28,3.36,10.2,beton,.026)
box('Fond de dispensaire',20,1.68,80,16.12,3.36,.27,beton,.032)
box('Plafond de dispensaire',20,3.38,85,16.2,.22,10.2,greige,.029)
for z in [80.16,89.87]:
 for x in (13.7,16.3,18.6,21.52,24.32,26.5):
  if z>85 and 18.4<x<21.6:continue
  box('Liseré de faïence à joints',x,.69,z,2.43,1.30,.06,cer,.008)
# Twin fixed luminaires in the centre, with an actual housing flush to the soffit.
for x,z in [(17.22,85.48),(22.91,85.48)]:
 box('Suspente et boîtier au plafond',x,3.21,z,.28,.16,.28,fer,.022)
 lamp(x,3.075,z,white)
for x in [13.4,26.6]:
 for z in [82.45,86.2,88.65]:
  lamp(x,3.12,z,white,'z')
def folded_linen(x,z,i):
 # Top and overhanging fabric share one curved skin instead of a filled cuboid.
 def pt(u,t):
  a=(u-.5)*.81; b=(t-.5)*.86
  yy=.77 + .023*math.sin(12*t+i)*math.sin(u*math.pi) + .014*math.cos(u*25+t*7+i)
  drop=max(0,(abs(a)-.29)/.115)
  return (x+a+.014*math.sin(t*7+i),yy-.137*(drop**1.65),z+.43+b+.028*math.sin(u*6+i))
 n,m=13,13
 verts=[v(*pt(j/n,k/m)) for k in range(m+1) for j in range(n+1)]
 faces=[(q,q+n+1,q+n+2,q+1) for k in range(m) for j in range(n) for q in (k*(n+1)+j,)]
 o=obj('Couverture ; pli et tombé irrégulier',verts,faces,blankets[i%3])
 for face in o.data.polygons:face.use_smooth=True
 o.modifiers.new('Épaisseur du textile','SOLIDIFY').thickness=.009
 for uu in [.054,.946]:
  tube('Couture latérale du linge',[(a,y+.008,c) for a,y,c in [pt(uu,k/10) for k in range(11)]],.004,stitch,5)
def bed(x,z,i):
 for xx in [x-.32,x+.32]:
  tube('Châssis tubulaire de lit',[(xx,.22,z-.89),(xx,.57,z-.89),(xx,.61,z+.88),(xx,.24,z+.88)],.037,steel)
  tube('Barrière repliable du lit',[(xx,.63,z-.54),(xx,.89,z-.47),(xx,.89,z+.44),(xx,.62,z+.59)],.024,steel)
  for zz in [z-.82,z+.79]:
   bar('Roue à essieu',(xx-.037,.115,zz),(xx+.037,.115,zz),.11,rubber,10)
   bar('Moyeu de roue',(xx-.049,.115,zz),(xx+.049,.115,zz),.039,steel,8)
 box('Plateau de lit embouti',x,.535,z,.86,.077,1.96,plast,.039)
 wax(x,.65,z,.84,.19,1.94,cloth)
 wax(x,.782,z-.68,.61,.144,.34,linen)
 folded_linen(x,z,i)
 box('Tablette de chevet à tiroir',x+.81,.40,z-.75,.40,.73,.46,fer,.039)
 bar('Poignée de tablette',(x+.71,.53,z-.49),(x+.91,.53,z-.49),.022,steel)
 if i in (0,2,4):
  bar('Flacon de soin · corps',(x+.75,.771,z-.76),(x+.75,.889,z-.76),.049,tin,10)
  bar('Flacon de soin · bouchon',(x+.75,.889,z-.76),(x+.75,.928,z-.76),.033,fer,9)
  box('Sachet de compresse fermé',x+.90,.79,z-.70,.107,.041,.108,linen,.016)
 if i%2==0:
  xx=x-.57;zz=z-.85
  bar('Potence inox',(xx,.07,zz),(xx,1.97,zz),.022,steel)
  bar('Crochets de potence',(xx-.15,1.96,zz),(xx+.13,1.96,zz),.019,steel)
  for j in range(3):bar('Trépied de perfusion',(xx,.12,zz),(xx+.19*math.cos(j*2.094),.07,zz+.19*math.sin(j*2.094)),.022,steel,6)
for i,(x,z) in enumerate([(14.46,81.79),(16.66,81.79),(18.86,81.79),(14.46,87.17),(25.80,87.20),(25.80,81.81)]):bed(x,z,i)
# Low physical desk with folded register and inset drawer handles.
box('Bureau · plateau stratifié',22,.804,83.61,1.61,.11,.73,wood,.041)
for x in [21.37,22.63]:
 box('Bureau · flanc et cornière',x,.417,83.62,.11,.75,.66,fer,.016)
for y in [.28,.48,.66]:
 box('Bureau · tiroir',22.4,y,83.88,.34,.157,.18,steel,.016)
 bar('Bureau · poignée',(22.29,y,84.006),(22.55,y,84.006),.022,fer)
# Book opens flat towards the player. The existing interaction remains at the desk.
box('Registre ouvert · couverture en toile',22,.874,83.76,.481,.026,.338,plast,.011)
for sign in [-1,1]:
 corners=[(22+sign*u,.906+.017*math.sin(u*16.8),z) for u in [.006,.049,.112,.166,.226] for z in [83.607,83.913]]
 o=obj('Registre · cahier courbé',[v(*c) for c in corners],[(j*2,j*2+2,j*2+3,j*2+1) if sign<0 else (j*2+1,j*2+3,j*2+2,j*2) for j in range(4)],page)
 o.modifiers.new('Tranche cousue','SOLIDIFY').thickness=.025
 for i in range(7):
  pts=[(22+sign*u,.913+.017*math.sin(u*16.8),83.657+i*.032) for u in [.041,.071,.106,.147,.179+(.021 if i%3==0 else 0)]]
  tube('Registre · lignes manuscrites',pts,.0019,ink,4)
bar('Registre · couture du dos',(22,.912,83.608),(22,.912,83.915),.009,paper,8)
box('Lampe de bureau · socle pesant',22.58,.877,83.39,.246,.049,.226,fer,.025)
tube('Lampe de bureau · col cintré',[(22.58,.903,83.39),(22.58,1.19,83.39),(22.53,1.35,83.41),(22.40,1.39,83.48),(22.29,1.37,83.52)],.021,steel,10)
box('Lampe de bureau · capot',22.28,1.335,83.57,.289,.116,.176,fer,.035)
box('Lampe de bureau · verre dépoli',22.28,1.278,83.57,.223,.022,.118,clinic_amber,.016)
box('Boîte à fiches partiellement ouverte',21.46,.918,83.38,.257,.134,.198,fer,.013)
for j in range(5):box('Fiche Bristol rangée',21.38+j*.041,1.001+(.015 if j%2 else 0),83.38,.015,.15,.161,paper,.003)
for z in [81.57,83.14,84.76]:
 box('Armoire médicale · fond et portes',27.64,1.08,z,.59,2.10,1.18,plast,.041)
 for zo in [-.29,.29]:
  box('Vitrage encastré de l’armoire',27.326,1.58,z+zo,.028,.81,.47,glass,.007)
  bar('Poignée fixe de meuble',(27.28,.97,z+zo),(27.28,1.20,z+zo),.016,steel,8)
# Oxygène : bouteilles de réserve fixées contre un mur, détendeurs lisibles.
for z in [84.73,85.04,85.35]:
 bar('Bouteille intégrée au rack',(12.41,.054,z),(12.41,.91,z),.108,plast,14)
 bar('Épaulement bouteille',(12.41,.91,z),(12.41,.98,z),.092,steel,12)
 bar('Volant détendeur',(12.41,1.044,z-.065),(12.41,1.044,z+.065),.041,brass,10)
box('Bride du rack mural',12.46,.63,85.04,.21,.115,.95,steel,.020)
# Équipement fixe et infrastructures : davantage de détails sans encombrer les axes.
for x in [14.2,17.4,22.58,26.1,29.4,32.8,36.1]:
 for z in [90.51,93.49]:
  box('Cadre de rigole affleurant',x,.004,z,.94,.022,.155,fer,.008)
  for j in range(10):
   box('Barreau de rigole',x-.39+j*.086,.019,z,.021,.022,.13,steel,.003)
for x in [17.12,26.29,34.49]:
 tube('Col de descente du collecteur',[(x,2.63,93.49),(x+.37,2.51,93.49),(x+.37,1.19,93.61),(x+.51,1.15,93.74)],.069,rust,8)
 for y in [1.50,2.16]:
  bar('Collier de descente',(x+.37,y-.052,93.60),(x+.37,y+.052,93.60),.082,steel,8)
  box('Patte de collier vissée',x+.37,y,93.79,.215,.067,.1,fer,.014)
for z in [80.20,89.83]:
 for x,w in [(15.16,5.92),(24.19,6.52)]:
  if z<85:x,w=(15.56,6.7) if x<20 else (24.24,7.02)
  box('Main courante sur le revêtement',x,1.115,z,w,.087,.10,plast,.019)
for x in [12.20,27.80]:
 box('Bande de protection des murs',x,1.115,85,.105,.087,9.40,plast,.018)
# Cloisons de pudeur semi-rétractées sur rails, jamais dans l'allée.
curtain=mat('Tissu effiloché · rideau sanitaire',(.26,.375,.362),.90)
for x in [15.59,17.79,24.76]:
 z=82.02
 bar('Rail suspendu de séparation',(x,2.37,80.39),(x,2.37,83.17),.027,steel,7)
 for zz in [80.57,82.98]:bar('Tige d’ancrage du rail',(x,2.38,zz),(x,3.31,zz),.017,steel,6)
 ps=[]
 for j in range(17):
  zz=80.51+j*.072;u=x+.052*math.cos(j*2.35)
  ps.extend([v(u,2.31,zz),v(u,.72+.026*math.cos(j*.8),zz)])
 obj('Rideau textile en plis',ps,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(16)],curtain)
 for j in range(9):bar('Fixation de toile',(x,2.32,80.57+j*.13),(x,2.375,80.57+j*.13),.011,steel,5)
# Splashback belongs to the wash station, not the whole room.
for row in range(3):
 for col in range(7):
  xx=21.14+col*.366+(.057 if row%2 else 0)
  box('Crédence émaillée et joints creux',xx,1.31+row*.153,80.151,.354,.143,.044,hygiene,.005)
# The rear part of the ward has its own wall-mounted service rail.
for a,b in [(13.33,15.10),(15.66,17.41),(17.83,19.76),(24.69,26.72)]:
 box('Goulotte de chevet ancrée au voile',(a+b)*.5,1.56,80.19,b-a,.145,.12,fer,.024)
 for xx in (a+.16,b-.16):
  box('Platine démontable de goulotte',xx,1.56,80.266,.169,.108,.042,steel,.016)
  for dy in [-.025,.025]:bar('Prise de service', (xx-.027,1.56+dy,80.286),(xx+.027,1.56+dy,80.286),.008,fer,6)
# Point d'eau fuit sous une tablette et garde les conduites visibles.
box('Module évier · platine contre cloison',22.26,.78,80.41,2.34,.73,.60,plast,.041)
box('Évier inox · plan embouti',22.26,1.16,80.45,2.39,.10,.65,steel,.029)
for h in [21.64,22.72]:
 box('Évier · fond visible à intérieur',h,1.214,80.47,.72,.027,.41,fer,.017)
 for xx in [h-.355,h+.355]:box('Évier · rebord rapporté',xx,1.242,80.47,.084,.06,.47,steel,.016)
 tube('Col de cygne inox',[(h,1.24,80.23),(h,1.47,80.23),(h,1.49,80.37),(h,1.45,80.44)],.023,steel,8)
 for xx in [h-.115,h+.115]:bar('Commande d’eau',(xx,1.24,80.27),(xx,1.32,80.27),.037,steel)
for y in [1.83,2.12]:
 box('Tablette médicale murale',22.24,y,80.25,2.38,.068,.40,steel,.017)
 for j in range(5):
  x=21.31+j*.45
  box('Coffret de soins à étiquette',x,y+.11,80.28,.27,.15,.25,blankets[j%3],.019)
  box('Étiquette mate de coffret',x,y+.12,80.419,.143,.055,.024,paper,.003)
for x in [23.38,24.05]:
 for xx in [x-.23,x+.23]:
  for z in [89.21,89.69]:bar('Pied de chaise',(xx,.035,z),(xx,.47,z),.037,steel,7)
 box('Assise de salle de soins',x,.487,89.46,.57,.093,.53,plast,.041)
 box('Dossier creusé',x,.831,89.707,.56,.47,.088,plast,.043)
# World UVs and batches: compact deterministic equal-material buckets.
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get();buckets={}
for o in sorted(list(S.objects),key=lambda p:p.name):
 e=o.evaluated_get(deps);m=bpy.data.meshes.new_from_object(e)
 if not m.polygons or not m.materials:continue
 m.transform(o.matrix_world);m.calc_loop_triangles()
 material=m.materials[0];chunk=(o.name.split('|',1)[0],material)
 if chunk not in buckets:buckets[chunk]=[[],[]]
 verts,faces=buckets[chunk];off=len(verts);verts.extend([tuple(w.co) for w in m.vertices]);faces.extend([[off+i for i in p.vertices] for p in m.polygons]);bpy.data.meshes.remove(m)
for o in list(S.objects):bpy.data.objects.remove(o,do_unlink=True)
for (section,material),(verts,faces) in sorted(buckets.items(),key=lambda i:(i[0][0],i[0][1].name)):
 o=orig_obj(section+'_'+material.name,verts,faces,material);uv=o.data.uv_layers.new(name='SurfaceUV')
 for p in o.data.polygons:
  axis=max(range(3),key=lambda j:abs(p.normal[j]));a,b=[i for i in range(3) if i!=axis]
  for l in p.loop_indices:
   co=o.data.vertices[o.data.loops[l].vertex_index].co;uv.data[l].uv=(co[a]/2.4,co[b]/2.4)
 o.select_set(True)
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out/'arrivee-bas-niveaux.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'arrivee-bas-niveaux.blend'),compress=True)

