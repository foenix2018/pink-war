# Corps musclé de LYLU : t-shirt neuf drapé sur l'anatomie, cou / trapèzes, bras et pantalon ajustés. parts.blend -> parts9.blend
import bpy,bmesh,sys,math,numpy as np;sys.path.insert(0,'.')
from anatomie import *;from nets import nets
bpy.ops.wm.open_mainfile(filepath='parts.blend');O=bpy.data.objects;sc=bpy.context.scene
def act(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def co(o):
    a=np.empty(len(o.data.vertices)*3,'f');o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def put(o,a): o.data.vertices.foreach_set('co',np.asarray(a,'f').ravel());o.data.update()
def grad(f,p,e=.0015):
    g=np.stack([f(p+np.eye(3,dtype='f')[i]*e)-f(p-np.eye(3,dtype='f')[i]*e) for i in range(3)],1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-6)
def proj(f,p,n=4,off=0):
    p=p.astype('f').copy()
    for _ in range(n): p-=grad(f,p)*(f(p)-off)[:,None]*.95
    return p
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
for n in list(O.keys()):
    o=O[n]
    if o.type=='MESH': o.data.transform(o.matrix_world);o.matrix_world.identity()
# ---------- t-shirt
F,ax=champ(tissu,(-.44,-.26,.80),(.44,.24,1.64),.0115);v,q=nets(F,ax)
E=np.unique(np.sort(np.concatenate([q[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0)
def lisse(x,E,k=.5,n=1):
    for _ in range(n):
        s=np.zeros_like(x);c=np.zeros(len(x));np.add.at(s,E[:,0],x[E[:,1]]);np.add.at(s,E[:,1],x[E[:,0]]);np.add.at(c,E.ravel(),1);x=x+(s/np.maximum(c,1).reshape(-1,*[1]*(x.ndim-1))-x)*k
    return x
for _ in range(4): v=proj(tissu,lisse(v,E,.6,2),2)
U=(EL-SH)/np.linalg.norm(EL-SH);NECK=lambda p:np.sqrt((p[:,0]/.094)**2+((p[:,1]+.012)/.079)**2)
me=bpy.data.meshes.new('T-shirt');me.from_pydata(v.tolist(),[],q.tolist());bm=bmesh.new();bm.from_mesh(me)
def cut(pt,no):
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=pt,plane_no=no,clear_outer=True,dist=.0048)
HEM=.865;cut((0,0,HEM),(0,0,-1))
for s in(1,-1):
    pt=SH+(EL-SH)*MANCHE
    r=bmesh.ops.bisect_plane(bm,geom=[g for g in bm.verts[:]+bm.edges[:]+bm.faces[:] if all(x.co.x*s>.195 and x.co.z>1.08 for x in (g.verts if not isinstance(g,bmesh.types.BMVert) else [g]))],plane_co=(pt[0]*s,pt[1],pt[2]),plane_no=(U[0]*s,U[1],U[2]),clear_outer=True,dist=.0048)
bm.verts.ensure_lookup_table();P=np.array([x.co for x in bm.verts]);n=NECK(P);kill=[f for f in bm.faces if P[[x.index for x in f.verts]][:,2].min()>1.40 and NECK(np.array([x.co for x in f.verts])).mean()<1.24]
bm.verts.index_update();bmesh.ops.delete(bm,geom=kill,context='FACES')
comp=[];seen=set()
for x in bm.verts:
    if x in seen: continue
    st=[x];c=[];seen.add(x)
    while st:
        y=st.pop();c.append(y)
        for e in y.link_edges:
            z=e.other_vert(y)
            if z not in seen:seen.add(z);st.append(z)
    comp.append(c)
comp.sort(key=len);[bmesh.ops.delete(bm,geom=c,context='VERTS') for c in comp[:-1]]
def ellipse(c,k):
    c=np.array(c,'f').reshape(-1,3).copy()
    for _ in range(3): j=k/NECK(c);c[:,0]*=j;c[:,1]=(c[:,1]+.012)*j-.012;c=proj(tissu,c,1)
    return c
def poser(vs,C):
    for x,c in zip(vs,C): x.co=c
ring=[x for x in bm.verts if x.is_boundary and x.co.z>1.40];ix={x:i for i,x in enumerate(ring)};nb2=np.array([[ix[e.other_vert(x)] for e in x.link_edges if e.is_boundary][:2] for x in ring])
C=np.array([x.co for x in ring],'f')
for _ in range(12): C=C*.4+(C[nb2[:,0]]+C[nb2[:,1]])*.3
poser(ring,ellipse(C,1.24))
# ourlets : points régulièrement espacés, remis sur le tissu puis dans le plan de coupe
def regulier(sel,pt,no):
    r=[x for x in bm.verts if x.is_boundary and sel(x.co)];i={x:k for k,x in enumerate(r)};nb=np.array([[i[e.other_vert(x)] for e in x.link_edges if e.is_boundary][:2] for x in r]);C=np.array([x.co for x in r],'f');no=np.array(no,'f')
    for k in range(25):
        C=C*.4+(C[nb[:,0]]+C[nb[:,1]])*.3
        if k%4==0:C=proj(tissu,C,1)
        C=C-((C-pt)@no)[:,None]*no
    poser(r,C)
regulier(lambda c:c.z<HEM+.01,np.array([0,0,HEM],'f'),(0,0,1))
for s in(1,-1):
    regulier(lambda c:c.x*s>.2 and 1.1<c.z<1.45,(SH+(EL-SH)*MANCHE)*np.array([s,1,1],'f'),U*np.array([s,1,1],'f'))
bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.normal_update()
# plis de tissu : tirés depuis l'aisselle, cassés à la taille, tombants vers l'ourlet
def plis(p):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];s=np.sign(p[:,0]);d=np.zeros(len(p));bust=1-sm(.19,.23,x)
    dx,dz=x-.185,z-1.335;r=np.hypot(dx,dz);an=np.arctan2(dz,-dx);d+=.0034*np.sin(an*9+.8*s)*sm(.02,.05,r)*(1-sm(.09,.19,r))*bust
    d+=.0014*np.sin(62*(z+.42*x*s)+1.1*np.sin(9*x*s+3*np.sign(y)))*sm(.95,1.02,z)*(1-sm(1.12,1.22,z))*bust
    d+=.0034*np.sin(52*p[:,0]+7*z+1.7*np.sign(y))*(1-sm(.90,1.02,z))
    t=(np.stack([x,y,z],1)-SH)@U/np.linalg.norm(EL-SH);d+=.0022*np.sin(t*24+5*y*8)*sm(.18,.35,t)*(1-sm(.5,.6,t))*(1-bust)
    return d
bm.verts.ensure_lookup_table();P=np.array([x.co for x in bm.verts]);N=np.array([x.normal for x in bm.verts]);nk=NECK(P);D=plis(P)*sm(1.25,1.6,nk);P2=P+N*D[:,None]
for x,c in zip(bm.verts,P2): x.co=c
# col côtelé : quatre rangs réguliers entre l'encolure et le cou, légèrement plus épais
bm.normal_update();bd=[e for e in bm.edges if e.is_boundary and all(x.co.z>1.40 for x in e.verts)];n0=len(bm.faces)
vs=list({x for e in bd for x in e.verts});poser(vs,ellipse([x.co for x in vs],1.24))
for k,th in((1.225,.0030),(1.15,.0034),(1.08,.0034),(1.01,.0026)):
    r=bmesh.ops.extrude_edge_only(bm,edges=bd);nv=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)];bd=[g for g in r['geom'] if isinstance(g,bmesh.types.BMEdge) and all(v in nv for v in g.verts)]
    c=ellipse([x.co for x in nv],k);poser(nv,c+grad(tissu,c)*th)
    for f in {f for x in nv for f in x.link_faces}: f.material_index=1
bd=[e for e in bm.edges if e.is_boundary]
for depth,shr in((.0035,.0),(.0045,.016)):
    r=bmesh.ops.extrude_edge_only(bm,edges=bd);nv=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)];bd=[g for g in r['geom'] if isinstance(g,bmesh.types.BMEdge) and all(v in nv for v in g.verts)]
    G=grad(tissu,np.array([x.co for x in nv],'f'))
    for x,g in zip(nv,G):
        s=1 if x.co.x>0 else -1;c=x.co
        if c.z>1.40: c.x-=g[0]*depth*1.5;c.y-=g[1]*depth*1.5;c.z-=g[2]*depth*1.5+shr*.8
        elif c.z<HEM+.02: c.x-=g[0]*depth;c.y-=g[1]*depth;c.z+=shr
        else:
            a=np.array(SH*[s,1,1]);u=U*[s,1,1];w=np.array(c)-a;w=w-u*(w@u);w/=np.linalg.norm(w);x.co=np.array(c)-w*depth-u*shr
for f in bm.faces:
    f.smooth=True
bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();tee=O.new('T-shirt',me);sc.collection.objects.link(tee)
# le bord rentré du col garde la matière du col
old=O['Oversized tee'];orib=O['Tee rib'];me.materials.append(old.data.materials[0]);me.materials.append(orib.data.materials[0])
P=co(tee)
# UV : densité de l'ancien tissu, dépliage cylindrique (buste, manches)
def dens(o):
    uv=np.array([l.uv for l in o.data.uv_layers[0].data]);C=co(o);a=b=0
    for p in o.data.polygons:
        L=list(p.loop_indices)[:3];V3=C[list(p.vertices)[:3]];a+=abs(np.cross(np.append(uv[L[1]]-uv[L[0]],0),np.append(uv[L[2]]-uv[L[0]],0))[2]);b+=np.linalg.norm(np.cross(V3[1]-V3[0],V3[2]-V3[0]))
    return math.sqrt(a/b)
dt,dr=dens(old),dens(orib);print('densité',dt,dr);uvl=me.uv_layers.new(name='UVMap')
for p in me.polygons:
    V3=P[list(p.vertices)];c=V3.mean(0);s=1 if c[0]>0 else -1;t=((c*[s,1,1]-SH)@U)
    if p.material_index: a=np.arctan2(V3[:,0],-(V3[:,1]+.01));a=np.where(a-a[0]>3,a-2*np.pi,np.where(a-a[0]<-3,a+2*np.pi,a));uv=np.stack([a*.085,NECK(V3)*.085],1)*dr
    elif abs(c[0])>.205 and t>.03:
        W=V3*[s,1,1]-SH;al=W@U;B=base(SH,EL);a=np.arctan2(W@B[:,1],W@B[:,2]);a=np.where(a-a[0]>3,a-2*np.pi,np.where(a-a[0]<-3,a+2*np.pi,a));uv=np.stack([a*.068,al],1)*dt
    else: a=np.arctan2(V3[:,0]/.18,-(V3[:,1]-.0)/.12);a=np.where(a-a[0]>3,a-2*np.pi,np.where(a-a[0]<-3,a+2*np.pi,a));uv=np.stack([a*.155,V3[:,2]],1)*dt
    for l,w in zip(p.loop_indices,uv): uvl.data[l].uv=w
# poids : repris de l'ancien t-shirt, puis lissés sur le nouveau
for g in old.vertex_groups: tee.vertex_groups.new(name=g.name)
act(tee);old.select_set(True);bpy.context.view_layer.objects.active=old
bpy.ops.object.data_transfer(data_type='VGROUP_WEIGHTS',vert_mapping='POLYINTERP_NEAREST',layers_select_src='ALL',layers_select_dst='NAME',mix_mode='REPLACE')
def poids(o):
    W=np.zeros((len(o.data.vertices),len(o.vertex_groups)),'f')
    for x in o.data.vertices:
        for g in x.groups: W[x.index,g.group]=g.weight
    return W
def repose(o,W):
    k=np.argsort(-W,1)[:,:4];o.vertex_groups.clear();names=[g.name for g in ref];gs=[o.vertex_groups.new(name=n) for n in names]
    for i in range(len(W)):
        w=W[i,k[i]];w=w/max(w.sum(),1e-6)
        for j,x in zip(k[i],w):
            if x>.004: gs[j].add([i],float(x),'REPLACE')
ref=[type('g',(),{'name':g.name})() for g in old.vertex_groups]
E=np.array([e.vertices[:] for e in me.edges]);W=poids(tee);W/=np.maximum(W.sum(1,keepdims=True),1e-6);
# bas du t-shirt : mêmes os que le pantalon juste dessous, sinon l'un traverse l'autre quand le bassin bouge
from scipy.spatial import cKDTree
g=O['Cargo joggers'];Wg=np.zeros((len(g.data.vertices),len(ref)),'f');nom={x.name:i for i,x in enumerate(ref)}
for x in g.data.vertices:
    for y in x.groups:
        k=nom.get(g.vertex_groups[y.group].name)
        if k is not None: Wg[x.index,k]=y.weight
Wg/=np.maximum(Wg.sum(1,keepdims=True),1e-6);D,I=cKDTree(co(g)).query(P,k=6);iw=1/np.maximum(D,1e-3);iw/=iw.sum(1,keepdims=True);b=1-sm(.93,1.06,P[:,2]);W=W*(1-b)[:,None]+(Wg[I]*iw[...,None]).sum(1)*b[:,None]
W=lisse(W,E,.5,10);repose(tee,W)
bpy.data.objects.remove(old);bpy.data.objects.remove(orib)
# ---------- bras : peau subdivisée puis posée sur l'anatomie (la main reste celle du modèle)
arm=O['Avant-bras'];act(arm);arm.shape_key_clear();m=arm.modifiers.new('s','SUBSURF');m.levels=1;m.subdivision_type='CATMULL_CLARK';bpy.ops.object.modifier_apply(modifier='s')
p=co(arm);Q=np.abs(p*[1,0,0])+p*[0,1,1];L=np.linalg.norm(HA-EL);t=(Q-EL)@(HA-EL)/L/L
nb=lambda x:corps(x,('bras','avantbras'));w=1-sm(.62,.93,t);put(arm,p+(proj(nb,p,5)-p)*w[:,None])
# ---------- cou : raccord à l'anatomie et jupe de peau jusque sous le col
h=O['Tete'];keys=h.data.shape_keys.key_blocks;p=np.empty(len(h.data.vertices)*3,'f');keys[0].data.foreach_get('co',p);p=p.reshape(-1,3)
cc=lambda x:corps(x,('cou',));w=1-sm(1.515,1.600,p[:,2]);d=(proj(cc,p,5)-p)*w[:,None];nd=np.linalg.norm(d,axis=1);d*=(1-sm(.012,.026,nd))[:,None]
for k in keys:
    a=np.empty(len(p)*3,'f');k.data.foreach_get('co',a);k.data.foreach_set('co',(a.reshape(-1,3)+d).ravel())
put(h,p+d)
bm=bmesh.new();bm.from_mesh(h.data)
bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,-.070,1.530),plane_no=(0,.030,-.11),clear_outer=True,dist=.0008)
bd=[e for e in bm.edges if e.is_boundary and all(x.co.z<1.60 for x in e.verts)];print('bord du cou',len(bd));uv=bm.loops.layers.uv[0];uvv={}
for e in bd:
    for x in e.verts:
        for l in x.link_loops: uvv[x]=l[uv].uv.copy()
base0=list({x for e in bd for x in e.verts});ring={x:x for x in base0};shp=bm.verts.layers.shape.values();dl=bm.verts.layers.deform.verify();C=np.array([x.co for x in base0],'f')
for step in range(1,8):   # la peau descend le long du cou puis s'étale sur les trapèzes et les clavicules
    new={};n=grad(cc,C);t=np.array([[0,0,-1]],'f')+n*n[:,2:3];t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-3);C=proj(cc,(C+t*.0085).astype('f'),3);C=C-grad(tissu,C)*np.maximum(tissu(C)+.006+.006*sm(1.1,1.4,NECK(C)),0)[:,None]
    for x0,c in zip(base0,C):
        y=bm.verts.new(c)
        for s in shp:y[s]=y.co.copy()
        for g,wt in x0[dl].items():y[dl][g]=wt
        new[x0]=y
    for e in bd:
        a,b=e.verts;f=bm.faces.new((ring[a],ring[b],new[b],new[a]));f.smooth=True;f.material_index=e.link_faces[0].material_index
        for l,k in zip(f.loops,(a,b,b,a)): l[uv].uv=uvv[k]
    ring=new
bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(h.data);bm.free()
# peau sous le col : mêmes os que le tissu juste au-dessus
Pt=co(h);k=sm(.80,1.08,NECK(Pt))*(1-sm(1.56,1.60,Pt[:,2]));sel=np.where(k>0)[0];D,I=cKDTree(P).query(Pt[sel],k=4);iw=1/np.maximum(D,1e-3);iw/=iw.sum(1,keepdims=True);Wt=(W[I]*iw[...,None]).sum(1)
gi={g.name:g for g in h.vertex_groups}
for i,wt in zip(sel,Wt):
    old={h.vertex_groups[g.group].name:g.weight for g in h.data.vertices[i].groups};n=sum(old.values()) or 1;kk=float(k[i]);new={a:b/n*(1-kk) for a,b in old.items()}
    for j in np.argsort(-wt)[:4]: new[ref[j].name]=new.get(ref[j].name,0)+float(wt[j])*kk
    for a in old: gi[a].remove([int(i)])
    top=sorted(new.items(),key=lambda x:-x[1])[:4];n=sum(b for a,b in top)
    for a,b in top:
        if a not in gi: gi[a]=h.vertex_groups.new(name=a)
        gi[a].add([int(i)],b/n,'REPLACE')
# ---------- pantalon : cuisses et mollets remplis, ceinture cachée sous le t-shirt
g=O['Cargo joggers'];p=co(g);lj=lambda x:corps(x,('jambe',));dd=lj(p)-.010;p=p-grad(lj,p)*np.minimum(dd,0)[:,None]*sm(.13,.30,p[:,2])[:,None]
dt=tissu(p)+.010;k=sm(.62,HEM-.005,p[:,2]);p=p-grad(tissu,p)*(np.maximum(dt,0)*k)[:,None];put(g,p)
bm=bmesh.new();bm.from_mesh(g.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if min(x.co.z for x in f.verts)>.945],context='FACES');bm.to_mesh(g.data);bm.free()
print('t-shirt',len(tee.data.vertices),'pantalon/ourlet',np.abs(p[(p[:,2]<HEM)&(p[:,2]>HEM-.03)][:,0]).max())
bpy.ops.wm.save_as_mainfile(filepath='parts9.blend')
