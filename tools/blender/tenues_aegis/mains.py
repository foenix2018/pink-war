import bpy,numpy as np,os,glob
R='/home/user/microsoft/microsoft-rocketbox/Assets/Avatars/Adults/'
for sx,bl,n in(('m','src-m','Male_Adult_09'),('f','src-g','Female_Adult_07')):
    bpy.ops.wm.open_mainfile(filepath=bl+'.blend');o=max((o for o in bpy.data.objects if o.type=='MESH'),key=lambda o:len(o.data.polygons));g={x.index:x.name for x in o.vertex_groups}
    me=o.data;n_=len(me.vertices);W=np.zeros((n_,len(g)),'f4')
    for v in me.vertices:
        for q in v.groups:W[v.index,q.group]=q.weight
    h=[i for i,x in g.items() if 'Hand' in x or 'Finger' in x];wh=W[:,h].sum(1);V=np.array([o.matrix_world@v.co for v in me.vertices]);N=np.array([o.matrix_world.to_3x3()@v.normal for v in me.vertices])
    uv=me.uv_layers[0].data;F=[];U=[]
    for p in me.polygons:
        if p.material_index==0 and wh[list(p.vertices)].min()>.12:F.append(list(p.vertices));U.append([list(uv[i].uv) for i in p.loop_indices])
    F=np.array(F);U=np.array(U);L=V[F].mean(1)[:,0]>0;print(sx,len(F),'G',U[L].reshape(-1,2).min(0).round(3),U[L].reshape(-1,2).max(0).round(3),'D',U[~L].reshape(-1,2).min(0).round(3),U[~L].reshape(-1,2).max(0).round(3))
    np.savez(f'main-{sx}.npz',V=V,N=N,F=F,U=U,W=W,gn=[g[i] for i in range(len(g))]);print(glob.glob(R+n+'/Textures/*body*'))
