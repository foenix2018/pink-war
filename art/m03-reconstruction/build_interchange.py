"""03.09 — Échangeur fictif. Dégagement puis effondrement, prévisualisation Blender."""
import bpy
import math
from mathutils import Vector

def build_interchange(S,box,bar,mat,lamp,typeface):
    old=set(S.objects)
    wet=mat('Échangeur / asphalte humide',(.059,.068,.075),.32,bump=.016)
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

    # Existing reach ends near y129. The new wearing course begins well before the joint.
    b('Échangeur · sol porteur du vallon',0,143,-.183,152,58,.33,concrete)
    b('Échangeur · voie basse continue',0,142,-.101,16,42,.208,wet)
    b('Échangeur · emprise de dégagement du treuil',-11.82,128,-.099,7.63,27.50,.204,wet)
    for i in range(10):
        y=114.4+i*4.44
        b('Échangeur · trottoir est',9.50,y,.068,2.95,4.43,.134,concrete,.008)
        b('Échangeur · bordure de béton',8.05,y,.074,.148,4.43,.150,concrete,.012)
    for i in range(12):
        y=118+i*3.47
        b('Échangeur · marquage discontinu',0,y,.009,.114,1.63,.009,ivory)
    for x,y,w,d in [(-3,122.4,1.6,.46),(3.4,132.14,2.4,.74),(-4.3,136.8,1.7,.57),(.6,149.11,1.3,.51)]:
        pts=[(x+w*.5*(.84+.13*math.cos(j*2.7))*math.cos(j*2*math.pi/14),
              y+d*.5*(.86+.11*math.sin(j*3.1))*math.sin(j*2*math.pi/14),.012) for j in range(14)]
        mesh('Échangeur · flaque irrégulière',pts,[tuple(range(14))],water)
    for x in (-5.85,5.85):
        for i in range(10):
            y=135.2+i*.94
            b('Balise de bord · socle',x,y,.089,.237,.27,.15,concrete,.022)
            b('Balise de bord · acier',x,y,.34,.078,.073,.53,dark,.015)
            b('Balise de bord · bande claire',x,y-.044,.487,.065,.016,.093,ivory,.008)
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
            b('Viaduc · trace de ruissellement',x+1.086,y+dy,top*.49,.012,.162,top*.698,dark,.008)
    for x in (-25.1,-13.1,13.2,25.1):pillar(x,138.01,10.13)
    for x in (-21.4,18.3):pillar(x,150.0,12.12)
    b('Bretelle arrière · tablier intact',0,150,12.77,59,5.75,1.06,concrete,.063)
    b('Bretelle arrière · asphalte',0,150,13.33,58.8,5.65,.10,wet,.011)
    for y in (147.15,152.85):
        b('Bretelle arrière · lisse de rive',0,y,14.06,58.9,.127,.105,metal,.015)
        for x in range(-28,29,2):b('Bretelle arrière · potelet',x,y,13.73,.102,.107,.82,metal,.014)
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
        pieces.append(aim(cylinder('Remorque · bande de cuve',1.047,stripe,30),(x0+x-.059,ytr,1.96),(x0+x+.059,ytr,1.96)))
    for yy in (ytr-.63,ytr+.63):pieces.append(b('Remorque · longeron',x0-.21,yy,.747,8.99,.186,.266,dark,.028))
    for x in (2.31,3.13):
        for side in (-1,1):
            yy=ytr+side*.866
            pieces.append(aim(cylinder('Remorque · pneu',.458,rubber,24),(x0+x,yy-.184,.483),(x0+x,yy+.184,.483)))
            pieces.append(aim(cylinder('Remorque · jante',.248,metal,22),(x0+x,yy+side*.165,.483),(x0+x,yy+side*.22,.483)))
    for side in (-1,1):
        yy=ytr+side*.65
        pieces.append(b('Remorque · jambe de pose',x0-3.22,yy,.384,.168,.151,.702,dark,.021))
        pieces.append(b('Remorque · patin au sol',x0-3.27,yy,.079,.417,.289,.095,metal,.015))
    for dx in (-2.62,-.04,2.06):
        pieces.append(b('Remorque · trappe sur carter',x0+dx,ytr,3.063,.63,.391,.142,dark,.022))
    for dx in (-3.82,-3.04,-2.36):pieces.append(rod('Remorque · support de passage',(x0+dx,ytr-.79,2.61),(x0+dx,ytr-.98,2.51),.056,metal))
    pieces.append(b('Remorque · attelage pour le câble',x0-4.82,ytr,.705,.284,.256,.139,metal,.021))
    parent(trailer,pieces)

    # Fixed winch and animated cable on the shoulder.
    wx=-16.11;wy=ytr
    b('Treuil · massif de chaussée',wx,wy,.212,1.71,1.81,.384,concrete,.053)
    b('Treuil · bâti',wx,wy,.583,1.37,1.51,.49,amber,.071)
    aim(cylinder('Treuil · tambour métallique strié',.31,metal,22),(wx,wy-.43,.91),(wx,wy+.43,.91))
    for dy in (-.44,-.27,-.11,.05,.22,.41):
        aim(cylinder('Treuil · cerclage de tambour',.322,dark,22),(wx,wy+dy-.015,.91),(wx,wy+dy+.015,.91))
    for dy in (-.51,.51):b('Treuil · flasque verticale',wx,wy+dy,.94,.62,.18,.665,amber,.032)
    b('Treuil · coffret sur support',wx+.22,wy-1.16,1.02,.37,.45,.43,dark,.040)
    b('Treuil · témoin du pupitre',wx+.417,wy-1.16,1.063,.038,.16,.098,screen,.016)
    sign('TREUIL',wx+.455,wy-1.16,.85,.105,(1,0,0))
    cable=cylinder('Treuil · câble relié à la remorque',.024,metal,12)
    for x,Y in [(7.58,119.7),(-8.99,130.3),(7.63,141.9),(-7.24,153.22)]:
        b('Échangeur · socle de candélabre',x,Y,.32,.50,.47,.55,concrete,.028)
        rod('Échangeur · mât',(x,Y,.55),(x,Y,6.17),.115,dark)
        tx=x-math.copysign(.81,x)
        rod('Échangeur · potence',(x,Y,6.12),(tx,Y,6.43),.078,dark)
        b('Échangeur · capot de luminaire',tx,Y,6.43,.39,.61,.144,dark,.026)
        b('Échangeur · diffuseur',tx,Y,6.338,.30,.48,.045,sodium,.016)
        lamp('Échangeur / éclairage public '+str(Y),(tx,Y,6.29),(x-math.copysign(2.51,x),Y+.4,.09),825,(1,.69,.38),.98)
    b('Panneau gare · fond émaillé',4.24,147.88,8.54,3.07,.143,.66,blue,.033)
    sign('ANNEAU LOGISTIQUE',4.24,147.795,8.55,.238)
    for x in (2.98,5.47):rod('Panneau gare · fixation',(x,147.88,8.76),(x,147.88,12.19),.056,metal)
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
