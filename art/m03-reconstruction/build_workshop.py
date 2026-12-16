"""03.03, atelier de maintenance. Géométrie neuve, coordonnées en mètres."""
import bpy
import math
from mathutils import Vector

def build_workshop(S,y0,box,bar,mat,lamp,typeface):
    old=set(S.objects)
    beton=mat('Atelier / béton de service',(.177,.19,.195),.61,bump=.028)
    masonry=mat('Atelier / béton mural hydrofugé',(.30,.30,.275),.77,bump=.031)
    roof=mat('Atelier / tôle galvanisée sombre',(.10,.12,.126),.48,.48,bump=.008)
    steel=mat('Atelier / acier bleui',(.13,.135,.139),.33,.68,bump=.006)
    yellow=mat('Atelier / jaune sécurité patiné',(.45,.264,.04),.53,.28,bump=.011)
    orange=mat('Atelier / ocre du pont roulant',(.43,.182,.032),.54,.35,bump=.009)
    red=mat('Atelier / peinture rouge des servantes',(.34,.056,.033),.48,.25,bump=.006)
    black=mat('Atelier / caoutchouc nitrile',(.031,.035,.034),.70,bump=.004)
    alu=mat('Atelier / tige chromée',(.45,.48,.495),.27,.85,bump=.001)
    signmat=mat('Atelier / lettres crème usées',(.58,.54,.42),.63)
    panel=mat('Atelier / diffuseur industriel',(.67,.81,1),.35,e=3)
    screen=mat('Atelier / terminal local bleu',(.046,.27,.54),.44,e=1.4)
    amber=mat('Atelier / indicateur hydraulique',(.76,.27,.06),.43,e=.8)

    def b(n,x,y,z,w,d,h,m,bevel=0): return box(n,x,y0+y,z,w,d,h,m,bevel)
    def rod(n,a,c,t,m): return bar(n,(a[0],y0+a[1],a[2]),(c[0],y0+c[1],c[2]),t,m)
    def sign(n,x,y,z,k,normal=(-1,0,0),m=signmat):return typeface(n,(x,y0+y,z),k,m,normal)
    def cylinder(n,a,b,r,m,vertices=18):
        A,C=Vector(a),Vector(b);P=(A+C)*.5
        count=vertices
        ring=[(r*math.cos(2*math.pi*j/count),r*math.sin(2*math.pi*j/count)) for j in range(count)]
        depth=(C-A).length
        points=[(x,y,z) for z in (-depth/2,depth/2) for x,y in ring]
        surfaces=[tuple(range(count-1,-1,-1)),tuple(range(count,2*count))]
        surfaces.extend((i,(i+1)%count,(i+1)%count+count,i+count) for i in range(count))
        g=bpy.data.meshes.new(n);g.from_pydata(points,[],surfaces);g.materials.append(m)
        o=bpy.data.objects.new(n,g);S.collection.objects.link(o);o.location=(P.x,y0+P.y,P.z)
        o.rotation_euler=(C-A).to_track_quat('Z','Y').to_euler()
        for p in g.polygons:p.use_smooth=vertices>6 and len(p.vertices)==4
        return o
    def tube(n,pts,radius,m,loop=False):
        cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.resolution_u=9;cu.bevel_depth=radius;cu.bevel_resolution=2
        spl=cu.splines.new('BEZIER');spl.bezier_points.add(len(pts)-1);spl.use_cyclic_u=loop
        for o,(x,y,z) in zip(spl.bezier_points,pts):o.co=(x,y0+y,z);o.handle_left_type='AUTO';o.handle_right_type='AUTO'
        ob=bpy.data.objects.new(n,cu);S.collection.objects.link(ob);cu.materials.append(m);return ob
    def beam(name,x,y,z,l,height,m,axis='x'):
        a,d=(l,.27) if axis=='x' else (.27,l)
        b(name+' · âme',x,y,z,a*.62 if axis=='y' else a,d*.62 if axis=='x' else d,height,m)
        for dz in (-height/2,height/2):b(name+' · semelle',x,y,z+dz,a,d,.052,m,.008)
    def light(name,x,y,z,w,energy,colour):
        b(name+' · boîtier',x,y,z+.065,w,.30,.13,steel,.025)
        b(name+' · diffuseur',x,y,z,w*.94,.236,.037,panel,.012)
        lamp(name,(x,y0+y,z-.045),(x,y0+y,.40),energy,colour,min(w,1.3))

    # Entrance is at sidewalk height; workshop slab continues without a jump.
    b('Atelier · dalle armée',21.3,0,.067,20.56,11.67,.132,beton)
    b('Atelier · seuil encastré',10.98,0,.117,.48,4.32,.031,steel,.006)
    for y in (-5.78,5.78):
        b('Atelier · mur de refend',21.23,y,2.61,20.32,.27,5.00,masonry)
        b('Atelier · plinthe anti-choc',21.23,y-math.copysign(.16,y),.43,20.29,.102,.41,roof)
    # Actual opening to the yard; it shares the central work aisle.
    for y in (-3.50,3.50):
        b('Atelier · mur de fond côté cour',31.36,y,2.61,.34,4.58,5.00,masonry)
    b('Atelier · linteau de la porte de cour',31.36,0,3.97,.34,2.48,2.28,masonry)
    for y in (-1.18,1.18):b('Atelier · montant de sas arrière',31.34,y,1.48,.26,.12,2.69,steel,.026)
    b('Atelier · rail de l’accès cour',31.33,0,2.79,.27,2.44,.115,steel,.02)
    b('Atelier · seuil continu vers la cour',31.39,0,.123,.45,2.35,.028,steel,.008)
    b('Atelier · plafond sous immeuble',15.17,0,3.69,8.48,11.64,.25,masonry)
    for y in (-3.95,3.95):b('Atelier · jambage sur avenue',11.19,y,1.91,.35,3.25,3.57,masonry,.055)
    b('Atelier · traverse haute du porche',11.19,0,3.51,.35,4.90,.39,masonry,.04)
    for y in (-2.26,2.26):
        b('Atelier · montant de porte sectionnelle',11.04,y,1.66,.25,.145,3.08,steel,.022)
        b('Atelier · sabot de protection',11.43,y, .56,.15,.13,.82,yellow,.034)
    for i in range(5):b('Atelier · lame remontée de porte',11.17,0,3.226+i*.083,.16,4.54,.081,roof,.008)
    b('Atelier · cadre de l’enseigne',10.96,0,3.64,.17,3.60,.31,steel,.019)
    sign('MAINTENANCE',10.86,0,3.635,.207)
    # Gable closes the rear end of the work bay under the sloped roof.
    for xx in (31.22,31.48):
        points=[(xx,y0-5.8,5.00),(xx,y0+5.8,5.00),(xx,y0,6.12)]
        g=bpy.data.meshes.new('Pignon métallique');g.from_pydata(points,[],[(0,1,2)]);g.materials.append(roof)
        ob=bpy.data.objects.new('Pignon métallique fermé',g);S.collection.objects.link(ob)
    # Back extension and stepped cladding behind the street-facing building.
    for y in (-2.93,2.93):
        plate=b('Atelier · pan incliné de toiture',25.31,y,5.62,12.58,6.17,.169,roof,.022)
        plate.rotation_euler[0]=-math.copysign(.18,y)
    for x in (20.06,24.3,28.27,31.12):
        for y in (-5.44,5.44):
            b('Poteau de charpente · patin boulonné',x,y,.18,.48,.47,.12,steel,.022)
            b('Poteau de charpente · âme',x,y,2.56,.19,.25,4.56,steel)
            for dx in (-.11,.11):b('Poteau de charpente · aile',x+dx,y,2.56,.052,.39,4.56,steel)
        beam('Portique transversal',x,0,4.42,11.08,.29,steel,'y')
        for s in (-1,1):
            rod('Fermette · arbalétrier',(x,s*5.45,4.50),(x,0,6.01),.132,steel)
            rod('Fermette · diagonale',(x,s*2.35,4.57),(x,0,6.02),.085,steel)
    for y in (-4.65,4.65):
        beam('Chemin de roulement',25.61,y,4.14,10.66,.25,steel)
    beam('Pont roulant · poutre ocre',25.62,0,4.23,9.58,.42,orange,'y')
    for y in (-4.54,4.54):b('Pont roulant · sommier',25.60,y,4.05,.72,.43,.22,orange,.047)
    b('Palan · corps du chariot',25.62,1.36,3.93,.48,.53,.27,yellow,.039)
    cylinder('Palan · tambour',(25.38,1.39,3.91),(25.86,1.39,3.91),.101,steel)
    for dy in (-.053,.053):cylinder('Palan · câble tendu',(25.64,1.36+dy,3.88),(25.64,1.36+dy,2.72),.016,steel,10)
    tube('Palan · crochet forgé',[(25.64,1.36,2.76),(25.64,1.37,2.54),(25.64,1.48,2.47),(25.64,1.58,2.54),(25.64,1.58,2.63)],.046,steel)
    light('Atelier / porche',12.23,0,3.37,1.43,105,(1,.79,.53))
    light('Atelier / manifeste',16.65,-2.36,3.36,1.75,195,(.71,.82,1))
    light('Atelier / axe de travail',20.17,-1.30,4.31,2.24,285,(.86,.89,1))
    light('Atelier / levage',26.32,.11,4.10,1.91,330,(1,.79,.53))
    light('Atelier / second établi',28.43,-3.57,4.26,1.81,265,(.74,.81,1))

    for y in (-2.12,2.12):
        for i in range(13):
            b('Démarcation · voie de manutention',11.78+i*1.1,y,.134,.64,.063,.003,yellow)
    # Manifesto terminal sits beside the aisle, not in it.
    b('Pupitre du manifeste · châssis',16.57,-3.70,.57,.95,1.04,.89,steel,.060)
    b('Pupitre du manifeste · tablette',16.53,-3.69,1.06,1.09,1.21,.11,steel,.034)
    monitor=b('Terminal · coque inclinée',16.79,-3.68,1.43,.16,.67,.40,black,.038);monitor.rotation_euler[1]=-.18
    screenmesh=b('Terminal · affichage bleu',16.69,-3.68,1.43,.035,.572,.303,screen,.016);screenmesh.rotation_euler[1]=-.18
    sign('CONVOI 02',16.664,-3.68,1.432,.087,m=signmat)
    b('Terminal · clavier',16.27,-3.69,1.14,.36,.57,.057,black,.017)
    sign('MANIFESTE',16.02,-3.68,.74,.116)
    b('Terminal · bouton d’alimentation',16.049,-3.42,.96,.027,.059,.054,amber,.010)
    tube('Terminal · faisceau vers goulotte',[(16.95,-3.72,1.17),(17.10,-3.89,.83),(17.02,-4.26,.51),(17.02,-5.65,.42)],.025,black)

    # Working bench, two heavy rails, V cradle, removable cylinder as one tagged group.
    for y in (.70,1.67):
        b('Banc de levage · longeron jaune',26.68,y,.55,3.58,.20,.25,yellow,.037)
        b('Banc de levage · glissière acier',26.68,y,.704,3.57,.14,.052,steel,.012)
        for x in (25.17,28.22):
            b('Banc de levage · pied mécanosoudé',x,y,.34,.26,.23,.46,steel,.032)
            b('Banc de levage · semelle',x,y,.168,.42,.40,.059,steel,.014)
            for dx in (-.144,.144):
                for dy in (-.135,.135):cylinder('Banc · goupille de sol',(x+dx,y+dy,.187),(x+dx,y+dy,.225),.026,alu,6)
    for x in (25.61,27.80): b('Banc de levage · traverse',x,1.18,.59,.24,1.20,.17,steel,.025)
    for x in (25.76,27.53):
        for dy in (-.28,.28):
            pad=b('Vé de manutention · mors',x,1.19+dy,.847,.32,.18,.14,steel,.020)
            pad.rotation_euler[0]=math.copysign(.60,dy)
    movable=bpy.data.objects.new('Vérin à déposer · ancre du futur objectif',None)
    S.collection.objects.link(movable);movable.location=(26.68,y0+1.19,1.0);movable['objectif']='verin'
    parts=[]
    def cy(n,x1,x2,r,m,segments=22):
        o=cylinder(n,(x1,1.19,1.0),(x2,1.19,1.0),r,m,segments);parts.append(o);return o
    cy('Vérin · fût de protection',25.76,27.00,.177,yellow)
    cy('Vérin · bague de guidage',26.88,27.083,.195,steel)
    cy('Vérin · tige chromée',27.03,27.937,.077,alu)
    cy('Vérin · presse-étoupe',26.965,27.080,.117,black)
    cy('Vérin · talon',25.55,25.79,.187,steel)
    for x in (25.68,27.96):
        loop=[(x+.144*math.cos(j*2*math.pi/12),1.19,1+.144*math.sin(j*2*math.pi/12)) for j in range(12)]
        parts.append(tube('Vérin · œil de fixation ouvert',loop,.046,steel,True))
    for x in (26.11,26.80):
        parts.append(cylinder('Vérin · raccord fileté',(x,1.19,1.145),(x,1.19,1.237),.055,alu,6))
    bpy.context.view_layer.update()
    for o in parts:
        world=o.matrix_world.copy();o.parent=movable;o.matrix_world=world
    for x,dx in [(26.11,-.16),(26.80,.21)]:
        tube('Vérin · flexible détachable',[(x,1.19,1.241),(x+dx,1.33,1.41),(x+.21,1.88,1.16),(x+.53,2.30,.65),(28.92,2.79,.66)],.029,black)
    b('Groupe hydraulique · bâti',29.02,2.84,.39,.69,.52,.56,steel,.042)
    cylinder('Groupe hydraulique · moteur',(28.81,2.84,.77),(29.28,2.84,.77),.155,roof)
    cylinder('Groupe hydraulique · raccord',(28.95,2.64,.64),(28.95,2.44,.64),.058,alu,6)
    b('Groupe hydraulique · commande',28.66,2.73,.73,.081,.19,.17,black,.014)
    b('Groupe hydraulique · voyant',28.607,2.72,.754,.015,.055,.041,amber,.008)
    # Workshop furnishings live against the walls, leaving access to the bay.
    for x in (20.0,23.2,28.65):
        y=-4.85
        b('Établi · plan acier',x,y,1.04,2.72,.90,.09,steel,.023)
        b('Établi · tablier',x,y,.90,2.62,.75,.22,black,.025)
        for dx in (-1.20,1.20):
            for dy in (-.30,.30):b('Établi · pied',x+dx,y+dy,.55,.084,.085,.89,steel,.014)
        # Step the panel ahead of the column flanges. The rear brackets
        # extend to the wall; supports and fasteners stay behind the face.
        panel_y=y-.29
        for dx in (-.81,.81):
            for h in (1.36,2.03):
                b('Panneau · entretoise murale',x+dx,y-.641,h,.086,.626,.071,roof,.008)
        b('Panneau d’outillage',x,panel_y,1.67,2.70,.105,1.11,steel,.016)
        for dx in (-1.285,1.285):
            for h in (1.17,2.169):
                cylinder('Panneau · vis noyée',(x+dx,panel_y+.052,h),(x+dx,panel_y+.061,h),.012,alu,6)
        for j in range(5):
            xx=x-1.10+j*.36;h=1.85-(j%2)*.28
            rod('Panneau · clé suspendue',(xx,panel_y+.076,h),(xx+.07,panel_y+.076,h-.24),.036,alu)
            tube('Panneau · tête de clé',[(xx+.045,panel_y+.08,h-.24),(xx+.09,panel_y+.08,h-.27),(xx+.14,panel_y+.08,h-.225)],.019,alu)
        for dx in (-.88,.75):
            b('Servante · caisse rouge',x+dx,y+.20,.53,.67,.60,.84,red,.042)
            for z in (.38,.52,.65,.78):
                b('Servante · façade de tiroir',x+dx,y+.516,z,.62,.053,.108,red,.013)
                b('Servante · prise de tiroir',x+dx,y+.553,z+.028,.24,.048,.028,alu,.008)
            for dy in (-.23,.23):
                for dxx in (-.25,.25):cylinder('Servante · roulette',(x+dx+dxx,y+.2+dy-.023,.165),(x+dx+dxx,y+.2+dy+.023,.165),.052,black,12)
        for j in range(3):
            cylinder('Raccord de rechange',(x-.15+j*.24,y+.19,1.10),(x-.15+j*.24,y+.19,1.22),.055,alu,6)
    for x in (18.35,20.95,23.55,29.28):
        for dx in (-1,1):
            for y in (4.72,5.46):b('Rayonnage · profil perforé',x+dx,y,1.36,.091,.092,2.46,orange,.018)
        for j in range(4):
            z=.38+j*.60;b('Rayonnage · tablette',x,5.10,z,2.02,.81,.062,steel,.012)
            for i in range(3):
                xx=x-.64+i*.61
                b('Casier de pièces · fond',xx,5.14,z+.064,.52,.64,.07,roof,.016)
                for dx in (-.247,.247):b('Casier de pièces · joue',xx+dx,5.14,z+.142,.036,.64,.13,roof,.012)
                b('Casier de pièces · prise avant',xx,4.82,z+.152,.22,.043,.049,steel,.006)
    # Runner beneath the eaves; cables stay above the players.
    for s in (-1,1):
        for j in range(2):
            h=3.12+j*.23
            cylinder('Distribution · conduite peinte',(11.86,s*5.49,h),(30.64,s*5.49,h),.062,steel,12)
            for x in (13.22,17.74,22.26,26.78,30.43):
                cylinder('Distribution · bride',(x-.043,s*5.49,h),(x+.043,s*5.49,h),.087,alu,12)
    target=bpy.data.collections.new('03.03 Atelier technique');S.collection.children.link(target)
    for o in set(S.objects)-old:
        for collection in list(o.users_collection):collection.objects.unlink(o)
        target.objects.link(o)
    S['atelier_manifest_anchor']=[16.06,y0-3.68,1.17]
    S['atelier_verin_anchor']=[26.68,y0+1.19,1.0]


def validate_workshop(S,y0):
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    pairs=[((10.70,0),(29.63,0)),((10.70,-1.48),(29.63,-1.48)),((16.20,-.26),(16.20,-2.98)),((26.68,-1.05),(26.68,.42))]
    for a,b in pairs:
        for z in (.55,1.65):
            p=Vector((a[0],y0+a[1],z));q=Vector((b[0],y0+b[1],z));delta=q-p
            hit,*_,o,_m=S.ray_cast(deps,p,delta.normalized(),distance=delta.length)
            assert not hit, (p,q,o.name)
    verin=next(o for o in S.objects if o.get('objectif')=='verin')
    assert len(verin.children)==9
    panels=[o for o in S.objects if o.name.startswith('Panneau d’outillage')]
    flanges=[o for o in S.objects
             if o.name.startswith('Poteau de charpente · aile') and o.location.y<y0]
    assert len(panels)==3 and len(flanges)==8
    back=lambda o: min((o.matrix_world@Vector(v)).y for v in o.bound_box)
    front=lambda o: max((o.matrix_world@Vector(v)).y for v in o.bound_box)
    assert min(map(back,panels)) - max(map(front,flanges)) >= .045, 'Panneau et poteau se chevauchent'
    print('ATELIER : 8 rayons libres, terminal et vérin abordables, corps du vérin isolé.',flush=True)
