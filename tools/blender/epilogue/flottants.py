# ./py flottants.py <zone> : groupes d'objets qui ne touchent rien (ni sol, ni mur, ni autre objet) à plus de JEU mètres
import sys,json,os,numpy as np,time
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import bpy
from mathutils.bvhtree import BVHTree
from doubles import retouches
JEU=.015
IDS=[]
def charge(nom,geo=False):
    if geo:   # modèle tel qu'il sera cuit
        import importlib;C=importlib.import_module('zones.'+nom);P,N,U,m,mt=C.geometrie();return P.astype('f8'),np.asarray(m).astype(int),mt
    z=np.load(f'cuit/{nom}.npz');mt=json.load(open(f'cuit/{nom}-mt.json'));z={k:z[k] for k in z.files}
    try: import importlib;z=retouches(importlib.import_module('zones.'+nom),z,mt)
    except ImportError: pass
    P=np.concatenate([z['Pp'],z['Pd'],z['Pa']]).astype('f8');m=np.concatenate([z['mp'],z['md'],z['ma']]).astype(int);return P,m,mt
def objets(P):
    _,v=np.unique(np.round(P.reshape(-1,3)/2e-4).astype(np.int64),axis=0,return_inverse=True);v=v.reshape(-1,3);n=v.max()+1
    g=coo_matrix((np.ones(len(v)*2),(np.r_[v[:,0],v[:,1]],np.r_[v[:,1],v[:,2]])),shape=(n,n));_,c=connected_components(g,directed=False);_,c=np.unique(c[v[:,0]],return_inverse=True);return c.reshape(-1)
AXES=(('bas',(0,-1,0)),('haut',(0,1,0)),('x-',(-1,0,0)),('x+',(1,0,0)),('z-',(0,0,-1)),('z+',(0,0,1)))
def appuis(P,t,arbre,dans,maxi=.6):
    """plus petit écart jusqu'à un autre objet, dans chaque direction"""
    q=np.concatenate([P[t].reshape(-1,3),P[t].mean(1)]);q=np.unique(np.round(q/1e-3),axis=0)*1e-3
    if len(q)>260: q=q[np.random.default_rng(2).choice(len(q),260,replace=False)]
    o={}
    for n,d in AXES:
        b=maxi;D=np.array(d,'f8')
        for p in q:
            a=p-D*1e-3;reste=b+1e-3
            for _ in range(6):
                h=arbre.ray_cast(a.tolist(),d,reste)
                if h[0] is None: break
                if not dans[h[2]]: b=min(b,max(0.,(np.array(h[0])-p)@D));break
                e=h[3]+1e-4;a=a+D*e;reste-=e
                if reste<=0: break
        if b<maxi: o[n]=round(b,3)
    return {k:float(v) for k,v in o.items()}
def main(nom,voisines=(),donnees=None):
    P,m,mt=donnees or charge(nom,bool(os.environ.get('GEO')));c=objets(P);n0=len(P);nc=c.max()+1
    for v in voisines:
        if not os.path.exists(f'cuit/{v}.npz'): continue
        Q,_,_=charge(v);lo,hi=P.min((0,1))-.3,P.max((0,1))+.3;Q=Q[((Q.max(1)>lo)&(Q.min(1)<hi)).all(1)];P=np.concatenate([P,Q]);c=np.r_[c,np.full(len(Q),nc)]   # les voisines comptent comme un appui
    nc=c.max()+1;arbre=BVHTree.FromPolygons(P.reshape(-1,3).tolist(),np.arange(len(P)*3).reshape(-1,3).tolist(),epsilon=0.)
    A=[];B=[];cl=c.tolist();aire=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)/2
    pts=np.concatenate([P[:n0].reshape(-1,3),P[:n0].mean(1)]);own=np.r_[np.repeat(c[:n0],3),c[:n0]]
    _,u=np.unique(np.c_[np.round(pts/2e-3),own].astype(np.int64),axis=0,return_index=True);taille=np.bincount(own[u],minlength=nc)
    if len(u)>260000: rg=np.random.default_rng(1);u=u[rg.random(len(u))<np.maximum(260000/len(u),np.minimum(1,60/taille[own[u]]))]
    for i in u.tolist():
        o=own[i];vus=set()
        for _,_,j,_ in arbre.find_nearest_range(pts[i].tolist(),JEU):
            k=cl[j]
            if k!=o and k not in vus: vus.add(k);A.append(o);B.append(k)
    def groupes(): _,g=connected_components(coo_matrix((np.ones(len(A)),(A,B)),shape=(nc,nc)),directed=False);return g
    g=groupes();S=np.bincount(g[c],aire);gros=S.argmax()
    # objets traversés sans sommet proche : on teste l'intersection des triangles restants
    for q in np.unique(g[c[:n0]]):
        if q==gros: continue
        t=np.flatnonzero(g[c]==q)
        if len(t)>4000: continue
        lo,hi=P[t].min((0,1))-JEU,P[t].max((0,1))+JEU;r=np.flatnonzero((g[c]!=q)&((P.max(1)>lo)&(P.min(1)<hi)).all(1))
        if not len(r): continue
        a=BVHTree.FromPolygons(P[t].reshape(-1,3).tolist(),np.arange(len(t)*3).reshape(-1,3).tolist(),epsilon=JEU);b=BVHTree.FromPolygons(P[r].reshape(-1,3).tolist(),np.arange(len(r)*3).reshape(-1,3).tolist(),epsilon=JEU)
        for i,j in a.overlap(b)[:400]: A.append(c[t[i]]);B.append(c[r[j]])
    g=groupes();L=[]
    for q in np.unique(g[c[:n0]]):
        t=np.flatnonzero(g[c]==q)
        if q==g[c[aire.argmax()]] or S[gros] and q==np.bincount(g[c],aire).argmax(): continue
        lo,hi=P[t].min((0,1)),P[t].max((0,1));dans=(g[c]==q);IDS.append(t);L.append((float(np.linalg.norm(hi-lo)),len(t),sorted({mt[k]['role'] for k in np.unique(m[t[t<n0]])}),lo.round(2).tolist(),hi.round(2).tolist(),appuis(P,t,arbre,dans),len(IDS)-1))
    return sorted(L,key=lambda x:-x[0])
def repose(P,m,mt,nom,voisines=(),tours=3):
    """pose les objets qui flottent de quelques centimètres : vers le bas d'abord, sinon contre le mur, sinon au plafond"""
    P=np.asarray(P,'f8').copy();m=np.asarray(m).astype(int);n=0
    for tour in range(tours):
        IDS.clear();L=main(nom,voisines,(P,m,mt));bouge=0
        for d,_,_,lo,hi,a,i in L:
            if d>6: continue
            t=IDS[i];t=t[t<len(P)];cotes=sorted((v,k) for k,v in a.items() if k[0] in 'xz' and v<=.10 and a.get(k[0]+('+' if k[1]=='-' else '-'),9)>.15)
            if a.get('bas',9)<=.125: P[t]+=np.array((0,-a['bas']-.001,0))
            elif cotes: v,k=cotes[0];q=np.zeros(3);q['xyz'.index(k[0])]=(v+.001)*(1 if k[1]=='+' else -1);P[t]+=q
            elif a.get('haut',9)<=.14: P[t]+=np.array((0,a['haut']+.001,0))
            else: continue
            bouge+=1
        n+=bouge
        if not bouge: break
    IDS.clear();reste=main(nom,voisines,(P,m,mt));print(nom,'repose :',n,'objets posés, reste',len(reste),'qui ne touchent rien')
    return P,reste
if __name__=='__main__':
    from emballe import VOISINES
    t=time.time()
    if os.environ.get('POSE'): P,m,mt=charge(sys.argv[1],True);P,L=repose(P,m,mt,sys.argv[1],VOISINES.get(sys.argv[1],()))
    else: L=main(sys.argv[1],VOISINES.get(sys.argv[1],()))
    print(sys.argv[1],len(L),'groupes flottants',round(time.time()-t,1),'s')
    for l in L[:int(sys.argv[2]) if len(sys.argv)>2 else 40]: print('  ',round(l[0],2),'m',l[1],'tri',l[2],l[3],l[4],l[5])
