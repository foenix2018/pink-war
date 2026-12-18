"""Small static companion kit for Viaduc 07. All positions are in world metres.
Ground details are flush, no obstacles or new traversal are introduced."""
import bpy, math, sys, random
from array import array
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(741)
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bins={}
def plate(bucket, x,z,w,d,y0,y1,style, a=0, b=.021):
    """Flat plate with plan bevels and a small upper chamfer."""
    verts,faces,cols=bins.setdefault(bucket,([],[],[]))
    i=len(verts);c,s=math.cos(a),math.sin(a)
    flat=min(w,d)<.046
    for y,k in ([(y1,0)] if flat else [(y0,0),(y1-min(.005,(y1-y0)*.32),0),(y1,min(b*.36,.007))]):
        X=w*.5-k;Z=d*.5-k;q=min(b,X*.42,Z*.42)
        for u,v in [(-X+q,-Z),(X-q,-Z),(X,-Z+q),(X,Z-q),(X-q,Z),(-X+q,Z),(-X,Z-q),(-X,-Z+q)]:
            px,pz=x+u*c-v*s,z+u*s+v*c
            verts.append((px,-pz,y))
            k=.93+.125*rng.random()
            cols.append(tuple(ch*k for ch in style)+(1.,))
    if flat:
        faces.append([i+j for j in reversed(range(8))]);return
    faces.append([i+j for j in range(8)])
    for k in (0,8):
        for j in range(8):
            faces.append([i+k+j,i+k+j+8,i+k+(j+1)%8+8,i+k+(j+1)%8])
    faces.append([i+16+j for j in reversed(range(8))])

def bars(bucket,start,end,width,y0,y1,col):
    x,z=start;u,v=end
    plate(bucket,(x+u)/2,(z+v)/2,math.hypot(u-x,v-z),width,y0,y1,col,math.atan2(v-z,u-x),.014)

iron=(.118,.137,.157);charcoal=(.053,.066,.079);seam=(.031,.037,.046);zinc=(.192,.21,.23)
cement=(.12,.132,.146)
# 1. Covered utility channel in the shoulder, below the existing sidewalk.
plate('Rive',63.32,-95.31,16.56,.54,.008,.026,cement,b=.075)
for z in (-95.545,-95.075):
    plate('Métal',63.32,z,16.51,.045,.009,.038,iron,b=.019)
for i in range(19):
    x=55.47+i*.884
    plate('Métal',x,-95.31,.861,.409,.021,.036,iron if i%5==1 else charcoal,b=.027)
    if i%3==0:
        for zz in [-95.447,-95.174]:
            plate('Métal',x-.341,zz,.026,.031,.034,.039,zinc,b=.011)
            plate('Métal',x+.341,zz,.026,.031,.034,.039,zinc,b=.011)
        plate('Métal',x,-95.31,.132,.034,.034,.040,zinc,b=.012)
# 2. Short cover branches connect to the viable maintenance equipment, not to the walking strip.
bars('Métal',(62.96,-95.32),(62.96,-95.49),.116,.016,.045,iron)
plate('Métal',62.96,-95.47,.19,.16,.017,.041,charcoal,b=.022)
bars('Métal',(69.31,-95.32),(69.31,-95.09),.118,.016,.041,iron)
plate('Métal',69.31,-95.09,.18,.13,.017,.045,charcoal,b=.022)
# 3. Two slotted drains, alongside the duct ends (not on its electrical run).
for x in [55.21,71.57]:
    plate('Métal',x,-94.886,.52,.33,.012,.030,seam,b=.045)
    for dz in [-.136,.136]: plate('Métal',x,-94.886+dz,.47,.038,.023,.039,iron)
    for j in range(7):
        plate('Métal',x+.061*(j-3),-94.886,.028,.245,.023,.036,iron,b=.010)
# 4. Real looking expansion cover at the seam just beyond the existing moving gate.
plate('Rive',55.115,-87.315,.153,2.52,.012,.025,cement,b=.035)
plate('Métal',55.115,-87.315,.063,2.50,.018,.028,iron,b=.012)
for z in [-88.41,-87.87,-87.33,-86.79,-86.25]:
    plate('Métal',55.115,z,.038,.025,.024,.030,zinc,b=.009)

for name,(vs,fs,col) in bins.items():
    g=bpy.data.meshes.new(name)
    flat=[i for face in fs for i in face]
    g.vertices.add(len(vs));g.vertices.foreach_set('co',array('f',[v for p in vs for v in p]))
    g.loops.add(len(flat));g.loops.foreach_set('vertex_index',array('i',flat))
    starts=[];n=0
    for face in fs:starts.append(n);n+=len(face)
    g.polygons.add(len(fs));g.polygons.foreach_set('loop_start',array('i',starts));g.polygons.foreach_set('loop_total',array('i',map(len,fs)));g.update(calc_edges=True)
    colors=g.color_attributes.new(name='Nuances de surface',type='FLOAT_COLOR',domain='POINT')
    colors.data.foreach_set('color',array('f',[x for p in col for x in p]));g.color_attributes.active_color=colors
    uv=g.uv_layers.new(name='SurfaceUV')
    for loop in g.loops:
        x,y,z=vs[loop.vertex_index];uv.data[loop.index].uv=(x*2.6,-y*2.6+z)
    obj=bpy.data.objects.new('Viaduc07_'+name,g);bpy.context.scene.collection.objects.link(obj)
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    node=mat.node_tree.nodes.get('Principled BSDF');node.inputs['Metallic'].default_value=.55 if name=='Métal' else .0
    node.inputs['Roughness'].default_value=.61 if name=='Métal' else .87
    attr=mat.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name=colors.name
    mat.node_tree.links.new(attr.outputs['Color'],node.inputs['Base Color'])
    g.materials.append(mat);obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'viaduc-raccords.glb'),export_format='GLB',export_animations=False,use_selection=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Viaduc_07_Raccords.blend'),compress=True)
