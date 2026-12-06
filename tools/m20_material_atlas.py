"""Shared Blender unwrap and packed preview material for N20 equipment."""
from pathlib import Path
import bpy
ASSETS=Path(__file__).resolve().parents[1]/'dist/assets/m20-workshop'
STEEL={'steel','carbon','brass','rust','white','Acier microbillé','Graphite et joints','Laiton et jaune sécurité'}
PAINT={'petrol','olive','amber','Émail technique pétrole'}
GLASS={'ice','pink','État du relais · cyan'}

def uv_atlas(o, finish):
    tile=0 if finish in STEEL else 1 if finish in PAINT else 3 if finish in GLASS else 2
    data=o.data
    uv=data.uv_layers.active or data.uv_layers.new(name='SurfaceUV')
    data.uv_layers.active=uv
    lo=[min(v.co[k] for v in data.vertices) for k in range(3)]
    sz=[max(.0001,max(v.co[k] for v in data.vertices)-lo[k]) for k in range(3)]
    inside, margin=.86,.07
    for p in data.polygons:
        n=p.normal; axis=max(range(3),key=lambda j:abs(n[j]))
        ia,ib=((1,2),(0,2),(0,1))[axis]
        if (n[axis]<0) != (axis==1): ia,ib=ib,ia
        for li in p.loop_indices:
            v=data.vertices[data.loops[li].vertex_index].co
            u=(v[ia]-lo[ia])/sz[ia];w=(v[ib]-lo[ib])/sz[ib]
            u=.5+(u-.5)*min(1,sz[ia]/.47);w=.5+(w-.5)*min(1,sz[ib]/.47)
            uv.data[li].uv=((tile%2+margin+inside*u)*.5,(tile//2+margin+inside*w)*.5)

def packed_preview(m, use_vertex=False):
    m.use_nodes=True;nt=m.node_tree; p=nt.nodes.get('Principled BSDF')
    def image(name, color):
        o=nt.nodes.new('ShaderNodeTexImage');o.image=bpy.data.images.load(str(ASSETS/(name+'.webp')),check_existing=True)
        o.image.colorspace_settings.name=color
        if not o.image.packed_file:o.image.pack()
        return o
    existing=p.inputs['Base Color'].default_value[:]
    tint=nt.nodes.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=1
    tint.inputs[1].default_value=existing
    if use_vertex:
        color=nt.nodes.new('ShaderNodeVertexColor');color.layer_name='Surface'
        nt.links.new(color.outputs['Color'],tint.inputs[1])
    nt.links.new(image('metal-albedo','sRGB').outputs['Color'],tint.inputs[2])
    nt.links.new(tint.outputs['Color'],p.inputs['Base Color'])
    normal=nt.nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.60
    nt.links.new(image('metal-normal','Non-Color').outputs['Color'],normal.inputs['Color'])
    nt.links.new(normal.outputs['Normal'],p.inputs['Normal'])
    rgb=nt.nodes.new('ShaderNodeSeparateColor')
    nt.links.new(image('metal-orm','Non-Color').outputs['Color'],rgb.inputs['Color'])
    nt.links.new(rgb.outputs['Green'],p.inputs['Roughness']);nt.links.new(rgb.outputs['Blue'],p.inputs['Metallic'])
    return list(nt.nodes)
