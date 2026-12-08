"""03.06 : Relais A3, barrage articulé et fracture lointaine."""
import bpy
import math
from mathutils import Vector

def build_relay(S,box,bar,mat,lamp,typeface):
    old=set(S.objects)
    steel=mat('A3 / acier galvanisé',(.24,.28,.30),.40,.61,bump=.004)
    dark=mat('A3 / acier noirci',(.060,.078,.084),.53,.59,bump=.006)
    walls=mat('A3 / béton vieilli',(.22,.225,.21),.69,bump=.024)
    pane=mat('A3 / verre de contrôle',(.07,.14,.18),.19,.25)
    amber=mat('A3 / peinture ocre de sécurité',(.49,.252,.046),.51,.27,bump=.009)
    white=mat('A3 / blanc réfléchissant usé',(.55,.53,.44),.53,bump=.008)
    red=mat('A3 / peinture rouge mate',(.37,.055,.028),.53,bump=.009)
    rubber=mat('A3 / soufflet EPDM',(.027,.031,.034),.77,bump=.004)
    chrome=mat('A3 / tige chromée',(.45,.49,.52),.26,.81)
    blue=mat('A3 / écran transmission',(.055,.23,.47),.40,e=.9)
    pink=mat('A3 / témoin de brouillage',(.66,.035,.23),.39,e=1.6)
    redlamp=mat('A3 / signal arrêt',(.69,.018,.018),.34,e=2)
    greenlamp=mat('A3 / signal voie libre',(.040,.43,.20),.34,e=2)
    lit=mat('A3 / diffuseur sodium',(.84,.59,.31),.35,e=3)
    branch=mat('Fracture / bord magenta',(.58,.018,.25),.47,e=1.8)
    bright=mat('Fracture / foyer rose pâle',(.88,.33,.57),.47,e=4)
    def b(n,x,y,z,w,d,h,m,bevel=0):return box(n,x,y,z,w,d,h,m,bevel)
    def rod(n,a,c,t,m):return bar(n,a,c,t,m)
    def group(n,p):
        o=bpy.data.objects.new(n,None);S.collection.objects.link(o);o.location=p;return o
    def parent(p,parts):
        bpy.context.view_layer.update()
        for o in parts:
            m=o.matrix_world.copy();o.parent=p;o.matrix_world=m
    def tube(n,pts,r,m):
        cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.resolution_u=7;cu.bevel_depth=r;cu.bevel_resolution=1
        sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
        for o,v in zip(sp.points,pts):o.co=(*v,1)
        ob=bpy.data.objects.new(n,cu);S.collection.objects.link(ob);cu.materials.append(m);return ob
    def cylinder(n,r,m,count=18):
        points=[(r*math.cos(j*2*math.pi/count),r*math.sin(j*2*math.pi/count),z) for z in (-.5,.5) for j in range(count)]
        faces=[tuple(range(count-1,-1,-1)),tuple(range(count,2*count))]
        faces.extend((j,(j+1)%count,(j+1)%count+count,j+count) for j in range(count))
        me=bpy.data.meshes.new(n);me.from_pydata(points,[],faces);me.materials.append(m)
        o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
        for p in me.polygons:p.use_smooth=(count>7 and len(p.vertices)==4)
        return o
    def pose(o,p,q):
        p,q=Vector(p),Vector(q);e=q-p
        o.location=(p+q)*.5;o.rotation_euler=e.to_track_quat('Z','Y').to_euler();o.scale.z=e.length

    # The playable avenue and the distant foundations meet a continuous ground.
    # The overlapping low underlay sits beneath, never above the traversable slab.
    street=bpy.data.materials['Asphalte humide, granulat']
    b('A3 · assise urbaine continue',0,108.1,-.169,109,70.6,.310,walls)
    b('A3 · chaussée prolongée derrière la barrière',0,109.0,-.106,16,40.02,.198,street)
    for side in (-1,1):
        for i in range(9):
            b('A3 · trottoir vers le viaduc',side*9.5,91.13+i*4.4,.066,3,4.41,.132,walls,.008)
    for x,y,w,h in [(25.2,87.6,12.9,5.1),(26.5,98.8,14.7,7.37),(31,109.6,18.3,10.6)]:
        b('Fond du relais · bâtiment technique',x,y,h/2,w,9.78,h,walls)
        b('Fond du relais · couronnement métallique',x,y,h,w+.18,10.05,.26,dark)
        for dx in (-2.4,0,2.4):
            b('Fond du relais · retrait de façade',x+dx,y-4.90,h*.62,1.77,.066,1.36,dark,.020)
    ground=.134; start=73.90; tread=.285; rise=.172; num=19; end=start+tread*num
    deck=ground+rise*num; cx=9.76; width=1.78
    # Lower shoe and two stringers, with separate grating treads.
    b('Relais · départ de plain-pied',cx,start-.38,ground-.032,1.93,.77,.064,walls,.006)
    for i in range(num):
        y=start+(i+.5)*tread;z=ground+(i+1)*rise
        b('Escalier A3 · platine de marche',cx,y,z-.045,width,tread,.09,steel,.006)
        b('Escalier A3 · nez antidérapant',cx,y-tread/2+.033,z+.003,width-.035,.066,.007,amber,.004)
        for j in range(5):b('Escalier A3 · nervure',cx-.66+j*.33,y+.045,z+.002,.045,.119,.006,dark,.004)
    for sgn in (-1,1):
        x=cx+sgn*.92
        rod('Escalier A3 · limon continu',(x,start-.16,ground-.01),(x,end,deck-.15),.17,dark)
        rod('Escalier A3 · main courante',(x,start-.08,ground+1.09),(x,end,deck+1.04),.059,steel)
        rod('Escalier A3 · lisse basse',(x,start-.06,ground+.59),(x,end,deck+.54),.038,steel)
        for i in (0,4,8,12,16,19):
            y=start+i*tread;z=ground+i*rise
            rod('Escalier A3 · montant boulonné',(x,y,z-.07),(x,y,z+1.05),.058,steel)
    b('Relais · palier joint au dernier giron',10.26,end+.99,deck-.12,2.88,1.98,.24,steel,.010)
    b('Relais · plancher du belvédère',12.15,82.58,deck-.12,6.69,4.55,.24,dark,.017)
    for x in (9.13,15.10):
        for y in (80.09,84.19):
            b('Relais · massif de fondation',x,y,.27,.54,.60,.27,walls,.035)
            b('Relais · pied avec platine',x,y,.43,.41,.42,.09,steel,.015)
            b('Relais · colonne contreventée',x,y,(deck+.34)*.5,.22,.25,deck-.34,dark,.020)
    for yy in (80.04,84.16):
        for x in (9.29,11.38,13.43,15.37):b('Relais · poutre sous le plancher',x,yy,deck-.33,.24,.31,.33,dark,.015)
    for y in (80.05,84.18):
        rod('Relais · diagonale de fondation',(9.13,y,.51),(11.81,y,deck-.20),.09,steel)
        rod('Relais · diagonale de fondation',(15.10,y,.51),(12.47,y,deck-.20),.09,steel)
    for x,y0,y1 in [(8.91,end,84.92),(11.64,end,80.30),(15.46,80.30,84.92)]:
        for zz,r in [(deck+1.04,.061),(deck+.53,.037)]:
            rod('Relais · garde-corps du palier',(x,y0,zz),(x,y1,zz),r,steel)
        for y in (y0,(y0+y1)/2,y1):b('Relais · montant de rive',x,y,deck+.54,.062,.060,1.06,steel,.01)
    for z in (deck+.52,deck+1.04):rod('Relais · clôture en bout de palier',(8.91,84.88,z),(15.45,84.88,z),.045,steel)
    for x in (9.52,10.22,10.92,12.58,14.61):
        b('Relais · chassis de fenêtre',x,84.64,deck+1.53,.074,.15,1.85,dark,.015)
    for x,w in [(9.86,1.20),(12.97,4.67)]:
        b('Relais · tôle arrière',x,84.64,deck+.54,w,.17,1.07,dark,.026)
        b('Relais · verre arrière',x,84.66,deck+1.87,w,.045,1.52,pane,.012)
    b('Relais · mur latéral de cabine',15.17,82.81,deck+1.34,.185,3.55,2.68,walls,.031)
    b('Relais · toiture en tôle',12.25,82.76,deck+2.69,6.55,4.41,.20,dark,.031)
    b('Relais · auvent de palier',10.44,80.64,deck+2.54,3.13,2.01,.19,dark,.023)
    typeface('RELAIS A3',(11.03,79.58,deck+2.36),.235,white,(0,-1,0))
    # Transmission furniture faces the climbing route and leaves the landing free.
    b('Transmission · marchepied',13.49,83.84,deck+.074,2.23,.54,.13,rubber,.014)
    b('Transmission · meuble renforcé',13.79,83.92,deck+.49,2.42,.84,.83,dark,.055)
    b('Transmission · plateau',13.76,83.86,deck+.98,2.59,.98,.12,steel,.036)
    for x in (13.11,14.34):
        screen=b('Transmission · montant écran',x,84.00,deck+1.32,.68,.157,.41,dark,.037)
        screen.rotation_euler[0]=-.18
        b('Transmission · affichage cadré',x,83.903,deck+1.34,.59,.038,.317,blue,.020).rotation_euler[0]=-.18
        b('Transmission · clavier',x,83.59,deck+1.065,.47,.25,.034,rubber,.009)
    b('Brouillage · unité à cadre',14.48,81.89,deck+.66,.71,.64,1.12,dark,.047)
    b('Brouillage · grille technique',14.105,81.91,deck+.63,.053,.54,.73,steel,.018)
    for j in range(9):b('Brouillage · fente de convection',14.066,81.91,deck+.32+j*.071,.036,.47,.031,rubber)
    b('Brouillage · voyant local',14.045,81.91,deck+1.084,.039,.159,.059,pink,.012)
    tube('Transmission · conduit depuis le rack',[(14.75,82.10,deck+1.14),(14.97,82.10,deck+1.26),(14.97,82.10,deck+2.40),(14.97,82.73,deck+2.42)],.037,steel)
    lamp('A3 lumière du poste',(12.09,82.77,deck+2.49),(13.10,82.76,deck+.31),155,(.62,.76,1),.85)
    b('Relais · luminaire sous auvent',10.49,80.03,deck+2.37,1.00,.24,.06,lit,.017)
    lamp('A3 lumière du palier',(10.48,79.97,deck+2.31),(10.45,79.66,deck+.16),112,(1,.69,.34),.75)
    for a,c in [((14.2,83.4,deck+2.73),(14.2,83.4,deck+5.25)),((13.64,83.4,deck+4.58),(14.81,83.4,deck+4.58)),((14.2,82.98,deck+4.82),(14.2,83.83,deck+4.82))]:rod('Antenne du relais',a,c,.040,steel)
    # Road barrier with two real pivots and visible linked cylinders.
    yy=77.32; arms=[]
    for side in (-1,1):
        x=side*7.26
        b('Barrage · socle béton',x,yy,.18,.88,1.15,.35,walls,.050)
        b('Barrage · corps d’acier',x,yy,.72,.69,.81,.97,dark,.058)
        b('Barrage · joue ocre',x+side*.366,yy,.76,.065,.63,.79,amber,.028)
        p=Vector((x,yy,1.16))
        arm=group('Barrage · pivot '+str(side),p)
        beam=[b('Barrage · profil principal',x-side*3.59,yy,1.16,7.19,.17,.22,white,.023)]
        for j in range(8):
            xx=x-side*(.43+.835*j)
            beam.append(b('Barrage · bande rouge',xx,yy-.092,1.16,.445,.022,.182,red,.009))
        beam.append(b('Barrage · contrepoids',x+side*.47,yy,1.16,.69,.29,.26,dark,.030))
        parent(arm,beam)
        lower=Vector((x+side*.54,yy+.20,.42))
        # Static pin and socket; the two telescoping pieces are updated together.
        pose(cylinder('Barrage · axe de pied',.087,steel,14),lower+Vector((0,-.116,0)),lower+Vector((0,.116,0)))
        case=cylinder('Barrage · corps du vérin ocre',.096,amber)
        stem=cylinder('Barrage · tige du vérin',.041,chrome)
        label=b('Barrage · voyant actif',x,yy-.43,.99,.14,.059,.14,redlamp,.018)
        arms.append((side,p,arm,lower,case,stem,label))
    b('Barrage · tablette de réparation',7.29,78.29,.89,.73,.60,.11,steel,.026)
    b('Barrage · pupitre sous capot',7.36,78.52,1.13,.37,.31,.41,dark,.040)
    b('Barrage · écran local',7.36,78.345,1.16,.205,.024,.185,blue,.016)
    typeface('03',(7.26,76.837,.76),.22,white,(0,-1,0))
    lamp('A3 lumière du barrage',(8.59,77.13,3.86),(5.44,77.04,.31),175,(1,.78,.49),.57)
    # A distant fictional fracture; lightweight luminous geometry, not an obstruction.
    spine=[(-8.6,100.8,27.2),(-9.8,99.9,24.0),(-8.3,100.1,21.5),(-10.22,99.55,18.3),(-8.1,99.0,15.3),(-8.6,98.8,13.9)]
    def distant(points):return [(x+6.6,y,z) for x,y,z in points]
    tube('Fracture lointaine · cœur',distant(spine),.080,bright)
    for pts in [spine[:2]+[(-12.2,100.1,22.7),(-14.18,100.4,20.8)],spine[2:4]+[(-11.98,99.4,17.4),(-13.24,99.10,14.65)],
                [spine[2],(-6.34,100.30,21.24),(-4.37,100.19,19.37),(-4.0,100.1,17.31)],
                [spine[4],(-6.44,98.71,14.5),(-4.89,98.53,12.08)]]:
        tube('Fracture lointaine · ramification',distant(pts),.043,branch)
    collection=bpy.data.collections.new('03.06 Relais A3 et barrage');S.collection.children.link(collection)
    for o in set(S.objects)-old:
        for c in list(o.users_collection):c.objects.unlink(o)
        collection.objects.link(o)
    S['A3_manifeste_ancre']=[13.02,83.51,deck+1.12]
    S['A3_brouillage_ancre']=[14.02,81.89,deck+1.08]
    S['barrage_verin_ancre']=[6.69,yy+.18,.42]
    def gate(opened):
        for side,p,arm,lower,case,stem,label in arms:
            angle=side*math.radians(84) if opened else 0
            arm.rotation_euler.y=angle
            upper=Vector((p.x-side*1.41*math.cos(angle),yy+.20,p.z+side*1.41*math.sin(angle)))
            end=lower+(upper-lower).normalized()*.72
            pose(case,lower,end);pose(stem,end,upper)
            label.data.materials[0]=greenlamp if opened else redlamp
        S['A3_barrage_ouvert']=bool(opened)
    return gate,(cx,start,tread,rise,num,deck)


def validate_relay(S,gate,stairs):
    x,start,tread,rise,num,deck=stairs
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    for i in range(num):
        y=start+(i+.475)*tread
        hit,p,*_=S.ray_cast(deps,Vector((x,y,.134+(i+1)*rise+.16)),Vector((0,0,-1)),distance=.33)
        assert hit and abs(p.z-(.134+(i+1)*rise))<.007,(i,p)
    for y in (start+num*tread+.04,start+num*tread+.68,81.71,83.06):
        hit,p,*_=S.ray_cast(deps,Vector((10.18,y,deck+.17)),Vector((0,0,-1)),distance=.33)
        assert hit and abs(p.z-deck)<.01,(y,p,deck)
    for active in (False,True):
        gate(active);bpy.context.view_layer.update()
        deps=bpy.context.evaluated_depsgraph_get()
        for x in (-5.85,-2,2,5.85):
            hit,*_,o,_m=S.ray_cast(deps,Vector((x,74.9,1.16)),Vector((0,1,0)),distance=4.8)
            assert hit!=active and (not hit or o.name.startswith('Barrage ·')), (x,active,o)
    gate(False)
    print('A3 : 19 marches, 4 points de palier et 8 vérifications du barrage contrôlés.',flush=True)
