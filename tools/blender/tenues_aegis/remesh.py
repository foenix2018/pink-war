import bpy,bmesh,sys,os,numpy as np
from scipy.spatial import cKDTree
sx=sys.argv[-1];bpy.ops.wm.open_mainfile(filepath=f'src-{sx}.blend')
o=max((o for o in bpy.data.objects if o.type=='MESH'),key=lambda o:len(o.data.polygons));A=next(o for o in bpy.data.objects if o.type=='ARMATURE')
# poids
gn=[g.name for g in o.vertex_groups];V=np.array([o.matrix_world@v.co for v in o.data.vertices]);W=np.zeros((len(V),len(gn)),'f4')
for v in o.data.vertices:
    for g in v.groups:W[v.index,g.group]=g.weight
W/=W.sum(1,keepdims=True)+1e-9
mi=np.array([p.material_index for p in o.data.polygons])
J={b.name:list(A.matrix_world@b.head_local) for b in A.data.bones}
np.savez(f'poids-{sx}.npz',V=V,W=W,gn=gn,J=np.array(list(J.values())),Jn=list(J.keys()),F=np.array([list(p.vertices)[:3] for p in o.data.polygons]),mi=mi)
# volume : corps + tête, sans les cheveux transparents
d=o.copy();d.data=o.data.copy();bpy.context.collection.objects.link(d);d.modifiers.clear();d.vertex_groups.clear();d.parent=None;d.matrix_world=o.matrix_world
b=bmesh.new();b.from_mesh(d.data)
bmesh.ops.delete(b,geom=[f for f in b.faces if f.material_index==2],context='FACES')
print(sx,'bords',sum(e.is_boundary for e in b.edges))
if sx=='m':bmesh.ops.delete(b,geom=[f for f in b.faces if f.material_index==1 and f.calc_center_median().y>.078 and f.calc_center_median().z<1.66],context='FACES')
if sx=='f':
    def garde(bm,test):
        bmesh.ops.delete(bm,geom=[f for f in bm.faces if not test(f.calc_center_median())],context='FACES')
    garde(b,lambda c:c.z<1.19 and abs(c.x)<.24)
    with bpy.data.libraries.load(os.path.abspath('src-g.blend')) as(a_,t_):t_.objects=a_.objects
    G=max((x for x in t_.objects if x and x.type=='MESH'),key=lambda x:len(x.data.polygons));bpy.context.collection.objects.link(G);bpy.context.view_layer.update()
    b2=bmesh.new();b2.from_mesh(G.data);b2.transform(G.matrix_world);b2.transform(o.matrix_world.inverted())
    garde_=[f for f in b2.faces if f.material_index==2 or not(f.calc_center_median().z>1.165 or abs(f.calc_center_median().x)>.24) or (f.material_index==1 and f.calc_center_median().y>.085)]
    bmesh.ops.delete(b2,geom=garde_,context='FACES');tm=bpy.data.meshes.new('t');b2.to_mesh(tm);b.from_mesh(tm)
bmesh.ops.remove_doubles(b,verts=b.verts,dist=.0004)
bmesh.ops.holes_fill(b,edges=[e for e in b.edges if e.is_boundary],sides=400);b.to_mesh(d.data)
bpy.ops.object.select_all(action='DESELECT');d.select_set(True);bpy.context.view_layer.objects.active=d
m=d.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=.007;m.adaptivity=0
s=d.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=14
bpy.ops.object.modifier_apply(modifier='r');bpy.ops.object.modifier_apply(modifier='s')
b=bmesh.new();b.from_mesh(d.data)
b.verts.ensure_lookup_table()
# garder la plus grande composante
seen=set();best=[]
for v in b.verts:
    if v in seen:continue
    st=[v];c=[];seen.add(v)
    while st:
        x=st.pop();c.append(x)
        for e in x.link_edges:
            y=e.other_vert(x)
            if y not in seen:seen.add(y);st.append(y)
    if len(c)>len(best):best=c
best=set(best);bmesh.ops.delete(b,geom=[v for v in b.verts if v not in best],context='VERTS');b.to_mesh(d.data)
print(sx,'voxel',len(d.data.vertices))
v=np.array([x.co for x in d.data.vertices]);f=np.array([list(p.vertices) for p in d.data.polygons if len(p.vertices)==4])
np.savez(f'dense-{sx}.npz',V=v,F=f)
d.data.materials.clear();d.name='M';[bpy.data.objects.remove(x) for x in list(bpy.data.objects) if x is not d]
bpy.ops.object.shade_smooth();S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=12;S.render.resolution_x=1500;S.render.resolution_y=1000
e=d.copy();e.location.x=1.3;bpy.context.collection.objects.link(e);e.rotation_euler.z=-1.57;g=d.copy();g.location.x=2.4;bpy.context.collection.objects.link(g);g.rotation_euler.z=3.14159
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=.5
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=3;l.rotation_euler=(.9,0,-.7);S.collection.objects.link(l)
c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));c.data.type='ORTHO';c.data.ortho_scale=3.9;S.collection.objects.link(c);S.camera=c;c.location=(1.2,-5,.92);c.rotation_euler=(1.5708,0,0)
S.view_settings.view_transform='Standard';S.render.filepath=os.path.abspath(f'mq-{sx}.png');bpy.ops.render.render(write_still=True)
