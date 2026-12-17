"""Pack the preview materials into a standalone editable .blend after game export."""
import bpy,sys
from pathlib import Path
src,dest=map(Path,sys.argv[sys.argv.index('--')+1:])
for obj in bpy.context.scene.objects:
    if obj.type!='MESH':continue
    for polygon in obj.data.polygons:
        if obj.data.materials[polygon.material_index].name!='railGravel':continue
        layer=obj.data.uv_layers.active or obj.data.uv_layers.new(name='Ballast / UV métriques')
        for idx in polygon.loop_indices:
            p=obj.data.vertices[obj.data.loops[idx].vertex_index].co
            layer.data[idx].uv=(p.x/1.67,p.y/1.67)
for name in ['railGravel','railSoil','railStone','railGrass','railLane']:
    m=bpy.data.materials.get(name)
    if m is None:continue
    m.use_nodes=True;nt=m.node_tree;shader=nt.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.94
    shader.inputs['Base Color'].default_value=m.diffuse_color
    if name=='railGravel':
        albedo=nt.nodes.new('ShaderNodeTexImage');albedo.image=bpy.data.images.load(str(src/'ballast-color.webp'),check_existing=True);albedo.image.pack()
        normal=nt.nodes.new('ShaderNodeTexImage');normal.image=bpy.data.images.load(str(src/'ballast-normal.webp'),check_existing=True);normal.image.colorspace_settings.name='Non-Color';normal.image.pack()
        n=nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(albedo.outputs['Color'],shader.inputs['Base Color'])
        nt.links.new(normal.outputs['Color'],n.inputs['Color']);nt.links.new(n.outputs['Normal'],shader.inputs['Normal'])
    elif name in ['railGrass','railStone']:
        color=nt.nodes.new('ShaderNodeVertexColor');color.layer_name='Teintes'
        nt.links.new(color.outputs['Color'],shader.inputs['Base Color'])
bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
