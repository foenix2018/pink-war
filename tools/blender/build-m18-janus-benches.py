"""Rebuild the two chapter 18 JANUS models with Blender in background mode."""
import bpy, gzip, json, math, struct, sys
from pathlib import Path
from mathutils import Vector

dst = Path(sys.argv[sys.argv.index('--') + 1])
dst.mkdir(parents=True, exist_ok=True)
groups = {}
def clean():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    groups.clear()

def material(name,rgb,metal=0.,rough=.6,glow=0.):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*rgb,1)
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if glow:
        p.inputs['Emission Color'].default_value=(*rgb,1)
        p.inputs['Emission Strength'].default_value=glow
    return m

def fit(o,m,b=0.):
    o.data.materials.append(m)
    if b:
        mod=o.modifiers.new('Usinage des bords','BEVEL')
        mod.width=b; mod.segments=1
        bpy.context.view_layer.objects.active=o
        bpy.ops.object.modifier_apply(modifier=mod.name)
    groups.setdefault(m.name,[]).append(o)
    return o

def box(m,p,s,b=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    o=bpy.context.object
    o.dimensions=s
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return fit(o,m,min(b,min(s)*.27))

def rod(m,p,q,r,n=10):
    p,q=Vector(p),Vector(q);d=q-p
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d.length,location=(p+q)*.5)
    o=bpy.context.object
    o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    return fit(o,m)

def tube(m,points,r,n=8):
    for p,q in zip(points,points[1:]): rod(m,p,q,r,n)

def outline(m,pts,front,back,b=.027):
    n=len(pts)
    v=[(x,y,z) for y in (front,back) for x,z in pts]
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
    faces.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
    geo=bpy.data.meshes.new('Contour CNC')
    geo.from_pydata(v,[],faces);geo.update()
    o=bpy.data.objects.new('Bloc usiné',geo);bpy.context.collection.objects.link(o)
    return fit(o,m,b)

def save(name):
    for label,objects in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in objects: o.select_set(True)
        bpy.context.view_layer.objects.active=objects[0]
        if len(objects)>1: bpy.ops.object.join()
        objects[0].name='JANUS / '+label
    raw=Path('/tmp')/(name+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(raw),export_format='GLB',export_apply=True,export_yup=True)
    data=raw.read_bytes()
    length,typ=struct.unpack_from('<I4s',data,12)
    doc=json.loads(data[20:20+length]); binary=data[20+length:]
    for m in doc.get('materials',[]):
        if m['name']=='Panneaux vitrés':
            m['alphaMode']='BLEND';m['doubleSided']=True
            m['pbrMetallicRoughness']['baseColorFactor']=[.56,.74,.84,.17]
    header=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
    header+=b' '*((-len(header))%4)
    data=struct.pack('<4sII',b'glTF',2,20+len(header)+len(binary))+struct.pack('<I4s',len(header),typ)+header+binary
    with open(dst/(name+'.glb.gz'),'wb') as f:
        f.write(gzip.compress(data,compresslevel=9,mtime=0))
    print(name,len(data),flush=True)

ivory=material('Ivoire émaillé',(.71,.74,.68),.06,.53)
dark=material('Anthracite thermolaqué',(.058,.071,.085),.28,.65)
granite=material('Granit mat',(.105,.103,.098),.02,.86)
steel=material('Inox brossé',(.33,.37,.39),.52,.47)
copper=material('Cuivre patiné',(.36,.20,.116),.58,.53)
rubber=material('Gaine anthracite',(.018,.021,.022),.02,.86)
amber=material('Diffuseur ambré',(.94,.59,.22),0,.46,2.)
cool=material('Diffuseur blanc froid',(.68,.87,.96),0,.45,1.8)
display=material('Verre écran',(.075,.24,.31),.13,.34,.62)
sample=material('Éprouvette minérale',(.37,.40,.42),.06,.72)
orange=material('Bac orange',(.69,.175,.038),.08,.62)
glass=material('Panneaux vitrés',(.55,.74,.88),.03,.22)

def legs(m):
    for x in (-.39,.39):
        for y in (-.735,.735):
            box(dark,(x,y,.046),(.136,.148,.084))
            box(m,(x,y,.481),(.101,.099,.875))
        box(m,(x,.0,.261),(.079,1.47,.090))
    for y in (-.706,.706): box(dark,(0,y,.843),(.79,.095,.135))

clean()
legs(dark)
box(granite,(0,0,.94),(.962,1.716,.108),.020)
box(dark,(-.211,.42,.49),(.35,.52,.62))
for j in range(3):
    box(steel,(-.214,.146,.328+j*.18),(.305,.031,.034),.006)
# Upright C frame opens toward the sample carriage on an isolated granite slab.
profile=[(-.421,1.02),(.052,1.02),(.052,1.155),(-.232,1.155),(-.252,1.235),(-.252,1.48),(-.174,1.586),(.135,1.586),(.135,1.718),(-.236,1.718),(-.355,1.642),(-.421,1.531)]
outline(ivory,profile,-.398,-.073)
box(steel,(-.245,-.230,1.017),(.363,.485,.057))
box(dark,(.082,-.241,1.065),(.407,.287,.058))
for j in (-1,1):
    box(steel,(.076,-.242+j*.091,1.111),(.360,.023,.023),.006)
box(steel,(.106,-.241,1.165),(.182,.173,.086))
box(sample,(.114,-.244,1.238),(.074,.091,.058))
for x,d in [(-.236,1),(.341,-1)]:
    cube=box(ivory,(x,-.235,1.372),(.137,.186,.166))
    rod(steel,(x+d*.069,-.235,1.372),(x+d*.155,-.235,1.372),.059)
    rod(dark,(x+d*.155,-.235,1.372),(x+d*.173,-.235,1.372),.044)
box(dark,(.347,-.235,1.183),(.092,.115,.319))
box(dark,(.135,.495,1.163),(.386,.326,.065))
box(display,(.133,.466,1.165),(.331,.260,.016),.002)
for i in range(4):box(cool,(.077,.455,1.233-i*.043),(.141-i*.019,.004,.012),0)
box(steel,(.139,.525,1.008),(.232,.173,.046))
tube(rubber,[(.239,.53,1.058),(.320,.624,1.036),(.32,.68,.946),(.32,.68,.342),(.15,.625,.22)],.015)
tube(copper,[(-.405,.22,1.),(-.405,.22,1.52),(-.382,.098,1.79),(-.255,-.023,1.846)],.03)
box(dark,(-.229,-.058,1.845),(.221,.134,.074),.024)
box(amber,(-.226,-.059,1.807),(.169,.100,.017),.006)
save('janus-banc-optique')

clean()
legs(steel)
box(ivory,(0,0,.94),(.962,1.716,.108),.023)
box(ivory,(.216,.44,.49),(.36,.52,.62))
for j in range(3):
    box(steel,(.215,.167,.328+j*.18),(.286,.033,.036),.006)
# Work enclosure over the rear half with a transparent viewing panel.
for x in (-.381,.381):
    for y in (-.219,.648):box(steel,(x,y,1.414),(.044,.045,.821),.008)
    box(steel,(x,.215,1.806),(.047,.906,.051),.008)
    box(glass,(x,.218,1.532),(.017,.797,.492),0)
for y in (-.220,.65):
    box(ivory,(0,y,1.815),(.819,.056,.118))
    box(steel,(0,y,1.041),(.807,.045,.061))
box(ivory,(0,.213,1.823),(.802,.899,.085),.014)
box(glass,(0,-.224,1.548),(.734,.019,.455),0)
box(steel,(0,-.234,1.316),(.727,.049,.045),.009)
box(ivory,(0,.654,1.441),(.735,.038,.677))
box(cool,(0,.435,1.773),(.64,.093,.027),.007)
for j in range(5):box(dark,(-.24+j*.118,.629,1.665),(.068,.015,.110),.004)
for x,y,a in [(-.197,.124,.103),(.064,.31,.137),(.208,.089,.092)]:
    box(steel,(x,y,1.041),(.181,.166,.057))
    box(sample,(x,y,1.111),(.112,.100,a),.022)
for x,y in [(-.191,-.542),(.214,-.507)]:
    box(orange,(x,y,1.01),(.294,.361,.048))
    for s in (-1,1):
        box(orange,(x+s*.138,y,1.043),(.026,.360,.074),.008)
        box(orange,(x,y+s*.168,1.043),(.275,.026,.074),.008)
for j in range(3):box(sample,(-.249+j*.053,-.519,1.067),(.033,.077,.055),.009)
tube(rubber,[(.37,.646,1.606),(.437,.679,1.555),(.421,.705,.985),(.41,.70,.204)],.019)
save('janus-preparation-vitree')
