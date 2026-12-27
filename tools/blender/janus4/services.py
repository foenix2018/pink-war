"""JANUS 04 — building services, battery, mobile rescue archive and gantry.
Run from the root with blender -b -t 2 -P tools/blender/janus4/services.py.
Coordinates are game metres. The Blender scene uses Z up. Powder coating,
oxidized metal and brushed skins take the chapter's shared metric UV library.
The terminal, its lamp, the archive photo plate, and relay lever are separate
animated/interactive scene parts. Only the bolted-in elements are built here.
"""
from pathlib import Path
from math import sin, cos, pi, tau
from collections import defaultdict
from mathutils import Vector
import bpy
import bmesh
import os
import random

BASE = Path(__file__).resolve().parents[3] / 'dist/assets/m04bis/blender'
BASE = Path(os.environ.get("JANUS_RAW", BASE))
BASE.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
rng = random.Random(2731)
materials = {}
surfaces = defaultdict(lambda: ([], []))


def mat(name, rgb, rough, metallic, emission=0):
    color = tuple((n/255)**2.2 for n in bytes.fromhex(rgb)) + (1,)
    m = bpy.data.materials.new('J4S_'+name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = color
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Roughness'].default_value = rough
    if emission:
        b.inputs['Emission Color'].default_value = color
        b.inputs['Emission Strength'].default_value = emission
    materials[name] = m
    return name


iron = mat('Painted','556775',.55,.47)
inox = mat('Steel','9aa8ad',.40,.73)
shell = mat('Shell','35414e',.58,.44)
copper = mat('Rust','b77349',.48,.61)
green = mat('Olive','627169',.54,.35)
ivory = mat('Ceramic','beb9a8',.56,.09)
rubber = mat('Seal','20242a',.86,.02)
black = mat('Port','0f171c',.67,.24)
amber = mat('Ochre','c78d36',.58,.28)
red = mat('Oxide','9e3743',.49,.42)
pink = mat('Pink','a44568',.60,.29)
lcd = mat('LCD','68c6cd',.34,.1,1.08)
bulb = mat('Filament','ffd29a',.30,.04,2.1)
status = mat('Fault','fa683e',.37,.04,1.45)
fabric = mat('Leather','604439',.76,.04)
blue = mat('Cord','436592',.78,.12)


def piece(m, vertices, faces):
    pool, faceset = surfaces[m]
    offset = len(pool)
    pool.extend((x,-z,y) for x,y,z in vertices)
    faceset.extend(tuple(offset+i for i in f) for f in faces)


def loft(m, rings, closed=False, caps=True):
    n = len(rings[0])
    count = len(rings)
    faces = []
    for row in range(count if closed else count-1):
        a,b = row*n, ((row+1)%count)*n
        for i in range(n):
            j = (i+1)%n
            faces.append((a+i,a+j,b+j,b+i))
    if caps and not closed:
        faces.extend([tuple(reversed(range(n))),tuple(range((count-1)*n,count*n))])
    piece(m,[v for r in rings for v in r],faces)


def rim(w,h,r):
    a,b=w/2,h/2
    if r < .0001: return [(-a,-b),(a,-b),(a,b),(-a,b)]
    r=min(r,a*.84,b*.84)
    return [(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),(a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)]


def plate(m, x,y,z,w,h,d, r=0, axis='z', lip=0):
    # Three machine axes. Centre sections and pressed face can have different chamfers.
    if axis=='x':
        w,d=d,w
        pt=lambda u,v,t:(x+t,y+v,z-u)
    elif axis=='y':
        h,d=d,h
        pt=lambda u,v,t:(x+u,y+t,z-v)
    else:
        pt=lambda u,v,t:(x+u,y+v,z+t)
    bevel=min(lip,d*.32,w*.16,h*.16)
    levels=[(-d/2,0),(d/2,0)]
    if bevel:
        levels=[(-d/2,bevel),(-d/2+bevel,0),(d/2-bevel,0),(d/2,bevel)]
    loft(m,[[pt(u,v,t) for u,v in rim(w-2*e,h-2*e,r)] for t,e in levels])


def lathe(m,a,b,profile,n=12,caps=True):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    u=axis.orthogonal().normalized()
    v=axis.cross(u)
    angles=[u*cos(tau*i/n)+v*sin(tau*i/n) for i in range(n)]
    loft(m,[[a.lerp(b,t)+r*rad for rad in angles] for t,r in profile],caps=caps)


def tube(m,a,b,r,n=10,s=None):
    lathe(m,a,b,[(0,r),(1,s if s else r)],n)


def loom(m,points,r,n=7,loop=False):
    # Parallel-transport the cross-section, including across tight elbows.
    path=list(map(Vector,points))
    rings=[]
    prev=None
    for i,pt in enumerate(path):
        before=path[(i-1)%len(path)] if loop or i else path[0]
        after=path[(i+1)%len(path)] if loop or i<len(path)-1 else path[-1]
        tangent=(after-before).normalized()
        u=tangent.orthogonal().normalized() if prev is None else (prev-tangent*prev.dot(tangent)).normalized()
        v=tangent.cross(u)
        rings.append([pt+r*(u*cos(tau*j/n)+v*sin(tau*j/n)) for j in range(n)])
        prev=u
    loft(m,rings,closed=loop)


def tag(m,x,y,z,w,h,axis='z',sign=1,r=0):
    pts=rim(w,h,r)
    if axis=='x': vs=[(x,y+v,z-u) for u,v in pts]
    elif axis=='y': vs=[(x+u,y,z-v) for u,v in pts]
    else: vs=[(x+u,y+v,z) for u,v in pts]
    piece(m,vs,[range(len(vs)) if sign>0 else reversed(range(len(vs)))])


def handwheel(x,y,z,r):
    loop=[(x,y+r*cos(tau*i/18),z+r*sin(tau*i/18)) for i in range(18)]
    loom(red,loop,.018,6,True)
    tube(inox,(x-.03,y,z),(x+.11,y,z),.033,8)
    for i in [0,6,12]: tube(red,(x,y,z),loop[i],.013,5)


def export(sector):
    triangles=0
    for name,(vertices,faces) in surfaces.items():
        mesh=bpy.data.meshes.new(sector+'_'+name)
        mesh.from_pydata(vertices,[],faces)
        mesh.update()
        # Continuous highlights across pipe turns, hard boundaries at seals
        # and machined faces. Leave hex fasteners and flat panels sharp.
        if sector=='maintenance':
            bm=bmesh.new()
            bm.from_mesh(mesh)
            bm.normal_update()
            for face in bm.faces: face.smooth=True
            for edge in bm.edges: edge.smooth=edge.calc_face_angle(pi)<.59
            bm.to_mesh(mesh)
            bm.free()
            mesh.update()
        mesh.materials.append(materials[name])
        obj=bpy.data.objects.new(mesh.name,mesh)
        bpy.context.scene.collection.objects.link(obj)
        # World-space texel density with projection along the dominant normal.
        uv = mesh.uv_layers.new(name='JANUS_1m')
        for face in mesh.polygons:
            normal=face.normal
            axis=max(range(3),key=lambda j:abs(normal[j]))
            a,b=((1,2),(0,2),(0,1))[axis]
            for i in face.loop_indices:
                p=mesh.vertices[mesh.loops[i].vertex_index].co
                uv.data[i].uv=(p[a],p[b])
            triangles += len(face.vertices)-2
    path = BASE/(sector+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,
        export_cameras=False,export_lights=False,export_yup=True)
    print(f'EXPORT: {sector}: {triangles} triangles {len(surfaces)} batches {path.stat().st_size} bytes')
    for obj in list(bpy.context.scene.objects):
        mesh=obj.data
        bpy.data.objects.remove(obj,do_unlink=True)
        bpy.data.meshes.remove(mesh)
    surfaces.clear()


def server_bank(x,z,s,service):
    # Wide storage blade frames in the central rows and smaller backup racks.
    length,h,w=(12.4,3.02,1.12) if service else (12,2.4,1)
    n=10 if service else 9
    pitch=length/n
    fx=x+s*(w/2-.085)
    plate(rubber,x,.085,z,w-.025,.17,length-.012,.048,'y')
    plate(shell,x-s*.045,h/2+.065,z,w-.11,h-.22,length-.032,.068,'y')
    plate(iron,x,h-.056,z,w,.112,length,.066,'y')
    for end in (-1,1):
        zz=z+end*(length/2-.019)
        plate(iron,x,h*.51,zz,w-.065,h-.30,.04,.05)
        for k in range(2):
            yy=.53+k*(h-1.10)
            tag(black,x,yy,zz+end*.022,w*.66,.53,sign=end,r=.035)
            for i in range(6):
                tag(inox,x,yy-.20+.08*i,zz+end*.023,w*.55,.018,sign=end)
        # Service identification and line state visible before entering the run.
        if service:
            plate(shell,x,1.94,zz+end*.026,.689,.228,.039,.034)
            for i in range(5):
                tag((lcd if i==0 else bulb if i==3 else green),x-.22+i*.099,1.94,zz+end*.049,.072,.054,sign=end,r=.01)
            for j in (-1,1):
                X=x+j*.395
                plate(rubber,X,1.463,zz+end*.016,.068,.691,.024,.021)
                for yy in (1.221,1.692):
                    tube(inox,(X,yy,zz+end*.024),(X,yy,zz+end*.054),.019,7)
                tube(iron,(X,1.221,zz+end*.054),(X,1.692,zz+end*.054),.017,7)
        for dx in (-.39,.39):
            plate(inox,x+w*dx,h*.52,zz+end*.02,.035,h-.18,.03)
        tag(ivory,x,h*.57,zz+end*.023,.32,.115,sign=end)
        for j in range(12):
            tag(shell,x-.12+j*.019,h*.57,zz+end*.025,.005+.004*(j%3),.08,sign=end)
    # Back cooling intakes and centre rails.
    for i in range(n+1):
        zz=z-length*.5+pitch*i
        plate(inox if i%3==0 else iron,fx,.48*h+.045,zz,.096,h-.25,.031)
        plate(iron,x-s*(w*.5-.006),h*.51,zz,.015,h-.23,.035)
    for i in range(n):
        zz=z-length*.5+(i+.5)*pitch
        strip_x=fx+s*.039
        is_blade=(i+1+int(x))%4!=0
        # The dark rectangular opening holds the drawers and detachable IO harness.
        tag(black,fx+s*.034,h*.51,zz,pitch-.045,h-.355,'x',s,.03)
        d=pitch-.164
        bays=7 if service else 5
        for k in range(bays):
            mid=.27+(k+.5)*(h-.65)/bays
            bh=(h-.65)/bays-.019
            if is_blade:
                tag(iron if k%4 else shell,strip_x,mid,zz,d,bh,'x',s,.016)
                tag(black,strip_x+.003*s,mid,zz+.031,d*.68,bh*.66,'x',s,.012)
                for j in range(4 if service else 2):
                    tag(shell,strip_x+.006*s,mid,zz-.19+.14*j,.115,bh*.46,'x',s)
                if service:
                    for side in (-1,1):
                        tag(inox,strip_x+.008*s,mid,zz+side*d*.464,.036,bh*.58,'x',s)
                    for j in range(3):
                        tag(lcd if (i*k+j)%9==3 else green,strip_x+.009*s,mid-.048+j*.048,zz-.389,.052,.022,'x',s)
                if (k+i)%3:
                    tag(status if (k+i)%11==1 else bulb,strip_x+.008*s,mid+.014,zz+.407,.022,.018,'x',s)
            elif k%2==0:
                tag(iron,strip_x,mid,zz,.92,bh*.78,'x',s,.02)
                for j in range(6):
                    tag(black,strip_x+.004*s,mid,zz-.34+.135*j,.110,.048,'x',s)
        if not is_blade and service:
            for j in range(4):
                offset=zz-.33+j*.135
                loom([copper,black,blue,amber][j],[(strip_x+.006*s,h-.64,offset),
                    (fx+.082*s,h-.68,offset+.025),(fx+.081*s,h-.90,offset+.045),
                    (fx+.074*s,1.21,offset+.25),(fx+.077*s,1.08,offset+.27),(strip_x+.006*s,1.04,offset+.27)],.011,5)
        plate(iron,fx+s*.032,h-.258,zz,.045,.201,d+.103,.019,'x')
        tag(black,fx+s*.058,h-.26,zz,.66,.097,'x',s,.015)
        tag(lcd if i%3==1 else shell,fx+s*.062,h-.26,zz+.22,.125,.043,'x',s)
        if service:
            plate(amber if i%4==0 else inox,fx+s*.063,1.54,zz-.539,.035,.43,.030)
            for y in (1.34,1.74): plate(iron,fx+s*.055,y,zz-.539,.06,.044,.035)
            tag(red if i%4 else amber,fx+.066*s,.307,zz+.467,.095,.074,'x',s)
            # Bottom cassettes are inset behind the pitched maintenance step.
            plate(shell,fx+s*.023,.214,zz,.081,.099,d,.016,'x')
        back=x-s*(w*.5-.009)
        for k in range(3):
            y=(.42+k*.57)*(h/2.4)
            tag(black,back,y,zz,pitch*.706,.41,'x',-s,.023)
            for j in range(3):
                tag(iron,back-.003*s,y-.122+j*.122,zz,pitch*.597,.025,'x',-s)
    # Floor-to-ceiling curved power drops only at the two serviced rows.
    if service:
        for zz in (z-4.0,z+4):
            for dz in (-.075,.075):
                tube(shell,(x-s*.34,3.03,zz+dz),(x-s*.34,4.14,zz+dz),.041,7)
                for y in (3.03,3.93): tube(inox,(x-s*.34,y-.022,zz+dz),(x-s*.34,y+.031,zz+dz),.059,8)


def workshop():
    for z in (15,43):
        for x,s in [(50.14,1),(53.86,-1)]:server_bank(x,z,s,True)
        for x in (48,56,64,72):server_bank(x,z,1 if x in (48,64) else -1,False)
    export('atelier')


def transformer(x,z,w,d,h):
    # Porcelain bushings match the three existing feeders exactly.
    plate(iron,x,.102,z,w,.204,d,.108,'y',.02)
    plate(rubber,x,.237,z,w*.94,.088,d*.92,.082,'y')
    plate(green,x,h*.40,z,w*.82,h*.57,d*.82,.095,'y',.035)
    for s in (-1,1):
        for j in range(12):
            plate(iron,x+s*w*.417,h*.40,z+d*(j-5.5)*.069,w*.15,h*.50,.044,.065)
        for y in (.349*h,.572*h):
            tube(inox,(x+s*w*.464,y,z-d*.397),(x+s*w*.464,y,z+d*.397),.046)
        for j in range(7):
            plate(green,x+w*(j-3)*.10,h*.40,z+s*d*.414,.055,h*.51,d*.15,.051,'x')
        for rx in (-.39,.39):
            tube(inox,(x+w*rx,.253,z+s*d*.39),(x+w*rx,h*.685,z+s*d*.39),.057)
    plate(shell,x,h*.693,z,w*.96,.097,d*.946,.114,'y',.014)
    for i in range(3):
        xx=x+(i-1)*(.6552 if w>2 else .309)
        r=w*.056
        profile=[(0,r*1.35),(.104,r*1.35),(.106,r*.73)]
        for j in range(5):profile.extend([(.127+j*.143,r*1.24),(.183+j*.143,r*.65)])
        profile.extend([(.832,r*.69),(.89,r*.57),(1,r*.48)])
        lathe(ivory,(xx,h*.704,z),(xx,h-.038,z),profile,12)
        tube(copper,(xx,h-.124,z),(xx,h,z),r*.59)
        if w<2:
            # Terminate in the three armoured supply ducts behind the desk.
            X=-3.7 if i==0 else -3.45 if i==1 else -3.17
            loom(rubber,[(xx,h-.06,z),(xx,2.104,z),(xx+.03,2.256,z+.036),
                (X,2.313,z+.097),(X,2.394,z+.13),(X,2.558,z+.17)],.029)
            tube(copper,(X,2.502,z+.17),(X,2.606,z+.17),.069)
    plate(shell,x,h*.47,z+.484*d,.64,.41,.031,.025)
    tag(ivory,x,h*.47,z+.484*d+.016,.46,.295,r=.016)
    for j in range(6):tag(black,x,h*.39+.04*j,z+.484*d+.018,.37-j*.015,.012)


def electrical():
    transformer(86.3,36.8,2.44,2.96,2.35)
    x,z=91.2,28
    # Switchboard. Hinged isolator and load signal stay on the original engine driver.
    plate(rubber,x,.078,z,.797,.156,2.596,.034,'y')
    plate(shell,x+.085,1.34,z,.625,2.45,2.59,.05,'y',.018)
    plate(iron,x+.065,2.553,z,.667,.094,2.59,.04,'y')
    for dz in (-.622,.622):
        Z=z+dz
        plate(black,90.88,1.385,Z,.104,2.281,1.236,.042,'x')
        plate(green if dz<0 else iron,90.816,1.385,Z,.084,2.216,1.206,.034,'x',.013)
        for j in range(7):
            yy=.40+.045*j
            plate(shell,90.768,yy,Z,.033,.031,.897,.009,'x')
            tag(black,90.75,yy-.007,Z,.83,.012,'x',-1)
        for k in (.502,1.323,2.18):
            tube(inox,(90.765,k-.092,Z+(.562 if dz>0 else -.562)),(90.765,k+.092,Z+(.562 if dz>0 else -.562)),.031)
        # Two meters with white arcs, needle, ticks and warning tell-tale.
        for dd in (-.208,.208):
            centre=Z+dd
            lathe(shell,(90.797,2.082,centre),(90.708,2.082,centre),[(0,.176),(.73,.176),(.85,.155),(1,.155)],16)
            tube(ivory,(90.71,2.082,centre),(90.70,2.082,centre),.129,18)
            for j in range(11):
                ang=(j-5)*.219
                tube(shell,(90.695,2.082+.095*cos(ang),centre+.095*sin(ang)),(90.695,2.082+.119*cos(ang),centre+.119*sin(ang)),.004,4)
            tube(red,(90.688,2.033,centre),(90.688,2.16,centre+(.047 if dd>0 else -.043)),.009,6)
            tag(black,90.771,1.829,centre,.258,.066,'x',-1)
        for j in range(3):
            yy=.812+j*.115
            for k in range(3):
                mid=Z+(k-1)*.243
                tube(black,(90.773,yy,mid),(90.726,yy,mid),.044)
                tube([red,lcd,amber][(j+k)%3],(90.725,yy,mid),(90.711,yy,mid),.032)
        for j in range(3):
            plate(inox,90.761,.525+.784*j,Z-.5,.033,.094,.041,.009,'x')
    plate(black,90.739,1.343,28.51,.123,.418,.269,.032,'x',.009)
    plate(shell,90.715,1.441,27.47,.137,.495,.822,.042,'x',.011)
    tag(black,90.644,1.47,27.47,.727,.296,'x',-1)
    for j in range(4):
        tag(lcd,90.64,1.535-j*.055,27.372,.421-.058*j,.012,'x',-1)
    for k in range(5):
        h=.04+.152*rng.random()
        tag(amber if k>2 else lcd,90.64,1.38+h*.5,27.60+k*.042,.031,h,'x',-1)
    plate(shell,90.757,.176,28,.116,.15,2.01,.018,'x')
    # Incoming utility channels, bolted into the relay wall.
    for side in (-1,1):
        Z=28+1.606*side
        plate(shell,91.675,1.517,Z,.214,2.995,.205,.036,'y')
        for i in range(4):
            plate(inox,91.541,.244+i*.777,Z,.102,.069,.29,.014,'x')
        loom(copper,[(91.55,4.48,Z),(91.55,3.11,Z),(91.51,2.96,Z),(91.51,2.75,Z-.16*side),(91.51,2.53,Z-.44*side)],.044,8)
    export('relais-est')

def coolant():
    x,y=1.48,.985
    # Welded main line with offset bleed, sleeves, keyed flange and flange nuts.
    stations=[-40.69,-39.09,-36.95,-34.24,-32.45,-31.419]
    tube(shell,(x,y,stations[0]),(x,y,stations[-1]),.367,24)
    for i,(start,end) in enumerate(zip(stations,stations[1:])):
        r=.381
        lathe(iron if i in (0,2,4) else green,(x,y,start+.082),(x,y,end-.082),
            [(0,r-.024),(.025,r),(.95,r),(1,r-.024)],24)
        if i%2==0:
            length=end-start
            for t,band,m in ((.42,.217,pink),(.57,.059,ivory)):
                zz=start+t*length
                tube(m,(x,y,zz-band/2),(x,y,zz+band/2),r+.004,24)
        else:
            for j in range(5):
                zz=start+(end-start)*.42+j*.066
                lathe(inox,(x,y,zz),(x,y,zz+.066),[(0,.38),(.4,.411),(.6,.411),(1,.38)],20,False)
        # Fill spout rides low on the pipe. Its valve is inside the collider.
        if i in (1,3):
            zz=(start+end)/2-.485
            tube(iron,(1.196,1.14,zz),(1.06,1.19,zz),.083)
            handwheel(1.047,1.19,zz,.128)
        loom(rubber,[(1.403,.719,start+.045),(1.306,.607,start+.25),(1.278,.57,end-.23),(1.363,.673,end-.051)],.026)
    for index,z in enumerate(stations):
        tube(rubber,(x,y,z-.084),(x,y,z+.084),.417,24)
        for s in (-1,1):
            lathe(inox,(x,y,z+s*.011),(x,y,z+s*.098),
                [(0,.46),(.31,.473),(.88,.464),(1,.445)],24)
        for i in range(12):
            xx=x+.421*cos(tau*i/12)
            yy=y+.421*sin(tau*i/12)
            tube(shell,(xx,yy,z-.13),(xx,yy,z+.13),.028,6)
            tube(copper if index==2 else inox,(xx,yy,z+.117),(xx,yy,z+.142),.016,6)
        plate(iron,1.51,.066,z,.799,.132,.451,.064,'y')
        plate(shell,1.51,.165,z,.705,.064,.344,.043,'y')
        for side in (-1,1):
            tube(inox,(x+side*.263,.171,z),(x+side*.207,.681,z),.077,8,.055)
            for s in (-1,1):tube(inox,(1.515+side*.315,.13,z+s*.127),(1.515+side*.315,.163,z+s*.127),.041,6)
    for side in (-1,1):
        z=stations[-1] if side==1 else stations[0]
        path=[(x,y,z)]
        for i in range(1,9):
            a=pi*.50*i/8
            path.append((x+.53*(1-cos(a)),y,z+.48*sin(a)*side))
        loom(iron,path,.365,20)
        tube(inox,(1.812,y,z+.48*side),(1.87,y,z+.48*side),.411,20)
    # Glycol sample tube, fittings and two series-oriented gauges.
    for j in (0,1):
        X=1.673+.13*j
        yy=.326+.065*j
        tube(iron,(X,yy,-41.25),(X,yy,-30.8),.044)
        for z in stations:
            tube(copper,(X,yy,z-.046),(X,yy,z+.045),.065,8)
    for z in (-38.14,-33.5):
        tube(inox,(1.321,1.192,z),(1.229,1.373,z),.029)
        lathe(shell,(1.21,1.41,z-.081),(1.21,1.41,z+.04),[(0,.063),(.31,.1),(.89,.106),(1,.095)],18)
        tube(ivory,(1.21,1.41,z+.039),(1.21,1.41,z+.045),.085,20)
        tube(red,(1.21,1.399,z+.047),(1.242,1.474,z+.047),.006,5)
        for i in range(9):
            a=(i-4)*.308
            xx=1.21+.068*sin(a)
            yy=1.41+.068*cos(a)
            tag(black,xx,yy,z+.047,.006,.012)
    # Segment collar flanges on the service wall, slotted framing above head height.
    for z in (-32.26,-35.89,-38.92):
        for side in (-1,1):
            s=side
            loom(shell,[(s*1.77,2.911,z),(s*1.77,3.124,z),(s*1.308,3.568,z),(s*.9,3.713,z),(0,3.713,z)],.067,8)
            plate(inox,s*1.75,2.965,z,.115,.318,.314,.03,'x')
            for n in (-1,1):tube(shell,(s*1.724,2.972,z+n*.081),(s*1.659,2.972,z+n*.081),.021,6)
        plate(iron,0,3.682,z,1.364,.152,.162,.024,'x')
        for j in range(8):
            tag(rubber,(j-3.5)*.148,3.674,z+.083,.083,.045,r=.01)
    # Return conduits tee into the existing wall above the coolant gauges.
    # Roll-bent offsets avoid the ceiling brackets and the egress envelope.
    for j in range(3):
        y=2.212+.156*j
        x=1.623-.014*j
        z=-30.65-.15*j
        loom((copper,iron,black)[j],[(1.85,y,z),(x+.065,y,z-.05),
             (x,y,z-.163),(x,y,-41.24+.15*j),(x+.084,y,-41.399+.15*j),
             (1.84,y,-41.456+.15*j)],.047 if j else .061,12)
        for k in (-32.26,-34.10,-35.89,-37.4,-38.92,-40.26):
            tube(inox,(x,y,k-.055),(x,y,k+.055),.079,12)
    for k in (-32.26,-34.10,-35.89,-37.4,-38.92,-40.26):
        plate(shell,1.741,2.38,k,.128,.767,.137,.03,'x')
        for h in (2.058,2.686):
            tube(inox,(1.695,h,k),(1.514,h,k),.027,6)
        plate(iron,1.52,2.374,k,.046,.68,.097,.018,'x')
    for k in (-33.31,-36.96,-39.78):
        plate(iron,1.768,1.842,k,.089,.256,.89,.049,'x',.012)
        for j in range(6):
            plate(inox,1.715,1.842,k-.299+j*.119,.028,.147,.043,.007,'x')
    export('maintenance')


def crane():
    # Four steel haunches fixed to the concrete landing, horizontal bracing,
    # recessed runners, carriage and tool heads clear of the boss and ramp.
    for z in (-93.85,-87.56):
        for s in (-1,1):
            x=s*10.45
            plate(iron,x,6.071,z,.58,.142,.517,.049,'y',.012)
            plate(inox,x,6.169,z,.529,.101,.455,.027,'y')
            for dx in (-.185,.185):
                for dz in (-.168,.168):tube(shell,(x+dx,6.217,z+dz),(x+dx,6.269,z+dz),.035,6)
            # Built-up I section with a flared base and welded reinforcing plates.
            for dx in (-.179,.179):
                plate(iron,x+dx,8.48,z,.055,4.52,.403,.025,'y')
            plate(shell,x,8.48,z,.39,4.521,.084,.013,'y')
            for j in range(9):
                yy=6.362+j*.485
                plate(inox,x,yy,z,.376,.038,.397)
            for k in (-1,1):
                for yy in (6.675,7.63,9.21,10.38):
                    plate(iron,x,yy,z+k*.192,.382,.275,.035,.035)
                    for dx in (-.133,.133):
                        for dy in (-.078,.078):
                            tube(inox,(x+dx,yy+dy,z+k*.198),(x+dx,yy+dy,z+k*.229),.024,6)
                plate(amber,x,6.589,z+k*.228,.387,.696,.026,.031)
                for j in range(3):
                    a,b=6.321+j*.188,6.422+j*.188
                    vertices=[(x-.19,a,z+k*.243),(x+.19,a+.099,z+k*.243),(x+.19,b+.099,z+k*.243),(x-.19,b,z+k*.243)]
                    piece(shell,vertices,[(0,1,2,3) if k>0 else (3,2,1,0)])
            plate(iron,x,10.801,z,.565,.229,.513,.043,'y',.015)
            tube(iron,(x,9.38,z),(s*8.116,10.66,z),.134,8,.173)
            tube(inox,(x,9.81,z),(s*8.425,10.76,z),.082,8)
            plate(shell,s*9.918,10.383,z,.721,.482,.321,.093)
            for k in (-1,1):
                loom(copper if k<0 else red,[(x+s*.203,6.224,z+k*.091),(x+s*.203,10.203,z+k*.091),
                    (x+s*.132,10.342,z+k*.091),(x-s*.19,10.512,z+k*.091),
                    (s*8.099,10.516,z+k*.091)],.03)
            # Gasketed task lights match the four engine fixtures.
            xx=s*6.66
            plate(shell,xx,10.586,z,1.532,.246,.458,.046,'x')
            plate(inox,xx,10.468,z,1.439,.078,.426,.053,'y')
            plate(bulb,xx,10.424,z,1.319,.024,.277,.04,'y')
            for dx in (-.54,-.27,0,.27,.54):
                plate(iron,xx+dx,10.415,z,.021,.035,.318)
        for yy in (10.68,11.276):
            plate(iron,0,yy,z,21.43,.106,.436,.027,'x')
            for dz in (-.218,.218):
                plate(inox,0,yy+.016,z+dz,21.47,.038,.047)
        plate(shell,0,10.967,z,21.07,.561,.183)
        for j in range(30):
            x=(j-14.5)*.69
            for k in (-1,1):
                a=(x-.349,10.718,z+.139*k)
                b=(x+.349,11.244,z+.139*k)
                if j%2:a,b=(a[0],b[1],a[2]),(b[0],a[1],b[2])
                tube(iron,a,b,.049,6)
        # A cableway hanging in shallow scallops between insulators.
        for j in range(7):
            x=-9+j*3
            plate(amber,x,10.95,z+.212,.101,.35,.095,.011)
            if j<6:
                pts=[(x+i*.5,10.966-.224*sin(pi*i/6),z+.29) for i in range(7)]
                loom(rubber,pts,.047,6)
    for x in (-10.45,10.45):
        plate(shell,x,10.878,-90.705,.412,.419,6.604,.035)
        for yy in (10.686,11.116):
            plate(iron,x,yy,-90.705,.524,.071,6.61)
        for side in (-1,1):
            tube(inox,(x,10.615,-90.705+3.1*side),(x,9.768,-90.705),.086)
        plate(amber,x,10.604,-90.705,.543,.55,.849,.076,'x')
        for zz in (-90.979,-90.426):
            tube(black,(x-.315,10.702,zz),(x+.315,10.702,zz),.132,12)
            tube(inox,(x-.335,10.702,zz),(x+.335,10.702,zz),.063,8)
        tube(iron,(x,9.698,-90.705),(x,10.477,-90.705),.123,12)
        tube(status,(x,9.718,-90.705),(x,9.802,-90.705),.131,12)
    export('portique')


def archive_chair():
    x,z=-1.78,-75.99
    # Worn swivelling drafting chair, facing the console.
    lathe(iron,(x,.074,z),(x,.531,z),[(0,.076),(.15,.102),(.29,.104),(.42,.047),(1,.046)],14)
    for i in range(5):
        theta=tau*i/5
        a,b=cos(theta),sin(theta)
        xx,zz=x+.395*a,z+.395*b
        loom(inox,[(x,.178,z),(x+.114*a,.182,z+.114*b),(x+.342*a,.136,z+.342*b),(xx,.116,zz)],.033,8)
        tube(shell,(xx,.04,zz),(xx,.136,zz),.032,8)
        for off in (-.027,.027):
            p=Vector((xx,.056,zz))
            shaft=Vector((-b,0,a))
            lathe(rubber,p+shaft*(off-.021),p+shaft*(off+.021),[(0,.047),(.22,.055),(.82,.055),(1,.048)],10)
    plate(shell,x,.513,z,.433,.075,.405,.047,'y')
    # Contoured bolsters with contrasting side seams, built as stitched rings.
    def pad(m,X,Y,Z,w,h,d):
        sections=[]
        for t,f in ((0,.84),(.17,.95),(.45,1),(.82,.96),(1,.81)):
            sections.append([(X+i,Y+t*h,Z-j) for i,j in rim(w*f,d*f,.107)])
        loft(m,sections)
    pad(fabric,x,.537,z,.675,.137,.593)
    for side in (-1,1):
        xx=x+.302*side
        loom(inox,[(xx,.531,z+.136),(xx,.546,z+.304),(xx,.668,z+.337),(xx,.925,z+.38),(xx,1.17,z+.411)],.025)
        loom(shell,[(xx,.531,z+.071),(xx+side*.077,.576,z+.073),(xx+side*.077,.787,z+.112),(xx+side*.077,.808,z+.158)],.031)
        plate(rubber,xx+side*.077,.838,z+.015,.091,.065,.431,.039,'y',.015)
    plate(shell,x,.981,z+.395,.602,.503,.109,.081,'z',.025)
    for j in range(3):
        plate(fabric,x,.821+.156*j,z+.317,.582,.15,.123,.039,'z',.03)
        plate(rubber,x,.824+.156*j,z+.458,.475,.038,.032,.01)
    plate(iron,x,1.063,z+.416,.15,.412,.091,.037)
    plate(fabric,x,1.248,z+.361,.348,.151,.147,.053,'z',.032)
    tube(inox,(x,.448,z),(x-.361,.426,z-.066),.019)
    plate(rubber,x-.375,.423,z-.076,.123,.04,.113,.021,'y')


def archive():
    archive_chair()
    transformer(-3.85,-77,1.30,1.20,1.85)
    # Lockbox rack. The outer shell clears the bookcases on the rear partition.
    x,z=3.65,-78.30
    for side in (-1,1):
        xx=x+side*.527
        for dz in (-.342,.342):
            plate(iron,xx,.953,z+dz,.088,1.903,.087,.013,'y')
            for i in range(19):
                tag(black,xx,.163+i*.084,z+dz+.046,.021,.043)
        tube(shell,(xx,.115,z-.349),(xx,1.817,z+.349),.021,6)
    for yy in (.11,.659,1.215,1.844):
        plate(iron,x,yy,z,1.147,.071,.762,.025,'y')
        plate(inox,x,yy-.019,z+.372,1.141,.053,.035)
    for yy in (.155,.702):
        plate(green,x,yy+.205,z,.924,.404,.66,.067,'y',.017)
        plate(shell,x,yy+.358,z,.943,.087,.677,.07,'y')
        for dx in (-.292,.292):
            plate(inox,x+dx,yy+.328,z+.348,.107,.153,.045,.013)
            plate(rubber,x+dx,yy+.36,z+.375,.055,.033,.016)
        plate(ivory,x,yy+.242,z+.339,.25,.124,.021,.025)
        for j in range(7):
            tag(shell,x-.083+j*.026,yy+.24,z+.351,.008,.075)
    for j in range(6):
        X=x-.38+.153*j
        plate(rubber,X,1.481,z,.139,.46,.537,.017)
        plate(iron,X,1.525,z+.274,.137,.361,.035,.021)
        tag(amber if j==3 else ivory,X,1.577,z+.294,.091,.098)
        tag(black,X,1.418,z+.294,.082,.021)
    # A ribbed archive vault with a shielded recessed aperture for the PINK plate.
    plate(shell,0,1.381,-79.254,5.291,2.761,.587,.093,'y',.029)
    plate(iron,0,.149,-79.20,5.296,.291,.716,.062,'y')
    plate(iron,0,2.682,-79.20,5.297,.213,.711,.044,'y')
    for s in (-1,1):
        X=s*2.157
        plate(iron,X,1.387,-78.92,.887,2.244,.149,.063,'z',.014)
        plate(rubber,X,1.493,-78.833,.739,1.937,.043,.033)
        for j in range(9):
            yy=.642+j*.21
            plate(iron if j%3 else green,X,yy,-78.81,.662,.181,.078,.021)
            tag(ivory if j%5 else amber,X-.179,yy+.029,-78.766,.142,.046)
            plate(inox,X+.09,yy,-78.741,.238,.029,.053,.009)
            for k in (-.106,.106):plate(inox,X+.09+k,yy,-78.767,.025,.048,.077)
        for j in range(5):
            tube(inox,(s*2.584,.32+.488*j,-78.981),(s*2.584,.32+.488*j,-78.808),.042,6)
        plate(iron,s*1.569,1.489,-78.882,.115,2.106,.201,.023)
        plate(red,s*1.559,1.845,-78.761,.06,.692,.054,.013)
        for j in range(3):
            xx=s*(1.723+j*.166)
            loom(copper if j==2 else rubber,[(xx,2.421,-78.815),(xx,2.715,-78.815),
                (xx,2.799,-78.906),(xx,2.812,-79.159)],.033,7)
        for k in range(5):
            yy=.582+.117*k
            plate(green if k==3 else iron,s*.773,yy,-78.88,1.441,.104,.188,.021)
            tag(black,s*.773,yy,-78.783,1.152,.053)
        # Shielded feeds housed in two vertical conduits above the vault.
        for j in range(2):
            xx=s*(2.297+.142*j)
            loom(shell if j else copper,[(xx,2.724,-79.173),(xx,3.777,-79.17),(xx-.24*s,4.211,-79.17),
                (xx-.378*s,4.363,-79.172),(xx-.378*s,4.75,-79.172)],.051)
            for yy in (2.839,3.679):tube(inox,(xx,yy,-79.17),(xx,yy+.063,-79.17),.068)
    for yy in (1.185,2.352):
        plate(inox,0,yy,-78.846,3.082,.137,.209,.029)
        plate(rubber,0,yy,-78.724,2.91,.067,.067,.019)
    for x in (-1.24,1.24):
        plate(shell,x,2.432,-78.657,.523,.249,.389,.036,'x')
        plate(bulb,x,2.322,-78.546,.429,.026,.163,.025,'y')
        for dx in (-.135,.135):plate(iron,x+dx,2.308,-78.571,.019,.027,.206)
    export('archive')


workshop()
electrical()
coolant()
crane()
archive()
