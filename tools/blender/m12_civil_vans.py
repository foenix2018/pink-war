"""Optimize the existing CC0 Tevy ambulance as parked AEGIS relief vans."""
import sys
import gzip
from pathlib import Path
import bpy
import bmesh

bpy.ops.wm.read_factory_settings(use_empty=True)
source, output = map(Path, sys.argv[sys.argv.index("--") + 1:])
bpy.ops.import_scene.gltf(filepath=str(source))
meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
world = [(o, o.matrix_world.copy()) for o in meshes]
for obj, matrix in world:
    obj.parent = None
    obj.matrix_world = matrix
    obj.data = obj.data.copy()
    marks = list(obj.data.materials)
    if marks and all(mat and mat.name.startswith("Marquage médical") for mat in marks):
        bpy.context.view_layer.objects.active = obj
        mod = obj.modifiers.new("Flat medical graphics", "DECIMATE")
        mod.decimate_type = "DISSOLVE"
        mod.angle_limit = .032
        bpy.ops.object.modifier_apply(modifier=mod.name)
    # Decimate each part before batching so four independent tyres keep their profile.
    count = len(obj.data.polygons)
    if count > 110:
        bpy.context.view_layer.objects.active = obj
        mod = obj.modifiers.new("Static relief-van LOD", "DECIMATE")
        mod.ratio = (.11 if any(m and m.name.startswith("Marquage médical") for m in marks) else .22) if count > 800 else .43
        bpy.ops.object.modifier_apply(modifier=mod.name)
    # Clean empty or degenerate faces without patching over real window openings.
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.dissolve_degenerate(bm, dist=.000005, edges=list(bm.edges))
    bm.to_mesh(obj.data)
    bm.free()
    if any(m and m.name.startswith("Carrosserie CAM") for m in marks):
        bpy.context.view_layer.objects.active = obj
        # The shallow metal stampings must not pull face normals across panel junctions.
        normals=obj.modifiers.new("Flat body panels with weighted bevel normals", "WEIGHTED_NORMAL")
        normals.keep_sharp=True
        normals.weight=75
        bpy.ops.object.modifier_apply(modifier=normals.name)

for mat in bpy.data.materials:
    p = next((node for node in mat.node_tree.nodes if node.type == "BSDF_PRINCIPLED"), None)
    if not p:
        continue
    c = p.inputs["Base Color"]
    if mat.name in {"glass", "frosted"}:
        # Closed and dusty. Opaque, blue-grey reflected fill instead of transmission pass.
        p.inputs["Transmission Weight"].default_value = 0
        c.default_value = (.075, .13, .157, 1)
        p.inputs["Roughness"].default_value = .38
        p.inputs["Metallic"].default_value = .45
    if mat.name in {"lamp","blue","beacon","red","screen"}:
        # Sheltered, parked vehicles: lenses keep their color but no fixtures are powered.
        p.inputs["Transmission Weight"].default_value = 0
        p.inputs["Emission Strength"].default_value = 0
    if mat.name.startswith("Carrosserie CAM"):
        c.default_value = (.18,.207,.087,1)
        # Reuse the wear pattern from Tevy's UV atlas rather than masking the body with uniform paint.
        tex = next((node for node in mat.node_tree.nodes if node.type == "TEX_IMAGE" and node.image), None)
        if tex:
            from array import array
            src = tex.image
            width,height = src.size
            pixels = array("f",[0])* (width*height*4)
            src.pixels.foreach_get(pixels)
            import math
            for y in range(height):
                for x in range(width):
                    i=(y*width+x)*4
                    grain=.025*math.sin(x*.55)*math.sin(y*.75)
                    drift=.10*math.sin(x*.053+y*.039)+.06*math.cos(x*.033-y*.067)
                    wear=min(.69,max(0,(pixels[i+1]-.37)*1.13+drift+grain))
                    for cidx,(paint,oxide) in enumerate(zip((.36,.40,.25),(.53,.43,.30))):
                        pixels[i+cidx]=paint+(oxide-paint)*wear
                    pixels[i+3]=1
            base=bpy.data.images.new("CAM / peinture et poussière · atlas CC0",width=width,height=height)
            base.pixels.foreach_set(pixels)
            base.update()
            base.pack()
            albedo=mat.node_tree.nodes.new("ShaderNodeTexImage")
            albedo.image=base
            if tex.inputs["Vector"].is_linked:
                mat.node_tree.links.new(tex.inputs["Vector"].links[0].from_socket,albedo.inputs["Vector"])
            mat.node_tree.links.new(albedo.outputs["Color"],c)
    mat.use_backface_culling = False

bpy.ops.object.select_all(action="DESELECT")
for obj in meshes:
    obj.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.object.join()
obj = bpy.context.view_layer.objects.active
obj.name = "Tevy CC0 / fourgon de secours AEGIS"
palette = obj.data.color_attributes.new(name="Relief van colors", type="FLOAT_COLOR", domain="CORNER")
obj.data.color_attributes.active_color = palette
mesh = obj.data
batch = bpy.data.materials.new("Accessoires colorés")
batch.use_nodes = True
nodes = batch.node_tree.nodes
bsdf = nodes.get("Principled BSDF")
bsdf.inputs["Roughness"].default_value = .61
bsdf.inputs["Metallic"].default_value = .16
color_node=nodes.new("ShaderNodeVertexColor")
color_node.layer_name=palette.name
batch.node_tree.links.new(color_node.outputs["Color"],bsdf.inputs["Base Color"])
mesh.materials.append(batch)
index=len(mesh.materials)-1
for poly in mesh.polygons:
    mat=mesh.materials[poly.material_index]
    p=next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    if mat.name in {"screen","red","lamp","blue","beacon","mirror","rim","bolt"}:
        rgba=tuple(p.inputs["Base Color"].default_value)
        for i in poly.loop_indices:
            palette.data[i].color=(*rgba[:3],1)
        poly.material_index=index
    else:
        for i in poly.loop_indices:
            palette.data[i].color=(1,1,1,1)

obj.data.calc_loop_triangles()
print("Van triangles:",len(obj.data.loop_triangles))
output.parent.mkdir(parents=True,exist_ok=True)
glb = output.with_suffix("")
bpy.ops.export_scene.gltf(filepath=str(glb),export_format="GLB",
    use_selection=True, export_animations=False, export_extras=False)
blob=glb.read_bytes()
output.write_bytes(gzip.compress(blob, compresslevel=9,mtime=0))
print("Van GLB / gzip bytes:",len(blob),output.stat().st_size)
glb.unlink()
