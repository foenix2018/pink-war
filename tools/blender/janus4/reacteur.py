"""Station JANUS. Source Blender des appareils de la cour, du hangar et du confinement.
Depuis le dépôt : blender -b -t 2 -P tools/blender/janus4/reacteur.py
Cotes en mètres dans le repère du niveau (Y vertical, -Z vers le nord).
"""
import bpy
import os
import bmesh
import collections
from math import sin, cos, pi, tau
from pathlib import Path
from mathutils import Vector

OUT = Path(__file__).resolve().parents[3] / 'dist/assets/m04bis/blender'
OUT = Path(os.environ.get("JANUS_RAW", OUT))
OUT.mkdir(exist_ok=True, parents=True)
# Linear base color, roughness, metallic, luminaire output.
materials = {
    'iron': ('242e38', .60, .67),
    'steel': ('74828b', .42, .78),
    'titanium': ('b3b7b1', .35, .76),
    'red': ('8f3335', .50, .47),
    'pink': ('a3465c', .55, .38),
    'oxide': ('745345', .75, .41),
    'gold': ('c98b37', .47, .52),
    'armour': ('c1c3ba', .46, .38),
    'petrol': ('4e686b', .65, .42),
    'concrete': ('7a7874', .87, .03),
    'rubber': ('161922', .74, .10),
    'optic': ('182537', .16, .60),
    'light-amber': ('ffb167', .27, .04, 2.7),
    'light-pink': ('ff5292', .27, .04, 2.4),
    'light-cold': ('98d5eb', .26, .04, 1.8),
}
parts = collections.defaultdict(lambda: [[], []])
V = Vector
AXES = (V((1,0,0)), V((0,1,0)), V((0,0,1)))

def shell(mat, sections, cap=True):
    """Sweep a custom polygon profile through one or more successive stations."""
    vertices, faces = parts[mat]
    first = len(vertices)
    stations, count = len(sections), len(sections[0])
    for section in sections:
        vertices.extend((x, -z, y) for x,y,z in section)
    for k in range(stations-1):
        for i in range(count):
            a = first + k*count + i
            b = first + k*count + (i+1)%count
            faces.append([a,b,b+count,a+count])
    if cap:
        faces.append(list(reversed(range(first, first+count))))
        last = first + (stations-1)*count
        faces.append(list(range(last, last+count)))

def section(mat, corners, direction):
    shell(mat, [corners, [V(p)+V(direction) for p in corners]])

def plate(mat,x,y,z,w,h,d,c=.0,angle=0.):
    """Folded sheet with clipped corners in plan."""
    w, d = w/2, d/2
    c = min(c,w*.8,d*.8)
    pts = [(-w,-d+c),(-w+c,-d),(w-c,-d),(w,-d+c),(w,d-c),(w-c,d),(-w+c,d),(-w,d-c)] if c else [(-w,-d),(w,-d),(w,d),(-w,d)]
    section(mat,[(x+cos(angle)*u+sin(angle)*v,y-h/2,z-sin(angle)*u+cos(angle)*v) for u,v in pts],(0,h,0))

def pipe(mat,a,b,r,n=8,r2=None,cap=True):
    axis=(V(b)-V(a)).normalized()
    u=axis.cross(AXES[1] if abs(axis.y)<.9 else AXES[2]).normalized()
    v=axis.cross(u)
    rings=[[V(p)+u*(cos(i*tau/n)*R)+v*(sin(i*tau/n)*R) for i in range(n)] for p,R in [(a,r),(b,r if r2 is None else r2)]]
    shell(mat,rings,cap)

def profile(mat,p,axis,stations,n=16):
    """Closed turned part, optional elliptical sections."""
    u,v=AXES[(axis+1)%3],AXES[(axis+2)%3]
    rings=[]
    for position,r,*extra in stations:
        second=extra[0] if extra else r
        origin=V(p)+AXES[axis]*position
        rings.append([origin+u*(cos(i*tau/n)*r)+v*(sin(i*tau/n)*second) for i in range(n)])
    shell(mat,rings)

def route(mat,points,r,n=7):
    """A continuous tube: sections follow local bisectors, sharing the elbow vertices."""
    points=list(map(V,points))
    path=[]
    for i,point in enumerate(points):
        back = (point-points[max(0,i-1)]).normalized()
        front = (points[min(len(points)-1,i+1)]-point).normalized()
        axis=(back+front).normalized()
        if not i:
            u=axis.cross(AXES[1] if abs(axis.y)<.9 else AXES[2]).normalized()
        v=axis.cross(u).normalized()
        u=v.cross(axis).normalized()
        path.append([point+(u*cos(j*tau/n)+v*sin(j*tau/n))*r for j in range(n)])
    shell(mat,path)

def arc(mat,x,z,y,r,w,h,lo,hi,n):
    shell(mat,[[(x+sin(a)*rad,Y,z+cos(a)*rad)
                for rad,Y in [(r-w/2,y-h/2),(r+w/2,y-h/2),(r+w/2,y+h/2),(r-w/2,y+h/2)]]
                for a in [lo+(hi-lo)*step/n for step in range(n+1)]])

def export(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    total=0
    for key,(verts,faces) in parts.items():
        rgb,rough,metal,*power=materials[key]
        kind=key if key.startswith('light-') or key in ('concrete','rubber','optic') else 'metal-'+key
        mat=bpy.data.materials.new('J4.'+kind)
        mat.use_nodes=True
        bsdf=mat.node_tree.nodes.get('Principled BSDF')
        color=[(int(rgb[i:i+2],16)/255.)**2.2 for i in (0,2,4)]+[1.]
        bsdf.inputs['Base Color'].default_value=color
        bsdf.inputs['Roughness'].default_value=rough
        bsdf.inputs['Metallic'].default_value=metal
        if power:
            bsdf.inputs['Emission Color'].default_value=color
            bsdf.inputs['Emission Strength'].default_value=power[0]
        mesh=bpy.data.meshes.new(key)
        mesh.from_pydata(verts,[],faces)
        mesh.validate()
        mesh.materials.append(mat)
        obj=bpy.data.objects.new('JANUS · '+name+' · '+key,mesh)
        bpy.context.collection.objects.link(obj)
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.normal_update()
        uvs=bm.loops.layers.uv.new('JanusMetric')
        for f in bm.faces:
            # One map tile per 2.60 m. Preserve the seams of curved metalwork.
            axis=max(range(3),key=lambda j: abs(f.normal[j]))
            f.smooth=True
            for loop in f.loops:
                x,y,z=loop.vert.co
                a,b=(y,z) if axis==0 else (x,z) if axis==1 else (x,y)
                loop[uvs].uv=(a/2.6,b/2.6)
            total+=len(f.verts)-2
        for edge in bm.edges:
            edge.smooth = edge.calc_face_angle(pi)<.70
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
    print(name, 'triangles',total,'materials',len(parts))
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',export_yup=True,
                             export_cameras=False,export_lights=False,export_animations=False,
                             export_normals=True,export_texcoords=True,export_materials='EXPORT')
    parts.clear()

def transformer(x,z,reverse):
    # Twin immersion radiators, bus contacts, oil conservation tank and front inspection bay.
    plate('concrete',x,.115,z,6,.23,4.4,.155)
    plate('iron',x,.275,z,5.85,.115,4.19,.12)
    plate('petrol',x,1.3,z,5.1,1.95,2.88,.21)
    for h in (.427,2.198,2.303):
        plate('steel',x,h,z,5.28,.074,3.10,.25)
    for side in (-1,1):
        for tier in (-1,1):
            X=x+1.43*tier
            Z=z+side*1.79
            for dx in (-.81,.81):
                pipe('steel',(X+dx,.51,Z),(X+dx,2.11,Z),.092)
                for y in (.60,2.02):
                    pipe('iron',(X+dx,y,Z),(X+dx,y,z+side*1.4),.117)
            for i in range(13):
                X1=X-.684+.114*i
                plate('steel' if i%4==0 else 'petrol',X1,1.317,Z,.057,1.48,.57)
            for y in (.615,2.012):
                pipe('iron',(X-.85,y,Z),(X+.85,y,Z),.129,10)
            plate('iron',X,1.05,Z+.303*side,1.66,.08,.048)
            plate('iron',X,1.58,Z+.303*side,1.66,.08,.048)
        plate('iron',x,1.34,z+side*1.73,1.01,1.78,.61,.09)
        plate('steel',x,1.35,z+side*2.045,.90,1.62,.08,.03)
        plate('petrol',x,1.34,z+side*2.099,.815,1.51,.045)
        for i in range(6):
            plate('iron',x,.773+.055*i,z+side*2.132,.55,.022,.035)
        plate('rubber',x,1.685,z+side*2.132,.58,.303,.039)
        for j in [-1,0,1]:
            plate('light-amber' if j==reverse else 'optic',x+.161*j,1.691,z+side*2.155,.10,.079,.014)
        plate('gold',x,1.295,z+side*2.139,.34,.195,.02)
        for dx in [-.355,.355]:
            for y in [.65,1.95]:
                pipe('titanium',(x+dx,y,z+side*2.119),(x+dx,y,z+side*2.152),.044,6)
        for j in [-1,1]:
            X=x+side*2.62
            route('oxide',[(x+side*2,2.28,z+j*1.13),(x+side*2,2.59,z+j*1.13),(X,2.59,z+j*1.13),(x+side*2.8,2.37,z+j*1.13),(x+side*2.8,.37,z+j*1.13)],.09)
            plate('iron',x+side*2.8,.423,z+j*1.13,.32,.19,.32,.065)
        for i in range(8):
            plate('iron',x+side*2.553,1.302,z-.88+i*.25,.12,1.64,.073)
    Z=z-reverse*.83
    for dx in [-1.25,1.25]:
        plate('iron',x+dx,2.532,Z,.268,.46,.88,.056)
    profile('armour',(x,2.941,Z),0,[(-1.984,.19),(-1.9,.355),(-1.73,.421),(1.73,.421),(1.9,.355),(1.984,.19)],16)
    for dx in [-1.71,-1.23,1.23,1.71]:
        pipe('steel',(x+dx-.059,2.941,Z),(x+dx+.059,2.941,Z),.441,16)
    pipe('iron',(x-2.05,2.941,Z),(x-1.955,2.941,Z),.189,12)
    for i in [-2,-1,0,1,2]:
        X=x+i*.918
        Z=z+reverse*.58
        pipe('steel',(X,2.24,Z),(X,2.421,Z),.234,8)
        pipe('rubber',(X,2.36,Z),(X,3.115,Z),.108,8)
        for k in range(5):
            H=2.49+k*.115
            pipe('iron',(X,H,Z),(X,H+.066,Z),.203-.007*k,8,.144-.007*k)
        pipe('gold',(X,3.081,Z),(X,3.275,Z),.092,8)
        route('oxide',[(X,3.223,Z),(X,3.30,Z+reverse*.37),(X,3.26,Z+reverse*.58),(X,3.07,Z+reverse*.71),(X,2.304,Z+reverse*.71)],.027)

def vessel(x,z,r,h):
    """Pressure receiver with dished end cap, expansion seam, ribs, upper service hatch and inspection ladder."""
    pipe('concrete',(x,0,z),(x,.20,z),r,32)
    profile('petrol',(x,0,z),1,[(.19,r*.89),(.36,r*.947),(h*.77,r*.947),(h*.84,r*.9),(h*.902,r*.727),(h*.944,r*.451),(h*.957,r*.162)],32)
    for t in [.14,.573,.766]:
        pipe('steel',(x,h*t,z),(x,h*t+.096,z),r*.962,32)
    pipe('red',(x,h*.625,z),(x,h*.70,z),r*.949,32)
    pipe('titanium',(x,h*.947,z),(x,h*.989,z),.514,16)
    pipe('iron',(x,h*.987,z),(x,h,z),.433,16)
    for i in range(10):
        a=tau*i/10
        X,Z=x+r*.949*sin(a),z+r*.949*cos(a)
        plate('iron',X,.334,Z,.235,.399,.169,.024,a)
    for side in (-1,1):
        plate('steel',x+.282*side,h*.497,z+.979*r,.04,h*.853,.05)
        for y in [.6,h*.70,h*.81]:
            pipe('iron',(x+.282*side,y,z+.92*r),(x+.282*side,y,z+.979*r),.045)
    for i in range(int(h*.83/.29)):
        y=.332+i*.29
        pipe('steel',(x-.282,y,z+.979*r),(x+.282,y,z+.979*r),.021,6)
    for dx in [-.758,.758]:
        route('oxide',[(x+dx,.11,z+r*.931),(x+dx,h*.743,z+r*.931),(x+dx,h*.951,z+.76),(x+dx,h*.85,z+.76)],.085)
        for y in [1.01,2.1,h*.69]:
            pipe('steel',(x+dx,y,z+.931*r),(x+dx,y+.082,z+.931*r),.133,10)

def feed(x):
    y=.9762
    pipe('steel',(x,y,39.4),(x,y,52.6),.534,20)
    for v in [-1,1]:
        Z=46+6.6*v
        pipe('iron',(x,y,Z),(x,y,Z-.087*v),.548,20)
        pipe('oxide',(x,y,Z),(x,y,Z+.016*v),.451,20)
    for Z in [42.15,49.34]:
        pipe('pink',(x,y,Z-.219),(x,y,Z+.219),.539,20)
        for v in [-1,1]:
            pipe('iron',(x,y,Z-.233*v),(x,y,Z-.203*v),.546,20)
    for f in [-.83,-.35,.15,.68]:
        Z=46+6.6*f
        plate('concrete',x,.139,Z,1.72,.278,.66,.067)
        pipe('iron',(x,y,Z-.084),(x,y,Z+.084),.59,20)
        for side in [-1,1]:
            pipe('steel',(x+.615*side,.25,Z),(x+.36*side,.79,Z),.088,8)
            plate('iron',x+side*.644,.295,Z,.272,.07,.45,.043)
        for i in range(10):
            a=tau*i/10
            X,Y=x+.551*sin(a),y+.551*cos(a)
            pipe('titanium',(X,Y,Z-.105),(X,Y,Z+.105),.032,6)

def towers():
    # Thermal expansion gallery on the actual curved throats of the off-site cooling works.
    for x,z,r,h in [(-44,-125,20,69),(-85,-95,17,57),(43,-133,15,54)]:
        for f,width in [(.977,.678),(.746,.587)]:
            R=width*r
            arc('iron',x,z,h*f,R+.53,1.41,.379,0,tau,40)
            arc('steel',x,z,h*f+1.266,R+1.184,.13,.115,0,tau,40)
            for i in range(19):
                a=tau*i/19
                X,Z=x+sin(a)*(R+1.186),z+cos(a)*(R+1.186)
                pipe('steel',(X,h*f,Z),(X,h*f+1.268,Z),.078,4)
        for j in range(6):
            a=tau*j/6
            X,Z=x+sin(a)*r*.655,z+cos(a)*r*.655
            pipe('steel',(X,h-.35,Z),(X,h+.84,Z),.108,6)
            pipe('light-pink',(X,h+.84,Z),(X,h+1.292,Z),.151,6)

def stored_craft(x,y,z,paint,phase):
    # JANUS inspection delta. Folded steering vanes, optical nose and two intakes.
    profile(paint,(x,y+.436,z),2,[(-.54,.296,.183),(-.26,.427,.261),(.242,.276,.196),(.539,.132,.096)],6)
    pipe('optic',(x,y+.436,z+.525),(x,y+.436,z+.604),.103,8,.090)
    pipe('light-cold' if phase%5==1 else 'steel',(x,y+.436,z+.595),(x,y+.436,z+.609),.046,6)
    plate('iron',x,y+.134,z,.493,.224,.651)
    for side in (-1,1):
        wing=[(x+side*u,y+.419+v,z+w) for u,v,w in [(.22,.00,.292),(.67,.02,.192),(1.631,.063,-.338),(1.499,.103,-.529),(.294,-.032,-.431)]]
        section(paint,wing,(0,.064,0))
        section('pink',[(x+side*u,y+.424+v,z+w) for u,v,w in [(1.17,.094,-.093),(1.33,.102,-.179),(1.35,.157,-.514),(1.205,.141,-.497)]],(0,.026,0))
        X=x+side*.64
        pipe('steel',(X,y+.43,z-.515),(X,y+.43,z+.33),.187,7,.124)
        pipe('rubber',(X,y+.43,z+.331),(X,y+.43,z+.361),.102,7)
        rudder=[(x+side*u,y+v,z+w) for u,v,w in [(.521,.563,-.12),(.63,.994,-.468),(.632,.964,-.571),(.549,.52,-.508)]]
        section('iron',rudder,(.04*side,0,0))
    section('optic',[(x-.174,y+.664,z-.212),(x+.174,y+.664,z-.212),
                     (x+.089,y+.586,z+.227),(x-.089,y+.586,z+.227)],(0,.055,0))

def rack(X,Z):
    # Shielded charge wall closes the service side. Aisle access on the other side.
    forward=1 if Z in (10,22) else -1
    plate('iron',X,2.669,Z-forward*.625,11.98,5.336,.066)
    for offset in (-5.916,-1.976,1.976,5.916):
        x=X+offset
        for sign in (-1,1):
            plate('steel',x,2.676,Z+sign*.611,.142,5.348,.141)
            plate('gold',x,.26,Z+sign*.611,.161,.52,.161)
            for y in (1.733,3.407,5.182):
                plate('iron',x,y,Z+sign*.609,.164,.308,.162)
        plate('iron',x,5.245,Z,.155,.21,1.34)
    for row,h in enumerate([.301,1.973,3.659]):
        plate('iron',X,h-.079,Z,11.982,.164,1.291)
        plate('steel',X,h-.08,Z+.641*forward,11.933,.123,.068)
        for col,dx in enumerate([-3.95,0,3.95]):
            x=X+dx
            phase=(col+row*3+round(Z*.8)+int(X/10))
            ready=phase%6!=1
            plate('gold' if ready else 'steel',x,h-.077,Z+forward*.677,1.482,.099,.011)
            plate('light-amber' if ready else 'optic',x+.862,h-.073,Z+forward*.678,.193,.041,.013)
            if ready:
                paint='armour' if phase%7 not in (0,3) else 'steel'
                # Turn toward the centre work aisle for the north banks.
                i0={key:len(value[0]) for key,value in parts.items()}
                stored_craft(x,h,Z,paint,phase)
                if forward<0:
                    for key,(verts,faces) in parts.items():
                        for idx in range(i0.get(key,0),len(verts)):
                            u,v,w=verts[idx]
                            verts[idx]=(2*x-u,-2*Z-v,w)
            else:
                for u in (-.43,.43):
                    plate('steel',x+u,h+.084,Z,.084,.162,.932)
                    plate('rubber',x+u,h+.173,Z,.1,.047,.752)
                plate('petrol',x,h+.29,Z-forward*.44,.65,.41,.275,.045)
            # Detailing on the rear, seen from adjoining aisles.
            plate('petrol',x,h+.688,Z-forward*.663,3.711,1.391,.018)
            for v in [.466,.611,.756]:
                plate('iron',x,h+v,Z-forward*.684,2.949,.076,.031)
    for sign in (-1,1):
        for y in (1.008,2.732,4.542):
            plate('iron',X+sign*5.916,y,Z,.117,1.275,1.175)
            plate('petrol',X+sign*5.983,y,Z,.024,1.192,1.064)
            for j in range(4):
                plate('steel',X+sign*5.989,y+.186+j*.071,Z,.018,.036,.837)
            plate('gold',X+sign*5.988,y-.337,Z,.023,.163,.521)
        plate('steel',X+sign*5.959,5.249,Z,.08,.134,1.29)

def service_craft():
    x,y,z=-67,5.3,28
    # Hot formed upper and lower clamshells, wing-root inspection covers.
    profile('armour',(x,y,z),0,[
        (-1.82,.194,.244),(-1.39,.283,.366),(-.941,.303,.438),
        (-.08,.385,.491),(.47,.371,.453),(1.077,.314,.298),
        (1.613,.182,.183),(1.814,.083,.101)],16)
    profile('optic',(x,y+.178,z),0,[(.308,.178,.241),(.637,.291,.269),(.836,.273,.241),
                                     (1.204,.113,.154),(1.37,.057,.127)],12)
    profile('steel',(x,y,z),0,[(-1.99,.148),(-1.906,.218),(-1.768,.223)],16)
    pipe('rubber',(x-2.002,y,z),(x-1.922,y,z),.129,14)
    for s in (-1,1):
        def wing_panel(mat,data,depth):
            section(mat,[(x+u,y+v,z+s*w) for u,v,w in data],(0,depth,0))
        wing_panel('armour',[(.96,-.11,.25),(.05,-.10,1.915),(-1.24,-.088,2.49),(-1.636,-.074,2.30),(-.928,-.09,.36)],.168)
        wing_panel('steel',[(-.78,.084,.396),(-1.64,.116,2.29),(-1.43,.115,2.394),(-.63,.085,.456)],.029)
        wing_panel('pink',[(.41,.077,1.153),(.31,.079,1.388),(-1.286,.097,1.387),(-1.21,.096,1.171)],.015)
        wing_panel('pink',[(.41,-.116,1.153),(.31,-.116,1.388),(-1.286,-.116,1.387),(-1.21,-.116,1.171)],.027)
        wing_panel('iron',[(-1.388,.069,2.269),(-1.782,.392,2.42),(-1.829,.38,2.464),(-1.588,.082,2.32)],.041)
        wing_panel('iron',[(-.822,.151,.30),(-1.457,.494,.449),(-1.629,.509,.515),(-1.363,.11,.44)],.067)
        for u in (-.717,-.521,.321,.503):
            plate('steel',x+u,y-.114,z+s*.819,.043,.039,.791)
        X,Z=x-.16,z+s*1.52
        profile('iron',(X,y-.04,Z),0,[(-.683,.165),(-.477,.237),(.309,.24),(.586,.207),(.651,.175)],18)
        for u in (-.494,.327):
            pipe('titanium',(X+u-.027,y-.04,Z),(X+u+.027,y-.04,Z),.247,18)
        pipe('rubber',(X+.629,y-.04,Z),(X+.663,y-.04,Z),.149,18)
        # Recessed fan with shaped intake petals.
        for j in range(10):
            a=tau*j/10
            points=[(X+.664,y-.04+sin(a+phase)*rr,Z+cos(a+phase)*rr)
                    for phase,rr in [(0,.039),(.209,.149),(.382,.14),(.405,.041)]]
            section('steel',points,(.005,0,0))
        pipe('titanium',(X+.661,y-.04,Z),(X+.692,y-.04,Z),.056,12,.025)
        pipe('light-cold',(x-1.26,y+.011,z+s*2.445),(x-1.2,y+.011,z+s*2.421),.032,8)
        # Flanged oleo struts, braking skids and tie-downs.
        for u in [-.68,.707]:
            A,Z=x+u,z+s*.249
            plate('iron',A,y+.289,Z,.273,.125,.177,.04)
            pipe('gold',(A,y+.361,Z-.045),(A,y+.361,Z+.045),.069,8)
            pipe('rubber',(A,y+.377,Z),(x,6.69,z),.021,6)
        for u in (-.84,-.61):
            pipe('steel',(x+u,y-.176,z+s*.283),(x-.83,y-.468,z+s*.586),.049,7)
        plate('rubber',x-.809,y-.505,z+s*.611,.409,.158,.14,.037)
        for i in range(11):
            plate('iron',x-1.059+.052*i,y-.014,z+s*(.426+.003*i),.021,.113,.036)
        pipe('steel',(x-.437,y-.094,z+s*.470),(x+.26,y-.094,z+s*.476),.033,8)
    profile('iron',(x+.916,y,z),1,[(-.578,.11),(-.475,.202),(-.217,.162)],14)
    for u,r,m in [(1.097,.116,'titanium'),(1.122,.095,'optic'),(1.132,.047,'light-cold')]:
        pipe(m,(x+u-.048,y-.436,z),(x+u,y-.436,z),r,14)

def exchange(x,z):
    # Twin pass exchanger. Copper returns rise to a pressure sensor.
    plate('concrete',x,.133,z,2.76,.266,2.05,.121)
    plate('iron',x,.304,z,2.604,.099,1.925,.083)
    for side in [-1,1]:
        Z=z+.437*side
        for dx in [-.71,.71]:
            plate('steel',x+dx,.52,Z,.212,.367,.825,.055)
        profile('petrol',(x,.981,Z),0,[(-1.165,.134),(-1.125,.282),(-.971,.378),(.961,.378),(1.115,.273),(1.16,.119)],14)
        for dx in [-.936,-.853,.853,.936]:
            pipe('steel',(x+dx-.023,.981,Z),(x+dx+.023,.981,Z),.432,14)
        for i in range(6):
            dx=-.688+i*.263
            pipe('iron',(x+dx,.981,Z),(x+dx+.036,.981,Z),.394,14)
        for u in [-1,1]:
            for i in range(8):
                a=tau*i/8
                y=.981+.403*sin(a)
                w=Z+.403*cos(a)
                pipe('titanium',(x+u*.785,y,w),(x+u*.993,y,w),.024,6)
            route('oxide' if u==side else 'red',[(x+u*.752,1.197,Z),(x+u*.752,1.504,Z),
                      (x+u*.817,1.646,Z),(x+u*1.119,1.717,Z),(x+u*1.119,1.902,Z),
                      (x+u*.744,1.99,Z),(x+u*.744,2.339,Z)],.091,9)
            pipe('steel',(x+u*.752,1.407,Z),(x+u*.752,1.477,Z),.123,10)
            plate('iron',x+u*1.21,1.278,z+side*.864,.101,2.111,.101)
            plate('gold',x+u*1.21,.477,z+side*.864,.143,.223,.143)
        # Temperature dial and pointer.
        pipe('steel',(x,.981,z+side*.796),(x,.981,z+side*.911),.175,16)
        pipe('armour',(x,.981,z+side*.913),(x,.981,z+side*.931),.151,16)
        pipe('red',(x,.981,z+side*.946),(x-.063,1.069,z+side*.946),.017,6)
    plate('iron',x,2.35,z,2.666,.158,1.951,.117)
    plate('steel',x,2.436,z,2.561,.065,1.859,.105)
    for i in range(12):
        plate('rubber',x-1.017+i*.184,2.465,z,.11,.01,1.478,.04)

def polewindings():
    """Segmented high-flux deflectors spanning JANUS's existing containment piers."""
    for i in range(8):
        a=(i+.5)*pi/4
        def pos(u,h,r):
            return (u*cos(a)+r*sin(a),h,-64-u*sin(a)+r*cos(a))
        def block(m,u,y,r,w,h,d,c=.02):
            plate(m,*pos(u,y,r),w,h,d,c,a)
        # Sliding split magnetic collar. The violet shaft remains visible in gaps.
        for level in [2.4,6.762,11.126]:
            for s in (-1,1):
                u=.643*s
                block('iron',u,level,4.916,.333,1.272,.824,.098)
                block('steel',u,level,5.34,.277,1.071,.153,.059)
                for k in (-1,1):
                    pipe('gold',pos(u,level+k*.344,5.33),pos(u,level+k*.344,5.494),.081,6)
            block('iron',0,level,5.472,1.233,1.128,.311,.091)
            for j in range(5):
                block('oxide',0,level-.406+j*.201,5.61,1.126,.133,.178,.035)
            for k in [-1,1]:
                block('titanium',k*.457,level,5.696,.09,1.023,.106)
            block('light-pink',0,level,5.72,.628,.055,.07)
        for r,y,h,dy in [(3.77,3.68,2.46,.394),(3.68,12.394,2.561,-.471)]:
            # Tapered laminated jaw on the inward face.
            section('iron',[pos(-.403,y-h*.5,4.49),pos(-.403,y-h*.5+dy,r),
                pos(-.403,y+h*.5-dy,r),pos(-.403,y+h*.5,4.49)],
                (cos(a)*.806,0,-sin(a)*.806))
            block('light-pink',0,y,r-.021,.44,h*.51,.054)
        for s in (-1,1):
            # External comb bus with cable clamps.
            u=s*.363
            pipe('oxide',pos(u,2.842,5.448),pos(u,6.247,5.448),.074,8)
            pipe('oxide',pos(u,7.199,5.448),pos(u,10.664,5.448),.074,8)
            for y in [3.38,4.984,8.149,9.813]:
                block('steel',u,y,5.45,.226,.173,.196,.036)
        # Long box-truss takeouts support the circular catwalk.
        for s in [-1,1]:
            p=pos(s*.287,7.337,5.221)
            q=pos(s*.287,8.777,9.948)
            pipe('steel',p,q,.168,4)
            pipe('iron',pos(s*.287,8.777,5.207),q,.133,4)
            for j in range(3):
                r=5.547+j*1.316
                pipe('iron',pos(s*.287,7.471+j*.402,r),pos(s*.287,8.754,r+.677),.069,4)
        block('gold',0,8.913,10.486,1.09,.514,.264,.05)
        block('light-amber',0,8.678,10.595,.774,.11,.165)
        # Radiation shield segmented into replaceable curved shoes.
        for y,rad in [(2.189,3.554),(5.47,3.812),(11.81,3.711),(13.19,3.705)]:
            arc('steel',0,-64,y,rad,.51,.203,a-.363,a+.363,6)
            arc('pink',0,-64,y+.149,rad+.078,.301,.104,a-.352,a+.352,6)
            for s in (-1,1):
                pipe('iron',pos(s*.805,y,rad+.079),pos(s*.805,y,4.491),.081,6)
        # Conical screen of offset ballast plates, with proper arc segmentation.
        arc('iron',0,-64,8.971,10.194,.435,.462,a-.374,a+.374,8)
        arc('steel',0,-64,8.784,10.504,.186,.121,a-.361,a+.361,8)

def build():
    for s in (-1,1):
        transformer(s*26,44,s)
        vessel(s*28,6,2.4,5)
        feed(s*21.5)
    towers()
    export('cour')
    for x in [-56,-76]:
        for z in [10,22,34,46]:
            rack(x,z)
    service_craft()
    export('hangar')
    for s in (-1,1):
        vessel(s*46,-80,3,4)
        exchange(s*13.9,-59.2)
    polewindings()
    export('anneau')

if __name__ == "__main__":
    build()
