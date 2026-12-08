"""03.08 — Usine du Directoire, nouvelle scène et aperçu de reconditionnement."""
import bpy
import math
from mathutils import Vector

def build_factory(S,box,bar,mat,lamp,typeface,sentinel_path):
    old=set(S.objects)
    floor=mat('Usine / béton huilé',(.126,.135,.138),.44,bump=.028)
    grey=mat('Usine / gris industriel',(.218,.230,.234),.64,bump=.018)
    dark=mat('Usine / structure anthracite',(.048,.059,.067),.50,.66,bump=.008)
    metal=mat('Usine / acier d’usinage',(.26,.281,.282),.32,.72,bump=.004)
    orange=mat('Usine / ocre des cellules',(.55,.245,.034),.51,.35,bump=.010)
    rubber=mat('Usine / bande et gaines',(.029,.032,.034),.66,bump=.009)
    amber=mat('Usine / balise thermique',(.92,.33,.06),.36,e=1)
    magenta=mat('Usine / diagnostic magenta',(.73,.042,.233),.36,e=1.5)
    beacon=mat('Usine / témoin d’arrêt',(.60,.065,.037),.41,e=.9)
    label=mat('Usine / ivoire industriel',(.59,.58,.52),.65)
    screen=mat('Usine / terminal diagnostic',(.06,.206,.375),.40,e=1)
    arc=mat('Usine / arc de soudure visible',(.48,.75,1),.29,e=9)
    spark=mat('Usine / étincelle chaude',(.96,.43,.09),.34,e=7)
    for m in (beacon,arc,spark):m.use_fake_user=True
    def b(n,x,y,z,w,d,h,m,bevel=0): return box(n,x,y,z,w,d,h,m,bevel)
    def rod(n,a,c,t,m):return bar(n,a,c,t,m)
    def sign(n,x,y,z,k,normal=(1,0,0),m=label):return typeface(n,(x,y,z),k,m,normal)
    def cylinder(n,r,m,count=16):
        ring=[(r*math.cos(j*2*math.pi/count),r*math.sin(j*2*math.pi/count)) for j in range(count)]
        points=[(x,y,z) for z in (-.5,.5) for x,y in ring]
        surfaces=[tuple(range(count-1,-1,-1)),tuple(range(count,2*count))]
        surfaces.extend((i,(i+1)%count,(i+1)%count+count,i+count) for i in range(count))
        g=bpy.data.meshes.new(n);g.from_pydata(points,[],surfaces);g.materials.append(m)
        o=bpy.data.objects.new(n,g);S.collection.objects.link(o)
        for p in g.polygons:p.use_smooth=count>7 and len(p.vertices)==4
        return o
    def pose(o,p,q):
        p,q=Vector(p),Vector(q);e=q-p
        assert e.length>.01
        o.location=(p+q)*.5;o.rotation_euler=e.to_track_quat('Z','Y').to_euler();o.scale.z=e.length
        return o
    def normal_z(o,p,height):
        return pose(o,(p[0],p[1],p[2]-height*.5),(p[0],p[1],p[2]+height*.5))
    def tube(n,pts,r,m):
        cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.resolution_u=8;cu.bevel_depth=r;cu.bevel_resolution=2
        spl=cu.splines.new('BEZIER');spl.bezier_points.add(len(pts)-1)
        for p,v in zip(spl.bezier_points,pts):p.co=v;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
        ob=bpy.data.objects.new(n,cu);S.collection.objects.link(ob);cu.materials.append(m);return ob
    y0=87.06;L=-47.12;R=-11.02;SOUTH=81;NORTH=93.12
    b('Usine · dalle continue',-29.075,y0,.067,36.16,12.12,.134,floor)
    b('Usine · seuil de plain-pied',-11.02,84.19,.126,.42,4.2,.018,metal,.003)
    b('Usine · façade basse sud',-11.18,81.79,4.39,.31,1.52,8.52,grey)
    b('Usine · façade basse nord',-11.18,89.83,4.39,.31,6.52,8.52,grey)
    b('Usine · linteau de hangar',-11.18,84.24,6.40,.33,4.35,4.50,grey)
    for y in (82.06,86.33):b('Usine · rail de porte relevée',-11.13,y,2.25,.25,.115,4.23,metal,.021)
    for i in range(5):b('Usine · porte sectionnelle en position haute',-11.12,84.19,3.98+i*.11,.14,4.18,.106,dark,.009)
    b('Usine · bandeau extérieur',-10.95,84.15,4.78,.125,3.97,.30,dark,.018)
    sign('RECONDITIONNEMENT',-10.883,84.15,4.78,.151)
    for y in (SOUTH+.09,NORTH-.09):
        b('Usine · voile extérieur',-29.04,y,4.38,36.09,.24,8.49,grey)
        b('Usine · voile anti-choc',-29.04,y+(.175 if y<y0 else -.175),.65,35.88,.17,.60,dark,.024)
    b('Usine · mur du fond',L,y0,4.36,.34,12.05,8.46,grey)
    for y in (84.08,90.01):
        roof=b('Usine · bac acier',-29.04,y,8.63,36.63,6.25,.19,dark)
        roof.rotation_euler[0]=-.12 if y>y0 else .12
    for i,x in enumerate((-13.64,-19.47,-25.34,-31.25,-37.32,-43.21,-46.54)):
        for y in (81.25,92.89):
            b('Poteau de halle · patin boulonné',x,y,.246,.43,.48,.191,metal,.028)
            b('Poteau de halle · âme et talon',x,y,4.30,.16,.28,8.17,dark)
            for dx in (-.12,.12):b('Poteau de halle · semelle',x+dx,y,4.30,.07,.29,8.17,dark)
        b('Usine · ferme treillis, entrait',x,y0,7.89,.205,11.67,.205,dark,.020)
        for y in (81.35,92.77):
            rod('Usine · ferme treillis, arbalétrier',(x,y,7.95),(x,y0,8.97),.132,dark)
            rod('Usine · ferme treillis, diagonale',(x,y0+(y-y0)*.60,7.92),(x,y0,8.97),.093,dark)
    for i,x in enumerate((-14.6,-19.9,-25.2,-30.8,-36.6,-42.2)):
        for y in (84.28,89.53):
            b('Usine · réglette à cage',x,y,6.36,1.37,.34,.15,dark,.018)
            b('Usine · diffuseur',x,y,6.257,1.24,.24,.055,label,.013)
            for dx in (-.49,.49):rod('Usine · suspension au plafond',(x+dx,y,6.41),(x+dx,y,8.54),.034,dark)
            lamp('Usine / éclairage fixe '+str(i)+' '+str(y),(x,y,6.18),(x,y,.27),
                 315 if y>85 else 430,(1,.72,.44) if i in (0,4) and y>85 else (.75,.82,1),.94)
    # Continuous conveyor, guides and typical safety railing, on a separate lane.
    yy=87.57;endx=-43.7;startx=-15.3
    for y in (yy-1.18,yy+1.18):
        b('Convoyeur · longeron soudé',-29.51,y,.62,28.38,.22,.33,dark,.024)
        b('Convoyeur · rail de guidage',-29.51,y,.847,28.38,.11,.08,metal,.014)
        for i in range(9):
            x=-16.0-i*3.25
            b('Convoyeur · jambe conique',x,y,.40,.19,.15,.48,metal,.020)
            b('Convoyeur · pied chevillé',x,y,.17,.34,.38,.07,dark,.015)
    for i in range(73):
        x=startx-.386*i
        pose(cylinder('Convoyeur · rouleau usiné',.105,metal if i%2 else grey,12),(x,yy-1.15,.799),(x,yy+1.15,.799))
    for x in (-16.60,-22.1,-28.1,-34.0,-40.0):
        b('Convoyeur · carter moto-réducteur',x,yy+1.34,.62,.75,.49,.43,dark,.046)
        for z in (.52,.62,.72):b('Convoyeur · ailette de carter',x,yy+1.615,z,.59,.07,.039,metal,.011)
    for x0,x1 in [(-20.0,-15.58),(-25.61,-22.34),(-33.71,-27.78),(-42.82,-36.24)]:
        for zz,r in ((1.24,.071),(.69,.055)):
            pose(cylinder('Ligne · garde-corps tubulaire',r,orange,16),(x0,85.91,zz),(x1,85.91,zz))
        for x in (x0,(x0+x1)/2,x1):
            normal_z(cylinder('Ligne · montant et ancrage',.060,orange), (x,85.91,.713),1.16)
            b('Ligne · semelle du garde-corps',x,85.91,.16,.19,.19,.055,metal,.009)
    for i in range(22):b('Usine · limite de l’allée',-13.25-i*1.41,85.37,.136,.91,.071,.003,orange)

    # Move one official SE-04 chassis into a production jig without altering the source.
    assert sentinel_path.is_file(), f'Asset canonique absent: {sentinel_path}'
    pre=set(S.objects);bpy.ops.import_scene.gltf(filepath=str(sentinel_path));imported=set(S.objects)-pre
    chassis=next(o for o in imported if o.parent is None)
    for o in imported:
        if o.name.startswith(('Missile_pod','Cannon_recoil','MuzzleFX','Optic_attack')):
            o.hide_render=True;o.hide_viewport=True
    chassis.name='SE-04 · châssis canonique en reconditionnement'
    chassis.scale*=.63;chassis.rotation_euler.z=math.radians(90)
    chassis.location=(-24.83,yy,.892)
    b('Berceau · plateau de support',-24.83,yy,.940,2.04,2.12,.10,metal,.025)
    for y in (yy-.86,yy+.86):
        b('Berceau · butée latérale',-24.82,y,.99,1.62,.13,.172,orange,.025)
    carrier=bpy.data.objects.new('Convoyeur · navette animée',None)
    S.collection.objects.link(carrier)
    carrier.location=(-33.97,yy,.966)
    for x in (-33.97,-39.283):
        before_carrier=set(S.objects) if x==-33.97 else None
        b('Palette d’atelier · cadre de transport',x,yy,.966,2.04,2.09,.17,dark,.019)
        for dy in (-.70,.70):
            b('Châssis en réserve · profil avec épaisseur',x,yy+dy,1.143,1.67,.17,.37,metal,.042)
            for dx in (-.59,.18,.59):b('Châssis en réserve · patte d’assemblage',x+dx,yy+dy,.108+1.15,.269,.26,.18,orange,.032)
        for dx in (-.72,.72):b('Châssis en réserve · traverses',x+dx,yy,1.171,.18,1.32,.14,metal,.028)
        if before_carrier is not None:
            bpy.context.view_layer.update()
            for o in set(S.objects)-before_carrier:
                m=o.matrix_world.copy();o.parent=carrier;o.matrix_world=m
    rigs=[]; fx=[]; lamps=[]
    roots=[(-21.95,91.18,.71),(-30.74,91.18,.71),(-38.77,91.18,.71)]
    for i,(x,y,z) in enumerate(roots):
        b('Bras · embase d’ancrage',x,y,.22,.82,.83,.174,dark,.042)
        normal_z(cylinder('Bras · couronne de pivot',.329,metal), (x,y,.424),.26)
        normal_z(cylinder('Bras · colonne ocre',.262,orange), (x,y,.646),.30)
        A=cylinder('Bras · corps inférieur',.183,orange,16)
        B=cylinder('Bras · avant-bras caréné',.142,orange,16)
        C=cylinder('Bras · articulation haute',.239,metal,18)
        D=cylinder('Bras · articulation du poignet',.136,metal,16)
        E=cylinder('Bras · tête de soudure',.068,dark,14)
        for part,role in zip((A,B,C,D,E),("base","forearm","elbow","wrist","torch")):
            part.name=f"PW_FactoryArm_{i}_{role}"
        rigs.append((x,y,z,(A,B,C,D,E)))
        aim=(x-2.64,yy+.25,2.02 if not i else 1.24)
        if i==0:
            lamp('Usine / éclair de soudure',(aim[0]+.10,aim[1],aim[2]+.16),(-24.47,yy,1.81),0,(.59,.78,1),.38)
            lamps.append(bpy.data.lights['Usine / éclair de soudure'])
            for j in range(17):
                theta=j*2.39;radius=.30+(j%4)*.068
                delta=Vector((radius*math.cos(theta), radius*math.sin(theta),.14+(j%5)*.084))
                p=Vector(aim)+delta*.38;q=p+delta*.22
                fx.append(pose(cylinder('Soudure · étincelle visible',.014,spark if j%3 else arc,8),p,q))
    for x in (-22.06,-30.56,-39.10):
        b('Diagnostic · socle',x,91.99,1.54,1.11,.43,2.76,dark,.04)
        b('Diagnostic · écran dans sa baie',x,91.74,2.16,.91,.045,.58,screen,.016)
        sign('CONTRÔLE',x,91.701,2.19,.107,(0,-1,0))
        for j in range(3):b('Diagnostic · témoin de voie',x-.227+j*.227,91.71,1.32,.081,.030,.091,magenta,.010)
    b('Pupitre arrêt chaîne · piédestal',-43.98,83.35,.663,.64,.59,1.02,dark,.06)
    b('Pupitre arrêt chaîne · console ancrée',-43.87,83.35,1.295,.52,.70,.31,metal,.031)
    b('Pupitre arrêt chaîne · écran',-43.586,83.35,1.34,.026,.55,.177,screen,.012)
    sign('ARRÊT CHAÎNE',-43.57,83.35,1.03,.095)
    state_lens=b('Pupitre arrêt chaîne · témoin',-43.590,83.14,1.188,.032,.146,.069,magenta,.009)
    tube('Pupitre arrêt chaîne · goulotte au mur', [(-44.21,83.25,.52),(-44.7,83.30,.33),(-45.02,82.64,.286),(-45.12,81.35,.294)],.028,rubber)
    coll=bpy.data.collections.new('03.08 Usine de reconditionnement');S.collection.children.link(coll)
    for o in set(S.objects)-old:
        for c in list(o.users_collection):c.objects.unlink(o)
        coll.objects.link(o)
    S['usine_arret_ancre']=[-43.54,83.35,1.29]
    def power(active,phase=0):
        carrier.location.x=-33.97-.48*(min(4.0,max(0,phase)) if active else 4.0)
        for i,(x,y,z,parts) in enumerate(rigs):
            p0=Vector((x,y,z+.08))
            if active:
                variation=.28*math.sin(phase*2.1+i*1.6)
                p1=Vector((x-.99,y-.91,2.92+variation))
                p2=Vector((x-2.64,y-3.24,2.17+variation if i==0 else 1.59+variation))
                tip=Vector((p2.x,p2.y-.11,p2.z-.31))
            else:
                p1=Vector((x+.10,y-.91,2.92))
                p2=Vector((x-.20,y-1.43,2.79))
                tip=Vector((p2.x,p2.y-.12,p2.z-.37))
            A,B,C,D,E=parts;pose(A,p0,p1);pose(B,p1,p2)
            pose(C,p1+Vector((-.155,0,0)),p1+Vector((.155,0,0)))
            pose(D,p2+Vector((-.132,0,0)),p2+Vector((.132,0,0)))
            pose(E,p2,tip)
        welding=bool(active and abs(math.sin(phase*2.1))<.45)
        for x in fx:x.hide_render=not welding
        for lampdata in lamps:lampdata.energy=92 if welding else 0
        state_lens.data.materials[0]=magenta if active else beacon
        S['usine_chaine_active']=bool(active)
    return power,rigs,fx,lamps,carrier


def validate_factory(S,power,rigs,fx,lamps,carrier):
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    pairs=[((-9.35,84.20),(-15.4,84.20)),((-15.4,84.20),(-42.8,84.20)),((-42.8,84.20),(-42.8,83.35))]
    for a,b in pairs:
        for h in (.48,1.68):
            p=Vector((*a,h));q=Vector((*b,h));d=q-p
            hit,*_,o,_m=S.ray_cast(deps,p,d.normalized(),distance=d.length)
            assert not hit,(p,q,o.name)
    power(True,0);a=tuple(rigs[0][3][4].location)
    assert any(not x.hide_render for x in fx) and all(l.energy>0 for l in lamps)
    power(True,.74);b=tuple(rigs[0][3][4].location)
    assert a!=b
    power(False,0)
    stop=carrier.location.x
    power(False,5)
    assert abs(carrier.location.x-stop)<.001 and stop<-35.80
    assert all(x.hide_render for x in fx) and all(l.energy==0 for l in lamps)
    print('USINE : accès libre au pupitre, trois bras posés, étincelles coupées à l’arrêt.',flush=True)


def bake_factory_motion(S,power,rigs,fx,lamps,carrier):
    # A reusable non-game Blender sequence: working cycle, then stop/park.
    parts=[o for rig in rigs for o in rig[3]]
    for frame in list(range(1,73,4))+[75,94,104]:
        active=frame<75
        power(active,(frame-1)/18)
        carrier.keyframe_insert('location',frame=frame)
        for o in parts:
            o.keyframe_insert('location',frame=frame)
            o.keyframe_insert('rotation_euler',frame=frame)
            o.keyframe_insert('scale',frame=frame)
        for o in fx:o.keyframe_insert('hide_render',frame=frame)
        for light in lamps:light.keyframe_insert('energy',frame=frame)
    S.frame_end=104
    S.frame_set(1)
    power(True,0)
