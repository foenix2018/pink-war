"""Rebuild VEILLE TDM-07 and archive console. Run: blender -b -t 2 -P art/m07/veille-machines.py -- dist/assets/m07-blender"""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
from math import cos,sin,pi
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
def reset():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def srgb(a):
    s=a/255;return s/12.92 if s<=.04045 else ((s+.055)/1.055)**2.4
def mats():
    defs={
      'enamel':('Aged ceramic composite',0xb7c4c0,.46,.12),
      'teal':('Slate teal polymer',0x46656a,.44,.28),
      'steel':('Brushed stainless',0x8c9da1,.36,.78),
      'dark':('Graphite gaskets',0x262f35,.68,.07),
      'rubber':('Medical upholstery',0x556e70,.78,.02),
      'silver':('Diagnostic keys',0xc9d2ca,.48,.30),
      'amber':('Amber optical marker',0xc18a46,.42,.26),
      'screen':('Optical glass',0x142c38,.32,.15),
      'cyan':('Cold status indicators',0x82c5bf,.44,.04)}
    M={}
    for k,(n,c,r,m) in defs.items():
        a=bpy.data.materials.new(n);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF')
        color=(*[srgb((c>>i)&255) for i in [16,8,0]],1.0)
        p.inputs['Base Color'].default_value=color;p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m
        if k in ('cyan','amber'):
            p.inputs['Emission Color'].default_value=color;p.inputs['Emission Strength'].default_value=.35 if k=='cyan' else .17
        M[k]=a
    return M
def coord(t):return (t[0],-t[2],t[1])
def tag(o,n,m):
    o.name=n;o.data.materials.append(M[m]);return o
def cube(n,p,d,m,bevel=.014):
    bpy.ops.mesh.primitive_cube_add(size=1,location=coord(p));o=bpy.context.object
    o.dimensions=(d[0],d[2],d[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    tag(o,n,m)
    if bevel:
        b=o.modifiers.new('Molded edges','BEVEL');b.width=min(bevel,min(d)*.46);b.segments=1 if min(d)<.156 else 2
        w=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');w.keep_sharp=True
    return o
def pipe(n,a,b,r,m,segments=12,r2=None):
    a,b=Vector(coord(a)),Vector(coord(b)); delta=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=segments,radius1=r,radius2=r if r2 is None else r2,depth=delta.length,location=(a+b)*.5)
    o=bpy.context.object;o.rotation_euler=delta.to_track_quat('Z','Y').to_euler();tag(o,n,m)
    for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
    return o
def line(n,points,r,m):
    c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.resolution_u=5;c.bevel_depth=r;c.bevel_resolution=1
    s=c.splines.new('BEZIER');s.bezier_points.add(len(points)-1)
    for bp,p in zip(s.bezier_points,points):
        bp.co=coord(p);bp.handle_left_type=bp.handle_right_type='AUTO'
    o=bpy.data.objects.new(n,c);bpy.context.collection.objects.link(o);o.data.materials.append(M[m]);return o
def ring(n,center,sections):
    cx,cy=center;N=56;pts=[];faces=[]
    for z,r,m in sections:
        for i in range(N):
            t=i/N*2*pi;pts.append(coord((cx+r*cos(t),cy+r*sin(t),z)))
    for k in range(len(sections)):
        j=(k+1)%len(sections)
        for i in range(N):
            ii=(i+1)%N;faces.append((k*N+i,k*N+ii,j*N+ii,j*N+i))
    mesh=bpy.data.meshes.new(n);mesh.from_pydata(pts,[],faces);mesh.update()
    o=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(o)
    colors=list(dict.fromkeys(m for _,_,m in sections))
    for k in colors:mesh.materials.append(M[k])
    for f in mesh.polygons:f.material_index=colors.index(sections[f.index//N][2]);f.use_smooth=True
    return o
def screw(n,p,along,m='steel'):
    a=p;b=tuple(x+u*.012 for x,u in zip(p,along));pipe(n,a,b,.023,m,8)
def scanner():
    cube('Granite-gray vibration plinth',(0,.105,-.57),(1.83,.21,1.30),'dark',.075)
    cube('Gantry lower drive chamber',(0,.336,-.72),(1.71,.47,1.00),'teal',.105)
    cube('Maintenance panel',(0,.43,-.197),(1.17,.23,.062),'enamel',.023)
    for x in [-.76,.76]:
        for z in [-1.10,-.18]:cube('Floor load pads',(x,.027,z),(.23,.054,.21),'steel',.021)
    # Continuous hourglass bore, rounded shell, distinct change in materials at the CT rotor.
    ring('Imaging gantry / continuous radiused bore',(0,1.226),[
      (-1.133,.714,'dark'),(-1.152,.794,'teal'),(-1.121,.858,'enamel'),(-1.061,.907,'enamel'),
      (-.973,.926,'enamel'),(-.491,.926,'enamel'),(-.378,.907,'enamel'),(-.313,.861,'enamel'),
      (-.286,.805,'steel'),(-.280,.758,'steel'),(-.306,.713,'teal'),(-.356,.680,'dark'),
      (-.437,.666,'screen'),(-.520,.655,'dark'),(-.817,.655,'dark'),(-.995,.677,'teal'),(-1.088,.691,'dark')])
    for i in range(10):
        theta=2*pi*i/10; screw('Bore flange key',(.780*cos(theta),1.226+.780*sin(theta),-.281),(0,0,1),'dark')
    for s in [-1,1]:
        cube('Lower gantry corner',(.75*s,.41,-.719),(.24,.50,.92),'enamel',.064)
        for j in range(6):cube('Heat exchanger louvers',(.889*s,.41+j*.046,-.748),(.026,.019,.24),'dark',.006)
        cube('Gantry local key cassette',(.805*s,1.112,-.320),(.151,.174,.071),'teal',.018)
        cube('Screen recess',(.805*s,1.14,-.281),(.101,.056,.017),'screen',.006)
        cube('Operating light',(.805*s,1.135,-.268),(.065,.009,.009),'cyan',.002)
        for x,m in [(.775,'steel'),(.815,'amber')]:pipe('Membrane key',(x*s,1.076,-.286),(x*s,1.076,-.265),.013,m,8)
    for i in range(5):
        a=pi*.50+(i-2)*.10
        x,y=.703*cos(a),1.226+.703*sin(a)
        cube('Bore alignment luminous segment',(x,y,-.352),(.041,.011,.016),'cyan',.002)
    cube('Couch drive floor shoe',(0,.094,.854),(.91,.18,1.51),'dark',.072)
    cube('Telescopic lift cradle',(0,.308,.88),(.68,.35,1.04),'teal',.085)
    cube('Lift face service cover',(0,.322,1.421),(.39,.19,.038),'enamel',.026)
    for x in [-.23,.23]:
        cube('Exposed radiolucent table rail',(x,.529,.655),(.055,.082,2.24),'steel',.011)
        cube('Guide slider carriage',(x,.405,.77),(.09,.15,.41),'steel',.018)
    cube('Couch deck composite',(0,.589,.573),(.686,.105,2.60),'enamel',.045)
    cube('Closed-cell patient mattress',(0,.662,.627),(.584,.079,2.25),'rubber',.036)
    cube('Heel stop',(0,.694,1.716),(.46,.057,.137),'teal',.024)
    for x in [-.29,.29]:
        cube('Transfer belt joint',(x,.674,1.059),(.032,.036,.113),'steel',.009)
        for z in [.18,1.59]:screw('Rail mount bolt',(x,.568,z),(0,1,0),'dark')
    cube('Detachable head cradle',(0,.714,-.63),(.40,.078,.271),'teal',.034)
    for x in [-.173,.173]:cube('Head cradle buffer',(x,.744,-.62),(.083,.084,.242),'rubber',.027)
    line('Flexible table bus',[(.31,.34,1.365),(.38,.343,1.219),(.37,.45,.90),(.33,.51,.731)],.019,'dark')
    cube('Hand unit recess',(.379,.583,1.392),(.104,.045,.243),'teal',.014)
    for j in range(3):cube('Hand unit status key',(.38,.611,1.31+j*.062),(.064,.013,.028),'cyan' if j==1 else 'dark',.004)
def cabinet():
    cube('Ground cabinet toe kick',(0,.128,0),(.779,.254,1.42),'dark',.042)
    for x in [-.31,.31]:
        for z in [-.63,.63]:pipe('Height-adjustable foot',(x,.014,z),(x,.192,z),.046,'steel')
    cube('Enamel cabinet shell',(0,.673,0),(.834,.956,1.55),'enamel',.042)
    for z in [-.734,.735]:cube('Rounded aluminum corner extrusion',(-.407,.658,z),(.065,.938,.082),'steel',.022)
    cube('Sealed worktop',(0,1.18,0),(.965,.119,1.665),'teal',.034)
    cube('Removable textured top',(0,1.244,0),(.912,.027,1.606),'dark',.011)
    for i in range(4):
        y=.347+i*.208
        cube('Drawer seam',(-.423,y,0),(.044,.195,1.347),'dark',.013)
        cube('Shallow formed drawer front',(-.451,y,0),(.061,.161,1.296),'enamel' if i%2==0 else 'silver',.018)
        for z in [-.231,.231]:cube('Drawer pull mounting lug',(-.481,y+.026,z),(.035,.044,.058),'steel',.012)
        pipe('Recessed drawer pull',(-.468,y+.028,-.240),(-.468,y+.028,.24),.030,'steel',10)
        cube('Muted tab',(-.493,y+.024,-.535),(.013,.029,.101),'teal' if i!=0 else 'amber',.006)
    cube('Clinical reader graphite enclosure',(.086,1.344,-.337),(.625,.169,.674),'teal',.050)
    cube('Recessed instrument face',(-.230,1.358,-.339),(.027,.114,.581),'dark',.018)
    cube('Reader inactive glass',(-.248,1.376,-.445),(.012,.065,.247),'screen',.006)
    for i in range(4):cube('Record source buttons',(-.250,1.342,-.247+i*.050),(.016,.029,.028),'cyan' if i==0 else 'silver',.006)
    for i,w in enumerate([.132,.085,.061]):
        cube('Status display lines',(-.256,1.389-.015*i,-.495),(.007,.005,w),'cyan' if i==0 else 'teal',.001)
    pipe('Drive select knob',(-.248,1.383,-.118),(-.272,1.383,-.118),.025,'steel',12)
    cube('Archive drive lid',(.12,1.436,-.350),(.440,.031,.496),'steel',.012)
    cube('Drive release panel',(.10,1.457,-.415),(.267,.014,.235),'teal',.006)
    cube('Drive serial badge',(.098,1.466,-.432),(.112,.007,.062),'silver',.003)
    line('Recorder supply into rear cable rail',[(.337,1.338,-.643),(.391,1.292,-.72),(.412,1.261,-.693),(.405,1.14,-.719)],.015,'dark')
    for i in range(2):
        cube('Protected file tray',(.033,1.263+i*.043,.372),(.536,.039,.452),'teal' if i%2 else 'silver',.014)
def bake(key,build):
    global M
    reset();M=mats();build()
    # Apply curve conversion and bevels, then batch objects by material to limit mobile draw calls.
    for o in list(bpy.context.scene.objects):
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.convert(target='MESH')
    for o in list(bpy.context.scene.objects):
        if len(o.data.materials)<2:continue
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
    for o in bpy.context.scene.objects:
        used=set(f.material_index for f in o.data.polygons)
        for i in range(len(o.data.materials)-1,-1,-1):
            if i not in used:o.data.materials.pop(index=i)
    buckets={}
    for o in bpy.context.scene.objects:
        indices=tuple(x.name for x in o.data.materials)
        buckets.setdefault(indices,[]).append(o)
    for idx,objects in buckets.items():
        if len(objects)<2:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in objects:o.select_set(True)
        bpy.context.view_layer.objects.active=objects[0]
        bpy.ops.object.join()
    for o in bpy.context.scene.objects:
        if o.type=='MESH':
            o.data.calc_loop_triangles()
            print(key,o.name,len(o.data.loop_triangles))
    bpy.ops.export_scene.gltf(filepath=str(out/f'{key}.glb'),export_format='GLB',export_apply=True,export_yup=True)
bake('veille-tdm07',scanner)
bake('veille-archives07',cabinet)
