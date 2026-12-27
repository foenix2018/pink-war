"""JANUS station east. Run with blender -b -t 2 -P tools/blender/janus4/quai.py
Editable world-space fits for the first two sectors, in game metres.
PBR surfaces from the repo's CC0 Poly Haven set (m04bis/hf/sources.json).
"""
import math
from math import sin, cos, pi
from pathlib import Path
from collections import defaultdict
import bpy
import os
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / 'dist/assets/m04bis/hf'
OUT = SRC.parent / 'blender'
OUT = Path(os.environ.get("JANUS_RAW", OUT))
OUT.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {}
parts = defaultdict(lambda: ([], []))

def mat(name, rgb, metal=.48, rough=.42, grain=None, glow=0, opacity=1):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    linear = [max(0, v/255)**2.2 for v in rgb]+[1]
    b.inputs['Base Color'].default_value = linear
    if glow:
        b.inputs['Emission Color'].default_value = linear
        b.inputs['Emission Strength'].default_value = glow
    if opacity < 1:
        m.surface_render_method = 'BLENDED'
        b.inputs['Alpha'].default_value = opacity
    if grain:
        def image(channel, res):
            t=m.node_tree.nodes.new('ShaderNodeTexImage')
            t.image=bpy.data.images.load(str(SRC/f'{grain}_{channel}_{res}.jpg'), check_existing=True)
            t.image.colorspace_settings.name='Non-Color'
            return t.outputs[0]
        normal=m.node_tree.nodes.new('ShaderNodeNormalMap')
        normal.inputs['Strength'].default_value=.68
        m.node_tree.links.new(image('nor',1024 if grain=='coating' else 256),normal.inputs['Color'])
        m.node_tree.links.new(normal.outputs['Normal'], b.inputs['Normal'])
        m.node_tree.links.new(image('rough',512 if grain=='coating' else 256),b.inputs['Roughness'])
    mats[name]=m
    return name

shell=mat('Émail cendré', (167,172,164),.41,.7,'coating')
rim=mat('Galvanisation', (152,160,169),.74,.61,'coating')
blue=mat('Tôle de pont', (57,79,91),.49,.91,'coating')
coal=mat('Ferroviaire', (40,49,56),.59,.89,'coating')
seal=mat('Élastomère',(21,23,26),.05,.82)
pink=mat('Laque framboise',(162,45,82),.24,.81,'coating')
ochre=mat('Ambre de sécurité',(231,139,47),.39,.79,'coating')
red=mat('Vermillon',(187,52,43),.27,.77,'coating')
step=mat('Antidérapant',(106,108,110),.52,.84,'tread')
pap=mat('Marquage',(217,212,190),.10,.66)
glass=mat('Verre feuilleté',(100,124,138),.32,.19,opacity=.28)
lamp=mat('Tube de lecture',(255,194,127),.01,.22,glow=2.3)
scan=mat('Tube de contrôle',(175,218,237),.01,.2,glow=1.6)
warning=mat('Témoin arrêt',(251,76,45),.02,.16,glow=1.5)
dark=mat('Optique',(22,39,47),.25,.17)
blanket=mat('Textile délavé',(96,114,106),.01,.95,'coating')

def face(m, pts):
    v, f=parts[m]
    f.append(tuple(range(len(v),len(v)+len(pts))))
    v.extend(pts)

def loft(m, rings):
    """Closed sweeps; local profile U × V follows the extrusion axis."""
    verts,faces=parts[m]
    start=len(verts)
    n=len(rings[0])
    for ring in rings: verts.extend(ring)
    faces.append(tuple(range(start+n-1,start-1,-1)))
    for i in range(len(rings)-1):
        a=start+i*n
        for j in range(n):
            k=(j+1)%n
            faces.append((a+j,a+k,a+n+k,a+n+j))
    end=start+(len(rings)-1)*n
    faces.append(tuple(range(end,end+n)))

def profile(m, xy, a, b, axis='z'):
    if axis=='x': rings=[[(t,y,z) for y,z in xy] for t in (a,b)]
    elif axis=='y': rings=[[(x,t,z) for z,x in xy] for t in (a,b)]
    else: rings=[[(x,y,t) for x,y in xy] for t in (a,b)]
    loft(m,rings)

def panel(m,x,y,z,w,h,d,ch=.0,axis='z'):
    if axis=='x': x,y,z,w,h,d=y,z,x,h,d,w
    elif axis=='y': x,y,z,w,h,d=z,x,y,d,w,h
    r=min(ch,.47*w,.47*h)
    l=x-w/2; b=y-h/2; t=y+h/2; u=x+w/2
    pts=[(l+r,b),(u-r,b),(u,b+r),(u,t-r),(u-r,t),(l+r,t),(l,t-r),(l,b+r)] if r else [(l,b),(u,b),(u,t),(l,t)]
    profile(m,pts,z-d*.5,z+d*.5,axis)

def tube(m,a,b,r,n=8,R=None):
    if R is None: R=r
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    u=axis.orthogonal().normalized()
    v=axis.cross(u)
    unit=[u*cos(2*pi*i/n)+v*sin(2*pi*i/n) for i in range(n)]
    loft(m,[[tuple(p+q*scale) for q in unit] for p,scale in [(a,r),(b,R)]])

def wire(m,pts,r,n=6):
    for a,b in zip(pts,pts[1:]): tube(m,a,b,r,n)

def label(chars,x,y,z,width,height,m=pap,side=1):
    curve=bpy.data.curves.new('Lettrage','FONT')
    curve.body=chars
    curve.align_x='CENTER'
    curve.align_y='CENTER'
    curve.resolution_u=3
    obj=bpy.data.objects.new('Vitre',curve)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.update()
    mesh=bpy.data.meshes.new_from_object(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    w=max(v.co.x for v in mesh.vertices)-min(v.co.x for v in mesh.vertices)
    h=max(v.co.y for v in mesh.vertices)-min(v.co.y for v in mesh.vertices)
    for f in mesh.polygons:
        face(m,[(x+mesh.vertices[i].co.x*side*width/w,y+mesh.vertices[i].co.y*height/h,z) for i in f.vertices])
    bpy.data.objects.remove(obj,do_unlink=True)
    bpy.data.meshes.remove(mesh)

def plus(x,y,z,diameter,sign=1,ink=red):
    a=diameter*.5; r=a*.33
    pts=[(-r,-a),(r,-a),(r,-r),(a,-r),(a,r),(r,r),(r,a),(-r,a),(-r,r),(-a,r),(-a,-r),(-r,-r)]
    profile(ink,[(x+u,y+v) for u,v in pts],z-.006,z+.006)

def carriage(x,serial):
    z=97.5
    # Lower abrasion skirts + cant rail. The recessed windows are cut out of the side walls.
    side=[(.64,-1.23),(.72,-1.41),(.84,-1.45),(1.72,-1.45),(1.86,-1.4),
          (1.86,1.4),(1.72,1.45),(.84,1.45),(.72,1.41),(.64,1.23)]
    # XY in the profile runs along world Y,Z. Keep caps facing outwards.
    profile(shell,[(y,z+k) for y,k in side],x-7.86,x+7.86,'x')
    roof=[(3.08,-1.43),(3.47,-1.43),(3.72,-1.31),(3.92,-1.02),(4.03,-.52),
          (4.064,0),(4.03,.52),(3.92,1.02),(3.72,1.31),(3.47,1.43),(3.08,1.43)]
    profile(blue,[(y,z+k) for y,k in roof],x-7.86,x+7.86,'x')
    panel(seal,x,.545,z,15.59,.24,2.52,.1,'y')
    panel(coal,x,.338,z,8.0,.38,2.12,.13,'y')
    for s in (-1,1):
        panel(blue,x+s*7.79,2.46,z,.14,1.32,2.84,.12,'x')
        panel(coal,x+s*4.5,4.04,z,2.7,.34,1.87,.13,'y')
        for k in range(10): panel(rim,x+s*4.5-.99+.22*k,4.217,z,.084,.052,1.5)
        for k in (-.87,.87):
            # Passenger bogies, brake drum and equalising bars
            X=x+s*5.72+k
            tube(coal,(X,.17,z-1.28),(X,.17,z+1.28),.372,12)
            tube(rim,(X,.17,z-1.312),(X,.17,z-1.275),.232,12)
            tube(seal,(X,.17,z-1.383),(X,.17,z-1.312),.101,8)
        panel(blue,x+s*5.72,.355,z-1.32,2.72,.236,.146,.1)
        tube(rim,(x+s*5.72-.93,.12,z-1.317),(x+s*5.72+.93,.12,z-1.317),.051)
    # Back wall and a set of partitioned treatment rooms with cots, shades and monitors.
    panel(blue,x,2.47,z+1.365,15.49,1.25,.13)
    for k in (-.98,.98): panel(seal,x+k*6.02,2.47,z,.12,1.32,2.78)
    for j in range(6):
        X=x+(j-2.5)*1.97
        panel(coal,X,2.535,98.66,1.94,.83,.078,.088)
        panel(blanket,X-.53,2.26,97.33,.62,.80,.297,.12)
        panel(shell,X-.53,2.576,97.35,.49,.12,.366,.058)
        panel(coal,X+.44,2.391,97.744,.60,.415,.101,.038)
        panel(dark,X+.44,2.391,97.687,.524,.355,.02)
        panel(scan,X+.40,2.475,97.673,.375,.022,.013)
        panel(lamp if j%3!=serial else rim,X,3.012,96.611,1.48,.052,.11)
        panel(blue,X,1.941,96.18,1.967,.17,.22)
        panel(blue,X,3.004,96.18,1.967,.184,.22)
        panel(glass,X,2.473,96.208,1.742,.913,.018,.105)
        for s in (-1,1):
            panel(blue,X+s*.921,2.46,96.183,.124,1.21,.196)
            panel(seal,X+s*.848,2.469,96.092,.039,.834,.053)
            for dy in (-1,1):
                u=X+s*.838; v=2.463+dy*.40
                tube(seal,(u,v,96.093),(u-s*.08,v+dy*.063,96.093),.022,5)
            panel(seal,X,2.463+s*.464,96.093,1.58,.04,.055)
        if (j+serial)%4==0:
            panel(blanket,X,2.722,96.46,1.65,.53,.027)
            for n in range(5):panel(coal,X,2.488+n*.098,96.425,1.65,.023,.023)
        panel(coal,X,1.493,96.045,1.956,.056,.028)
        panel(pink,X,1.128,96.037,1.953,.254,.032)
        if j in (0,5):
            panel(pap,X,1.724,96.043,1.42,.528,.038,.045)
            plus(X,1.718,96.016,.428)
        for k in (-.72,.72):
            tube(rim,(X+k,.89,96.056),(X+k,.89,96.024),.026,6)
    for s in (-1,1):
        X=x+s*6.818
        panel(coal,X,2.44,96.143,1.87,1.4,.225,.086)
        panel(blue,X,1.931,96.067,1.625,2.537,.092,.13)
        for k in (-1,1):
            XX=X+k*.33
            panel(seal,XX,1.933,96.021,.651,2.405,.034,.048)
            panel(blue,XX,1.938,96.002,.620,2.33,.015,.072)
            panel(dark,XX,2.49,95.994,.413,.664,.012,.08)
            panel(rim,XX,1.71,95.978,.28,.036,.03)
        for k in (-.717,.717):
            tube(rim,(X+k,1.15,95.982),(X+k,1.946,95.982),.025,7)
            for h in (1.15,1.946):tube(coal,(X+k,h,95.982),(X+k,h,96.068),.035,6)
        panel(ochre,X,.739,96.026,1.535,.058,.107)
        panel(warning if s<0 else lamp,X,3.235,96.031,.312,.08,.063,.029)
    panel(coal,x,3.317,96.055,3.82,.38,.07,.07)
    label('SANITAIRE   07',x,3.325,96.013,3.13,.205,lamp,-1)
    if serial!=2:
        for i in range(4):panel(seal,x+7.901+i*.066,2.20,z,.058,3.15,2.68,.22,'x')
        tube(rim,(x+7.72,.515,z),(x+8.28,.515,z),.165,8)

def trolley(x,z,second=False):
    for u in (-.437,.437):
        for v in (-.539,.539):
            X=x+u; Z=z+v
            tube(seal,(X-.042,.09,Z),(X+.042,.09,Z),.09,12)
            for s in (-1,1):
                tube(rim,(X+s*.042,.09,Z),(X+s*.052,.09,Z),.046,8)
                panel(coal,X+s*.048,.142,Z,.014,.14,.08,.022,'x')
            panel(red,X,.2,Z+.039,.122,.034,.151,.02,'y')
            tube(rim,(X,.182,Z),(X,.709,Z),.032)
    for m,y,w,d in [(coal,.262,1.039,1.361),(rim,.719,1.067,1.403)]:
        panel(m,x,y,z,w,.071,d,.10,'y')
        panel(step,x,y+.04,z,w-.079,.011,d-.087,.05,'y')
    wire(rim,[(x-.437,.742,z-.596),(x-.437,1.027,z-.596),(x-.366,1.097,z-.596),(x+.366,1.097,z-.596),
              (x+.437,1.027,z-.596),(x+.437,.742,z-.596)],.026)
    for k in (-.272,0,.272):
        tube(blanket,(x+k,.434,z-.476),(x+k,.434,z+.476),.126,12)
        for v in (-.303,.303):tube(seal,(x+k,.434,z+v),(x+k,.434,z+v+.052),.13)
    panel(coal,x,.9,z+.074,.81,.267,.783,.09,'y')
    panel(red if not second else blue,x,1.047,z+.074,.828,.104,.793,.094,'y')
    for k in (-.278,.278):
        panel(rim,x+k,1.001,z+.47,.081,.12,.034,.014)
        panel(seal,x+k,.931,z+.071,.046,.342,.807,.029,'x')
    panel(pap,x,1.1,z+.074,.269,.006,.081)
    panel(pap,x,1.101,z+.074,.081,.006,.27)
    for side in (-1,1):
        panel(rim,x+.476*side,.792,z+.063,.061,.084,.813,.032,'x')

def breaker(x,z):
    panel(coal,x,.092,z,1.549,.184,.699,.049,'y')
    panel(blue,x,.999,z,1.512,1.731,.646,.042)
    panel(coal,x,1.859,z,1.536,.082,.716,.03)
    for s in (-1,1):
        X=x+s*.371
        panel(rim,X,1.01,z+.329,.714,1.622,.036,.033)
        panel(blue,X,1.01,z+.352,.657,1.57,.026,.032)
        panel(seal,X,1.427,z+.371,.47,.379,.025,.028)
        for n in range(4):
            panel(lamp if n==2 else rim,X+(n-1.5)*.084,1.525,z+.39,.039,.025,.020)
        tube(coal,(X,1.343,z+.363),(X,1.343,z+.41),.092,10)
        panel(red,X,1.352,z+.42,.059,.165,.058,.018)
        for i in range(9):panel(coal,X,.386+i*.051,z+.377,.491,.024,.044)
        wire(seal,[(X,1.893,z),(X,2.18,z),(X,2.41,z-.31),(X,2.41,74.18)],.052)
        tube(rim,(X,1.888,z),(X,1.982,z),.095)
        panel(rim,X,2.41,74.229,.234,.234,.198,.051)

def booth():
    x,z=18,80
    for m,y,w,h,d,c in [(coal,.087,3.993,.174,3.194,.164),(blue,.538,3.932,.82,3.132,.179),
                         (rim,.949,3.991,.075,3.183,.195),(coal,2.618,3.965,.253,3.184,.198),
                         (rim,2.766,4,.065,3.2,.17)]:
        panel(m,x,y,z,w,h,d,c,'y')
    for s in (-1,1):
        for v in (-1,1):
            X=x+s*1.801; Z=z+v*1.402
            panel(rim,X,1.75,Z,.231,1.634,.237,.067,'y')
            panel(blue,X,1.74,Z,.28,1.432,.291,.042,'y')
            for y in (1.102,2.414):panel(coal,X,y,Z,.296,.147,.311,.038,'y')
        for k in (-.58,.58):
            panel(glass,x+s*1.881,1.741,z+k,.027,1.514,1.143)
            panel(blue,x+s*1.9,.538,z+k,.12,.678,1.106,.037,'x')
        panel(rim,x+s*1.889,1.73,z,.087,1.59,.086)
        for v in (-1,1):
            Z=z+v*1.54
            panel(glass,x+s*.84,1.733,Z,1.658,1.542,.014)
            panel(blue,x+s*.84,.55,Z+v*.046,1.598,.671,.059,.05)
            if s>0:panel(coal,x,1.735,Z,.082,1.611,.067)
            for i in range(8):panel(coal,x+s*.84,.373+i*.053,Z+v*.088,1.156,.027,.02)
        panel(lamp,x+s*.983,2.47,z,.874,.044,.118)
    # Guard desk, radio, punched timecard and badge tray at interaction point.
    panel(coal,18,1.027,79.057,3.47,.098,.84,.069,'y')
    for X in (16.88,19.12):
        panel(blue,X,.513,79.057,.608,.992,.692,.028,'y')
        for y in (.238,.478,.718):panel(rim,X,y,79.429,.374,.043,.039)
    for X,Y,Z in [(17.33,1.463,79.206),(18.732,1.545,79.16)]:
        tube(rim,(X,1.047,Z),(X,Y,Z),.039)
        panel(seal,X,Y,Z,.826,.511,.11,.047)
        panel(dark,X,Y,Z-.064,.771,.453,.019,.012)
        for i in range(6):panel(scan if i==0 else blue,X-.09+(i%3)*.035,Y+.136-i*.062,Z-.077,.456+(i%3)*.078,.021,.01)
    panel(coal,18,1.018,78.447,.796,.081,.20,.034,'y')
    panel(rim,18,1.157,78.39,.531,.239,.045,.02)
    panel(dark,18,1.157,78.365,.475,.192,.019,.018)
    panel(ochre,17.92,1.165,78.346,.152,.108,.022,.012)
    panel(lamp,18.126,1.174,78.341,.091,.028,.027)
    label('JANUS    /    07',x,2.617,81.601,1.753,.155,pap,1)
    label('CONTROLE',x,2.617,78.399,1.653,.145,pap,-1)
    for s in (-1,1):
        for k in range(2):
            X=x+s*(1.215+.238*k)
            panel(ochre,X,2.61,81.60,.12,.164,.035,.02)

def gate(z,serial):
    for s in (-1,1):
        x=s*1.86
        panel(coal,x,.104,z,.466,.208,.60,.047,'y')
        panel(blue,x,1.587,z,.409,2.844,.506,.052,'y')
        for k in (-1,1):
            Z=z+k*.258
            panel(rim,x,1.555,Z,.341,2.78,.07,.06)
            panel(coal,x,1.557,Z+k*.04,.283,2.417,.031,.081)
            panel(ochre,x,1.555,Z+k*.06,.199,1.419,.027,.054)
            for v in (.58,2.537):
                panel(blue,x,v,Z+k*.051,.30,.336,.053,.038)
                for j in range(4):panel(seal,x,v-.083+j*.057,Z+k*.084,.20,.026,.015)
            panel(warning,x,2.785,Z+k*.05,.166,.049,.038,.017)
        # Recessed strip and crossed optical emitter housings
        panel(seal,x-s*.198,1.57,z,.029,2.526,.29,.085,'x')
        for h in (.727,1.578,2.373):
            panel(scan,x-s*.214,h,z,.011,.694,.103,.015,'x')
        for h in (.277,1.122,1.979,2.815):
            tube(rim,(x-s*.18,h,z),(x-s*.222,h,z),.113,12)
            tube(dark,(x-s*.222,h,z),(x-s*.232,h,z),.081,12)
            tube(scan,(x-s*.232,h,z),(x-s*.234,h,z),.031,12)
        for k in (-1,1):
            panel(rim,x,2.994,z+k*.192,.465,.215,.185,.049)
            wire(ochre if k>0 else coal,[(x,3.24,z+.094*k),(x,3.465,z+.094*k),(2.243*s,3.839,z+.094*k),(3.031*s,3.87,z+.094*k)],.047)
        for dx in (-.144,.144):
            for dz in (-.154,.154):tube(rim,(x+dx,.194,z+dz),(x+dx,.238,z+dz),.028,6)
        profile(blue,sorted_brace(s),z-.217,z+.216)
    panel(blue,0,3.133,z,4.175,.371,.574,.111)
    panel(seal,0,2.968,z,3.175,.092,.432,.042,'y')
    panel(scan,0,2.932,z,2.376,.051,.165,.075,'y')
    for k in (-1,1):
        for x in (-1.145,1.145):
            panel(coal,x,3.157,z+k*.277,1.286,.219,.071,.033)
            panel(lamp,x,3.158,z+k*.318,1.167,.061,.024,.024)
            for dx in (-.416,.416):panel(rim,x+dx,3.16,z+k*.335,.048,.161,.026,.023)
        label(f'JANUS   0{serial}',0,3.134,z+k*.29,.786,.123,pap,k)

def sorted_brace(s):
    p=[(s*1.19,2.966),(s*1.663,2.482),(s*1.93,2.547),(s*1.85,3.036)]
    return p if s==1 else p[::-1]

def scanner(x):
    z=68
    panel(coal,x,.104,z,.69,.206,2.785,.079,'y')
    panel(blue,x,1.241,z,.567,2.29,2.641,.22,'x')
    for s in (-1,1):
        X=x+.281*s
        panel(rim,X,1.241,z,.06,2.189,2.544,.221,'x')
        panel(coal,X+.037*s,1.213,z,.034,1.887,2.143,.138,'x')
        panel(dark,X+.056*s,1.737,z,.024,.566,1.914,.1,'x')
        for j in range(7):
            panel(blue,X+.056*s,.49+j*.118,z,.039,.068,1.913,.02,'x')
            panel(scan if j!=4 else lamp,X+.068*s,1.748,z+(j-3)*.236,.015,.106,.106,.032,'x')

def export(name):
    bpy.ops.object.select_all(action='DESELECT')
    n=0
    for m,(verts,faces) in parts.items():
        mesh=bpy.data.meshes.new(f'JANUS {name} / {m}')
        mesh.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
        mesh.validate()
        mesh.update()
        mesh.materials.append(mats[m])
        uv=mesh.uv_layers.new(name='Metres')
        for poly in mesh.polygons:
            axis=max(range(3),key=lambda j:abs(poly.normal[j]))
            a,b=[j for j in range(3) if j!=axis]
            for i in poly.loop_indices:
                p=mesh.vertices[mesh.loops[i].vertex_index].co
                uv.data[i].uv=(p[a]/1.85,p[b]/1.85)
        obj=bpy.data.objects.new(mesh.name,mesh)
        bpy.context.scene.collection.objects.link(obj)
        obj.select_set(True)
        n+=sum(len(f)-2 for f in faces)
    print('JANUS',name,n,'triangles',len(parts),'batches')
    bpy.ops.export_scene.gltf(filepath=str(OUT/f'{name}.glb'),export_format='GLB',use_selection=True,
                              export_yup=True,export_animations=False,export_cameras=False,export_lights=False)
    parts.clear()

for serial,x in enumerate((-16,0,16)): carriage(x,serial)
for x,z,mirror in [(14.75,81.04,True),(-19.85,77.21,False)]: trolley(x,z,mirror)
for x,z in [(21.6,75.12),(-16.5,75)]: breaker(x,z)
booth()
export('quai')
gate(71.8,1)
gate(65.6,2)
scanner(-2.99)
scanner(2.99)
export('sas')
