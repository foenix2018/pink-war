"""Rebuild the Vesper annex's street signage and wall pockets in Blender 4.x.
Run: blender -b --python tools/build-m03bis-annex-facade.py
World: local X across frontage, local Z up; local -Y faces the sidewalk.
"""
import bpy
import gzip
from pathlib import Path
from math import pi

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
repo=Path(__file__).resolve().parents[1]
out=repo/'dist/assets/m03bis'
out.mkdir(parents=True,exist_ok=True)
mats={}

def mat(name, rgb, rough, metallic, emissive=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*rgb,1)
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metallic
    if emissive:
        p.inputs['Emission Color'].default_value=(*rgb,1)
        p.inputs['Emission Strength'].default_value=emissive
    mats[name]=m
    return m

mat('Graphite',(.113,.142,.176),.78,.41)
mat('Satin',(.37,.40,.44),.52,.62)
mat('Aluminium',(.68,.70,.70),.57,.48)
mat('Secours magenta',(.92,.10,.39),.52,.05,1.3)
mat('Diffusion ambre',(.98,.70,.41),.65,.02,1.3)

batches={k:[] for k in mats}
def finish(o,family,chamfer=0):
    o.data.materials.append(mats[family])
    if chamfer:
        b=o.modifiers.new('Plis et angles arrondis','BEVEL');b.width=chamfer;b.segments=1
        bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=b.name)
    batches[family].append(o)
    return o

def box(f,p,size,r=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    o=bpy.context.object;o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,f,r)

def fastener(p):
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.042,depth=.03,location=p,rotation=(pi/2,0,0))
    return finish(bpy.context.object,'Aluminium')

# Backplate, folded brim, light channel and wall-cleat shoulders.
box('Graphite',(0,.003,0),(6.72,.13,2.52),.08)
box('Satin',(0,-.12,0),(6.32,.19,2.22),.068)
box('Graphite',(0,-.235,0),(6.11,.065,2.03),.045)
for x in (-3.22,3.22):
    box('Graphite',(x,.05,0),(.23,.18,2.17),.025)
    for z in (-.88,.88):fastener((x,-.085,z))
for z in (-1.085,1.085):
    box('Aluminium',(0,-.23,z),(6.45,.14,.069),.018)
# Medical cross, assembled within the plate with a single silhouette.
for family,y,depth,k in [('Satin',-.30,.115,1.13),('Secours magenta',-.38,.075,1)]:
    box(family,(0,y,.411),(.295*k,depth,1.04*k),.036)
    for direction in (-1,1):
        box(family,(direction*.316*k,y,.411),(.337*k,depth,.296*k),.031)
# Solid extruded signage. Font is Blender's builtin Bfont, no runtime dependency.
curve=bpy.data.curves.new('Lettrage annexe','FONT')
curve.body='ANNEXE MÉDICALE';curve.size=.455;curve.align_x='CENTER';curve.align_y='CENTER'
curve.extrude=.013;curve.bevel_depth=.003;curve.resolution_u=3;curve.bevel_resolution=0
label=bpy.data.objects.new('Lettrage',curve);bpy.context.collection.objects.link(label)
label.rotation_euler=(pi/2,0,0);label.location=(0,-.292,-.622)
bpy.ops.object.select_all(action='DESELECT');label.select_set(True);bpy.context.view_layer.objects.active=label
bpy.ops.object.convert(target='MESH');finish(bpy.context.object,'Aluminium')
# Separate wall downlights casting warm pools, always above the sidewalk.
for x in (-2.46,2.46):
    box('Graphite',(x,-.24,-1.69),(.46,.19,.61),.043)
    box('Satin',(x,-.39,-1.68),(.385,.115,.50),.05)
    box('Diffusion ambre',(x,-.451,-1.67),(.29,.019,.34),.028)
# Magenta strip under the recess; one small fixed emitter.
box('Secours magenta',(0,-.295,-.987),(5.63,.042,.030),.011)
for name,objects in batches.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
    bpy.context.object.name='Fronton / '+name
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:o.select_set(True)
target=out/'annexe-fronton.glb'
bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',use_selection=True)
(out/'annexe-fronton.glb.gz').write_bytes(gzip.compress(target.read_bytes(),compresslevel=9,mtime=0))
target.unlink()
