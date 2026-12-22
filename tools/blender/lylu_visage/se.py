import bpy,json,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='speech.glb');o=next(x for x in bpy.context.scene.objects if x.type=='MESH' and x.data.materials);print(o.matrix_world,o.rotation_euler)
def b(n):
    i=[k for k,m in enumerate(o.data.materials) if m.name==n][0];v=sorted({v for p in o.data.polygons if p.material_index==i for v in p.vertices});return np.array([o.matrix_world@o.data.vertices[k].co for k in v])
e=b('Eyes');s=b('Skin');print('yeux',e.min(0),e.max(0),'peau',s.min(0),s.max(0));json.dump([*e.mean(0).tolist(),float(s[:,2].min())],open('speech-eyes.json','w'))
