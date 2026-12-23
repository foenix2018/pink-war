import sys;sys.path.insert(0,'.')
from zones.commun import *
from zones import assemblage as A
import bpy
k=K();[A.plaque(k,lambda m:m,i*1.7-1.7,1,0,i) for i in range(3)];P,N,U,m,mt=k.fin();print(len(P))
bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('a');V=P.reshape(-1,3)[:,[0,2,1]]*[1,-1,1];me.from_pydata(V.tolist(),[],np.arange(len(V)).reshape(-1,3).tolist());me.validate()
for q in mt:
    M=bpy.data.materials.new('m');M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*[float(x) for x in q['c'][:3]],1);b.inputs['Metallic'].default_value=.4;b.inputs['Roughness'].default_value=.45;me.materials.append(M)
me.polygons.foreach_set('material_index',m.astype('i4'));o=bpy.data.objects.new('a',me);bpy.context.collection.objects.link(o)
for l,e in(((3,-4,5),500),((-4,-3,1),140),((0,3,3),160)):
    L=bpy.data.lights.new('l','AREA');L.energy=e;L.size=1.5;q=bpy.data.objects.new('l',L);q.location=l;q.rotation_euler=(Vector((0,0,1))-q.location).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(q)
c=bpy.data.cameras.new('c');q=bpy.data.objects.new('c',c);q.location=(1.6,-5.2,1.7);q.rotation_euler=(Vector((0,0,1))-q.location).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(q);S=bpy.context.scene;S.camera=q;c.lens=42
S.world=bpy.data.worlds.new('w');S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.device='CPU';S.render.resolution_x=960;S.render.resolution_y=440;S.render.filepath='piece.png';bpy.ops.render.render(write_still=True)
