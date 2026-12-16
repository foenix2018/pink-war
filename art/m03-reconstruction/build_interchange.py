"""03.09 — Échangeur fictif. Dégagement puis effondrement, prévisualisation Blender."""
import bpy
import math
from mathutils import Vector

def build_interchange(S,box,bar,mat,lamp,typeface):
    old=set(S.objects)
    wet=mat('Échangeur / asphalte humide',(.059,.068,.075),.32,bump=.016)
    low_road=wet.copy();low_road.name='Échangeur / goudron usé voie basse'
    line_worn=mat('Échangeur / zinc piqué de rive',(.29,.326,.34),.49,.72,bump=.008)
    concrete=mat('Échangeur / béton coffré gris',(.204,.216,.224),.68,bump=.035)
    rubble=mat('Échangeur / béton cassé',(.241,.239,.226),.76,bump=.027)
    dark=mat('Échangeur / acier carbone',(.056,.067,.077),.56,.60,bump=.007)
    metal=mat('Échangeur / acier des glissières',(.215,.245,.247),.42,.68,bump=.004)
    rust=mat('Échangeur / ferraillage rouillé',(.22,.14,.088),.63,.43,bump=.009)
    amber=mat('Échangeur / peinture ocre de manutention',(.52,.252,.045),.52,.40,bump=.015)
    rubber=mat('Échangeur / caoutchouc',(.024,.029,.033),.73,bump=.007)
    skin=mat('Échangeur / citerne acier usé',(.225,.227,.221),.44,.58,bump=.009)
    stripe=mat('Échangeur / bande rouge délavée',(.32,.048,.03),.60,.28,bump=.009)
    ivory=mat('Échangeur / repères de chaussée',(.47,.47,.42),.63,bump=.006)
    blue=mat('Échangeur / panneau émaillé',(.07,.20,.16),.52,.23)
    screen=mat('Échangeur / témoin de treuil',(.74,.245,.037),.36,e=1.5)
    sodium=mat('Échangeur / verre de candélabre',(.98,.61,.27),.39,e=3.0)
    water=mat('Échangeur / eau de ruissellement',(.028,.039,.043),.19)
    yardmat=mat('Abords / dalle de service grise',(.26,.281,.294),.83,bump=.031)
    primer=mat('Abords / acier peint ardoise',(.115,.151,.176),.62,.49,bump=.009)
    brushed=mat('Abords / zinc à grain fin',(.34,.38,.42),.43,.68,bump=.006)
    seal=mat('Abords / caoutchouc noir',(.033,.035,.038),.79)
    led=mat('Abords / vasque diffuse',(.71,.81,.94),.41,e=1.62)
    warm_led=mat('Abords / témoin de maintenance',(.86,.43,.115),.39,e=1.15)
    display=mat('Abords / cadre de diagnostic minéral',(.038,.145,.218),.48,e=.62)
    def b(n,x,y,z,w,d,h,m,bevel=0):return box(n,x,y,z,w,d,h,m,bevel)
    def rod(n,a,c,w,m):return bar(n,a,c,w,m)
    def group(n,p):
        o=bpy.data.objects.new(n,None);S.collection.objects.link(o);o.location=p;return o
    def parent(p,parts):
        bpy.context.view_layer.update()
        for o in parts:
            m=o.matrix_world.copy();o.parent=p;o.matrix_world=m
    def mesh(n,pts,faces,m):
        me=bpy.data.meshes.new(n);me.from_pydata(pts,[],faces);me.materials.append(m)
        o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return o
    def cylinder(n,r,m,count=18):
        pts=[(r*math.cos(j*2*math.pi/count),r*math.sin(j*2*math.pi/count),z) for z in (-.5,.5) for j in range(count)]
        f=[tuple(range(count-1,-1,-1)),tuple(range(count,2*count))]
        f.extend((j,(j+1)%count,(j+1)%count+count,j+count) for j in range(count))
        o=mesh(n,pts,f,m)
        for p in o.data.polygons:p.use_smooth=count>7 and len(p.vertices)==4
        return o
    def aim(o,p,q):
        p,q=Vector(p),Vector(q);e=q-p
        assert e.length>.012
        o.location=(p+q)*.5;o.rotation_euler=e.to_track_quat('Z','Y').to_euler();o.scale.z=e.length
        return o
    def sign(n,x,y,z,k,normal=(0,-1,0)):return typeface(n,(x,y,z),k,ivory,normal)

    # 01 · Continue the previous asphalt material across the existing road joint.
    # Existing reach ends near y129. The new wearing course begins well before the joint.
    b('Échangeur · sol porteur du vallon',0,143,-.183,152,58,.33,concrete)
    b('Échangeur · voie basse continue',0,142,-.101,16,42,.208,low_road)
    b('Échangeur · emprise de dégagement du treuil',-11.82,128,-.099,7.63,27.50,.204,low_road)
    for i in range(10):
        y=114.4+i*4.44
        b('Échangeur · trottoir est',9.50,y,.068,2.95,4.43,.134,concrete,.008)
        b('Échangeur · bordure de béton',8.05,y,.074,.148,4.43,.150,concrete,.012)
    # 02 · Flush drainage throats along the east curb.
    for y in (119.38,128.91,140.38,149.17):
        b('Échangeur · cadre de caniveau',7.895,y,.012,.207,.715,.025,dark,.007)
        for k in range(7):
            b('Échangeur · grille latérale de chaussée',7.895,y-.289+k*.095,.027,.175,.038,.012,line_worn,.003)
    for i in range(12):
        y=118+i*3.47
        b('Échangeur · marquage discontinu',0,y,.009,.114,1.63,.009,ivory)
    for x,y,w,d in [(-3,122.4,1.6,.46),(3.4,132.14,2.4,.74),(-4.3,136.8,1.7,.57),(.6,149.11,1.3,.51)]:
        pts=[(x+w*.5*(.84+.13*math.cos(j*2.7))*math.cos(j*2*math.pi/14),
              y+d*.5*(.86+.11*math.sin(j*3.1))*math.sin(j*2*math.pi/14),.012) for j in range(14)]
        mesh('Échangeur · flaque irrégulière',pts,[tuple(range(14))],water)
    # 10 · Flush road-edge guidance into the freight approach, without new signs.
    for x in (-7.15,7.15):
        for i in range(6):
            y=146.1+i*2.35
            b('Voie basse · repère de rive usé',x+.033*((i%3)-1),y,.008,.102,.89,.006,ivory,.003)
    for x in (-5.85,5.85):
        for i in range(10):
            y=135.2+i*.94
            b('Balise de bord · socle',x,y,.089,.237,.27,.15,concrete,.022)
            b('Balise de bord · acier',x,y,.34,.078,.073,.53,dark,.015)
            b('Balise de bord · bande claire',x,y-.044,.487,.065,.016,.093,ivory,.008)
            b('Balise de bord · capot incliné',x,y,.602,.089,.085,.029,line_worn,.005).rotation_euler.x=.16
    for x,y,w,h in [(-21.7,117.7,8.33,9.5),(25.1,125.9,8.39,14),(-25.8,155,8,18),(22.75,147.2,6.42,12),(30.75,154,10.8,19.5)]:
        b('Fond urbain · bloc de service',x,y,h/2,w,8.86,h,concrete)
        b('Fond urbain · acrotère',x,y,h,w+.14,9.01,.22,dark,.019)
        for j in range(4):
            for i in range(1,int(h/3.5)+1):
                b('Fond urbain · baie technique',x+(j-1.5)*w*.213,y-4.451,i*3.26,.79,.037,1.012,dark,.015)

    # Distant flanks frame the route to the future freight yard; no mass across it.
    b('Horizon · sol continu sous les volumes',0,192,-.172,100,77.0,.307,concrete)
    for i,(x,Y,w,d,h) in enumerate([(-24.4,173.5,10,9,23),(23.9,172.5,11,12,16),
         (-22.4,194,12,9,29),(19,199,7,10,24),(-20.9,202,5,12,17),(19.9,213,6,9,33),
         (32.8,214,11,9,30),(-38,217,14,13,35)]):
        b('Horizon · bâtisse sur fondations',x,Y,h/2,w,d,h,dark)
        b('Horizon · acrotère',x,Y,h,w+.14,d+.15,.23,metal)
        for k in range(1,int(h/3.5)):
            for j in range(4):
                if (i*3+j+k*2)%7 not in (0,1):continue
                xx=x+(j-1.5)*w*.19
                b('Horizon · baie allumée',xx,Y-d/2-.022,k*3.46,.38,.034,.51,sodium if (k+j)%4==0 else blue)
    def pillar(x,y,top):
        b('Viaduc · semelle de rive',x,y,.211,2.34,2.54,.399,concrete,.107)
        b('Viaduc · fût de béton armé',x,y,top*.49,1.69,1.90,top-.24,concrete,.155)
        b('Viaduc · chevêtre évasé',x,y,top-.19,2.87,2.88,.63,concrete,.144)
        for dy in (-.60,.60):
            b('Viaduc · appareil d’appui',x,y+dy,top+.168,.65,.49,.078,dark,.022)
        # 04 · True bearing faces: remove floating vertical strips and add ties.
        for j in range(4):
            zz=1.19+j*(top-1.6)/4
            b('Viaduc · joint horizontal de coffrage',x+.841,y,zz,.015,1.51,.018,dark)
            for dy in (-.44,.44):
                b('Viaduc · cache d’entretoise',x+.846,y+dy,zz+.31,.014,.052,.055,rubble,.006)
    for x in (-25.1,-13.1,13.2,25.1):pillar(x,138.01,10.13)
    for x in (-21.4,18.3):pillar(x,150.0,12.12)
    b('Bretelle arrière · tablier intact',0,150,12.77,59,5.75,1.06,concrete,.063)
    b('Bretelle arrière · asphalte',0,150,13.33,58.8,5.65,.10,wet,.011)
    # 06 · Bolted strips on the existing rear guardrails.
    for y in (147.15,152.85):
        b('Bretelle arrière · lisse de rive',0,y,14.06,58.9,.127,.105,metal,.015)
        for x in range(-28,29,2):
            b('Bretelle arrière · potelet',x,y,13.73,.102,.107,.82,metal,.014)
            b('Bretelle arrière · platine de rive',x,y,13.344,.161,.195,.037,line_worn,.004)
        for x in (-22,-10,2,14,26):
            b('Bretelle arrière · éclisse de lisse',x,y,14.062,.211,.157,.142,line_worn,.009)
    # 05 · Chipped deck edges and exposed aggregate keep the articulated span.
    # A fractured lip uses an irregular edge, with exposed bars as separate geometry.
    def span(n,x0,x1,y,z,w,br=0):
        edge=[0,.18,-.34,.09,-.22,.33,-.14,.20,0]
        north=[(x0+(br==-1)*edge[j],y-w/2+w*j/8,z) for j in range(9)]
        south=[(x1+(br==1)*edge[8-j],y+w/2-w*j/8,z) for j in range(9)]
        poly=north+south
        verts=[(x,yy,zz-h) for h in (1.11,0) for x,yy,zz in poly];nq=len(poly)
        f=[tuple(reversed(range(nq))),tuple(range(nq,nq*2))]
        f.extend((j,(j+1)%nq,(j+1)%nq+nq,j+nq) for j in range(nq))
        o=mesh(n,verts,f,concrete)
        pieces=[o,b(n+' · couche de roulement',(x0+x1)/2,y,z+.046,x1-x0-.04,w-.12,.078,wet,.010)]
        for yy in (y-w/2+.080,y+w/2-.080):
            pieces.append(b(n+' · glissière',(x0+x1)/2,yy,z+.64,x1-x0-.36,.125,.129,metal,.018))
            for i in range(1,max(2,int((x1-x0)/1.82))):
                x=x0+(x1-x0)*i/max(2,int((x1-x0)/1.82))
                pieces.append(b(n+' · potelet',x,yy,z+.35,.099,.111,.68,metal,.013))
        if br:
            x=x1 if br==1 else x0
            for i in range(6):
                yy=y-w*.40+i*w*.155;z0=z-.472-(i%3)*.131
                pieces.append(rod(n+' · armature visible',(x-br*.075,yy,z0),(x+br*(.47+(i%3)*.16),yy+.068*(i%2),z0-.115),.036,rust))
                px=x-br*.11
                z1=z0+.11
                r=.11+(i%3)*.039
                pieces.append(mesh(n+' · éclat de bord pris dans la dalle',
                    [(px-br*r,yy-r,z1-r),(px+br*r*.88,yy-r*.60,z1-r*.55),(px+br*r*.61,yy+r,z1-r),
                     (px-br*r*.68,yy+r*.79,z1-r),(px+br*r*.30,yy+r*.13,z1+r*.75)],
                    [(0,1,4),(1,2,4),(2,3,4),(3,0,4),(3,2,1,0)],rubble))

        return pieces
    y=137.83;z=11.41;w=5.54
    span('Bretelle nord · appui ouest',-32.5,-7.10,y,z,w,1)
    span('Bretelle nord · appui est',3.65,33.2,y,z,w,-1)
    deck=group('Bretelle nord · tronçon basculant',(-7.1,y,z-.52))
    # Annexed service ramp follows a continuous grade up to the west deck.
    ramp_x0,ramp_x1,z0=-64.0,-32.50,7.63
    half=w/2
    verts=[p for d in (1.07,0.0) for p in [(ramp_x0,y-half,z0-d),(ramp_x1,y-half,z-d),(ramp_x1,y+half,z-d),(ramp_x0,y+half,z0-d)]]
    mesh('Bretelle nord · rampe raccordée',verts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],concrete)
    for yy in (y-half+.12,y+half-.12):
        rod('Rampe · glissière continue',(ramp_x0,yy,z0+.63),(ramp_x1,yy,z+.63),.12,metal)
        for i in range(13):
            t=i/12;x=ramp_x0+(ramp_x1-ramp_x0)*t;zz=z0+(z-z0)*t
            b('Rampe · potelet',x,yy,zz+.31,.103,.119,.69,metal,.014)
    for x in (-60.4,-50.8,-40.2):
        t=(x-ramp_x0)/(ramp_x1-ramp_x0)
        pillar(x,y,z0+(z-z0)*t-1.23)
    moving=span('Bretelle nord · tronçon fendu',-7.06,3.55,y,z,w,1)
    parent(deck,moving)
    # 03 · Small spalled shards, seated beside the old rubble, not in the lane.
    for j in range(18):
        side=1 if j%2 else -1
        x=side*(5.07+(j%5)*.49);yy=135.2+(j%9)*.58
        r=.077+(j%4)*.039
        mesh('Gravats · éclat déposé',[(x-r,yy-r*.59,.009),(x+r,yy-r*.53,.009),(x+r*.62,yy+r*.57,.009),(x-r*.66,yy+r*.75,.009),(x+r*.19,yy+r*.21,.031+r*.59)],
             [(3,2,1,0),(0,1,4),(1,2,4),(2,3,4),(3,0,4)],rubble)
    for i in range(13):
        side=-1 if i%2 else 1
        x=side*(4.88+(i%4)*.47);yy=136.76+(i%5)*.49
        r=.24+(i%3)*.122
        pts=[(x-r,yy-r*.53,.04),(x+r*.94,yy-r*.53,.06),(x+r*.63,yy+r*.62,.04),
             (x-r*.61,yy+r*.71,.04),(x-r*.14,yy-r*.39,.30+r*.19),(x+r*.61,yy+r*.41,.24+r*.28)]
        mesh('Gravats · éclat de béton',pts,[(3,2,1,0),(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5)],rubble)
    for j in range(4):
        x=-4.61-.23*j;yy=137.48+.38*j
        pts=[(x-.63,yy-.39,.007),(x+.54,yy-.51,.007),(x+.61,yy+.49,.007),(x-.49,yy+.67,.007),
             (x+.18,yy-.23,.46+.11*(j%3)),(x+.23,yy+.30,.29+.11*(j%2))]
        mesh('Gravats · appui irrégulier du tablier basculé',pts,[(3,2,1,0),(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5)],rubble)
    # Separate tanker assembly: shell, wheels and supports share one moving anchor.
    ytr=126.65; x0=-.63
    trailer=group('Remorque du barrage · ancre treuil',(x0,ytr,0))
    pieces=[]
    rings=[(-4.77,.57),(-4.60,.80),(-4.26,.968),(-3.92,1.04),(3.29,1.04),(3.59,.98),(3.92,.81),(4.07,.58)]
    N=30;pts=[]
    for dx,r in rings:
        pts.extend((x0+dx,ytr+r*math.cos(2*math.pi*j/N),1.96+r*math.sin(2*math.pi*j/N)) for j in range(N))
    faces=[tuple(range(N-1,-1,-1)),tuple(range((len(rings)-1)*N,len(rings)*N))]
    for i in range(len(rings)-1):
        faces.extend((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for j in range(N))
    tank=mesh('Remorque · cuve fuselée',pts,faces,skin)
    for p in tank.data.polygons:p.use_smooth=len(p.vertices)==4
    pieces.append(tank)
    for x in (-2.86,-1.13,1.55,3.17):
        # Bands share the exact angular grid of the tank and have no end caps
        # cutting through the hull. The larger radius clears its entire surface.
        rr=1.054
        points=[(x0+x+dx,ytr+rr*math.cos(2*math.pi*j/N),1.96+rr*math.sin(2*math.pi*j/N))
                for dx in (-.059,.059) for j in range(N)]
        o=mesh('Remorque · cerclage délavé',points,[(j,(j+1)%N,(j+1)%N+N,j+N) for j in range(N)],stripe)
        for pol in o.data.polygons:pol.use_smooth=True
        pieces.append(o)
    for yy in (ytr-.63,ytr+.63):pieces.append(b('Remorque · longeron',x0-.21,yy,.747,8.99,.186,.266,dark,.028))
    for x in (2.31,3.13):
        for side in (-1,1):
            yy=ytr+side*.866
            pieces.append(aim(cylinder('Remorque · pneu',.458,rubber,24),(x0+x,yy-.184,.483),(x0+x,yy+.184,.483)))
            pieces.append(aim(cylinder('Remorque · jante',.248,metal,22),(x0+x,yy+side*.165,.483),(x0+x,yy+side*.22,.483)))
            hub_y=yy+side*.223
            pieces.append(aim(cylinder('Remorque · moyeu',.119,dark,16),(x0+x,hub_y-side*.014,.483),(x0+x,hub_y+side*.039,.483)))
            for q in range(6):
                a=q*math.pi/3;xx=x0+x+.159*math.cos(a);zz=.483+.159*math.sin(a)
                pieces.append(aim(cylinder('Remorque · écrou de jante',.021,line_worn,6),(xx,hub_y-side*.013,zz),(xx,hub_y+side*.018,zz)))

    for side in (-1,1):
        yy=ytr+side*.65
        pieces.append(b('Remorque · jambe de pose',x0-3.22,yy,.384,.168,.151,.702,dark,.021))
        pieces.append(b('Remorque · patin au sol',x0-3.27,yy,.079,.417,.289,.095,metal,.015))
    for dx in (-2.62,-.04,2.06):
        pieces.append(b('Remorque · trappe sur carter',x0+dx,ytr,3.063,.63,.391,.142,dark,.022))
    for dx in (-3.82,-3.04,-2.36):pieces.append(rod('Remorque · support de passage',(x0+dx,ytr-.79,2.61),(x0+dx,ytr-.98,2.51),.056,metal))
    pieces.append(b('Remorque · attelage pour le câble',x0-4.82,ytr,.705,.284,.256,.139,metal,.021))
    # 07 · All additions are part of the same animated trailer assembly.
    for xx in (-3.55,-1.80,.05,1.85,3.54):
        for yy in (ytr-.758,ytr+.758):
            pieces.append(b('Remorque · feu de gabarit sur longeron',x0+xx,yy,.791,.112,.046,.048,screen,.006))
    for yy in (ytr-.53,ytr+.53):
        pieces.append(b('Remorque · butée pare-chocs',x0+4.19,yy,.582,.139,.194,.18,line_worn,.013))
    pieces.append(b('Remorque · barre arrière sur longerons',x0+4.16,ytr,.586,.161,1.63,.092,dark,.013))
    parent(trailer,pieces)

    # Fixed winch and animated cable on the shoulder.
    wx=-16.11;wy=ytr
    b('Treuil · massif de chaussée',wx,wy,.212,1.71,1.81,.384,concrete,.053)
    b('Treuil · bâti',wx,wy,.583,1.37,1.51,.49,amber,.071)
    aim(cylinder('Treuil · tambour métallique strié',.31,metal,22),(wx,wy-.43,.91),(wx,wy+.43,.91))
    for dy in (-.44,-.27,-.11,.05,.22,.41):
        aim(cylinder('Treuil · cerclage de tambour',.322,dark,22),(wx,wy+dy-.015,.91),(wx,wy+dy+.015,.91))
    for dy in (-.51,.51):b('Treuil · flasque verticale',wx,wy+dy,.94,.62,.18,.665,amber,.032)
    # 08 · Visible chassis anchor plates and a fixed post supporting the control.
    for dx in (-.55,.55):
        for dy in (-.529,.529):
            b('Treuil · boulon de bâti apparent',wx+dx,wy+dy,.447,.122,.121,.079,line_worn,.017)
    b('Treuil · poteau de coffret',wx+.22,wy-1.16,.480,.139,.164,.911,metal,.015)
    b('Treuil · embase de coffret',wx+.22,wy-1.16,.075,.389,.406,.112,dark,.015)
    b('Treuil · plaque de repère fixée',wx+.437,wy-1.16,.850,.024,.401,.150,dark,.011)
    b('Treuil · coffret sur support',wx+.22,wy-1.16,1.02,.37,.45,.43,dark,.040)
    b('Treuil · témoin du pupitre',wx+.417,wy-1.16,1.063,.038,.16,.098,screen,.016)
    sign('TREUIL',wx+.455,wy-1.16,.85,.105,(1,0,0))
    cable=cylinder('PW_WinchCable',.024,metal,12)
    # 09 · Replace bare lamp feet visually with anchored collars and access plates.
    for x,Y in [(7.58,119.7),(-8.99,130.3),(7.63,141.9),(-7.24,153.22)]:
        b('Échangeur · socle de candélabre',x,Y,.32,.50,.47,.55,concrete,.028)
        rod('Échangeur · mât',(x,Y,.55),(x,Y,6.17),.115,dark)
        b('Échangeur · platine de pied du mât',x,Y,.597,.239,.237,.061,line_worn,.009)
        for dx in (-.079,.079):
            for dy in (-.078,.078):
                b('Échangeur · ancrage de candélabre',x+dx,Y+dy,.635,.038,.044,.026,dark,.004)
        b('Échangeur · trappe de visite du mât',x-math.copysign(.059,x),Y,1.139,.021,.081,.235,line_worn,.010)

        tx=x-math.copysign(.81,x)
        rod('Échangeur · potence',(x,Y,6.12),(tx,Y,6.43),.078,dark)
        b('Échangeur · capot de luminaire',tx,Y,6.43,.39,.61,.144,dark,.026)
        b('Échangeur · diffuseur',tx,Y,6.338,.30,.48,.045,sodium,.016)
        lamp('Échangeur / éclairage public '+str(Y),(tx,Y,6.29),(x-math.copysign(2.51,x),Y+.4,.09),825,(1,.69,.38),.98)
    b('Panneau gare · fond émaillé',4.24,147.88,8.54,3.07,.143,.66,blue,.033)
    sign('ANNEAU LOGISTIQUE',4.24,147.795,8.55,.238)
    for x in (2.98,5.47):rod('Panneau gare · fixation',(x,147.88,8.76),(x,147.88,12.19),.056,metal)
    # 01 · Service pad seated at the original surveyed terrain, not roadway resurfacing.
    b('Abords · aire de maintenance affleurante',-26.08,139.26,-.039,13.93,13.67,.092,yardmat,.009)
    # 02 · Drain grate and pipe outlet sit along the south perimeter of the pad.
    b('Abords · caniveau effleurant',-25.93,132.69,.012,11.06,.321,.019,dark,.007)
    for k in range(72):
        b('Abords · grille fonte',-31.29+k*.151,132.69,.023,.039,.282,.020,brushed)
    for dx in (-5.47,5.47):
        b('Abords · chapeau de caniveau',-25.93+dx,132.69,.023,.121,.335,.027,metal,.004)
    # 03 · Retrofit access foot of the west pier, cleats optically touch the footing.
    b('Abords · rive basse du pied de pile',-23.949,137.80,.191,.116,1.867,.278,concrete,.030)
    for yy in (137.32,138.28):
        b('Abords · platine de pied',-23.903,yy,.346,.274,.261,.052,brushed,.011)
        for dx in (-.078,.078):
            b('Abords · têtes hexagonales visibles',-23.903+dx,yy,.383,.060,.062,.032,dark,.009)
    # 04 · A real cabinet stands beside the pier: feet, casing, hinged door and intake.
    mx,my=-23.86,137.22
    b('Abords · cabinet sur socle',mx,my,.795,.52,.79,1.33,primer,.039)
    b('Abords · cabinet porte rapportée',mx+.278,my,.810,.055,.696,1.218,brushed,.022)
    b('Abords · embase de cabinet',mx,my,.110,.648,.893,.194,concrete,.022)
    b('Abords · joint noir encastré',mx+.312,my,.568,.021,.517,.389,seal,.016)
    for z in (.445,.507,.569,.631,.693):
        b('Abords · volet d’aération du cabinet',mx+.329,my,z,.035,.496,.028,primer,.007).rotation_euler.y=.21
    for z in (.475,1.184):
        b('Abords · charnière de porte',mx+.318,my+.315,z,.063,.071,.132,dark,.012)
    b('Abords · poignée de cabinet',mx+.322,my-.255,1.001,.059,.046,.183,primer,.012)
    b('Abords · fenêtre du témoin',mx+.309,my+.055,1.224,.026,.153,.104,display,.012)
    b('Abords · état de maintenance',mx+.329,my+.065,1.225,.016,.081,.027,warm_led,.007)
    # 05 · Cable track, junction and conduit clamped to existing concrete.
    b('Abords · boîte latérale de câble',-24.198,137.62,2.52,.185,.442,.384,primer,.027)
    b('Abords · couvercle de raccord',-24.095,137.62,2.52,.038,.390,.334,brushed,.018)
    rod('Abords · gaine rigide montante',(-24.195,137.58,2.692),(-24.195,137.58,6.12),.071,metal)
    for z in (2.99,4.06,5.18,5.89):
        b('Abords · bride de gaine avec embase',-24.200,137.58,z,.118,.145,.059,dark,.009)
    rod('Abords · raccord court du coffret',(-23.984,137.48,1.46),(-24.178,137.58,2.39),.057,seal)
    # 06 · A maintenance light with protected lens, wall support and cable cap.
    b('Abords · embase de luminaire',-24.193,137.58,5.726,.160,.427,.275,brushed,.015)
    rod('Abords · console de luminaire',(-24.143,137.58,5.747),(-23.552,137.58,5.558),.085,primer)
    b('Abords · vasque carénée',-23.537,137.58,5.572,.492,.365,.124,primer,.026)
    b('Abords · diffuseur de maintenance',-23.541,137.58,5.495,.417,.307,.041,led,.015)
    for dy in (-.113,.113):
        b('Abords · arceau sous vasque',-23.544,137.58+dy,5.462,.42,.022,.021,brushed,.005)
    lamp('Abords / entretien ouest',(-23.53,137.58,5.43),(-22.14,136.93,.02),360,(.76,.86,1),.85)
    # 07 · Proper industrial barriers sit along the service bay, not the low road.
    for y in (134.33,136.86,139.40):
        b('Abords · borne de protection',-19.85,y,.303,.235,.251,.548,concrete,.030)
        b('Abords · tête jaune discrète',-19.85,y,.601,.195,.202,.070,amber,.014)
        b('Abords · platine de borne',-19.85,y,.057,.379,.365,.094,metal,.013)
    # 08 · Grounded service cart, axles and wheels built rather than a solid block.
    tx,ty=-28.26,135.73
    b('Abords · chariot sur cadre',tx,ty,.388,1.24,.79,.274,primer,.041)
    b('Abords · plateau de chariot',tx,ty,.582,1.31,.86,.130,brushed,.028)
    for dy in (-.27,.27):
        aim(cylinder('Abords · axe de chariot',.024,metal,12),(tx-.70,ty+dy,.125),(tx+.70,ty+dy,.125))
        for dx in (-.613,.613):
            x=tx+dx
            aim(cylinder('Abords · roulette en caoutchouc',.114,seal,16),(x-.075,ty+dy,.125),(x+.075,ty+dy,.125))
            aim(cylinder('Abords · moyeu de roulette',.063,brushed,14),(x-.081,ty+dy,.125),(x+.082,ty+dy,.125))
            rod('Abords · support de roue',(x,ty+dy,.21),(x,ty+dy,.348),.055,primer)
    for dy in (-.258,.258):
        rod('Abords · poignée de poussée de chariot',(tx-.57,ty+dy,.584),(tx-.83,ty+dy,1.042),.044,brushed)
    rod('Abords · barre de poussée',(tx-.83,ty-.261,1.042),(tx-.83,ty+.261,1.042),.049,seal)
    b('Abords · mallette arrimée au chariot',tx+.19,ty,.743,.641,.587,.203,primer,.027)
    for dx in (-.05,.34):
        b('Abords · fermoir de mallette',tx+dx,ty-.301,.750,.101,.038,.076,brushed,.010)
    # 09 · Rack and ribbed roadwork bins physically supported above the wet ground.
    sx,sy=-30.25,143.63
    b('Abords · casier de stockage',sx,sy,.551,.82,1.418,1.082,primer,.042)
    for z in (.18,.54,1.00):
        b('Abords · tablette du casier',sx+.095,sy,z,.716,1.283,.078,brushed,.019)
    for i,yy in enumerate((sy-.324,sy+.308)):
        for zz in (.299,.658):
            b('Abords · bac de chantier',sx+.273,yy,zz,.479,.498,.185,primer,.029)
            for kk in (-1,0,1):
                b('Abords · raidisseur de bac',sx+.526,yy+kk*.117,zz,.041,.046,.133,brushed,.006)
    # 10 · A lateral stock of shaped fragments has settled into the dirt at the edge.
    for i,(dx,dy,k) in enumerate([(0,0,.62),(.56,-.44,.38),(.73,.24,.29),(-.42,.51,.36),(-.51,-.39,.19),(.95,-.22,.16),(-.83,.14,.12)]):
        X=-29.15+dx;Y=146.78+dy;r=k*.53;z=.007
        pts=[(X-r,Y-r*.60,z),(X+r*.84,Y-r*.53,z),(X+r*.76,Y+r*.67,z),(X-r*.63,Y+r*.70,z),
             (X-r*.15,Y-r*.39,z+r*.77),(X+r*.23,Y+r*.20,z+r*.56)]
        mesh('Abords · bloc fracturé calé',pts,[(3,2,1,0),(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5)],rubble)
    coll=bpy.data.collections.new('03.09 Échangeur effondré');S.collection.children.link(coll)
    for o in set(S.objects)-old:
        for c in list(o.users_collection):c.objects.unlink(o)
        coll.objects.link(o)
    S['echangeur_treuil_ancre']=[wx+.64,wy-1.16,.95]
    S['echangeur_treuil_duree']=30
    S['echangeur_ordre']='treuil → bretelle nord → apparition Shadow distante non confirmée'
    S['echangeur_shadow_repere']=[-13.35,149.7,13.38]
    def state(clear,collapsed):
        t=max(0,min(1,clear));f=max(0,min(1,collapsed))
        trailer.location.x=x0-9.72*t
        deck.rotation_euler.y=math.radians(76)*f
        # The winch endpoint is on the detached trailer; the cable follows it.
        aim(cable,(wx+.31,wy,.90),(trailer.location.x-4.82,wy,.705))
        S['echangeur_clear']=round(t,4);S['echangeur_collapsed']=round(f,4)
    state(0,0)
    return state,trailer,deck,cable


def validate_interchange(S,state):
    for clear,fallen in [(0,0),(1,0),(1,1)]:
        state(clear,fallen);bpy.context.view_layer.update()
        deps=bpy.context.evaluated_depsgraph_get()
        for x in (-2.45,0,2.45):
            hit,*_,o,_m=S.ray_cast(deps,Vector((x,119.0,1.63)),Vector((0,1,0)),distance=31.0)
            assert hit!=bool(clear) and (not hit or o.name.startswith('Remorque ·')),(clear,fallen,x,o)
        if clear:
            for x in (-2.45,0,2.45):
                for h in (.48,2.2,3.11):
                    ok,*_=S.ray_cast(deps,Vector((x,119.0,h)),Vector((0,1,0)),distance=31.0)
                    assert not ok,(clear,fallen,x,h)
    state(0,0)
    print('ÉCHANGEUR : 27 rayons ; avant, dégagé, puis effondré. Voie basse libre dans les deux derniers états.',flush=True)


def bake_interchange(S,state,trailer,deck,cable):
    # Preview frames only; gameplay's 30 s is not re-timed by this animation.
    for frame,clear,fallen in [(1,0,0),(26,0,0),(75,1,0),(95,1,0),(133,1,1),(163,1,1)]:
        state(clear,fallen)
        trailer.keyframe_insert('location',frame=frame)
        deck.keyframe_insert('rotation_euler',frame=frame)
        for key in ('location','scale','rotation_euler'):cable.keyframe_insert(key,frame=frame)
    S.frame_end=max(S.frame_end,163)
    S.frame_set(1);state(0,0)
