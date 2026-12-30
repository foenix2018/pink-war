# étape 2 : nettoyage des faces cachées, réduction, normales du champ, dépliage en plans, atlas -> <h>-fin.npz
import bpy,sys,time,numpy as np,importlib
sys.path.insert(0,'.');from vol import *
nom=sys.argv[1];H=importlib.import_module(nom);D=np.load(nom+'-brut.npz');out={}
def reduit(v,q,n):
    me=bpy.data.meshes.new('m');me.from_pydata((v*.01).tolist(),[],q.tolist());o=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
    m=o.modifiers.new('d','DECIMATE');m.ratio=n/(2*len(q));m.use_symmetry=bool(abs(v[:,0].min()+v[:,0].max())<1);m.symmetry_axis='X';e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
    a=np.empty(len(e.vertices)*3,'f');e.vertices.foreach_get('co',a);t=np.empty(len(e.loop_triangles)*3,'i');e.loop_triangles.foreach_get('vertices',t);return a.reshape(-1,3)*100,t.reshape(-1,3)
def compact(v,t):
    u,i=np.unique(t,return_inverse=True);return v[u],i.reshape(-1,3)
for p,(garde,champ,cible) in H.FIN.items():
    t0=time.time();v,q=D[p+'_v'].astype(float),D[p+'_q'];c=v[q].mean(1);k=garde(*c.T)
    q=q[k];u,i=np.unique(q,return_inverse=True);v=v[u];q=i.reshape(-1,4);v,t=reduit(v,q,cible);v,t=compact(v,t)
    n=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);g=grad(champ,v[t].mean(1))
    # orientation : dehors = gradient du volume de la pièce
    if ((n*g).sum(1)>0).mean()<.5:t=t[:,::-1];n=-n
    N=np.zeros_like(v)
    for k_ in range(3):np.add.at(N,t[:,k_],n)
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);G=grad(champ,v);pl=(N*G).sum(1)>.8;N[pl]=G[pl]
    out[p+'_v']=v;out[p+'_t']=t;out[p+'_n']=N;print(p,len(v),len(t),round(time.time()-t0,1),flush=True)
np.savez(nom+'-red.npz',**out)
