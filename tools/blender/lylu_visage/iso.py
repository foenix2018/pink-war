import bpy,sys,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='../../../dist/assets/heroes/lylu-civil-v7.glb')
o=next(x for x in bpy.context.scene.objects if x.type=='MESH' and x.data.materials);me=o.data
for n in ('skin_young_asian_male','look_pkngno','eyes_brown','eyebrows_eyebrow001','skin_roughness','hair_short01'):
    im=bpy.data.images[n];im.file_format='PNG';im.save(filepath=f'tex-{n}.png');print(n,im.size[:],im.channels)
mw=o.matrix_world;co=np.array([mw@v.co for v in me.vertices])
print('scale',mw.to_scale(),mw.to_euler())
uv=me.uv_layers[0].data
for i in (0,2,3,4,5):
    ps=[p for p in me.polygons if p.material_index==i];vs=sorted({v for p in ps for v in p.vertices});c=co[vs]
    U=np.array([uv[l].uv[:] for p in ps for l in p.loop_indices]);print(me.materials[i].name,len(vs),c.min(0).round(3),c.max(0).round(3),'uv',U.min(0).round(3),U.max(0).round(3))
    print('  groupes',sorted({o.vertex_groups[g.group].name for v in vs for g in me.vertices[v].groups}))
m=me.materials[2];print([(n.type,n.name) for n in m.node_tree.nodes],m.blend_method,m.surface_render_method)
# composantes connexes de la peau (après fusion spatiale)
import collections
key={v:tuple(np.round(co[v],5)) for p in me.polygons if p.material_index==0 for v in p.vertices};par={}
def f(x):
    while par.setdefault(x,x)!=x:x=par[x]
    return x
for p in me.polygons:
    if p.material_index==0:
        a=[f(key[v]) for v in p.vertices]
        for b in a[1:]:par[f(b)]=f(a[0])
g=collections.defaultdict(list)
for k in list(par):g[f(k)].append(k)
for k,l in g.items():
    a=np.array(l);print('ilot',len(l),a.min(0).round(3),a.max(0).round(3))
