"""Rebuilt Vesper C03: sloped perimeter housing, rail portal, and separate Blender source.
Run: blender -b --python-exit-code 1 -P build_perimeter.py -- OUTPUT_DIRECTORY [--preview]
"""
import bpy, math, sys, random, json
from pathlib import Path
from mathutils import Vector

out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
random.seed(303)
buckets={}

def material(name,rgb,rough=.75,metal=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1)
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    return m

concretes=[material('Périmètre · béton coffré '+str(i),c) for i,c in enumerate(
    [(.26,.26,.245),(.22,.24,.247),(.28,.29,.28),(.19,.21,.215),(.25,.275,.27)])]
base=material('Périmètre · béton de soubassement humide',(.13,.15,.15),.88)
cap=material('Périmètre · béton clair du couronnement',(.38,.39,.36),.69)
steel=material('Périmètre · acier peint anthracite',(.068,.086,.091),.44,.55)
drain=material('Périmètre · zinc patiné',(.27,.30,.29),.43,.57)
earth=material('Périmètre · roche grise compactée',(.12,.14,.146),.96)
moss=material('Périmètre · traces de mousse humide',(.124,.161,.117),.94)
tar=material('Périmètre · asphalte et gravier d’accotement',(.056,.067,.071),.91)
niches=material('Périmètre · intérieur des drains',(.021,.032,.033),.9)
north_strip=material('Portail / nuance de dalle',(.27,.29,.315),.84)
blue_cabinet=material('Portail / ardoise du coffret',(.16,.216,.247),.59,.48)
lamp_shell=material('Portail / acier des luminaires',(.139,.176,.202),.48,.61)
lamp_lens=material('Portail / nuance de lentille',(.77,.855,.94),.34)
status_lens=material('Portail / nuance de balise',(.88,.52,.138),.39)
all_verts=[]

def part(tile,mat,verts,faces):
    v,f=buckets.setdefault((tile,mat),([],[]));off=len(v);v.extend(verts);f.extend([[i+off for i in face] for face in faces])
    all_verts.extend(verts)
FACES=((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))
def prism(tile,m,A,B,z0,z1,a,b,c,d):
    # Local station axis along the wall; outward positive. Front face is sloped, rear face retains the fill.
    pts=[A(u,v,z) for z,v0,v1 in [(z0,a,b),(z1,c,d)] for u,v in [(B[0],v0),(B[1],v0),(B[1],v1),(B[0],v1)]]
    if Vector(pts[1]).__sub__(Vector(pts[0])).cross(Vector(pts[3])-Vector(pts[0])).z < 0:
        faces=[tuple(reversed(f)) for f in FACES]
    else:faces=FACES
    part(tile,m,pts,faces)

def disk(tile,mat,A,u,v,z,r,depth=.04,segments=12):
    pts=[A(u+r*math.cos(j*2*math.pi/segments),v+d,z+r*math.sin(j*2*math.pi/segments)) for d in (0,depth) for j in range(segments)]
    f=[tuple(reversed(range(segments))),tuple(range(segments,2*segments))]
    f += [(j,(j+1)%segments,(j+1)%segments+segments,j+segments) for j in range(segments)]
    part(tile,mat,pts,f)

def wall(label,A,start,end,height=5.2):
    run=end-start
    count=max(1,math.ceil(run/7.8))
    for j in range(count):
        u0=start+run*j/count;u1=start+run*(j+1)/count
        u=(u0+u1)/2; tile=label+'.'+str(math.floor((u-start)/28)).zfill(2)
        h=height-.11+(.15 if j%5==1 else 0)
        lean=1.48+(j%3)*.10;front=.24
        # The shoulder stops at the original wall line: no entrance, route or collision is changed.
        prism(tile,tar,A,(u0,u1),-.29,-.014,-6.7,7,-6.7,7)
        prism(tile,earth,A,(u0,u1),-.40,h-.24,3.8,11.4,3.2,9.3)
        prism(tile,base,A,(u0,u1),-.13,.59,front-.10,4.4,front+.10,4.1)
        seg=(u0+.032,u1-.032)
        prism(tile,concretes[(j*7+len(label))%len(concretes)],A,seg,.52,h,front+.08,4.17,front+lean,4.10)
        # Chamfered coping and straight shadow groove interrupt the repeated faces.
        prism(tile,cap,A,(u0,u1),h-.075,h+.115,front+lean-.18,4.19,front+lean-.09,4.11)
        prism(tile,base,A,(u0+.04,u1-.04),h-.34,h-.285,front+lean-.12,front+lean-.064,front+lean-.10,front+lean-.045)
        foot=front+.05
        if j%3!=1:
            prism(tile,base,A,(u-.32,u+.32),-.03,2.77,foot-.20,1.81,foot+.76,2.09)
        for off in (-1.84,1.55):
            d=u+off;z=.93+(j%2)*.10;v=front+.08+(lean-.08)*(z-.52)/(h-.52)
            disk(tile,drain,A,d,v-.022,z,.155)
            disk(tile,niches,A,d,v-.034,z,.111,.008)
        # Sparse damp patches are shallow polygonal colour accents, not floating decals.
        if j%3!=2:
            p=u-1.10
            drops=[(p-.59,.58),(p-.34,.92),(p-.15,1.39),(p+.07,1.19),(p+.08,.83),(p+.24,.58)]
            v=[A(x,front+.08+(lean-.08)*(z-.52)/(h-.52)-.011,z) for x,z in drops]
            n=(Vector(v[1])-Vector(v[0])).cross(Vector(v[2])-Vector(v[0]))
            inside=Vector(A(u,-1,1))-Vector(A(u,0,1))
            face=tuple(range(len(v))) if n.dot(inside)>=0 else tuple(reversed(range(len(v))))
            part(tile,moss,v,[face])
        # Service balustrade above the retained earth, thin and unobtrusive.
        for x in (u0+.22,u,u1-.22):
            prism(tile,steel,A,(x-.025,x+.025),h+.09,h+.80,front+lean+.26,front+lean+.31,front+lean+.26,front+lean+.31)
        prism(tile,steel,A,(u0,u1),h+.73,h+.79,front+lean+.245,front+lean+.324,front+lean+.245,front+lean+.324)

west=lambda u,v,h:(-53-v,u,h)
east=lambda u,v,h:(56+v,u,h)
south=lambda u,v,h:(u,-19-v,h)
north=lambda u,v,h:(u,226+v,h)
# A single tiled subgrade closes gaps below the already-authored street, yards and viaduct.
# Its top is lower than every established walkable surface.
for u0 in range(-19,226,28):
    u1=min(226,u0+28)
    for x0 in range(-53,56,28):
        x1=min(56,x0+28)
        A=lambda u,v,h:(u,v,h)
        prism('Sous-sol.'+str(u0)+'.'+str(x0),tar,A,(x0,x1),-.28,-.026,u0,u1,u0,u1)
wall('Ouest',west,-19,226)
wall('Est',east,-19,226)
wall('Sud',south,-53,56,4.75)
# Actual rail opening: unobstructed across all tracks, with a portal beyond the game boundary.
left,right,arch_base,rise=-15.1,8.35,5.25,2.40
wall('Nord-ouest',north,-53,left,7.75)
wall('Nord-est',north,right,56,7.75)
tile='Nord.Portail'
span=right-left
for j in range(17):
    xa=left+span*j/17;xb=left+span*(j+1)/17
    def soffit(x):return arch_base+rise*math.sqrt(max(0,1-(2*(x-left)/span-1)**2))
    h0,h1=soffit(xa),soffit(xb)
    pts=[(x,y,h) for y in (226.12,234.7) for x,h in [(xa,h0),(xb,h1),(xb,8.55),(xa,8.55)]]
    part(tile,concretes[j%len(concretes)],pts,FACES)
    pts=[(x,y,h) for y in (225.88,226.25) for x,h in [(xa,h0),(xb,h1),(xb,h1+.30),(xa,h0+.30)]]
    part(tile,cap,pts,FACES)
    prism(tile,tar,north,(xa,xb),-.22,-.015,0,15,0,15)
# The wing cheeks extend beyond the opening, with no back plate blocking the rails.
for x0,x1 in ((left-.30,left),(right,right+.30)):
    prism(tile,base,north,(x0,x1),0,5.5,.05,12.5,.05,12.5)
prism(tile,cap,north,(left-.31,right+.31),8.50,8.70,-.06,9.3,-.03,9.27)
# Recessed gallery: distant dark lining gives the opening depth, not a cut onto empty sky.
prism(tile,base,north,(left,right),8.12,8.55,8.6,25.8,8.6,25.8)
for x0,x1 in ((left-.50,left),(right,right+.50)):
    prism(tile,base,north,(x0,x1),0,8.23,9.75,26.06,9.75,26.06)
prism(tile,niches,north,(left-.50,right+.50),-.08,8.53,26.1,26.43,26.1,26.43)
# Portal fitout. Measurements and validation rays for all three tracks are unchanged.
asset='Nord.Portail'
xyz=lambda u,v,h:(u,v,h)
def fixed(n,m,x,y,z,w,d,h):
    prism(asset,m,xyz,(x-w/2,x+w/2),z-h/2,z+h/2,y-d/2,y+d/2,y-d/2,y+d/2)
def portal_soffit(x):
    return arch_base+rise*math.sqrt(max(0,1-(2*(x-left)/span-1)**2))

# 01 · Correctly aligned stone ribs on the face; keep the lowest edge above the portal.
for j in range(17):
    xa=left+span*j/17+.020;xb=left+span*(j+1)/17-.020
    a,b=portal_soffit(xa)+.308,portal_soffit(xb)+.308
    pts=[(x,y,h) for y in (225.709,225.917) for x,h in [(xa,a),(xb,b),(xb,b+.212),(xa,a+.212)]]
    part(asset,cap,pts,FACES)
# 02 · Distinct concrete strips on the outer edges of the train envelope.
for x,w in [(-14.117,1.52),(7.204,1.33)]:
    fixed('accotement',north_strip,x,227.87,.071,w,19.86,.125)
    for i in range(10):
        y=218.05+i*1.94
        fixed('joints d’accotement',base,x,y,.135,w-.034,.023,.010)
    for xx in (x-w*.44,x+w*.44):
        fixed('chanfrein de rive',cap,xx,227.86,.133,.035,19.61,.011)
# 03 · Shaped toe plate on both existing wing cheeks, seated to the concrete.
for x in (-15.10,8.35):
    direction=1 if x<0 else -1
    fixed('patin de piédroit',base,x+direction*.109,225.71,.258,.220,.669,.508)
    fixed('parement de piédroit',cap,x+direction*.104,225.716,2.52,.194,.215,4.995)
    fixed('plaque de protection du piédroit',steel,x+direction*.135,225.574,.832,.266,.122,1.25)
    for xx in (x+direction*.056,x+direction*.212):
        for zz in (.325,1.253):
            fixed('fixation du piédroit',drain,xx,225.502,zz,.059,.028,.060)
# 04 · Drainage trench beyond the traversable shoulders and dropped outlet into it.
for x in (-14.765,7.823):
    fixed('caniveau',niches,x,224.57,.14,.208,5.32,.014)
    for j in range(33):fixed('barre de grille',drain,x,222.03+j*.156,.149,.190,.034,.016)
    fixed('sortie de descente',base,x,226.635,.232,.207,.42,.252)
# 05 · Two supported, ventilated cabinets off the rails, not generic cubes on the track.
for x,y in [(-15.53,223.60),(8.88,224.48)]:
    fixed('pied du coffret',base,x,y,.133,.799,.764,.239)
    fixed('corps du coffret',blue_cabinet,x,y,.928,.623,.578,1.35)
    fixed('porte rapportée du coffret',drain,x,y-.306,.938,.558,.062,1.214)
    fixed('grille de fond du coffret',niches,x,y-.343,.539,.460,.019,.426)
    for j in range(7):
        fixed('ailette du coffret',lamp_shell,x,y-.361,.379+j*.052,.425,.033,.024)
    fixed('poignée du coffret',steel,x+.196,y-.341,1.084,.048,.069,.175)
    for z in (.57,1.406):
        fixed('charnière',lamp_shell,x-.291,y-.337,z,.090,.079,.139)
    fixed('voyant ambre du coffret',status_lens,x-.143,y-.350,1.351,.106,.039,.061)
    fixed('bande de couverture du coffret',drain,x,y,1.605,.705,.651,.058)
# 06 · Protected wall lights, real housings and glass covers, both behind the portal facade.
for x,y,side in [(-14.86,227.26,1),(8.12,228.70,-1),(-14.84,235.42,1),(8.14,238.03,-1),(-14.84,244.50,1),(8.14,244.50,-1)]:
    fixed('platine d’éclairage',lamp_shell,x,y,3.98,.202,.377,.250)
    fixed('console d’éclairage',drain,x+side*.183,y,3.904,.350,.121,.092)
    fixed('coque de luminaire',lamp_shell,x+side*.35,y,3.873,.391,.582,.167)
    fixed('lentille opaline',lamp_lens,x+side*.35,y,3.767,.314,.529,.042)
    for dy in (-.185,.185):
        fixed('patte de cage du luminaire',steel,x+side*.35,y+dy,3.734,.365,.036,.027)
# 07 · Edge protection and replaceable guards outside all rail clearance rays.
for x in (-14.80,7.92):
    for y in (217.97,220.38,222.77,225.05):
        fixed('platine de borne',steel,x,y,.176,.265,.271,.098)
        fixed('borne de service',lamp_shell,x,y,.426,.146,.154,.507)
        fixed('manchon ambre',status_lens,x,y,.563,.152,.162,.062)
# 08 · Route trays sit on anchored saddles, with visible joints at bends.
for x in (-14.92,8.20):
    inward=1 if x<0 else -1
    fixed('goulotte de liaison',steel,x+inward*.042,231.50,2.353,.113,10.43,.107)
    for y in (226.59,228.12,229.74,231.13,232.88,234.71,236.34):
        fixed('bride de goulotte',drain,x+inward*.070,y,2.353,.132,.096,.151)
    fixed('terminaison de goulotte',blue_cabinet,x+inward*.08,236.79,2.353,.202,.327,.265)
# 09 · Position markers mounted to the cheeks and visible with the cab at night.
for x in (-15.37,8.63):
    fixed('socle de balise',base,x,225.10,.109,.339,.321,.20)
    fixed('tige de balise',steel,x,225.10,.866,.095,.102,1.51)
    fixed('boîtier de balise',lamp_shell,x,225.10,1.597,.205,.211,.262)
    fixed('capot de balise',drain,x,225.086,1.756,.241,.287,.062)
    fixed('repère de voie ambre',status_lens,x,224.97,1.606,.137,.049,.097)
# 10 · A short stock of spare fastenings and carriers, bolted under the east apron.
for i,y in enumerate((220.31,220.84,221.37)):
    fixed('support d’outillage',steel,9.33,y,.269,.658,.337,.457)
    fixed('boîte d’entretien nervurée',blue_cabinet,9.33,y,.527,.61,.345,.142)
    for z in (.477,.563):fixed('nervure d’outillage',drain,9.018,y,z,.037,.327,.026)
# Piers hide the bevel junction where two inclined walls meet.
for x0,x1 in ((-53.55,-52.85),(55.85,56.55)):
    for y0,y1 in ((-19.31,-18.95),(225.95,226.50)):
        section=lambda u,v,h:(u,v,h)
        pier='Angle.'+str(x0)+'.'+str(y0)
        prism(pier,base,section,(x0,x1),-.10,5.25,y0,y1,y0-.13,y1+.13)
        prism(pier,cap,section,(x0-.12,x1+.12),5.24,5.42,y0-.12,y1+.12,y0-.08,y1+.08)

groups={}
for (tile,mat),(verts,faces) in buckets.items():
    category=('piste' if mat==north_strip else 'luminaire' if mat==lamp_lens else 'ambre' if mat==status_lens else 'métal' if mat in (steel,drain,blue_cabinet,lamp_shell) else 'minéral')
    v,f,colors=groups.setdefault((tile,category),([],[],[]))
    off=len(v);v.extend(verts);f.extend([[i+off for i in face] for face in faces])
    colors.extend([tuple(mat.diffuse_color)]*len(verts))
family={'métal':material('Périmètre · acier et zinc', (1,1,1),.45,.54),
        'minéral':material('Périmètre · béton et pierre', (1,1,1),.80,.025),
        'piste':material('Portail / dalle de service grise',(1,1,1),.84),
        'luminaire':material('Portail / lentille diffuse',(1,1,1),.40),
        'ambre':material('Portail / balise ambre',(1,1,1),.39)}
family['luminaire'].node_tree.nodes.get('Principled BSDF').inputs['Emission Color'].default_value=(.71,.85,1,1)
family['luminaire'].node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=1.45
family['ambre'].node_tree.nodes.get('Principled BSDF').inputs['Emission Color'].default_value=(1,.54,.16,1)
family['ambre'].node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=.68
for m in family.values():
    node=m.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Revêtement'
    m.node_tree.links.new(node.outputs['Color'],m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
meshes=[]
for (tile,cat),(verts,faces,colors) in sorted(groups.items()):
    me=bpy.data.meshes.new(tile+' / '+cat);me.from_pydata(verts,[],faces);me.update();me.materials.append(family[cat])
    uv=me.uv_layers.new(name='SurfaceUV')
    ca=me.color_attributes.new(name='Revêtement',type='BYTE_COLOR',domain='POINT')
    me.color_attributes.active_color=ca
    for i,c in enumerate(colors):ca.data[i].color=c
    for poly in me.polygons:
        axis=max(range(3),key=lambda j:abs(poly.normal[j]))
        a,b=[j for j in range(3) if j!=axis]
        for i in poly.loop_indices:
            p=me.vertices[me.loops[i].vertex_index].co;uv.data[i].uv=(p[a]/2.8,p[b]/2.8)
    obj=bpy.data.objects.new('Vesper / soutènement / '+tile+' / '+cat,me)
    S.collection.objects.link(obj);meshes.append(obj)
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
def ray_hit(start,vector,m):
    return S.ray_cast(deps,Vector(start),Vector(vector),distance=m)[0]
for x0 in (-11.6,-5.35,4.76):
    for x in (x0-1.3,x0,x0+1.3):
        for z in (.25,1.73,3.5,4.4):
            assert not ray_hit((x,224,z),(0,1,0),18),(x,z,'rail bloqué')
for x in (-34.,32.):
    for z in (1.72,3.2):
        assert ray_hit((x,224,z),(0,1,0),5)
for u in (2.,32.,80.,144.,198.):
    for x,dx in [(-52,-1),(55,1)]:
        hit,p,*_=S.ray_cast(deps,Vector((x,u,1.72)),Vector((dx,0,0)),distance=4)
        assert hit and abs(p.x-x)>1
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(out/'perimetre.glb'),use_selection=True,export_animations=False)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'perimetre.blend'),compress=True)
for o in meshes:o.data.calc_loop_triangles()
print(json.dumps({'batches':len(meshes),'triangles':sum(len(o.data.loop_triangles) for o in meshes),'railsClear':36,
   'porchWidth':span,'porchMinClearance':arch_base},ensure_ascii=False),flush=True)

if '--preview' in sys.argv:
    # Render the Blender asset itself as a separate modelling reference.
    def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    data=bpy.data.cameras.new('Vue au portail');cam=bpy.data.objects.new('Vue au portail',data);S.collection.objects.link(cam)
    cam.location=(14.,207.,3.85);aim(cam,(-8.2,226.4,3.37));cam.data.lens=27;S.camera=cam
    S.world=bpy.data.worlds.new('Nuit du Convoi');S.world.use_nodes=True
    g=S.world.node_tree.nodes.get('Background');g.inputs[0].default_value=(.24,.35,.59,1);g.inputs[1].default_value=.22
    sun=bpy.data.lights.new('Ciel froid','SUN');sun.energy=1.05;sun.color=(.69,.82,1)
    so=bpy.data.objects.new('Ciel froid',sun);S.collection.objects.link(so);so.location=(1,217,11);aim(so,(10,228,0))
    dataL=bpy.data.lights.new('Éclairage ferroviaire','AREA');dataL.energy=900;dataL.color=(1,.67,.40);dataL.size=6
    oo=bpy.data.objects.new('Éclairage ferroviaire',dataL);S.collection.objects.link(oo);oo.location=(4.5,224.,7.6);aim(oo,(-2,227.5,2))
    S.render.engine='CYCLES';S.cycles.samples=12;S.cycles.use_denoising=False
    S.render.resolution_x=960;S.render.resolution_y=480;S.render.resolution_percentage=100
    S.render.image_settings.file_format='JPEG';S.render.filepath=str(out/'perimetre-blender.jpg')
    bpy.ops.render.render(write_still=True)
