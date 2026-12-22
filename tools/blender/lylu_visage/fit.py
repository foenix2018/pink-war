import bpy,sys,math,subprocess,numpy as np
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rot
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
SRC,DST,IT=sys.argv[1],sys.argv[2],int(sys.argv[3]);SM=float(sys.argv[5]) if len(sys.argv)>5 else 1e-5;DEPTH=float(sys.argv[4]) if len(sys.argv)>4 else .6
PITCH=.28;OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
W,H=630,660;F=85/36*W
bpy.ops.wm.open_mainfile(filepath=SRC);sc=bpy.context.scene;O=bpy.data.objects
head=O['Tete'];parts=[O[n] for n in ('Tete','Eyes','Eyebrows','Eyelashes','Teeth','Tongue','Hair')]
def co(o,k=None):
    d=(o.data.shape_keys.key_blocks[k].data if k else o.data.vertices);a=np.empty(len(d)*3,'f');d.foreach_get('co',a);return a.reshape(-1,3).astype(float)
def put(o,D):
    for k in o.data.shape_keys.key_blocks: k.data.foreach_set('co',(co(o,k.name)+D).astype('f').ravel())
    o.data.vertices.foreach_set('co',co(o,'Basis').astype('f').ravel());o.data.update()
ref=np.load('ref-face.npy')*.5
for o in sc.objects:
    if o.type=='MESH': o.hide_render=o not in parts[:4]
    if o.type in('LIGHT','CAMERA'): o.hide_render=True
sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=True;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='Standard'
if 'w' not in bpy.data.worlds:
    w=bpy.data.worlds.new('w');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.57,.6,1);sc.world=w
    l=bpy.data.lights.new('fitl','SUN');l.energy=1.6;lo=bpy.data.objects.new('fitl',l);sc.collection.objects.link(lo);lo.rotation_euler=(math.radians(55),0,math.radians(25))
    c=bpy.data.cameras.new('fitc');c.lens=85;c.sensor_width=36;sc.collection.objects.link(bpy.data.objects.new('fitc',c))
cam=O['fitc'];O['fitl'].hide_render=False;sc.camera=cam
# caméra : x_cam = R (X - C0) + t ; repère caméra image (x droite, y bas, z avant)
C0=np.array([0,-.10,1.68]);B=np.array([[1,0,0],[0,0,-1],[0,1,0]],float)
def proj(p,X):
    Y=(Rot.from_rotvec(p[:3]).as_matrix()@B@(X-C0).T).T+p[3:];return np.c_[F*Y[:,0]/Y[:,2]+W/2,F*Y[:,1]/Y[:,2]+H/2],Y
def setcam(p):
    R=Rot.from_rotvec(p[:3]).as_matrix()@B;C=C0-R.T@p[3:]
    M=np.eye(4);M[:3,0]=R[0];M[:3,1]=-R[1];M[:3,2]=-R[2];M[:3,3]=C;cam.matrix_world=Matrix(M.tolist());return R,C
p=np.array(sc.get('fitp',[0.,0,0,0.02,-.02,1.15]))
if 'fitp' not in sc:   # 1re pose : rendu de face puis repères
    p[:3]=Rot.from_matrix(np.array([[.996,.084,-.01],[-.082,.984,.158],[.023,-.156,.987]])).as_rotvec()*np.array([1,1,1])
def shot(name):
    sc.render.filepath=name+'.png';bpy.context.view_layer.update();bpy.ops.render.render(write_still=True)
    subprocess.run(['../mpenv/bin/python','det.py',name+'.png'],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL);return np.load(name+'.npy')
for it in range(IT):
    for inner in range(2 if it else 4):
        R,C=setcam(p);M=shot('it')
        V=co(head,'Basis');bv=BVHTree.FromPolygons([Vector(v) for v in V],[q.vertices[:] for q in head.data.polygons])
        ctr=M[:468,:2].mean(0);S=np.full((468,3),np.nan)
        for i in range(468):
            for s in (0,.02,.05,.09):
                q=M[i,:2]*(1-s)+ctr*s;d=R.T@np.array([(q[0]-W/2)/F,(q[1]-H/2)/F,1.]);h=bv.ray_cast(Vector(C),Vector(d/np.linalg.norm(d)))
                if h[0]: S[i]=h[0];break
        ok=~np.isnan(S[:,0]);f=lambda q:np.r_[(proj(q,S[ok])[0]-ref[:468][ok,:2]).ravel(),(q[0]+PITCH)*4000]
        p0=pr=p.copy();r=least_squares(f,p,loss='soft_l1',f_scale=3);p=r.x
        if np.abs(p-p0).max()<.004:break
    e=np.linalg.norm(M[:468,:2]-ref[:468,:2],axis=1);print(it,'pose',p.round(3),'écart px moyen',e.mean().round(2),'max',e.max().round(1),flush=True)
    R,C=setcam(p);uv,Y=proj(p,S);d2=ref[:468,:2]-M[:468,:2]-(uv-proj(pr,S)[0])
    mz=M[:468,2]-np.nanmean(M[:468,2]);rz=ref[:468,2]-ref[:468,2].mean();dz=(rz-mz)*DEPTH*(1 if it==0 else .5)
    D=(np.c_[d2,dz]*(Y[:,2:3]/F))@R          # déplacement monde
    t=cKDTree(np.where(ok[:,None],S,9));j=t.query(np.where(ok[:,None],S*[-1,1,1],9))[1];D=np.where(ok[:,None],(D+D[j]*[-1,1,1])/2,0)
    D-=0;mid=np.nanmean(D,0);D[:,0]-=mid[0]
    anc=V[(V[:,2]<1.572)|(V[:,1]>-.005)][::6]
    wgt=np.ones(468);wgt[OVAL]=.45;D*=wgt[:,None]
    X=np.r_[S[ok],anc];DD=np.r_[D[ok],np.zeros_like(anc)]
    _,u=np.unique(X.round(4),axis=0,return_index=True)
    rb=RBFInterpolator(X[u],DD[u],kernel='thin_plate_spline',smoothing=SM,degree=1)
    print('   déplacement max mm',(np.linalg.norm(D,axis=1).max()*1000).round(1))
    for o in parts:
        x=co(o,'Basis');q=rb(x)*.85
        fade=np.clip((x[:,2]-1.555)/.03,0,1)*np.clip((.03-x[:,1])/.05,0,1);q*=fade[:,None]
        if o.name=='Eyes':
            for s in (x[:,0]>0,x[:,0]<=0):q[s]=q[s].mean(0)
        put(o,q)
sc['fitp']=list(p);R,C=setcam(p);M=shot('it');e=np.linalg.norm(M[:468,:2]-ref[:468,:2],axis=1);print('final',e.mean().round(2),e.max().round(1))
bpy.ops.wm.save_as_mainfile(filepath=DST)
