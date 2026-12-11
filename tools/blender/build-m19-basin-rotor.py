"""One radius-normalized, solid art rotor, reused for both basin turbines."""
import bpy
import gzip
import math
from pathlib import Path

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def material(name,col,metal,rough):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*col,1)
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    return m

steel=material('Aubes brossées',(.225,.285,.307),.74,.44)
iron=material('Moyeu graphite',(.089,.12,.13),.71,.56)
brass=material('Calages acier patiné',(.295,.19,.076),.58,.48)

def p3(r,a,d):
    return (r*math.cos(a),-d,r*math.sin(a))

root=bpy.data.objects.new('BasinRotor',None)
bpy.context.scene.collection.objects.link(root)
outline=[(.23,-.046,.044),(.37,.16,.065),(.61,.27,.055),(.82,.214,.018),
         (.846,.087,-.018),(.75,-.016,-.024),(.52,-.126,.027),(.34,-.13,.052)]
vertices=[]
faces=[]
for n in range(13):
    base=len(vertices);count=len(outline);angle=n*math.tau/13
    for side in (-1,1):
        for r,a,d in outline:vertices.append(p3(r,angle+a,d+side*.013))
    faces.append(tuple(base+k for k in range(count-1,-1,-1)))
    faces.append(tuple(base+count+k for k in range(count)))
    for k in range(count):
        j=(k+1)%count
        faces.append((base+k,base+j,base+j+count,base+k+count))
mesh=bpy.data.meshes.new('Aubes-vrillées')
mesh.from_pydata(vertices,[],faces);mesh.validate();mesh.update()
obj=bpy.data.objects.new('Aubes-vrillées',mesh);bpy.context.collection.objects.link(obj)
obj.parent=root;obj.data.materials.append(steel)
bpy.context.view_layer.objects.active=obj;obj.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
bev=obj.modifiers.new('Bords arrondis','BEVEL');bev.width=.006;bev.segments=1
bpy.ops.object.modifier_apply(modifier=bev.name)
bpy.ops.object.select_all(action='DESELECT')
parts={iron:[],brass:[],steel:[]}
def cylinder(name,r,depth,x,z,front,m,n):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=depth,location=(x,-front,z),rotation=(math.pi/2,0,0))
    o=bpy.context.object;o.name=name;o.data.materials.append(m);parts[m].append(o)
cylinder('Moyeu',.258,.112,0,0,.058,iron,24)
cylinder('Chapeau',.163,.052,0,0,.127,steel,20)
bpy.context.object.parent=root
for i in range(10):
    a=math.tau*i/10
    cylinder('Fixation',.016,.031,.216*math.cos(a),.216*math.sin(a),.124,brass,6)
for m,l in parts.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in l:o.select_set(True)
    bpy.context.view_layer.objects.active=l[0];bpy.ops.object.join()
    bpy.context.object.parent=root

out=Path(__file__).resolve().parents[2]/'dist'/'assets'/'m19bis'/'basin-rotor.glb'
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True,export_materials='EXPORT',export_texcoords=False)
Path(str(out)+'.gz').write_bytes(gzip.compress(out.read_bytes(),compresslevel=9,mtime=0))
print('ROTOR_GLB_BYTES',out.stat().st_size)
out.unlink()
