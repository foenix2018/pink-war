"""Quartier des secours, décor Blender autonome, dimensions en mètres."""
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
cement=mat('Béton gris · façade',(.19,.20,.205));concrete=mat('Béton humide · sol',(.072,.078,.084),.59);asphalt=mat('Asphalte humide',(.034,.042,.049),.38)
wet=mat('Nappes urbaines',(.052,.062,.073),.19,.15);brick=mat('Brique sombre',(.183,.114,.081));dark=mat('Acier thermolaqué',(.056,.067,.077),.59,.48)
steel=mat('Acier brossé',(.245,.263,.273),.45,.64);wine=mat('Acier peint AEGIS',(.239,.062,.077),.74,.22)
tan=mat('Bois et papier',(.30,.224,.141),.87);paper=mat('Papier jauni',(.55,.41,.26),.8)
glass=mat('Vitrage fumé',(.032,.070,.087),.21,.17);amber=mat('Diffuseur ambre',(.92,.44,.126),.48,.06,2.7);rose=mat('Tube de signalisation rose',(.63,.026,.148),.53,0,2.6)
moss=[mat('Lierre '+str(i),c) for i,c in enumerate([(.095,.132,.061),(.14,.17,.077),(.062,.103,.057)])]
greens=mat('Vigne sèche',(.095,.075,.039),.93)
tiles=mat('Carrelage technique · station',(.33,.31,.29),.80)
plaster=mat('Enduit plafond · sec',(.19,.178,.161),.97)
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
rubber=mat('Caoutchouc des pneus',(.031,.035,.038),.95)
road=mat('Asphalte humide · quartier',(.036,.044,.052),.41)
wall=mat('Brique sombre · quartier Vesper',(.17,.14,.12),.9)
st=mat('Acier thermolaqué · façade industrielle',(.08,.095,.102),.78,.45)
light=mat('Fenêtre · verre bleu acier',(.09,.15,.20),.31,.17,.1)
rose=mat('Liseré enseigne · magenta',(.51,.05,.16),.52,0,1.6)
gold=mat('Verre de lanterne ambre',(.83,.43,.134),.45,0,2.4)
pale=mat('Ivoire vieilli · signal secours',(.49,.43,.34),.83,.07)
suit=mat('Acier peint AEGIS · flanc secours',(.30,.072,.088),.75,.22)
box('Chaussée · asphalte continu',40.0,-.17,-41.8,53.8,.34,18.64,road)
for x in range(16,66,8):
 for z in (-48.0,-35.58):
  box('Trottoir · dalle ciment',x,.029,z,7.92,.057,2.55,concrete)
 for z in (-46.66,-36.90):
  box('Trottoir · bordure de granit',x,.036,z,7.94,.075,.19,cement,.014)
 for z in (-42.65,-40.85):
  box('Chaussée · trait usé',x,.009,z,2.15,.008,.075,pale)
# Hilots latéraux : implantation hors de l’axe et ouvertures avec tableaux.
def shop(n,x,z,w,h,side):
 f=z+side*1.63
 box(n+' · maçonnerie',x,h*.5,z,w,h,3.2,wall,.062)
 box(n+' · corniche',x,h+.01,z,w+.20,.27,3.38,st,.047)
 for sx in (-1,1):
  u=x+sx*(w*.5-.19)
  box(n+' · jambage porteur',u,h*.5,f,.32,h,.26,cement,.042)
 for y in range(4,int(h),3):
  box(n+' · bandeau de plancher',x,y-.81,f,w-.52,.11,.21,cement)
  for off in (-.31,0,.31):
   u=x+off*w
   box(n+' · embrasure',u,y,f,w*.22,1.32,.08,st)
   box(n+' · vitrage en retrait',u,y,f+side*.046,w*.184,1.10,.018,light)
   box(n+' · montant de vitrage',u,y,f+side*.068,.058,1.10,.036,st)
 for off in (-.24,.24):
  u=x+off*w
  box(n+' · rideau métallique de boutique',u,1.43,f,w*.40,2.74,.19,st,.025)
  for i in range(10):
   box(n+' · pli de rideau',u,.29+i*.241,f+side*.112,w*.377,.032,.032,steel)
for x,z,w,h,side in [(19,-50.6,8.7,13.,1),(37.1,-50.6,8.2,13.2,1),(46.1,-50.6,8.7,15.2,1),(55.2,-50.6,8.4,11.8,1),(20,-32.95,10.8,10.4,-1),(31.4,-33,10.9,13.5,-1),(43,-33,11.1,14.7,-1),(54.6,-33,11.5,12.6,-1),(63.4,-34,5.1,14,-1)]:
 shop('Îlot de Vesper',x,z,w,h,side)
# Le grand porche voûté est le repère du concept, avec linteau en pierre taillée.
ax,az=27.93,-48.80
box('Centre de secours · volume haut',ax,5.80,-51.87,8.98,11.6,3.74,wall,.077)
for s in (-1,1):
 box('Porche · pilier d’appui',ax+s*3.49,2.26,az,.83,4.52,.98,cement,.069)
 for y in (.37,3.38):
  box('Porche · socle et imposte',ax+s*3.49,y,az,1.02,.28,1.04,st,.026)
for k in range(16):
 a=.006+math.pi*k/16;b=math.pi*(k+1)/16-.010
 pts=[v(ax+math.cos(t)*r,3.4+math.sin(t)*r,z) for z in (az+.5,az-.38) for (t,r) in ((a,3.02),(a,3.67),(b,3.67),(b,3.02))]
 obj('Porche · voussoir de pierre',pts,[(0,1,2,3),(7,6,5,4),(1,5,6,2),(4,0,3,7),(0,4,5,1),(3,2,6,7)],cement)
for k in range(22):
 a=k*math.pi/22;b=(k+1)*math.pi/22
 bar('Porche · réglette magenta sous l’arche',(ax+3.03*math.cos(a),3.4+3.03*math.sin(a),az+.33),(ax+3.03*math.cos(b),3.4+3.03*math.sin(b),az+.33),.034,rose,6)
box('Centre de secours · sas fermé derrière le porche',ax,1.56,-49.99,5.56,3.12,.166,st,.034)
for x in (ax-1.42,ax+1.42):
 box('Centre de secours · panneau de porte',x,1.52,-49.89,2.63,2.88,.085,steel,.022)
 box('Centre de secours · oculus',x,2.23,-49.835,1.42,.61,.039,light,.014)
text('Lettrage fonctionnel','SECOURS',ax,7.30,-49.95,.72,pale)
for x in (21.9,38.2,54.2):
 z=-34.5
 bar('Rue · mât de lanterne',(x,.10,z),(x,6.2,z),.082,st,8)
 bar('Rue · potence',(x,6.2,z),(x,6.08,z-1.52),.052,st,8)
 box('Rue · capot du luminaire',x,6.025,z-1.53,.39,.19,.56,st,.047)
 box('Rue · réflecteur',x,5.916,z-1.54,.31,.05,.44,gold,.021)
for i in range(3):
 ps=[(15+j*2.7,6.75+.13*i-.88*math.sin(math.pi*j/6),-34.45-j*2.42) for j in range(7)]
 for a,b in zip(ps,ps[1:]):bar('Rue · réseau suspendu',a,b,.024+i*.006,st,6)
# Cellule secours garée devant l’arcade, voie libre pour le joueur.
vx,vz=34.42,-45.98
def van(n,x,y,z,w,h,d,m,b=0): return box(n,vx+x,y,vz+z,w,h,d,m,b)
van('Véhicule de secours · longerons',0,.52,0,5.0,.22,1.91,st,.046)
van('Véhicule de secours · cellule sanitaire',.42,1.60,0,3.69,1.80,1.97,pale,.127)
van('Véhicule de secours · capot',-2.03,1.05,0,1.57,.79,1.82,pale,.16)
van('Véhicule de secours · pare-chocs',-2.79,.61,0,.22,.21,1.99,st,.058)
van('Véhicule de secours · toit cabine',-1.64,2.27,0,1.20,.15,1.76,st,.075)
for s in (-1,1):
 van('Véhicule de secours · bande de caisse',.42,1.26,s*1.003,3.43,.16,.024,suit,.012)
 van('Véhicule de secours · vitrage latéral',-1.76,1.82,s*.867,.68,.53,.045,light,.062)
 for px in (-1.88,1.40):
  a=(vx+px,.47,vz+s*.88);b=(vx+px,.47,vz+s*1.17)
  bar('Véhicule de secours · pneu',a,b,.443,rubber,14)
  bar('Véhicule de secours · moyeu',b,(vx+px,.47,vz+s*1.193),.185,steel,10)
 van('Véhicule de secours · optique',-2.762,1.171,s*.69,.046,.16,.36,light,.022)
van('Véhicule de secours · gyrophare éteint',-1.64,2.397,0,.31,.13,1.32,suit,.042)
obj('Véhicule de secours · pare-brise incliné',[v(vx+x,y,vz+z) for x,y,z in [(-2.51,1.48,-.77),(-2.51,1.48,.77),(-2.08,2.19,.74),(-2.08,2.19,-.74)]],[(0,1,2,3)],light)
for x,z in [(25.2,-44.75),(24.12,-45.42),(38.4,-45.73),(48,-37.45)]:
 box('Rue · barrière acier embouti',x,.59,z,1.44,.88,.15,suit,.046)
 for dx in (-.57,.57):
  box('Rue · pied de barrière',x+dx,.123,z,.13,.245,.88,st,.017)
 for dx in (-.52,-.18,.18,.52):
  b=box('Rue · marquage patiné',x+dx,.69,z+.088,.15,.38,.023,pale,.013)
# Découpes, charnières et accessoires du véhicule, côtés exposés à la rue.
for sx in (-1,1):
 for x in (-.92,.34,1.52):
  van('Véhicule · rainure de battant',x,1.56,sx*1.004,.028,.98,.014,st,.005)
 for x in (-.51,.83,1.92):
  van('Véhicule · poignée rapportée',x,1.49,sx*1.027,.192,.053,.042,steel,.016)
 for x in (-.92,1.52):
  for y in (1.23,1.89):
   van('Véhicule · charnière de coffre',x,y,sx*1.021,.099,.11,.050,st,.015)
 for x in (-1.88,1.40):
  van('Véhicule · garde-boue de cellule',x,.981,sx*.976,1.03,.10,.46,st,.035)
van('Véhicule · calandre face avant',-2.807,1.12,0,.058,.306,.91,st,.026)
for z in (-.31,-.15,0,.15,.31):
 van('Véhicule · barre de calandre',-2.849,1.12,z,.027,.257,.038,steel,.006)
# Ferme le périmètre actuel par une vraie clôture. L’annexe n’est pas encore accessible.
for z in (-48.0,-34.9):
 box('Raccord de rue · paroi',14.03,1.7,z,2.64,3.4,.34,cement,.029)
for z in (-47.82,-35.64):
 box('Rue · cage technique de bout',64.8,1.72,z,.46,3.44,2.5,cement,.045)
for j in range(48):
 box('Rue · barreaudage de fermeture',64.88,1.58,-47.34+j*.228,.062,3.16,.052,st)
for y in (.36,1.54,2.78):
 box('Rue · traverse de fermeture',64.87,y,-41.98,.17,.13,11.5,steel,.018)
box('Passage · sol jointif',14.01,-.14,-41.8,2.8,.28,4.14,concrete)
for z in (-43.81,-39.77):
 box('Passage · main de mur',14.15,1.68,z,2.25,3.36,.18,cement,.017)

# Poste radio des Épars posé sur un socle mural, accessible depuis le trottoir.
box('Épars · coffret mural de transmission',27.65,1.30,-48.67,.51,.49,.25,st,.047)
box('Épars · plaque du récepteur',27.65,1.33,-48.522,.39,.33,.072,steel,.025)
for j in range(5):box('Épars · strie du haut-parleur',27.57,1.234+j*.038,-48.478,.135,.015,.013,dark,.004)
box('Épars · voyant de réception',27.76,1.426,-48.476,.075,.034,.023,gold,.009)
bar('Épars · antenne',(27.46,1.52,-48.65),(27.40,2.01,-48.63),.017,st,7)

# Vesper au loin : les silhouettes au-delà du grillage ne font pas partie du parcours.
for t,z,w,d,h in [(69,-49,5.6,7,18.3),(76,-43,6.6,8.2,25.3),(81,-37.9,5.9,6.4,22.2),(87,-48.9,7.8,8,31.0),(91,-32,7.5,9,27.8)]:
 box('Silhouette industrielle · noyau de Vesper',t,h*.5,z,w,h,d,st,.08)
 box('Silhouette industrielle · étage en retrait',t,h+.66,z,w*.71,1.32,d*.78,cement,.025)
 for dz in (-.26,0,.26):
  for j in range(3):
   box('Silhouette industrielle · vitrage distant',t-w*.5-.026,h-3-j*3.1,z+dz*d,.052,.39,d*.156,light)
 for dz in (-.22,.19):
  bar('Silhouette industrielle · hampe technique',(t,h,z+d*dz),(t,h+2.7,z+d*dz),.056,st,6)
# Passerelle rugueuse et enseignes de destination, au-dessus du tracé.
for z in (-48.6,-34.9):
 box('Rue · ancrage passerelle',55.76,3.98,z,.72,7.96,.52,cement,.041)
box('Rue · tablier de passerelle',55.76,6.55,-41.8,2.24,.40,14.06,st,.034)
for x in (54.70,56.82):
 for y in (6.86,7.77):box('Rue · lisse de passerelle',x,y,-41.8,.098,.101,13.8,steel,.016)
 for j in range(24):box('Rue · montant de passerelle',x,7.32,-48.48+j*.58,.052,.85,.047,st)
for z in (-48.47,-35.13):
 for s in (-1,1):
  bar('Rue · gousset sous tablier',(55.76+s*.9,6.31,z),(55.76,5.77,z),.065,steel,6)
for x in (30.4,44.5,51.4,62.2):
 z=-34.56
 bar('Boutique · barre de l’auvent',(x-1.42,3.20,z),(x+1.42,3.20,z),.052,steel,8)
 for s in (-1,1):
  bar('Boutique · compas oblique',(x+s*1.35,2.81,z),(x+s*1.35,2.62,z-1.17),.042,st,7)
 for j in range(8):
  l=x-1.42+j*.355;r=l+.355
  obj('Boutique · toile tendue',[v(l,3.12,z),v(r,3.12,z),v(r,2.67,z-1.11),v(l,2.67,z-1.11)],[(0,1,2,3),(3,2,1,0)],suit if j%2==0 else wall)
for x,z,s in [(22.20,-48.83,1),(39.8,-48.82,1),(36.87,-34.75,-1),(50.27,-34.74,-1)]:
 bar('Façade · potence du fanion',(x-.06,7.09,z),(x+1.10,7.09,z+s*.22),.042,st,7)
 for j in range(5):
  l=x+j*.196;r=l+.196
  q=.12*math.sin(j*.72)
  obj('Façade · fanion des secours',[v(l,7.05,z+s*(.22+q)),v(r,7.05,z+s*(.21+q)),v(r,4.93+j*.037,z+s*(.28+q)),v(l,4.91+j*.045,z+s*(.26+q))],[(0,1,2,3),(3,2,1,0)],suit if j in (0,4) else pale)

# Side dressing only. Keep the centre line and the route to the radio clear.
scrap=mat('Acier thermolaqué · tôle froissée',(.079,.093,.092),.74,.44)
salt=mat('Béton gris · éclat de bordure',(.155,.162,.167),.91)
wx,wz=23.55,-36.30
def wreck(n,x,y,z,w,h,d,m,b=0):return box(n,wx+x,y,wz+z,w,h,d,m,b)
wreck('Épave · longerons abaissés',0,.30,0,3.98,.25,1.56,st,.063)
wreck('Épave · caisse cabossée',.08,.64,0,3.67,.43,1.58,scrap,.103)
wreck('Épave · coffre déformé',.94,.88,0,1.35,.20,1.52,scrap,.051)
wreck('Épave · pavillon enfoncé',-.23,1.39,0,1.49,.115,1.36,st,.052)
for s in (-1,1):
 for px in (-1.24,1.26):
  a=(wx+px,.331,wz+s*.69);b=(wx+px,.331,wz+s*.857)
  bar('Épave · pneu affaissé',a,b,.322,rubber,12)
  bar('Épave · moyeu terni',b,(wx+px,.331,wz+s*.884),.142,steel,10)
 for a,b in [((-1.38,.86,s*.69),(-.91,1.42,s*.62)),((.76,.86,s*.69),(.46,1.42,s*.62)),((-.14,.85,s*.76),(-.14,1.40,s*.67))]:
  bar('Épave · montant de caisse',(wx+a[0],a[1],wz+a[2]),(wx+b[0],b[1],wz+b[2]),.043,st,7)
 for u in (-.80,.25):
  wreck('Épave · poignée de porte',u,.84,s*.8,.17,.052,.04,steel,.011)
for s in (-1,1):
 wreck('Épave · optique sale',-1.865,.67,s*.54,.047,.151,.30,light,.016)
 wreck('Épave · optique arrière cassée',1.936,.699,s*.62,.049,.18,.23,suit,.012)
obj('Épave · capot plié', [v(wx+x,y,wz+z) for x,y,z in
 [(-1.92,.723,-.76),(-1.92,.73,.77),(-1.48,1.01,.71),(-1.40,.924,-.72),(-1.0,.883,.71),(-1.0,.96,-.73)]],
 [(0,3,2,1),(3,5,4,2)],scrap)
# Facettes irrégulières de béton; elles occupent les bords, pas l’itinéraire.
for cx,cz,n in [(20.9,-36.92,16),(24.5,-37.43,18),(20.2,-46.61,18),(42.7,-36.79,15),(49.8,-47.18,13)]:
 for j in range(n):
  x=cx+(random.random()-.5)*2.65;z=cz+(random.random()-.5)*.64
  w=.08+random.random()*.32;d=.064+random.random()*.28;h=.041+random.random()*.104
  a=random.random()*math.tau;p=[]
  for y,k in [(0,1),(h,.67)]:
   for q in range(5):
    q=q/5*math.tau;a2=q+a
    p.append(v(x+math.cos(a2)*w*k,y,z+math.sin(a2)*d*k))
  obj('Rue · béton de bordure fracturée',p,[(9,8,7,6,5)]+[(i,(i+1)%5,(i+1)%5+5,i+5) for i in range(5)],salt if j%3 else scrap)
for x,z in [(18.4,-37.10),(28.78,-46.54),(42.88,-37.02),(51.8,-46.58)]:
 box('Rue · cadre d’avaloir',x,.031,z,.72,.041,.32,st,.009)
 for j in range(9):box('Rue · barre d’avaloir',x-.292+j*.073,.056,z,.043,.018,.27,steel)

# World UVs and batches: compact deterministic equal-material buckets.
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get();buckets={}
for o in sorted(list(S.objects),key=lambda p:p.name):
 e=o.evaluated_get(deps);m=bpy.data.meshes.new_from_object(e)
 if not m.polygons or not m.materials:continue
 m.transform(o.matrix_world);m.calc_loop_triangles()
 material=m.materials[0];chunk=('Quartier04',material)
 if chunk not in buckets:buckets[chunk]=[[],[]]
 verts,faces=buckets[chunk];off=len(verts);verts.extend([tuple(w.co) for w in m.vertices]);faces.extend([[off+i for i in p.vertices] for p in m.polygons]);bpy.data.meshes.remove(m)
for o in list(S.objects):bpy.data.objects.remove(o,do_unlink=True)
for (section,material),(verts,faces) in sorted(buckets.items(),key=lambda i:(i[0][0],i[0][1].name)):
 o=obj(section+'_'+material.name,verts,faces,material);uv=o.data.uv_layers.new(name='SurfaceUV')
 for p in o.data.polygons:
  axis=max(range(3),key=lambda j:abs(p.normal[j]));a,b=[i for i in range(3) if i!=axis]
  for l in p.loop_indices:
   co=o.data.vertices[o.data.loops[l].vertex_index].co;uv.data[l].uv=(co[a]/2.4,co[b]/2.4)
 o.select_set(True)
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out/'quartier-secours.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'quartier-secours.blend'),compress=True)
