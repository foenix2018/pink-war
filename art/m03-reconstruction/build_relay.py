"""03.06 : Relais A3, barrage articulé et fracture lointaine."""
import bpy
import math
from mathutils import Vector

def build_relay(S,box,bar,mat,lamp,typeface):
    old=set(S.objects)
    steel=mat('A3 / acier galvanisé',(.24,.28,.30),.40,.61,bump=.004)
    tread_steel=mat('A3 / acier strié microbillé',(.28,.32,.35),.43,.77)
    worn_crown=mat('A3 / relief acier poli par le passage',(.43,.47,.51),.31,.86)
    rail_steel=mat('A3 / tube galvanisé brossé',(.38,.43,.48),.29,.83)
    folded_steel=mat('A3 / acier plié du barrage',(.27,.31,.35),.36,.79)
    dark=mat('A3 / acier noirci',(.060,.078,.084),.53,.59,bump=.006)
    walls=mat('A3 / béton vieilli',(.22,.225,.21),.69,bump=.024)
    pane=mat('A3 / vitre feuilletée cabine',(.72,.83,.88),.17)
    gp=pane.node_tree.nodes.get('Principled BSDF')
    gp.inputs['Transmission Weight'].default_value=.92
    gp.inputs['IOR'].default_value=1.48
    powder=mat('A3 / acier peint ardoise',(.13,.174,.198),.68,.37,bump=.008)
    deck_plate=mat('A3 / acier sablé de plancher',(.183,.218,.236),.78,.45,bump=.009)
    brushed=mat('A3 / acier inox brossé',(.31,.36,.38),.44,.63,bump=.004)
    keymat=mat('A3 / polymère des commandes',(.122,.153,.17),.64,.11,bump=.005)
    amber=mat('A3 / peinture ocre de sécurité',(.49,.252,.046),.51,.27,bump=.009)
    white=mat('A3 / blanc réfléchissant usé',(.55,.53,.44),.53,bump=.008)
    red=mat('A3 / peinture rouge mate',(.37,.055,.028),.53,bump=.009)
    rubber=mat('A3 / soufflet EPDM',(.027,.031,.034),.77,bump=.004)
    chrome=mat('A3 / tige chromée',(.45,.49,.52),.26,.81)
    blue=mat('A3 / écran transmission',(.021,.060,.107),.32,e=.43)
    cyan=mat('A3 / télémétrie froide',(.10,.51,.63),.39,e=.93)
    backlit=mat('A3 / LED de service blanc froid',(.69,.84,1),.39,e=1.8)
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
    # New steel plates use tiny raised chevrons, not a painted grid.
    # The tread surface and stair pitch stay unchanged.
    b('Relais · départ de plain-pied',cx,start-.38,ground-.032,1.93,.77,.064,walls,.006)
    for i in range(num):
        y=start+(i+.5)*tread;z=ground+(i+1)*rise
        b('Escalier A3 · tôle pliée de marche',cx,y,z-.045,width,tread,.09,tread_steel,.008)
        b('Escalier A3 · nez de marche en acier',cx,y-tread/2+.028,z-.008,width-.024,.053,.022,rail_steel,.006)
        for k in (-1,1):
            b('Escalier A3 · repère latéral ocre',cx+k*.731,y-tread/2+.029,z+.005,.195,.037,.006,amber,.002)
        verts=[]; faces=[]; indices=[]
        for row,dy in enumerate((-.053,.053,.111)):
            for j in range(13):
                px=cx+(j-6)*.126+(row%2-.5)*.032
                py=y+dy
                sign=1 if (row+j)%2==0 else -1
                n=len(verts)
                verts.extend([(px-.037,py-.013*sign,z),(px+.037,py+.013*sign,z),
                              (px-.037,py-.013*sign-.014,z),(px+.037,py+.013*sign-.014,z),
                              (px-.031,py-.013*sign-.007,z+.005),(px+.031,py+.013*sign-.007,z+.005)])
                faces.extend([tuple(n+k for k in f) for f in [(2,3,5,4),(1,0,4,5),(0,2,4),(3,1,5)]])
                indices.extend([0,1,0,0])
        me=bpy.data.meshes.new('Chevrons antidérapants');me.from_pydata(verts,[],faces)
        me.materials.append(tread_steel);me.materials.append(worn_crown)
        for poly,idx in zip(me.polygons,indices):poly.material_index=idx
        ob=bpy.data.objects.new('Escalier A3 · relief antidérapant',me);S.collection.objects.link(ob)
    def handrail(n,a,c,r):
        part=cylinder(n,r,rail_steel,12)
        pose(part,a,c)
        return part
    for sgn in (-1,1):
        x=cx+sgn*.92
        rod('Escalier A3 · limon continu',(x,start-.16,ground-.01),(x,end,deck-.15),.17,dark)
        handrail('Escalier A3 · main courante tubulaire',(x,start-.08,ground+1.09),(x,end,deck+1.04),.032)
        rod('Escalier A3 · lisse basse',(x,start-.06,ground+.59),(x,end,deck+.54),.038,steel)
        for i in (0,4,8,12,16,19):
            y=start+i*tread;z=ground+i*rise
            rod('Escalier A3 · montant boulonné',(x,y,z-.07),(x,y,z+1.05),.058,steel)
    # The former two slabs overlapped coplanarly for almost one metre.
    # Butt the real slabs together under a flush bolted expansion cover.
    platform_front=82.58-4.55/2
    assert end < platform_front
    landing_len=platform_front-end-.020
    b('Relais · palier joint au dernier giron',10.26,end+landing_len*.5,deck-.12,2.88,landing_len,.24,steel,.010)
    b('Relais · plancher du belvédère',12.15,82.58,deck-.12,6.69,4.55,.24,dark,.017)
    b('Relais · couvre-joint antidérapant',10.26,platform_front-.010,deck+.002,2.84,.186,.018,steel,.005)
    for x in (8.95,9.43,9.94,10.48,11.02,11.54):
        for dy in (-.062,.062):
            b('Relais · vis affleurante de couvre-joint',x,platform_front-.010+dy,deck+.012,.042,.044,.007,dark,.003)
    for x,y0,y1 in [(8.91,end+.04,84.86),(11.64,end+.04,80.14),(15.46,80.37,84.85)]:
        b('Relais · plinthe de rive du palier',x,(y0+y1)*.5,deck+.083,.053,y1-y0,.163,steel,.008)
    for sgn in (-1,1):
        x=cx+sgn*.92
        b('Escalier A3 · platine d’ancrage du limon',x,start-.12,ground+.007,.28,.43,.032,steel,.008)
        for k in (-1,1):
            b('Escalier A3 · tête de boulon',x+sgn*.09,start-.12+k*.14,ground+.029,.044,.046,.017,dark,.004)
        # Side plates connect the stringer to the landing, not to the treads.
        b('Relais · éclisse haute du limon',x,end+.10,deck-.16,.19,.52,.148,dark,.012)
        for dy in (-.06,.08,.19):
            b('Relais · vis latérale de limon',x+sgn*.103,end+dy,deck-.16,.019,.049,.048,steel,.007)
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
            handrail('Relais · garde-corps du palier',(x,y0,zz),(x,y1,zz),r*.5)
        for y in (y0,(y0+y1)/2,y1):b('Relais · montant de rive',x,y,deck+.54,.062,.060,1.06,steel,.01)
    for z in (deck+.52,deck+1.04):handrail('Relais · clôture en bout de palier',(8.91,84.88,z),(15.45,84.88,z),.026)
    # Segmented steel panels and real glazing, with a seal at each opening.
    jambs=(9.25,10.47,10.615,11.86,13.07,14.18,15.10)
    for x in jambs:
        b('Relais · chassis de fenêtre boulonné',x,84.64,deck+1.835,.058,.13,1.51,dark,.010)
    for xa,xb in [(9.25,10.47),(10.615,15.10)]:
        for zz in (deck+1.11,deck+2.56):
            b('Relais · traverse de la baie',(xa+xb)/2,84.64,zz,xb-xa,.128,.081,brushed,.010)
    for i,(xa,xb) in enumerate(zip(jambs,jambs[1:])):
        if xb-xa<.2: continue
        mid=(xa+xb)/2;w=xb-xa-.063
        b('Relais · tôle arrière pliée',mid,84.64,deck+.551,w,.151,1.075,powder,.015)
        b('Relais · raidisseur plié rapporté',mid,84.554,deck+.532,w-.11,.051,.77,steel,.016)
        # One exact pane per jamb pair, no overlapping transparent faces.
        b('PW_RelayGlass',mid,84.657,deck+1.835,w-.035,.013,1.374,pane,.004)
        for dx in (-w/2+.065,w/2-.065):
            for dz in (.24,.83):
                b('Relais · fixation panneau',mid+dx,84.522,deck+dz,.032,.018,.032,brushed,.004)
    b('Relais · mur latéral de cabine',15.17,82.81,deck+1.34,.185,3.55,2.68,walls,.031)
    for i,y in enumerate((81.62,82.795,83.97)):
        for zz,hh in ((.73,1.30),(1.975,1.135)):
            b('Relais · parement de cabine en tôle',15.046,y,deck+zz,.073,1.156,hh,powder,.010)
        b('Relais · tasseau de rive latéral',15.006,y,deck+.102,.037,1.164,.100,brushed,.008)
    for y in (81.024,82.207,83.383,84.563):
        b('Relais · profil latéral de jonction',15.002,y,deck+1.31,.024,.027,2.38,steel,.004)
    b('Relais · couvre-joint horizontal latéral',15.002,82.790,deck+1.40,.028,3.54,.040,steel,.004)
    # Joints on the ceiling read as cassettes from inside without lowering clearance.
    b('Relais · toiture en tôle',12.25,82.76,deck+2.69,6.55,4.41,.20,dark,.031)
    for i in range(5):
        for j in range(3):
            x=9.51+i*1.25;y=81.14+j*1.41
            b('Relais · cassette de plafond',x,y,deck+2.574,1.229,1.386,.030,powder,.008)
    for y in (81.845,83.255):
        b('Relais · rail longitudinal de plafond',12.03,y,deck+2.539,6.19,.053,.045,steel,.006)
    for x in (10.13,11.38,12.63,13.88):
        b('Relais · couvre-joint plafond',x,82.55,deck+2.552,.037,4.22,.029,brushed,.005)
    b('Relais · bandeau LED poste',12.09,82.77,deck+2.515,1.17,.142,.030,backlit,.008)
    b('Relais · auvent de palier',10.44,80.64,deck+2.54,3.13,2.01,.19,dark,.023)
    typeface('RELAIS A3',(11.03,79.58,deck+2.36),.235,white,(0,-1,0))
    # Millimetre-thin, staggered wear plates on the existing deck, not colliders.
    for j in range(4):
        edges=([8.87,10.31,11.94,13.64,15.43] if j%2==0 else [8.87,9.79,11.50,13.21,15.43])
        for a,c in zip(edges,edges[1:]):
            b('Relais · plaque de plancher acier sablé',(a+c)/2,80.86+j*1.055,deck+.002,c-a-.018,1.032,.006,deck_plate,.002)
            for x in (a+.083,c-.083):
                for y in (80.41+j*1.055,81.29+j*1.055):
                    b('Relais · vis affleurante de plancher',x,y,deck+.006,.031,.034,.004,steel,.002)
    # Service console: profiled shell and attached interfaces, no props in the passage.
    b('Transmission · marchepied',13.49,83.84,deck+.074,2.23,.54,.13,rubber,.014)
    b('Transmission · meuble renforcé',13.79,83.92,deck+.49,2.42,.84,.83,dark,.055)
    b('Transmission · plateau',13.76,83.86,deck+.98,2.59,.98,.12,brushed,.036)
    for x in (12.95,13.75,14.55):
        b('Transmission · trappe de service',x,83.486,deck+.495,.71,.043,.59,powder,.028)
        b('Transmission · poignée encastrée',x,83.459,deck+.661,.18,.025,.048,rubber,.008)
    for x in (13.11,14.34):
        screen=b('Transmission · montant écran',x,84.00,deck+1.34,.68,.157,.41,dark,.037)
        screen.rotation_euler[0]=-.18
        b('Transmission · affichage cadré',x,83.903,deck+1.36,.59,.038,.317,blue,.020).rotation_euler[0]=-.18
        # Lit interface follows the monitor plane (no coplanar decals).
        for dx,dz,w,h,m in [(-.02,.105,.463,.014,cyan),(-.082,.041,.33,.011,cyan),
                              (-.145,-.005,.204,.008,cyan),(-.163,-.043,.164,.009,cyan),
                              (.111,-.085,.269,.012,cyan),(.207,.034,.057,.089,keymat)]:
            elem=b('Transmission · télémétrie affichée',x+dx,83.877+dz*.182,deck+1.36+dz,w,.006,h,m)
            elem.rotation_euler[0]=-.18
        b('Transmission · pied écran',x,84.015,deck+1.124,.126,.12,.19,brushed,.011)
        b('Transmission · clavier sur socle',x,83.59,deck+1.065,.51,.25,.034,rubber,.009)
        for row in range(4):
            for col in range(10):
                b('Transmission · touche mécanique',x-.196+.044*col,83.515+.047*row,deck+1.091,.033,.030,.013,keymat)
        b('Transmission · indicateur diagnostic',x+.288,83.504,deck+1.068,.068,.071,.025,pink,.004)
        tube('Transmission · liaison écran-clavier',[(x+.19,83.73,deck+1.065),(x+.25,83.82,deck+1.06),(x+.23,84.10,deck+1.062),(x+.13,84.10,deck+1.22)],.009,rubber)
    b('Brouillage · unité à cadre',14.48,81.89,deck+.66,.71,.64,1.12,dark,.047)
    b('Brouillage · grille technique',14.105,81.91,deck+.63,.053,.54,.73,brushed,.018)
    for j in range(9):b('Brouillage · fente de convection',14.066,81.91,deck+.32+j*.071,.036,.47,.031,rubber)
    b('Brouillage · voyant local',14.045,81.91,deck+1.084,.039,.159,.059,pink,.012)
    b('Brouillage · boîte de dérivation murale',15.026,82.69,deck+1.70,.117,.276,.265,powder,.019)
    for i in range(2):
        dy=i*.083
        tube('Brouillage · gaine vers le mur',[(14.71,82.11+dy,deck+1.18),(14.81,82.19+dy,deck+1.19),(14.94,82.28+dy,deck+1.25),(14.949,82.50+dy,deck+1.40),(14.949,82.66+dy,deck+1.59)],.018,steel)
    tube('Transmission · conduit depuis le rack',[(14.96,82.678,deck+1.82),(14.96,82.678,deck+2.41),(14.83,82.685,deck+2.49),(13.38,82.685,deck+2.49)],.037,steel)
    b('Transmission · boîte de traversée au plafond',13.37,82.685,deck+2.52,.234,.205,.117,powder,.013)
    b('Transmission · bride de plafond',14.15,82.685,deck+2.538,.077,.155,.069,brushed,.006)
    for z in (deck+1.96,deck+2.23):
        b('Brouillage · bride de gaine',15.004,82.675,z,.103,.124,.048,brushed,.006)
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
        beam=[b('Barrage · profil principal en acier plié',x-side*3.59,yy,1.16,7.19,.17,.22,folded_steel,.023)]
        for dz in (-.089,.089):
            beam.append(b('Barrage · pli de rigidité en acier',x-side*3.59,yy-.081,1.16+dz,7.13,.027,.023,rail_steel,.004))
        beam.append(b('Barrage · bande réfléchissante blanche',x-side*3.59,yy-.087,1.16,6.65,.016,.114,white,.004))
        for j in range(8):
            xx=x-side*(.43+.835*j)
            beam.append(b('Barrage · bande rouge',xx,yy-.098,1.16,.445,.018,.112,red,.006))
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
