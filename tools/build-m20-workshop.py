"""Blender 4.3: blender -b -t 2 -P tools/build-m20-workshop.py -- OUTPUT_DIRECTORY."""
import bpy, sys, math
from mathutils import Vector
from pathlib import Path
from math import sin,cos,pi
sys.path.insert(0,str(Path(__file__).resolve().parent))
from m20_material_atlas import uv_atlas,packed_preview

out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
palette={
 'steel':(.46,.51,.54),'carbon':(.096,.12,.134),'petrol':(.095,.215,.245),
 'olive':(.22,.29,.21),'sand':(.37,.34,.24),'rust':(.39,.17,.078),
 'amber':(.83,.43,.075),'ice':(.11,.59,.78),'pink':(.76,.14,.38),
 'paper':(.65,.61,.49),'rubber':(.038,.044,.049),'white':(.58,.65,.66)
}
assets={}
def new(name):
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    col=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(col)
    assets[name]=col
    return col
def setpart(o,n,c):
    o.name=n;data=o.data
    attr=data.color_attributes.new(name='Surface',type='BYTE_COLOR',domain='POINT');data.color_attributes.active_color=attr
    for v in attr.data:v.color=(*palette[c],1)
    o['finish']=c;return o
def box(n,x,y,z,w,d,h,c,b=.027,angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if b:
        m=o.modifiers.new('Arêtes adoucies','BEVEL');m.width=b;m.segments=1
        bpy.ops.object.modifier_apply(modifier=m.name)
    o.rotation_euler.z=angle
    return setpart(o,n,c)
def cylinder(n,a,b,r,c,segments=12,r2=None):
    a,b=Vector(a),Vector(b);v=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=segments,radius1=r,radius2=r if r2 is None else r2,depth=v.length,location=(a+b)*.5)
    o=bpy.context.object;o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
    return setpart(o,n,c)
def pipe(n,coords,r,c):
    v=[Vector(p) for p in coords];seg=9;verts=[];faces=[]
    for i,pt in enumerate(v):
        t=(v[min(i+1,len(v)-1)]-v[max(0,i-1)]).normalized()
        u=t.cross(Vector((0,1,0))).normalized()
        if u.length<.1:u=t.cross(Vector((1,0,0))).normalized()
        w=t.cross(u)
        verts.extend(pt+r*(cos(k*2*pi/seg)*u+sin(k*2*pi/seg)*w) for k in range(seg))
    for j in range(len(v)-1):
        for k in range(seg):faces.append((j*seg+k,j*seg+(k+1)%seg,(j+1)*seg+(k+1)%seg,(j+1)*seg+k))
    faces.extend([tuple(reversed(range(seg))),tuple(range((len(v)-1)*seg,len(v)*seg))])
    data=bpy.data.meshes.new(n);data.from_pydata(verts,[],faces);data.update()
    o=bpy.data.objects.new(n,data);bpy.context.collection.objects.link(o)
    for f in data.polygons:f.use_smooth=len(f.vertices)==4
    return setpart(o,n,c)
def sled(w,d,c='carbon'):
    for y in [-d*.37,d*.37]:box('Patin posé',0,y,.09,w*.90,.17,.18,c,.036)
def fasteners(x,y,z,w,h,depth=-.036):
    for dx in [-w,w]:
        for dz in [-h,h]:cylinder('Vis captive',(x+dx,y,z+dz),(x+dx,y+depth,z+dz),.031,'steel',6)
def lamp(x,y,z,c,w=.09):box('Voyant protégé',x,y,z,w,.025,.048,c,.007)

def radio():
    sled(2.45,1.65);box('Châssis de camp',0,.08,.56,2.25,1.44,.95,'olive',.085)
    box('Tiroir antennes',-.43,-.69,.67,1.03,.12,.43,'carbon');box('Poignée',-.43,-.8,.67,.40,.09,.062,'steel')
    box('Tablette anti-choc',0,-.02,1.06,2.42,1.42,.15,'steel',.06)
    box('Émetteur radio',-.24,-.11,1.37,1.60,.91,.48,'olive',.082)
    box('Façade radio',-.24,-.58,1.35,1.48,.06,.37,'carbon')
    box('Fréquences',-.47,-.622,1.42,.68,.018,.12,'ice',.02)
    for i in range(3):cylinder('Sélecteur',(.19+i*.13,-.62,1.35),(.19+i*.13,-.70,1.35),.043,'steel',8)
    for i in range(4):box('Aération',-.68+i*.22,-.631,1.25,.13,.025,.021,'steel',.004)
    box('Combiné',.89,-.30,1.26,.24,.63,.24,'rubber',.056,pi*.11)
    pipe('Cordon du combiné',[(.88,-.43,1.24),(1.05,-.65,1.11),(1.02,-.81,.94),(.53,-.76,1.22)],.035,'carbon')
    cylinder('Pied antenne',(.7,.44,1.14),(.7,.44,1.41),.083,'steel')
    cylinder('Antenne',(.7,.44,1.4),(.77,.48,2.79),.024,'steel',8,.012)
    fasteners(-.24,-.605,1.35,.67,.142,-.014)

def volute():
    verts=[];faces=[];N=20
    # True asymmetric cast casing: the shell swells under its offset outlet
    # rather than making a straight cylinder with a tube glued onto it.
    rings=[(.28,.55),(.39,.66),(.69,.66),(1.00,.60),(1.17,.54)]
    for x,r in rings:
        for i in range(N):
            a=2*pi*i/N
            t=max(0,sin(a))**4
            verts.append((x,cos(a)*r*(1+.11*t),1.07+sin(a)*r*(1+.24*t)))
    for j in range(len(rings)-1):
        for i in range(N):faces.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
    faces.extend([tuple(reversed(range(N))),tuple(range((len(rings)-1)*N,len(rings)*N))])
    data=bpy.data.meshes.new('Volute');data.from_pydata(verts,[],faces);data.update()
    o=bpy.data.objects.new('Volute bombée et dissymétrique',data);bpy.context.collection.objects.link(o)
    for f in data.polygons:f.use_smooth=len(f.vertices)==4
    setpart(o,'Volute bombée et dissymétrique','petrol')

def pump():
    sled(3.55,2.1);box('Lit de pompe',0,.04,.30,3.2,1.85,.29,'steel',.055)
    for x in [-.94,.76]:box('Semelle moteur',x,.04,.59,.66,1.15,.42,'petrol',.054)
    cylinder('Moteur',(-1.59,0,1.07),(-.28,0,1.07),.51,'petrol',18)
    cylinder('Couvercle moteur',(-1.71,0,1.07),(-1.48,0,1.07),.52,'steel',18,.55)
    for k in range(9):
        a=k*pi/4; y=cos(a)*.52;z=1.07+sin(a)*.52
        o=box('Aile de refroidissement',-.96,y,z,1.0,.068,.12,'carbon',.013);o.rotation_euler.x=a
    cylinder('Accouplement isolé',(-.40,0,1.07),(.37,0,1.07),.28,'carbon',14)
    volute()
    for x,r in [(.29,.70),(1.12,.64),(1.60,.41)]:
        cylinder('Bride usinée',(x-.054,0,1.07),(x+.054,0,1.07),r,'steel',16)
        for k in range(8):
            a=k*pi/4;y=cos(a)*(r-.062);z=1.07+sin(a)*(r-.062)
            cylinder('Vis de bride',(x+.052,y,z),(x+.092,y,z),.033,'carbon',6)
    cylinder('Refoulement latéral',(1.12,0,1.07),(1.73,0,1.07),.32,'petrol')
    pipe('Col de refoulement',[(.61,0,1.5),(.61,0,1.94),(.59,.04,2.16),(.38,.13,2.34),(.03,.24,2.4),(-.38,.35,2.4)],.20,'petrol')
    cylinder('Bride haute',(-.40,.35,2.4),(-.47,.37,2.4),.26,'steel')
    box('Boîtier moteur',-.92,-.53,1.32,.56,.45,.37,'carbon',.041)
    for x in [-1.17,-.67]:
        cylinder('Bague de fixation du boîtier',(x,-.73,1.43),(x,-.78,1.43),.034,'steel',8)
    box('Étiquette pression',-.92,-.772,1.36,.40,.025,.135,'ice')
    pipe('Flexible de retour',[(1.43,-.02,1.11),(1.51,-.47,1.05),(1.31,-.85,.87),(.58,-.83,.56),(.31,-.65,.42)],.053,'rubber')

def archive():
    sled(2.94,1.94)
    box('Enveloppe d’archive',0,.10,1.5,2.99,1.74,2.66,'petrol',.11)
    box('Cadre encastré',0,-.775,1.53,2.70,.09,2.40,'carbon',.045)
    for x in [-.63,.63]:
        box('Module extractible',x,-.85,1.51,1.18,.16,2.21,'steel',.065)
        for i in range(6):
            z=.67+i*.31
            box('Tiroir LTO',x,-.95,z,1.04,.10,.245,'carbon',.021)
            box('Poignée en creux',x-.15,-1.014,z,.45,.036,.059,'petrol',.012)
            lamp(x+.39,-1.011,z,'ice' if i in (0,3) else 'amber',.068)
    box('Coiffe trapézoïdale',0,.05,2.93,2.81,1.63,.20,'olive',.066)
    box('Rail haut',0,-.786,2.68,2.63,.09,.08,'steel')
    for x in [-1.34,1.34]:
        box('Retour de tôle plié',x,-.85,1.54,.085,.12,2.24,'petrol',.028)
    for s in [-1,1]:
        for z in [.49,2.48]:box('Prise de levage',s*1.48,.12,z,.10,.42,.18,'carbon')
    fasteners(0,-.83,1.54,1.29,1.04)

def memorydesk():
    sled(3.31,2.11)
    for x in [-1.36,1.29]:box('Montant incliné',x,.10,.66,.28,1.57,1.25,'steel',.08)
    box('Plateau arrondi',0,0,1.22,3.34,2.10,.20,'carbon',.10)
    box('Châssis console courbe',.42,.35,1.63,2.05,.82,.65,'petrol',.10)
    box('Écran en retrait',.42,-.084,1.72,1.69,.060,.41,'carbon',.04)
    for x in [-.52,1.36]:
        box('Joue sertie de la console',x,-.11,1.68,.11,.08,.51,'steel',.035)
    box('Ligne de mémoire',.37,-.128,1.74,1.42,.020,.073,'ice',.01)
    for i in range(6):box('Touche',-.55+i*.24,-.43,1.33,.16,.17,.043,'steel',.020)
    box('Support de cartouche',-.99,.37,1.39,.64,.59,.21,'steel',.041)
    box('Mémoire amovible',-.99,.35,1.52,.47,.42,.11,'pink',.041)
    pipe('Faisceau gainé',[(1.29,.49,.35),(1.33,.63,.72),(1.28,.68,1.29),(.99,.53,1.46)],.048,'rubber')

def memorial():
    sled(3.45,2.17);box('Socle bas minéral',0,.04,.27,3.51,1.98,.34,'carbon',.061)
    for s,c in [(-1,'pink'),(1,'ice')]:
        x=s*.86
        box('Monolithe plié',x,.33,1.45,1.42,.81,2.45,'steel',.105)
        box('Niche sombre',x,-.104,1.66,1.14,.11,1.62,'carbon',.082)
        box('Souvenir enchâssé',x,-.182,1.78,.78,.073,.95,'petrol',.076)
        box('Ligne de veille',x,-.237,1.24,.75,.026,.067,c,.017)
        box('Plaque de mémoire',x,-.196,.87,.94,.085,.20,'sand',.03)
        fasteners(x,-.195,1.65,.51,.73,-.032)
    box('Traverse discrète',0,.49,2.65,3.32,.43,.22,'carbon',.062)

def barricade():
    for x in [-1.22,1.22]:box('Semelle lourde',x,0,.14,.57,1.77,.28,'carbon',.064)
    box('Cœur composite',0,0,.75,3.43,1.19,1.12,'olive',.104)
    box('Épaulement biseauté',0,-.15,1.32,3.51,.85,.23,'steel',.073)
    for x in [-1.37,1.37]:
        box('Renfort de levage',x,-.42,.82,.33,.72,1.32,'carbon',.053)
        box('Œillet',x,-.30,1.58,.44,.28,.14,'steel',.038)
        fasteners(x,-.81,.82,.10,.48)
    box('Traverse sacrificielle',0,-.62,.76,2.23,.12,.45,'carbon',.057)
    for i in range(7):
        o=box('Marquage contrasté',-.86+i*.28,-.689,.76,.14,.019,.286,'amber',.008)
        o.rotation_euler.y=.38

def breaker():
    sled(2.21,1.6);box('Armoire blindée',0,.095,1.48,2.22,1.54,2.64,'carbon',.089)
    box('Casquette rabattue',0,.075,2.86,2.31,1.61,.17,'steel',.058)
    box('Porte lambrissée',-.32,-.701,1.51,1.42,.15,2.33,'olive',.065)
    box('Montant instrumentation',.74,-.716,1.53,.47,.16,2.15,'petrol',.047)
    box('Cadre sectionneur',-.24,-.802,1.69,.81,.07,.45,'carbon')
    box('Poignée coudée',-.36,-.89,1.69,.20,.18,.11,'amber')
    for i in range(4):lamp(.74,-.82,2.28-i*.25,'ice' if i==0 else 'amber',.135)
    for i in range(5):box('Fente de ventilation',-.24,-.805,.52+i*.08,.92,.026,.037,'carbon',.006)
    fasteners(-.32,-.795,1.49,.62,1.06)

def workbench():
    sled(3.47,2.15)
    for x in [-1.22,1.22]:box('Jam­bage de reconstruction',x,0,.72,.44,1.75,1.36,'steel',.076)
    box('Plateau d’atelier',0,0,1.39,3.48,2.01,.22,'petrol',.093)
    box('Chariot de rangement',.81,.06,.90,1.07,1.49,.61,'olive',.075)
    for z in [.71,.93,1.15]:box('Poignée tiroir',.81,-.728,z,.63,.074,.063,'carbon',.016)
    box('Panneau d’outils',0,.81,1.94,3.18,.13,.96,'carbon',.052)
    for x,z in [(-1,1.86),(-.46,2.11),(.18,1.84),(.7,1.93)]:
        o=box('Clé plate',x,.718,z,.091,.060,.35,'steel',.02);o.rotation_euler.y=.31
    box('Étau',-1.10,-.45,1.54,.64,.48,.17,'olive',.049)
    for x in [-1.28,-.92]:box('Mors',x,-.45,1.68,.17,.32,.13,'steel',.029)
    cylinder('Vis d’étau',(-1.22,-.80,1.59),(-1.22,-.41,1.59),.051,'steel',10)

def fielddesk():
    sled(3.43,2.1)
    for x in [-1.25,1.26]:
        box('Pied renforcé',x,.10,.55,.31,1.67,.95,'olive',.065)
        box('Équerre',x,-.55,.97,.56,.45,.25,'steel',.038)
    box('Plan de travail',0,0,1.08,3.44,2.08,.20,'olive',.11)
    box('Écran tactique',.65,.53,1.54,1.13,.37,.57,'carbon',.073)
    box('Carte de garde',.65,.313,1.56,.91,.06,.37,'ice',.044)
    for z in [.54,.82]:box('Tiroir radio',-1.10,-.87,z,.75,.19,.15,'steel',.045)
    box('Dossier carton',-.72,-.34,1.22,.58,.69,.07,'sand')
    box('Feuilles',-.70,-.34,1.26,.49,.59,.024,'paper',.008,-.15)
    box('Accessoire fermé',1.33,-.38,1.29,.29,.45,.22,'carbon',.040)

def bunk():
    sled(3.30,1.85)
    for x in [-1.24,1.20]:
        box('Piètement repliable',x,0,.37,.19,1.58,.65,'olive',.052)
        for y in [-.69,.69]:
            box('Articulation',x,y,.57,.34,.15,.28,'steel',.047)
    box('Cadre tubulaire',0,0,.76,3.35,1.72,.22,'olive',.07)
    box('Matelas à bourrelets',0,0,.93,3.18,1.58,.26,'sand',.113)
    box('Oreiller écrasé',-1.04,.02,1.09,.75,1.17,.23,'paper',.112)
    box('Couverture pliée',.32,.02,1.10,1.90,1.39,.14,'olive',.062)
    for x in [.69,1.02,1.22]:box('Couture chaîne',x,.02,1.178,.026,1.26,.014,'sand',.004)

def bench():
    sled(3.33,1.86)
    for x in [-1.23,1.24]:
        box('Pied industriel',x,0,.34,.18,1.52,.62,'steel',.054)
        box('Retour dossier',x,.51,.98,.18,.19,.83,'steel',.037)
    box('Cadre de siège',0,0,.65,3.40,1.59,.18,'carbon',.049)
    for x in [-1.09,0,1.09]:
        box('Assise cousue',x,-.02,.79,1.01,1.38,.19,'petrol',.074)
        box('Dossier incliné',x,.60,1.19,1.01,.22,.59,'petrol',.08)
    for x in [-1.52,1.52]:box('Accoudoir',x,-.05,1.01,.17,.89,.14,'steel',.049)

def spool():
    sled(2.42,2.12);box('Berceau de touret',0,.02,.28,2.42,1.88,.37,'olive',.072)
    cylinder('Âme du tambour',(-.96,0,1.22),(.96,0,1.22),.78,'carbon',22)
    for s in [-1,1]:
        cylinder('Flasque biseauté',(s*.83,0,1.22),(s*1.03,0,1.22),1.04,'steel',24,1.0)
        cylinder('Moyeu de levage',(s*1.03,0,1.22),(s*1.15,0,1.22),.30,'carbon',12)
        for k in range(6):
            a=k*pi/3;y=sin(a)*.83;z=1.22+cos(a)*.83
            cylinder('Rivet de flasque',(s*1.03,y,z),(s*1.065,y,z),.048,'sand',6)
    points=[]
    for i in range(104):
        a=i*pi/8;points.append((-.78+1.55*i/103,sin(a)*.81,1.22+cos(a)*.81))
    pipe('Câble enroulé',points,.069,'rubber')

def battery():
    sled(3.25,2.1)
    box('Bac anti-fuite',0,.04,.32,3.22,1.94,.39,'carbon',.073)
    for i,x in enumerate([-1.01,0,1.01]):
        box('Bloc accumulateur',x,.05,1.23,.94,1.72,1.54,'olive',.067)
        box('Capot bornes',x,.05,2.06,1.02,1.83,.24,'steel',.059)
        for q in [-1,1]:cylinder('Borne',(x+q*.24,.34,2.14),(x+q*.24,.34,2.30),.093,'amber' if q==1 else 'carbon',10)
        box('Plaque de contrôle',x,-.84,1.51,.64,.047,.30,'carbon',.031)
        lamp(x-.12,-.877,1.55,'ice',.15)
        for z in [.75,.88,1.01]:box('Prise de manutention',x,-.84,z,.47,.074,.042,'steel',.011)
    pipe('Liaison série',[(-.76,.34,2.28),(-.49,.33,2.46),(-.24,.34,2.28)],.046,'carbon')
    pipe('Liaison série',[(.24,.34,2.28),(.51,.33,2.46),(.77,.34,2.28)],.046,'carbon')

def display():
    sled(3.50,1.9);box('Embase lestée',0,.17,.32,3.44,1.75,.39,'carbon',.067)
    for x in [-1.10,1.10]:box('Support d’archives',x,.31,1.27,.28,.46,1.94,'steel',.071)
    box('Cadre mural de données',0,.23,2.16,3.31,.45,1.36,'petrol',.107)
    box('Gorge écran',0,-.015,2.18,3.03,.10,1.13,'carbon',.062)
    for x in [-.76,.76]:
        box('Écran en retrait',x,-.083,2.19,1.31,.052,.90,'petrol',.042)
        for z in [1.91,2.04,2.17,2.31]:
            box('Piste de lecture',x,-.117,z,.91 if z==2.31 else .64,.016,.028,'ice' if x<0 else 'pink',.006)
    box('Bac de service',0,-.19,1.15,2.65,.59,.14,'steel',.050)

def build(name, fn):
    new(name);fn()
    m=bpy.data.materials.new('Finitions PBR');m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Metallic'].default_value=.28;p.inputs['Roughness'].default_value=.50
    c=m.node_tree.nodes.new('ShaderNodeVertexColor');c.layer_name='Surface';m.node_tree.links.new(c.outputs['Color'],p.inputs['Base Color'])
    objects=list(bpy.context.scene.objects)
    for o in objects:
        o.data.materials.append(m)
        uv_atlas(o,o['finish'])
    original=set(m.node_tree.nodes)
    packed_preview(m,use_vertex=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')))
    for node in list(m.node_tree.nodes):
        if node not in original:m.node_tree.nodes.remove(node)
    m.node_tree.links.new(c.outputs['Color'],p.inputs['Base Color'])
    bpy.ops.object.select_all(action='SELECT')
    bpy.context.view_layer.objects.active=objects[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',export_vertex_color='ACTIVE',export_texcoords=True,export_cameras=False,export_lights=False)

for name,fn in [('fielddesk',fielddesk),('bunk',bunk),('bench',bench),('spool',spool),('battery',battery),('display',display),('radio',radio),('pump',pump),('archive',archive),('memorydesk',memorydesk),('memorial',memorial),('barricade',barricade),('breaker',breaker),('workbench',workbench)]:
    if len(sys.argv)<=sys.argv.index('--')+2 or name in sys.argv[sys.argv.index('--')+2:]:build(name,fn)
