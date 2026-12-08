"""Annexe 03.02 : architecture, mobilier et deux états lumineux, en mètres."""
import bpy
import math
from mathutils import Vector

def build_clinic(S, origin, box, bar, mat, lamp, typeface):
    old=set(S.objects)
    y0=origin
    ivory=mat('Annexe / plâtre minéral blanc',(.58,.63,.66),.78,bump=.016)
    vin=mat('Annexe / vinyle médical gris froid',(.198,.23,.26),.37,bump=.005)
    navy=mat('Annexe / plinthe protections murales',(.074,.123,.160),.53)
    trim=mat('Annexe / aluminium brossé',(.23,.27,.29),.39,.60,bump=.003)
    steel=mat('Annexe / inox des postes',(.32,.35,.37),.29,.75,bump=.002)
    graphite=mat('Annexe / polymère technique',(.034,.051,.056),.50)
    teal=mat('Annexe / tissu imperméable',(.080,.22,.24),.83,bump=.005)
    foam=mat('Annexe / housse de matelas',(.49,.61,.59),.69,bump=.003)
    pink=mat('Annexe / polymère des kits roses',(.49,.050,.14),.56,bump=.003)
    books=[mat('Annexe / carton des dossiers '+str(i),c,.86) for i,c in enumerate([(.48,.45,.36),(.24,.30,.34),(.39,.23,.22)])]
    lum=mat('Annexe / dalle médicale 4100 K',(.54,.74,1),.29,e=2.2)
    green=mat('Annexe / voyant sous tension',(.09,.60,.39),.37,e=1.6)
    amber=mat('Annexe / éclairage de secours autonome',(1,.34,.075),.34,e=1.4)
    glass=mat('Annexe / verre feuilleté',(.56,.74,.79),.13)
    gn=glass.node_tree.nodes.get('Principled BSDF');gn.inputs['Transmission Weight'].default_value=.94;gn.inputs['IOR'].default_value=1.46
    crt=mat('Annexe / écran diagnostic',(.042,.29,.35),.47,e=.7)
    def b(n,x,y,z,w,d,h,m,bevel=0): return box(n,x,y0+y,z,w,d,h,m,bevel)
    def rod(n,a,c,t,m): return bar(n,(a[0],y0+a[1],a[2]),(c[0],y0+c[1],c[2]),t,m)
    def sign(n,x,y,z,k,normal=(1,0,0)): return typeface(n,(x,y0+y,z),k,navy,normal)
    def cylinder(n,x,y,z,r,d,m,across=False):
        bpy.ops.mesh.primitive_cylinder_add(vertices=18,radius=r,depth=d,location=(x,y0+y,z))
        o=bpy.context.object;o.name=n;o.data.materials.append(m)
        if across:o.rotation_euler[0]=math.pi/2
        for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
        return o

    b('Dalle continue de l’annexe',-16.60,0,.068,10.96,11.86,.132,vin)
    b('Seuil affleurant du sas',-11.04,0,.114,.45,3.8,.032,trim,.006)
    for y in (-5.85,5.85):
        b('Mur porteur latéral',-16.35,y,1.9,10.40,.26,3.8,ivory)
        b('Lisse pare-brancard',-16.35,y-math.copysign(.165,y),.78,10.40,.11,.21,navy,.025)
    b('Mur arrière du dispensaire',-21.51,0,1.9,.25,11.85,3.8,ivory)
    b('Lisse pare-brancard',-21.35,0,.78,.11,11.45,.21,navy,.025)
    b('Dalle haute du dispensaire',-16.35,0,3.67,10.42,11.85,.26,ivory)
    for i in range(9):
        for j in range(10):
            x=-11.72-i*1.12;y=-5.15+j*1.144
            b('Panneau acoustique de plafond',x,y,3.07,1.107,1.131,.045,ivory)
    for j in range(11):
        b('Ossature de plafond en T',-16.20,-5.72+j*1.144,3.039,10.09,.025,.035,trim)
    for i in range(10):
        b('Ossature de plafond en T',-11.16-i*1.12,0,3.037,.024,11.44,.037,trim)

    # Clear two-leaf entrance and a glazed clinical partition with a 2.36 m bay.
    for y in (-1.88,1.88):
        b('Montant du sas d’entrée',-11.01,y,1.53,.14,.12,3.06,trim)
    b('Traverse du sas d’entrée',-11.01,0,3.02,.16,3.84,.13,trim)
    for y in (-1.59,1.59):
        b('Vantail vitré coulissant ouvert',-11.18,y,1.50,.063,.38,2.88,glass)
        b('Poignée du sas',-11.08,y,1.11,.075,.22,.035,trim,.015)
    for sgn in (-1,1):
        for i in range(3):
            y=sgn*(1.9+1.49*i)
            b('Allège de cloison médicale',-16.58,y,.41,.13,1.47,.74,ivory)
            b('Verre de cloison médicale',-16.57,y,1.78,.036,1.46,2.00,glass)
            b('Montant de cloison médicale',-16.57,y-sgn*.735,1.50,.12,.064,2.78,trim)
        b('Montant terminal de cloison',-16.57,sgn*5.58,1.51,.12,.072,2.78,trim)
    for z in (.79,2.79):
        for y in (-3.38,3.38): b('Traverse de cloison vitrée',-16.57,y,z,.12,4.42,.064,trim)
    b('Rail de la porte des soins',-16.57,0,2.78,.13,2.43,.094,trim,.014)
    for y in (-1.36,1.36):
        b('Vantail ouvert sur soins',-16.44,y,1.48,.055,.32,2.56,glass)
    sign('SOINS',-16.48,0,2.92,.17)

    # Admission, business side faces the incoming route.
    b('Admission · meuble bas',-13.84,3.23,.54,.73,3.46,.82,ivory,.055)
    b('Admission · façade avec retrait pour pieds',-13.41,3.23,.53,.12,3.38,.73,navy,.035)
    b('Admission · plan de travail',-13.75,3.23,1.03,1.0,3.56,.13,steel,.045)
    b('Admission · retour latéral',-14.48,4.74,.53,1.97,.56,.98,ivory,.047)
    sign('ADMISSION',-13.34,3.22,.65,.23)
    for y in (2.43,4.02):
        b('Admission · pied du terminal',-13.83,y,1.12,.34,.48,.055,graphite,.014)
        b('Admission · terminal incliné',-13.88,y,1.36,.096,.52,.33,graphite,.028)
        b('Admission · dalle du terminal',-13.824,y,1.365,.016,.455,.257,crt,.009)
        b('Admission · clavier',-13.49,y,1.11,.21,.36,.035,graphite,.011)
    for i in range(4):
        x=-11.95-i*.67;y=-2.77
        b('Attente · assise rembourrée',x,y,.49,.59,.56,.13,teal,.052)
        b('Attente · dossier rembourré',x,y-.22,.76,.58,.13,.43,teal,.052)
        for dx in (-.22,.22): b('Attente · pied métallique',x+dx,y,.24,.055,.43,.42,trim,.014)

    # Archives behind a partition, not a row of scenery in the clinical path.
    for x,w in [(-11.82,1.06),(-15.27,2.03)]:
        b('Cloison archives · soubassement',x,-3.52,.62,w,.12,.95,ivory)
        b('Cloison archives · vitrage',x,-3.52,1.88,w,.028,1.55,glass)
        for z in (1.11,2.64): b('Cloison archives · traverse',x,-3.52,z,w,.071,.07,trim)
    b('Archives · porte coulissante ouverte',-14.78,-3.44,1.31,1.03,.065,2.25,glass)
    b('Archives · rail de la porte',-13.68,-3.42,2.54,3.87,.13,.089,trim)
    sign('ARCHIVES',-13.04,-3.399,2.74,.15,(0,1,0))
    for k in range(3):
        x=-12.42-k*1.48
        for dx in (-.55,.55): b('Archives · montant',x+dx,-5.43,1.18,.075,.59,2.11,trim,.010)
        for j in range(4):
            z=.38+j*.53;b('Archives · tablette',x,-5.43,z,1.10,.60,.042,trim)
            for i in range(5): b('Dossier médical archivé',x-.42+i*.18,-5.40,z+.139,.11+.018*((i+j)%3),.40,.23+.017*(i%2),books[(i+j+k)%3],.008)
    b('Bureau de consultation des dossiers',-15.31,-4.41,.84,.83,.72,.10,steel,.025)
    b('Pied du bureau des archives',-15.58,-4.41,.42,.26,.56,.80,trim)
    b('Dossier consultable · archive Inès',-15.19,-4.37,.91,.36,.26,.048,books[0],.014)

    # Brancards à châssis tubulaire avec roulettes, matelas, appui incliné.
    for y in (-3.64,2.31,4.12):
        x=-19.20
        b('Brancard · plateau support',x,y,.73,2.16,.85,.095,steel,.035)
        b('Brancard · matelas',x+.19,y,.82,1.70,.78,.16,foam,.068)
        head=b('Brancard · dossier relevé',x-.75,y,.93,.58,.78,.15,foam,.061);head.rotation_euler[1]=.35
        pillow=b('Brancard · oreiller',x-.87,y,1.04,.35,.59,.12,ivory,.057);pillow.rotation_euler[1]=.35
        for dx in (-.72,.72):
            for dy in (-.27,.27):
                rod('Brancard · jambage en biais',(x+dx,y+dy,.69),(x+dx*.82,y+dy,.19),.048,steel)
                cylinder('Brancard · roulette',x+dx*.82,y+dy,.20,.067,.041,graphite,True)
            rod('Brancard · traverse basse',(x+dx,y-.28,.24),(x+dx,y+.28,.24),.045,steel)
        for dy in (-.43,.43):
            for dx in (-.49,.28): rod('Brancard · montant de barrière',(x+dx,y+dy,.73),(x+dx,y+dy,1.06),.035,trim)
            rod('Brancard · poignée de rail',(x-.56,y+dy,1.05),(x+.36,y+dy,1.05),.035,trim)
        b('Brancard · drap plié au pied',x+.80,y,.94,.33,.67,.085,teal,.039)
        b('Instrument · tablette latérale',-20.32,y+.70,1.03,.62,.49,.055,steel,.020)
        cylinder('Oxygène · bouteille',-20.72,y+.71,.52,.127,.71,teal)
        cylinder('Oxygène · ogive et cylindre de vanne',-20.72,y+.71,.911,.059,.12,trim)
        rod('Oxygène · levier du détendeur',(-20.80,y+.71,.99),(-20.64,y+.71,.99),.028,trim)
    for y in (-4.65,4.91):
        b('Rail de rideau de séparation',-19.28,y,2.74,2.46,.064,.071,trim,.013)
        for j in range(12):
            x=-20.42+j*.083
            b('Rideau replié · pli textile',x,y+.027*(j%2),1.85,.090,.042+.025*(j%2),1.62,teal,.018)
    b('Paillasse de préparation',-19.12,-5.45,.99,3.95,.66,.09,steel,.029)
    for i in range(4):
        x=-20.55+i*.92
        b('Réserve · caisson bas',x,-5.44,.52,.87,.61,.85,ivory,.031)
        b('Réserve · porte battante',x,-5.104,.51,.81,.053,.73,navy,.022)
        rod('Réserve · tirette', (x-.101,-5.053,.75),(x+.11,-5.053,.75),.03,trim)
    for x in (-19.48,-18.54):
        b('Kit médical · valise rose',x,-5.39,1.18,.56,.39,.255,pink,.042)
        rod('Kit médical · poignée', (x-.095,-5.37,1.343),(x+.10,-5.37,1.343),.027,graphite)
        for dx in (-.18,.18): b('Kit médical · loquet',x+dx,-5.188,1.19,.069,.027,.059,trim,.007)
    b('Défibrillateur transportable',-20.35,-5.38,1.19,.54,.41,.30,graphite,.049)
    d=b('Défibrillateur · écran incliné',-20.35,-5.15,1.26,.36,.020,.135,crt,.012);d.rotation_euler[0]=.23

    # Physical breaker near entrance, with a tiny backed-up emergency fixture.
    b('Coffret de réarmement · enveloppe',-11.48,-3.67,1.43,.36,.67,.58,graphite,.037)
    b('Coffret de réarmement · face d’intervention',-11.695,-3.67,1.43,.092,.62,.52,trim,.025)
    b('Coffret de réarmement · levier',-11.76,-3.73,1.45,.065,.13,.28,navy,.017)
    b('Coffret de réarmement · voyant',-11.76,-3.48,1.59,.065,.054,.06,green,.009)
    rod('Gaine verticale d’alimentation',(-11.45,-3.63,1.71),(-11.45,-3.63,2.97),.065,trim)
    b('Autonome · boîtier de secours',-11.40,-1.62,2.72,.23,.36,.145,graphite,.02)
    b('Autonome · diffuseur chaud',-11.42,-1.62,2.645,.20,.30,.048,amber,.015)
    lamp('Annexe / secours autonome',(-11.45,y0-1.6,2.53),(-13.0,y0-1.3,.25),38,(1,.48,.18),.35)

    services=[]
    for i,(x,y) in enumerate([(-13.12,-.55),(-14.63,2.55),(-14.21,-4.46),(-18.05,0),(-19.89,-3.84),(-19.86,3.46)]):
        b('Plafond · cadre de luminaire',x,y,2.989,1.01,.57,.082,trim,.022)
        b('Plafond · diffuseur de luminaire',x,y,2.943,.92,.49,.024,lum,.013)
        name='Annexe / luminaire circuit '+str(i)
        lamp(name,(x,y0+y,2.90),(x,y0+y,.24),110 if i!=1 else 135,(.69,.84,1),.81)
        services.append(bpy.data.lights[name])
    # Distinct states for art QA, not an in-game switch or mission implementation.
    emission=[(m.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'],value) for m,value in [(lum,2.2),(green,1.6),(crt,.7)]]
    levels=[l.energy for l in services]
    def power(active):
        for l,value in zip(services,levels): l.energy=value if active else 0
        for socket,value in emission: socket.default_value=value if active else 0
        S['annexe_tension']=bool(active)
    target=bpy.data.collections.new('03.02 Annexe médicale');S.collection.children.link(target)
    for o in set(S.objects)-old:
        for collection in list(o.users_collection):collection.objects.unlink(o)
        target.objects.link(o)
    power(True)
    return power


def validate_clinic(S, y0):
    # Three unobstructed paths tested at 0.5 m and 1.65 m above the floor.
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    pairs=[((-10.80,0),(-17.40,0)),((-10.80,-.70),(-17.40,-.70)),((-13.50,-3.27),(-13.50,-4.64))]
    for a,b in pairs:
        for z in (.5,1.65):
            p=Vector((a[0],y0+a[1],z));q=Vector((b[0],y0+b[1],z));diff=q-p
            hit,*_,o,_m=S.ray_cast(deps,p,diff.normalized(),distance=diff.length)
            assert not hit, (p,q,o.name)
    print('ANNEXE : six contrôles géométriques, accès rue → soins et accès archives libres.',flush=True)
