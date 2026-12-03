"""Original cinematic prop for Pink Wars. Export with Blender in background.
Coordinates at export: +Y up, the monitor faces +Z. This is a sculpted game prop.
"""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def mat(name, color, roughness, metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=roughness
    p.inputs['Metallic'].default_value=metal
    return m
bone=mat('ABS ivoire usé',(.42,.34,.23),.67)
slate=mat('Émail technique',(.125,.151,.152),.54,.51)
black=mat('Grille / capuchon',(.041,.045,.045),.76,.12)
copper=mat('Bronze passivé',(.31,.17,.086),.46,.63)
keys=mat('ABS gris chaud',(.29,.284,.255),.75)
silt=mat('Poussière sèche',(.245,.211,.167),.91)
# Output uses Blender X, Z, −Y as x, y, z.
def P(x,y,z): return (x,-z,y)
def apply(o,name,m,r=0):
    o.name=name;o.data.materials.append(m)
    if r:
        mod=o.modifiers.new('Usure des arêtes','BEVEL');mod.width=r;mod.segments=1
        norm=o.modifiers.new('Normales planes / bords polis','WEIGHTED_NORMAL');norm.keep_sharp=True
    return o
def box(name,p,d,m,r=.012,a=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=P(*p))
    o=bpy.context.object;o.scale=(d[0],d[2],d[1]);o.rotation_euler.x=a
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return apply(o,name,m,r)
def tube(name,a,b,r,m,vertices=18):
    a=Vector(P(*a));b=Vector(P(*b));delta=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=delta.length,location=(a+b)*.5)
    o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=delta.to_track_quat('Z','Y')
    return apply(o,name,m,.004)
# Four independent rails leave the screen aperture actually open to the game-rendered glass.
box('Coque bombée arrière',(0,.30,-.15),(1.01,.70,.65),bone,.108)
box('Trappe puissance arrière',(0,.31,-.475),(.70,.40,.05),slate,.027)
box('Semelle du terminal',(0,-.071,.012),(.85,.12,.58),slate,.034)
for q in [-1,1]:
    box('Épaulement biseauté',(.474*q,.30,.095),(.175,.68,.197),bone,.052)
    box('Bord du tube cathodique',(.412*q,.312,.207),(.072,.564,.052),black,.025)
for y in [.583,.043]:
    box('Traverse du tube',(0,y,.201),(.859,.080,.069),black,.022)
box('Panneau d’alimentation',(0,-.017,.173),(.858,.073,.105),bone,.017)
box('Bouton d’alimentation',(.384,-.012,.23),(.054,.038,.03),slate,.006)
for i in range(10):
    xx=(i-4.5)*.064
    box('Persienne d’évacuation',(xx,.651,-.187),(.033,.003,.198),black,.001)
    box('Ouïe arrière',(xx,.314,-.501),(.037,.20,.008),black,.003)
for q in [-1,1]:
    for k in range(3):
        box('Évent latéral',(q*.516,.18+k*.078,-.151),(.015,.018,.23),black,.003)
    tube('Vis de maintien',(q*.367,.569,.237),(q*.367,.569,.248),.014,copper,10)
box('Clavier · châssis incliné',(0,-.093,.736),(.925,.076,.326),bone,.034,a=.12)
for row, count in enumerate([12,12,11,10]):
    for k in range(count):
        xx=(k-(count-1)*.5)*.065
        y=-.044-row*.006; z=.634+row*.046
        box('Touche sculptée',(xx,y,z),(.050,.021,.036),keys if (k+row)%9 else black,.006,a=.12)
box('Barre espace',(-.015,-.069,.823),(.32,.021,.036),keys,.007,a=.12)
for q in [-1,1]:
    box('Cale de bord poussiéreuse',(q*.398,-.054,.76),(.027,.005,.155),silt,.002)
dst=Path(sys.argv[sys.argv.index('--')+1]);dst.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.convert(target='MESH')
# One mesh per material. Keeps the asset small and avoids prop draw calls per key / vent.
for m in list(bpy.data.materials):
    group=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.active_material==m]
    if not group: continue
    bpy.ops.object.select_all(action='DESELECT')
    for o in group:o.select_set(True)
    bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=m.name
bpy.ops.export_scene.gltf(filepath=str(dst),export_format='GLB',export_apply=True,export_yup=True)
