"""Blender 4.3: blender -b -t 2 -P tools/build-m20-relay.py -- OUTPUT_DIRECTORY."""
import bpy, sys, math
from pathlib import Path
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
from m20_material_atlas import uv_atlas,packed_preview
from math import pi,cos,sin
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,c,m,r,em=0):
    a=bpy.data.materials.new(name);a.diffuse_color=(*c,1);a.use_nodes=True
    p=a.node_tree.nodes.get('Principled BSDF')
    for key,v in [('Base Color',(*c,1)),('Metallic',m),('Roughness',r),('Emission Color',(*c,1)),('Emission Strength',em)]:
        p.inputs[key].default_value=v
    return a
steel=mat('Acier microbillé',(.22,.31,.34),.75,.39)
dark=mat('Graphite et joints',(.037,.052,.065),.22,.55)
paint=mat('Émail technique pétrole',(.064,.196,.24),.32,.42)
brass=mat('Laiton et jaune sécurité',(.69,.31,.064),.51,.40)
glow=mat('État du relais · cyan',(.14,.63,.88),.12,.32,1.3)
parts=[]
def finish(o,n,m,b=0,smooth=False):
    o.name=n;o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    if b:
        mod=o.modifiers.new('Arêtes usinées', 'BEVEL');mod.width=b;mod.segments=1
        bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=mod.name)
    parts.append(o);return o
def box(n,p,w,m,b=.024):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=w
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,n,m,b)
def cyl(n,a,b,r1,r2,m,N=16):
    a,b=Vector(a),Vector(b);d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=N,radius1=r1,radius2=r2,depth=d.length,location=(a+b)*.5)
    o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    return finish(o,n,m,smooth=True)
def xpart(n,a,b,r,s,m,N=20):return cyl(n,(a,0,1.47),(b,0,1.47),r,s,m,N)
def tube(n,pts,r,m):
    cv=bpy.data.curves.new(n,'CURVE');cv.dimensions='3D';cv.resolution_u=4;cv.bevel_depth=r;cv.bevel_resolution=1
    sp=cv.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
    for p,co in zip(sp.bezier_points,pts):p.co=co;p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new(n,cv);bpy.context.collection.objects.link(o);bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH')
    return finish(bpy.context.object,n,m,smooth=True)
# Local meters, Z up, the player-facing service panel is on -Y.
for y in [-.94,.94]:
    box('Longeron biseauté', (0,y,.19),(4.5,.20,.27),dark,.045)
for x in [-1.76,1.48]:
    box('Traverse et silentblocs',(x,0,.26),(.30,2.14,.20),steel)
    for y in [-.87,.87]:
        box('Semelle ancrée',(x,y,.04),(.44,.40,.08),dark,.015)
        box('Pied moulé',(x,y,.45),(.55,.38,.32),paint,.047)
        cyl('Ancrage',(x,y,.62),(x,y,.69),.078,.078,brass,6)
for x in [-.92,.91]:
    box('Berceau de carter',(x,0,.61),(.43,1.55,.61),paint,.09)
xpart('Convergent moulé',-2.14,-1.47,.66,.97,paint)
xpart('Virole principale',-1.47,.79,.97,.99,paint)
xpart('Réducteur nervuré',.79,1.57,.96,.68,paint)
xpart('Arbre de sortie',1.57,2.14,.43,.45,dark)
xpart('Bague de roulement',2.12,2.23,.56,.52,steel)
for x,r in [(-2.12,.72),(-1.36,1.02),(.67,1.04),(1.57,.72)]:
    xpart('Bride annulaire',x-.065,x+.065,r,r,steel)
    for k in range(10):
        a=k*2*pi/10
        y,z=cos(a)*(r-.09),1.47+sin(a)*(r-.09)
        cyl('Tête de boulon',(x-.115,y,z),(x-.065,y,z),.052,.052,dark,6)
# Intake face with a recessed, readable fan and a protected hub.
xpart('Fond de prise',-2.22,-2.14,.59,.59,dark)
for k in range(9):
    a=k*2*pi/9
    o=box('Aube profilée',(-2.237,cos(a)*.35,1.47+sin(a)*.35),(.042,.32,.115),steel,.018)
    o.rotation_euler.x=a-.33
xpart('Moyeu',-2.327,-2.22,.18,.23,brass)
for k in range(7):
    a=(k-3)*pi/12
    y=-cos(a)*.962;z=1.47+sin(a)*.962
    o=box('Nervure du carter',(-.34,y,z),(1.52,.17,.073),steel,.017);o.rotation_euler.x=-a
tube('Col de refoulement', [(-.71,.19,2.21),(-.71,.19,2.82),(-.40,.19,3.04),(.22,.19,3.04),(1.08,.22,2.75),(1.32,.30,2.29)], .18,paint)
for q in [(-.71,.19,2.61),(1.32,.30,2.27)]:
    x,y,z=q;cyl('Collier de conduite',(x,y,z-.045),(x,y,z+.045),.23,.23,steel,14)
tube('Flexible de retour', [(1.48,-.52,1.83),(1.65,-1.0,1.57),(1.64,-1.01,1.12),(1.18,-.83,.81),(.82,-.67,.66)], .065,dark)
box('Boîtier instrumentation', (1.24,-.80,1.30),(.71,.64,.62),dark,.074)
box('Platine affleurante', (1.24,-1.137,1.31),(.59,.045,.51),steel,.025)
box('Verre lecture pression', (1.18,-1.168,1.427),(.36,.03,.095),glow,.018)
for x in [1.035,1.22,1.405]:
    cyl('Molette',(x,-1.16,1.20),(x,-1.23,1.20),.047,.047,brass if x==1.405 else dark,10)
for x in [-1.67,-1.49,-1.31]:
    box('Repère maintenance',(x,-1.049,.23),(.075,.018,.12),brass,.009)
# Keep editable assembly and packed PBR materials in the .blend only.
for o in parts:
    uv_atlas(o,o.data.materials[0].name)
materials=[steel,dark,paint,brass,glow]
original={m:set(m.node_tree.nodes) for m in materials}
for m in materials: packed_preview(m)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'turbine-relais.blend'))
for m in materials:
    for node in list(m.node_tree.nodes):
        if node not in original[m]:m.node_tree.nodes.remove(node)

batches=[[o for o in parts if o.data.materials[0]==m] for m in [steel,dark,paint,brass,glow]]
for group in batches:
    bpy.ops.object.select_all(action='DESELECT')
    for o in group:o.select_set(True)
    bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();o=bpy.context.object;o.name='Relais / '+o.data.materials[0].name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.export_scene.gltf(filepath=str(out/'turbine-relais.glb'),export_format='GLB',export_cameras=False,export_lights=False)
