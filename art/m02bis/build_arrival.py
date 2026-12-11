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
slab(43,92,6,8,seuil);slab(26,92,28,4,seuil);slab(20,85,16,10,cer)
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
box('Contrôle physique de sortie',40.39,1.18,93.62,.24,.35,.32,fer,.029)
box('Voyant protégé',40.53,1.24,93.62,.038,.12,.19,green,.011)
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
# A recessed emergency handset and a folded hand grip share the existing cab jamb.
for z in [90.34,93.62]:
 tube('Main courante de la cabine',[(45.83,.97,z),(45.61,.97,z),(45.61,.97,z+.64),(45.83,.97,z+.64)],.031,steel,10)
box('Téléphone de service · plaque de fixation',45.80,1.42,91.16,.11,.44,.33,fer,.028)
box('Téléphone de service · corps pressé',45.722,1.43,91.16,.087,.355,.27,plast,.023)
for y in [1.32,1.54]:
 bar('Téléphone · coque de combiné',(45.658,y-.048,91.24),(45.658,y+.043,91.24),.036,fer,10)
bar('Téléphone · poignée du combiné',(45.648,1.32,91.24),(45.648,1.54,91.24),.023,fer)
tube('Cordon du téléphone',[(45.66,1.30,91.24),(45.68,1.17,91.20),(45.72,1.14,91.08),(45.73,1.29,91.06)],.012,rubber)
for z in [91.07,91.145,91.22]:
 for y in [1.43,1.49]:box('Touches de service',45.667,y,z,.031,.027,.028,paper,.003)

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
 box('Armoire à trappes du couloir',x,.55,93.69,.67,1.01,.26,fer,.037)
 for y in [.36,.49,.62]:box('Fente de ventilation',x,y,93.535,.32,.023,.024,steel,.006)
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
for x in [13.4,26.6]:
 for z in [82.45,86.2,88.65]:
  lamp(x,3.12,z,white,'z')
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
 wax(x,.756,z+.55,.80,.060,.65,blankets[i%3])
 box('Tablette de chevet à tiroir',x+.81,.40,z-.75,.40,.73,.46,fer,.039)
 bar('Poignée de tablette',(x+.71,.53,z-.49),(x+.91,.53,z-.49),.022,steel)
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
box('Registre · couverture',22,.884,83.81,.28,.031,.32,plast,.007)
box('Registre · cahier cousu',22,.901,83.81,.257,.027,.297,paper,.008)
for i in range(7):
 box('Registre · ligne imprimée',22,.917,83.71+i*.026,.183,.002,.006,fer,.0008)
# Three enamel cabinets use the original footprint. One is left partly open.
for index,z in enumerate([81.57,83.14,84.76]):
 box('Armoire · fond vissé',27.902,1.08,z,.074,2.1,1.18,plast,.019)
 for zz in [z-.56,z+.56]:
  box('Armoire · flanc replié',27.615,1.08,zz,.52,2.1,.046,plast,.010)
 for y in [.11,.72,1.26,1.68,2.10]:
  box('Armoire · étagère bordée',27.615,y,z,.52,.041,1.10,steel,.008)
 for row,y in enumerate([.72,1.26,1.68]):
  for j in range(3):
   zz=z-.34+j*.32
   if (j+row+index)%2==0:
    bar('Flacon de pharmacopée',(27.55,y+.022,zz),(27.55,y+.166,zz),.064,blankets[(row+j)%3],10)
    bar('Bouchon cannelé',(27.55,y+.165,zz),(27.55,y+.197,zz),.050,rubber,10)
    box('Étiquette du flacon',27.484,y+.102,zz,.010,.060,.083,paper,.004)
   else:
    box('Boîte de pansements',27.57,y+.076,zz,.19,.109,.21,linen,.016)
    box('Bande de dosage',27.47,y+.086,zz,.010,.031,.16,plast,.003)
 for side in (-1,1):
  zz=z+side*.278
  if index==1 and side==1:continue
  box('Armoire · allège',27.343,.45,zz,.033,.69,.54,plast,.008)
  for y in [.80,2.065]:
   box('Armoire · traverse de vantail',27.34,y,zz,.052,.061,.55,plast,.006)
  for dz in [-.251,.251]:
   box('Armoire · cadre vitré',27.34,1.44,zz+dz,.052,1.22,.033,plast,.006)
  box('Vitre encadrée de sécurité',27.343,1.445,zz,.014,1.18,.478,glass)
  tube('Poignée tirée d’armoire',[(27.31,1.13,zz+.16),(27.27,1.13,zz+.16),(27.27,1.30,zz+.16),(27.31,1.30,zz+.16)],.016,steel)
for y in [.32,1.95]:
 bar('Fixation de sécurité de l’étagère',(27.33,y,82.58),(27.39,y,82.58),.022,steel,6)
# A separate wall finish leaves the anti-slip floor in its own material batch.
faience=mat('Faïence des Bas-Niveaux',(.57,.60,.55),.64)
for item in bpy.data.objects:
 if 'Liseré de faïence à joints' in item.name:
  item.data.materials[0]=faience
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
# A case of instruments on the desk and bedside monitors above its existing footprints.
box('Trousse · base en toile renforcée',22.51,.929,83.37,.42,.122,.18,blankets[2],.032)
tube('Trousse · tirette et poignée',[(22.42,.97,83.463),(22.42,1.03,83.474),(22.60,1.03,83.474),(22.60,.97,83.463)],.014,rubber)
bar('Trousse · glissière',(22.33,.979,83.469),(22.69,.979,83.469),.009,steel)
for x,z in [(17.47,81.04),(26.61,86.45)]:
 box('Moniteur de chevet · sabot lesté',x,.794,z,.22,.059,.21,fer,.014)
 bar('Moniteur · rotule', (x,.82,z),(x,.938,z),.038,steel,10)
 box('Moniteur · coque caoutchouc',x,1.03,z,.277,.203,.127,plast,.026)
 box('Moniteur · verre éteint',x,1.045,z+.066,.208,.114,.014,fer,.013)
 for i in range(3):
  box('Moniteur · touche en relief',x-.065+i*.065,.957,z+.068,.032,.018,.012,linen,.004)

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

