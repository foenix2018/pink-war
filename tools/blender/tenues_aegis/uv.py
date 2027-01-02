import bpy,bmesh,sys,os,numpy as np
sys.path.insert(0,'.');from ajuste import *
V,F,W,gn,J=charge('m');P=np.load('fit-uni.npz')['P'];N=normales(P,F);n=len(V)
A=np.zeros((n,n),bool) if 0 else None
E=aretes(F);M=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();M=sp.diags(1/np.asarray(M.sum(1)).ravel())@M
Ns=N.copy()
for _ in range(8):Ns=.4*Ns+.6*(M@Ns)
bras=W[:,[i for i,g in enumerate(gn) if any(x in g for x in('UpperArm','UpArm','Forearm','ForeTwist','Hand'))]].sum(1)
bpy.ops.wm.read_factory_settings(use_empty=True);out={}
for part in('haut','bas'):
    zc=np.array([P[f,2].mean() for f in F]);keep=np.where(zc>.925 if part=='haut' else zc<1.13)[0];bc=np.array([bras[f].mean() for f in F]);xc=np.array([P[f,0].mean() for f in F]);ny=np.array([Ns[f,1].mean() for f in F]);nx=np.array([Ns[f,0].mean() for f in F])
    if part=='bas':keep=np.array([k for k in keep if bc[k]<.4])
    lab=np.where(bc>.5,np.where(xc>0,2,3),np.where(ny<0,0,1)) if part=='haut' else np.where(xc>0,0,1)
    CC=np.array([P[f].mean(0) for f in F]);AX=np.array([POSE['UpperArm'],POSE['Forearm'],POSE['Hand']]);h_=CC[:,2]
    ay=np.interp(-h_,-AX[:,2],AX[:,1]);ax=np.interp(-h_,-AX[:,2],AX[:,0])+np.clip(h_-1.428,0,1)*-.4
    sens=np.where(ny<0,0,1);
    if part=='haut':sens=np.where(bc>.5,np.where(CC[:,1]<ay,0,1),sens);nx=np.where(bc>.5,(np.abs(xc)-ax)*np.sign(xc),nx)
    _=0                     # avant / arrière pour la couture intérieure
    me=bpy.data.meshes.new(part);us=np.unique(np.concatenate([F[k] for k in keep]));mp={int(a):i for i,a in enumerate(us)};me.from_pydata(P[us].tolist(),[],[[mp[i] for i in F[k]] for k in keep])
    o=bpy.data.objects.new(part,me);bpy.context.collection.objects.link(o);b=bmesh.new();b.from_mesh(me);b.faces.ensure_lookup_table()
    for e in b.edges:
        if len(e.link_faces)==2:
            i,j=[keep[f.index] for f in e.link_faces];s=lab[i]!=lab[j]
            if not s and sens[i]!=sens[j]:
                if part=='haut' and lab[i]>1:s=(nx[i]+nx[j])*(1 if lab[i]==2 else -1)<0
                if part=='bas':s=(nx[i]+nx[j])*(1 if lab[i]==0 else -1)<0
            e.seam=bool(s)
    b.to_mesh(me);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    me.uv_layers.new(name='u');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=.004);bpy.ops.uv.minimize_stretch(iterations=40);bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    U=np.zeros((len(me.loops),2));me.uv_layers[0].data.foreach_get('uv',U.ravel());uv=[U[list(p.loop_indices)] for p in me.polygons]
    # îlots
    b=bmesh.new();b.from_mesh(me);b.faces.ensure_lookup_table();isl=-np.ones(len(b.faces),int);k=0
    for f in b.faces:
        if isl[f.index]>=0:continue
        st=[f];isl[f.index]=k
        while st:
            x=st.pop()
            for e in x.edges:
                if e.seam:continue
                for y in e.link_faces:
                    if isl[y.index]<0:isl[y.index]=k;st.append(y)
        k+=1
    print(part,len(keep),'îlots',[(i,int((isl==i).sum())) for i in range(k)])
    out[part]=dict(f=keep,uv=uv,isl=isl)
import pickle;pickle.dump(out,open('uv0.pkl','wb'))
