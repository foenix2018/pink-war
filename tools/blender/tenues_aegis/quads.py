import bpy,bmesh,sys,os,numpy as np
sx=sys.argv[-1];D=np.load(f'dense-{sx}.npz');P=np.load(f'poids-{sx}.npz');J=dict(zip(P['Jn'],P['J']))
bpy.ops.wm.read_factory_settings(use_empty=True)
me=bpy.data.meshes.new('M');me.from_pydata(D['V'].tolist(),[],D['F'].tolist());o=bpy.data.objects.new('M',me);bpy.context.collection.objects.link(o)
b=bmesh.new();b.from_mesh(me)
def coupe(co,no):       # enlève le côté no
    g=b.verts[:]+b.edges[:]+b.faces[:];bmesh.ops.bisect_plane(b,geom=g,plane_co=co,plane_no=no,clear_outer=True,dist=1e-5)
coupe((0,0,0),(1,0,0))
n=J['Bip01 Neck'];TI=np.radians(20);coupe((0,0,n[2]+.045),(0,-np.sin(TI),np.cos(TI)))
coupe((0,0,.085),(0,0,-1))
h=J['Bip01 R Hand'];f=J['Bip01 R Forearm'];d=(h-f)/np.linalg.norm(h-f);g=[v for v in b.verts if v.co.x<-.3];gs=set(g);bmesh.ops.bisect_plane(b,geom=g+[e for e in b.edges if e.verts[0] in gs and e.verts[1] in gs]+[x for x in b.faces if all(v in gs for v in x.verts)],plane_co=tuple(h+d*.005),plane_no=tuple(d),clear_outer=True,dist=1e-5)
# restes isolés (queue de cheval)
b.verts.ensure_lookup_table();seen=set();best=[]
for v in b.verts:
    if v in seen:continue
    st=[v];c=[];seen.add(v)
    while st:
        x=st.pop();c.append(x)
        for e in x.link_edges:
            y=e.other_vert(x)
            if y not in seen:seen.add(y);st.append(y)
    if len(c)>len(best):best=c
best=set(best);bmesh.ops.delete(b,geom=[v for v in b.verts if v not in best],context='VERTS')
# miroir
g=b.verts[:]+b.edges[:]+b.faces[:];bmesh.ops.mirror(b,geom=g,merge_dist=.0015,axis='X');bmesh.ops.recalc_face_normals(b,faces=b.faces)
bmesh.ops.holes_fill(b,edges=[e for e in b.edges if e.is_boundary],sides=0);bmesh.ops.triangulate(b,faces=[f for f in b.faces if len(f.verts)>4])
print(sx,'bords avant voxel',sum(e.is_boundary for e in b.edges))
b.to_mesh(me);o.select_set(True);bpy.context.view_layer.objects.active=o
r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.0065;r.adaptivity=0;bpy.ops.object.modifier_apply(modifier='r')
s=o.modifiers.new('s','SMOOTH');s.iterations=12;s.factor=.5;bpy.ops.object.modifier_apply(modifier='s')
me=o.data;print(sx,'moitié doublée',len(me.vertices))
r=bpy.ops.object.quadriflow_remesh(mode='FACES',target_faces=4200,use_mesh_symmetry=True,use_preserve_boundary=False,smooth_normals=True,seed=3);print(r,len(o.data.polygons),{len(p.vertices) for p in o.data.polygons})
me=o.data;b=bmesh.new();b.from_mesh(me)
# bouchons retirés : anneaux ouverts au cou, poignets, chevilles
coupe((0,0,n[2]+.03),(0,-np.sin(TI),np.cos(TI)));coupe((0,0,.1),(0,0,-1))
for q in(1,-1):
    hh=h*[q,1,1];dd=d*[q,1,1]
    g=[v for v in b.verts if v.co.x*np.sign(hh[0])>.3];gs=set(g);ge=[e for e in b.edges if e.verts[0] in gs and e.verts[1] in gs];gf=[f for f in b.faces if all(v in gs for v in f.verts)]
    bmesh.ops.bisect_plane(b,geom=g+ge+gf,plane_co=tuple(hh-dd*.012),plane_no=tuple(dd),clear_outer=True,dist=1e-5)
bmesh.ops.triangulate(b,faces=[f for f in b.faces if len(f.verts)>4])
bmesh.ops.delete(b,geom=[v for v in b.verts if not v.link_faces],context='VERTS')
b.to_mesh(o.data)
v=np.array([x.co for x in o.data.vertices]);f=[list(p.vertices) for p in o.data.polygons];f=np.array([q if len(q)==4 else q+[-1]*(4-len(q)) for q in f]);np.savez(f'quad-{sx}.npz',V=v,F=f)
bb=bmesh.new();bb.from_mesh(o.data);print('bords',sum(e.is_boundary for e in bb.edges),'non-manifold',sum(not e.is_manifold and not e.is_boundary for e in bb.edges))
bpy.ops.object.shade_smooth();S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=16;S.render.resolution_x=1400;S.render.resolution_y=950
mt=bpy.data.materials.new('a');mt.use_nodes=True;nt=mt.node_tree;wf=nt.nodes.new('ShaderNodeWireframe');wf.use_pixel_size=True;wf.inputs[0].default_value=1.;mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(.7,.7,.7,1);mx.inputs[7].default_value=(.05,.1,.5,1);nt.links.new(wf.outputs[0],mx.inputs[0]);nt.links.new(mx.outputs[2],nt.nodes['Principled BSDF'].inputs[0]);o.data.materials.append(mt)
for x,a in((1.25,-1.57),(2.35,3.14159)):e=o.copy();e.location.x=x;e.rotation_euler.z=a;bpy.context.collection.objects.link(e)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=.8
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=3;l.rotation_euler=(.9,0,-.7);S.collection.objects.link(l)
c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));c.data.type='ORTHO';c.data.ortho_scale=3.5;S.collection.objects.link(c);S.camera=c;c.location=(1.15,-5,.82);c.rotation_euler=(1.5708,0,0)
S.view_settings.view_transform='Standard';S.render.filepath=os.path.abspath(f'mq-{sx}.png');bpy.ops.render.render(write_still=True)
