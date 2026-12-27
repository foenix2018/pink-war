"""Reuses existing Blender-authored m07 courtyard floodlight meshes; no newly modeled parts.
Usage: blender -b --python tools/stand/extract-projector-head.py -- source.glb out.glb
The fixture is a single floodlight head, rotated at runtime; the mount is from the same
asset's upper mast and retains its actual bolt/collar geometry. Output in metres.
"""
import bpy,sys,math
from mathutils import Vector
src,out=sys.argv[sys.argv.index('--')+1:]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=src)
# Blender coordinates X,+Y=rear,+Z=up. Original fixture looks toward -Y.
objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
def mat(name,em=False):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes.get('Principled BSDF');c=m.node_tree.nodes.new('ShaderNodeVertexColor');c.layer_name='SourceFinish';m.node_tree.links.new(c.outputs['Color'],n.inputs['Base Color'])
 n.inputs['Roughness'].default_value=.55;n.inputs['Metallic'].default_value=.57
 if em: n.inputs['Emission Color'].default_value=(.24,.65,.85,1);n.inputs['Emission Strength'].default_value=.45
 return m
def collect(name,pred,center,scale,em=False):
 vertices=[];faces=[];colors=[]
 for o in objs:
  mesh=o.data;mesh.calc_loop_triangles()
  source=o.data.materials[0];c=list(source.diffuse_color)
  if source.use_nodes:
   sh=source.node_tree.nodes.get('Principled BSDF')
   if sh:c=list(sh.inputs['Base Color'].default_value)
  for tri in mesh.loop_triangles:
   points=[o.matrix_world@mesh.vertices[i].co for i in tri.vertices]
   if not pred(o.name,points):continue
   ix=len(vertices);vertices.extend([tuple((p-Vector(center))*scale) for p in points]);faces.append((ix,ix+1,ix+2));colors.extend([c]*3)
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(vertices,[],faces);mesh.update()
 col=mesh.color_attributes.new(name='SourceFinish',type='FLOAT_COLOR',domain='POINT');col.data.foreach_set('color',[v for c in colors for v in c])
 obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj);mesh.materials.append(mat(name,em));print(name,len(faces))
 return obj
lens=lambda n:n.startswith('Verre') or n.startswith('Optiques')
head=lambda pts:all(p.x>.16 and p.z>6.58 for p in pts)
# Original optical assembly has its bracket and individual lenses; source top mast is
# reused as a separate fixing, truncated at the authored crossbar, no synthetic primitive.
collect('Head',lambda n,p:head(p) and not lens(n),(.49,0,6.82),.82)
collect('Lens',lambda n,p:head(p) and lens(n),(.49,0,6.82),.82,True)
collect('Mount',lambda n,p:not lens(n) and all(abs(q.x)<.22 and q.z>6.15 for q in p),(0,0,6.71),.48)
for o in objs:bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_materials='EXPORT',export_yup=True)
