import bpy,sys,math,numpy as np,os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]);O=bpy.data.objects;head=O['Tete'];rng=np.random.default_rng(int(os.environ.get('SEED','5')))
V=np.array([v.co for v in head.data.vertices]);bv=BVHTree.FromPolygons([Vector(v) for v in V],[p.vertices[:] for p in head.data.polygons])
WH=np.array([.006,.004]);PART=.012;CEN=np.array([0,-.045,1.705])
AZ=[0,25,48,62,74,84,97,110,130,180];ZM=[1.764,1.762,1.752,1.728,1.690,1.690,1.712,1.692,1.640,1.604]
def az(p): return math.degrees(math.atan2(abs(p[0]),-(p[1]+.045)))
# racines : points tirés sur la peau, au-dessus de la ligne d'implantation
me=head.data;me.calc_loop_triangles();T=np.array([t.vertices[:] for t in me.loop_triangles]);ar=np.array([t.area for t in me.loop_triangles])
nrm=np.array([t.normal for t in me.loop_triangles]);cc=V[T].mean(1);ok=np.array([c[2]>np.interp(az(c),AZ,ZM) and abs(c[0])<.0835 and n@(c-CEN)>0 and not(abs(c[0])>.074 and c[2]<1.708 and -.045<c[1]<.012) for c,n in zip(cc,nrm)])
T,ar,nrm=T[ok],ar[ok],nrm[ok]
def sample(n,mind,filt=None):
    R=[];tries=0
    while len(R)<n and tries<n*60:
        tries+=1;i=rng.choice(len(T),p=ar/ar.sum());a,b=rng.random(2)
        if a+b>1:a,b=1-a,1-b
        v=V[T[i]];p=v[0]*(1-a-b)+v[1]*a+v[2]*b
        if filt and not filt(p):continue
        if all(np.linalg.norm(p-q[0])>mind for q in R):R.append((p,nrm[i]))
    return R
def norm(v): return v/max(np.linalg.norm(v),1e-9)
verts=[];faces=[];uvs=[];nors=[]
def guide(p,n,L,off,lift,seg=8):
    s=1 if p[0]>PART else -1;a=az(p);top=np.clip((p[2]-1.765)/.03,0,1);front=np.clip((-.02-p[1])/.05,0,1);back=np.clip((p[1]+.01)/.04,0,1)
    wy=WH[1] if p[1]>WH[1] else WH[1]+.75*(p[1]-WH[1])
    out=norm(np.array([p[0]-PART+rng.normal(0,.012),p[1]-wy+rng.normal(0,.010),0]))
    f_front=norm(np.array([s*.95,-.62,.05]));f_side=np.array([s*.10,.10,-1.]);f_back=norm(np.array([out[0]*.6,out[1]*.8,-.5]))
    fl=front*f_front+(1-front)*f_back;fl=norm(top*fl+(1-top)*((1-back)*f_side+back*np.array([s*.10,.16,-1.])))
    fl=norm(fl+rng.normal(0,.20,3));d=norm(n*lift+fl);x=p-n*.002;P=[x.copy()];N=[n];h=L/seg
    curl=rng.normal(0,.10,3);flip=rng.uniform(.0,.30)
    for i in range(seg):
        t=(i+1)/seg;d=norm(d+np.array([0,0,-1.])*(.30+.25*t)*(1 if top>.2 else .5)+curl*.6+rng.normal(0,.05,3));x=x+d*h
        q,qn,_,dist=bv.find_nearest(Vector(x));q=np.array(q);qn=norm(np.array(qn));sg=(x-q)@qn
        want=off*min(1,1.5*t+.25)*(1-.25*t);
        if sg<want: x=x+qn*(want-sg)*.9;d=norm(d-min(0,d@qn)*qn*.9)
        elif sg>off*1.5: d=norm(d-qn*.25)
        if t>.72: d=norm(d+qn*flip)
        P.append(x.copy());N.append(norm(.65*qn+.35*norm(x-CEN)))
    return np.array(P),np.array(N)
def card(P,N,w,kind,twist):
    k=len(P);b=len(verts);T_=np.gradient(P,axis=0);u0=kind*.25;prof=np.interp(np.linspace(0,1,k),[0,.25,.7,1],[.75,1,.85,.45])
    for i in range(k):
        t=norm(T_[i]);sd=norm(np.cross(t,N[i]));sd=norm(sd*math.cos(twist)+np.cross(t,sd)*math.sin(twist));up=np.cross(sd,t);up=up if up@N[i]>0 else -up
        for j,(a,bul) in enumerate(((-1,-.16),(0,.12),(1,-.16))):
            verts.append(P[i]+sd*a*w*.5*prof[i]+up*bul*w);uvs.append((u0+.008+.234*(a+1)/2,1-i/(k-1)*.985-.008));nors.append(norm(N[i]*.8+sd*a*.45))
    for i in range(k-1):
        for j in range(2):
            a=b+i*3+j;faces.append((a,a+1,a+4,a+3))
LAY=[(150,.0085,.008,.10,.035,.050,.021,0),(140,.0085,.018,.35,.055,.080,.020,1),(135,.0082,.029,.70,.072,.100,.018,2),(75,.010,.037,.95,.080,.112,.015,3)]
for li,(n,md,off,lift,l0,l1,w,kind) in enumerate(LAY):
    f=None if li<2 else (lambda p:p[2]>(1.735 if li==2 else 1.755))
    for p,nn in sample(n,md,f):
        a=az(p);side=np.clip((1.765-p[2])/.05,0,1);nape=np.clip((a-120)/40,0,1)*np.clip((1.70-p[2])/.05,0,1);fr=np.clip((-.09-p[1])/.03,0,1)*np.clip((p[2]-1.745)/.02,0,1)
        L=rng.uniform(l0,l1)*(1-.25*side)*(1-.35*nape)*(1+.38*fr);o_=off*rng.uniform(.8,1.2)*(1-.45*side)*(1-.45*nape)
        P,N=guide(p,nn,L,o_,lift*rng.uniform(.6,1.3)*(1-.6*side))
        # la frange s'arrête au ras des sourcils et n'entre pas dans les yeux
        for i in range(2,len(P)):
            if P[i][1]<-.095 and P[i][2]<1.700+max(0,(.042-abs(P[i][0]-.004))*.95): P=P[:i];N=N[:i];break
        if len(P)<4: continue
        card(P,N,w*rng.uniform(.8,1.2),kind if rng.random()<.7 else int(rng.integers(0,4)),rng.normal(0,.35))
# mèches courtes croisées au sommet : aucune trouée à l'épi
for p,nn in sample(46,.007,lambda p:p[2]>1.782):
    P,N=guide(p,nn,rng.uniform(.05,.07),rng.uniform(.018,.034),rng.uniform(.5,.9));card(P,N,.019,int(rng.integers(0,2)),rng.normal(0,.3))
# calotte pleine sous les mèches
b=len(verts);sel={};
for t in T:
    for v in t:
        if v not in sel:
            sel[v]=len(verts);nn=norm(V[v]-CEN);verts.append(V[v]+nn*.0035);uvs.append((.02+.2*((V[v][0]*9+V[v][1]*5)%1),.99-.10*((V[v][2]*40)%1)));nors.append(nn)
    faces.append(tuple(sel[v] for v in t))
old=O['Hair'];arm=next(o for o in O if o.type=='ARMATURE');mat=old.data.materials[0]
m=bpy.data.meshes.new('cheveux');m.from_pydata([Vector(v) for v in verts],[],faces);m.update();ul=m.uv_layers.new(name=head.data.uv_layers[0].name)
for l in m.loops: ul.data[l.index].uv=uvs[l.vertex_index]
m.polygons.foreach_set('use_smooth',[True]*len(m.polygons));m.normals_split_custom_set_from_vertices([Vector(n) for n in nors]);m.materials.append(mat)
bpy.data.objects.remove(old);o=bpy.data.objects.new('Hair',m);bpy.context.scene.collection.objects.link(o);o.parent=arm
g=o.vertex_groups.new(name='Head');g.add(range(len(verts)),1,'REPLACE');md_=o.modifiers.new('Armature','ARMATURE');md_.object=arm
im=bpy.data.images.load(os.path.abspath('hair2.png'));nt=mat.node_tree
for nd in nt.nodes:
    if nd.type=='TEX_IMAGE': nd.image=im;print('noeud',nd.name,[l.to_socket.name for o_ in nd.outputs for l in o_.links])
    if nd.type=='BSDF_PRINCIPLED': print('rug',nd.inputs['Roughness'].default_value,'couleur',nd.inputs['Base Color'].default_value[:])
print('cheveux sommets',len(verts),'triangles',sum(len(f)-2 for f in faces));bpy.ops.wm.save_as_mainfile(filepath=sys.argv[2])
