# cuit/<nom>.* → dist/assets/m01/<nom>.bin.gz + <nom>-lm.webp + <nom>-env.webp
import os
import sys,json,gzip,importlib,numpy as np,cv2,os
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
from PIL import Image
sys.path.insert(0,'.')
from prep import *
from doubles import departage,retouches,ombres_retirees,ajouts
D=''+__import__('os').environ.get('SORTIE',os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../../dist/assets/m03-nuit')+'/')+''
# pochoirs sombres repeints en clair quand leur mur est sombre
CLAIR={47:(206,200,184)}
def trame(P,N,U,pas=.40):
    """caillebotis sans dépliage (coordonnées nulles) : projection à plat selon la face, à l'échelle réelle"""
    U=np.array(U,'f4');nul=(np.ptp(U,axis=1)<1e-6).all(axis=1);n=np.abs(N.reshape(len(P),-1,3)).mean(1);h=n[:,1]>=np.maximum(n[:,0],n[:,2]);x=P[...,0].copy();y=np.where(h[:,None],P[...,2],P[...,1]);c=(~h)&(n[:,0]>n[:,2]);x[c]=P[c][...,2]
    Q=np.stack([x,y],-1)/pas;Q-=np.floor(Q.min(axis=1,keepdims=True));U[nul]=Q[nul];return U

def pochoir(i):
    m=Image.open(f"map/{i}.png")
    if i in CLAIR: a=m.convert('RGBA').getchannel('A').point(lambda v:int(v*.86));m=Image.new('RGBA',m.size,CLAIR[i]+(0,));m.putalpha(a)
    return m
def ajouree(n):
    i=Image.open(f'img/{n}.png');return i.mode=='RGBA' and i.getchannel('A').getextrema()[0]<250
def env(nom,exp,K=8):
    import bpy;im=bpy.data.images.load(os.path.abspath(f'cuit/{nom}-env.exr'));im.colorspace_settings.name='Non-Color';w,h=im.size;a=np.empty(w*h*4,'f4');im.pixels.foreach_get(a);a=a.reshape(h,w,4)[::-1,:,:3]*exp
    Image.fromarray((np.clip(srgb(borne(a/K)),0,1)*255+.5).astype('u1')).save(D+nom+'-env.webp',quality=88,method=6);return K
def lisse(P,N,v,r):
    """bruit des sondes : moyenne entre sommets voisins de même orientation (les petits objets n'ont pas de débruiteur)"""
    from scipy.spatial import cKDTree
    f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);f/=np.maximum(np.linalg.norm(f,axis=1,keepdims=True),1e-12);n=np.where((np.abs(N).sum(2,keepdims=True)>.1),N,f[:,None]).reshape(-1,3);n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    k=np.concatenate([np.round(P.reshape(-1,3)/1e-3),np.round(n*8)],1).astype(np.int64);_,fi,iv=np.unique(k,axis=0,return_index=True,return_inverse=True);iv=iv.reshape(-1);X=P.reshape(-1,3)[fi];n=n[fi];c=np.bincount(iv)[:,None];a=np.stack([np.bincount(iv,v.reshape(-1,3)[:,q]) for q in range(3)],1)/c
    S=a.copy();W=np.ones((len(X),1))
    for i0 in range(0,1):
        q=cKDTree(X).query_pairs(r,output_type='ndarray');q=q[(n[q[:,0]]*n[q[:,1]]).sum(1)>.8];w=1-(np.linalg.norm(X[q[:,0]]-X[q[:,1]],axis=1)/r)**2
        for i,j in((0,1),(1,0)):
            for t in range(3): S[:,t]+=np.bincount(q[:,i],w*a[q[:,j],t],len(X))
            W[:,0]+=np.bincount(q[:,i],w,len(X))
    return (S/W)[iv].reshape(v.shape)
def borne(v):
    """écrête sans changer la teinte (sinon la lueur de la lave vire au jaune-vert)"""
    return np.clip(v/np.maximum(v.max(-1,keepdims=True),1.),0,1)
VOISINES={}
def chez(x,z,y=0.):
    """zone à laquelle appartient un point : mêmes seuils que planqueZoneAt dans dist/planque-decor.js"""
    if abs(x)<11.1 and z<11.9 and y>-1: return 'ouest' if x<-4.55 else 'est' if x>4.55 else 'centre'
    return 'centre'
def sans_doubles(nom,z,mt):
    if nom not in VOISINES: return z
    # une face qui regarde une troisième zone revient à celle des deux que l'on voit depuis cette zone
    cede=lambda moi,autre,proprio:(moi not in VOISINES[proprio] and autre in VOISINES[proprio]) or (moi in VOISINES[proprio])==(autre in VOISINES[proprio]) and moi>autre
    q=[]
    for v in VOISINES[nom]:
        if not os.path.exists(f'cuit/{v}.npz'): continue
        a=np.load(f'cuit/{v}.npz');q.append((v,retouches(importlib.import_module('zones.'+v),{k:a[k] for k in a.files},json.load(open(f'cuit/{v}-mt.json')))))
    return departage(nom,z,mt,chez,q,cede)
def emballe(nom):
    C=importlib.import_module('zones.'+nom);f=f'cuit/{nom}-mt.json';mt=json.load(open(f)) if os.path.exists(f) and os.path.getmtime(f)<os.path.getmtime(f'cuit/{nom}.npz') else C.geometrie()[4];z=np.load(f'cuit/{nom}.npz');vive='vv' in z.files;z=sans_doubles(nom,retouches(C,{k:z[k] for k in z.files},mt),mt);lm=ombres_retirees(C,z,np.load(f'cuit/{nom}-lm.npy').astype('f4'));z=ajouts(C,z,lm,mt);ok=lm.sum(2)>.004;med=float(np.median(lm[ok]));exp=C.EXPO if hasattr(C,'EXPO') else C.__dict__.get('CIBLE',.3)/med;print('médiane',round(med,3),'×',round(exp,2));lm*=exp
    lv=np.load(f'cuit/{nom}-lv.npy').astype('f4')*exp*C.__dict__.get('VIF',1.) if vive else None
    ok=lm.sum(2)>0;K=float(np.clip(np.percentile(lm[ok],99.5),1,7));S=lm.shape[0]
    Image.fromarray((np.clip(srgb(borne(lm/K)),0,1)*255+.5).astype('u1')[::-1]).save(D+nom+'-lm.webp',quality=90,method=6)
    Image.open(D+nom+'-lm.webp').resize((min(1024,S),)*2,Image.LANCZOS).save(D+nom+'-lm-m.webp',quality=88,method=6)
    KV=0.
    if vive:
        q=lv.sum(2)>0;KV=float(np.clip(max(np.percentile(lv[q],99.5),np.percentile(z['vv'],98.5)*exp*C.__dict__.get('VIF',1.)),.5,10));Image.fromarray((np.clip(srgb(borne(lv/KV)),0,1)*255+.5).astype('u1')[::-1]).resize((max(1024,S//2),)*2,Image.LANCZOS).save(D+nom+'-lv.webp',quality=86,method=6)
        Image.open(D+nom+'-lv.webp').resize((512,512),Image.LANCZOS).save(D+nom+'-lv-m.webp',quality=84,method=6)
    KE=env(nom,exp);allP=np.concatenate([z['Pp'].reshape(-1,3),z['Pd'].reshape(-1,3),z['Pa'].reshape(-1,3)]);lo=allP.min(0);ext=np.maximum(np.ptp(allP,axis=0),1e-3);buf=[];off=0;G=[]
    def put(a):
        nonlocal off
        b=a.tobytes();b+=b'\0'*(-len(b)%4);buf.append(b);o=off;off+=len(b);return o
    def groupe(P,N,U,L,c,info,c2=None):
        """soude les sommets identiques"""
        n=len(P);f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);ax=np.abs(f).argmax(1).repeat(3);p=np.round((P.reshape(-1,3)-lo)/ext*65535).astype('u2');v=N.reshape(-1,3);v=v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9);q=np.round(v*127).astype('i1')
        cols=[p.astype('i8'),q.astype('i8'),ax[:,None],np.round(c.reshape(-1,3)*255).astype('i8')]
        if c2 is not None: cols.append(np.round(c2.reshape(-1,3)*255).astype('i8'))
        if L is not None: l=np.round(np.clip(L.reshape(-1,2),0,1)*65535).astype('u2');cols.append(l.astype('i8'))
        if U is not None: u=U.reshape(-1,2).astype('f4');cols.append(np.round(u*4096).astype('i8'))
        _,fi,iv=np.unique(np.concatenate(cols,1),axis=0,return_index=True,return_inverse=True);o=dict(info,nv=len(fi),ni=n*3,p=put(p[fi]),n=put(q[fi]),a=put(ax[fi].astype('u1')),c=put(np.round(c.reshape(-1,3)[fi]*255).astype('u1')),i=put(iv.reshape(-1).astype('u4')))
        if L is not None:o['l']=put(l[fi])
        if U is not None:o['u']=put(u[fi])
        if c2 is not None:o['c2']=put(np.round(c2.reshape(-1,3)[fi]*255).astype('u1'))
        G.append(o)
    # feuilles : la lumière reçue par les voisines traverse le limbe (teinte jaune-vert), sinon une frondaison à contre-jour est noire
    fe=np.isin(z['md'],[i for i,t in enumerate(mt) if t['role'] in('feuille','lierre','fleur')])
    def teinte_plan(P,N,m):
        t=np.ones(P.shape,'f4')
        for q in C.__dict__.get('ROCHER',()):
            from zones.rocher import teinte_roche
            o=np.isin(m,[i for i,x in enumerate(mt) if x.get('n')==q])
            if o.any(): t[o]=teinte_roche(P[o],N[o],*C.__dict__.get('MER',(-33.,0.)))
        return t
    z=dict(z);vd=z['vd'].copy()
    if (~fe).any(): vd[~fe]=lisse(z['Pd'][~fe],z['Nd'][~fe],vd[~fe],.05 if hasattr(C,'EXPO') else .10)
    for q in C.__dict__.get('ROCHER',()):      # roche : pans, bancs, lichen, coulures, marée et algues
        from zones.rocher import teinte_roche
        o=np.isin(z['md'],[i for i,t in enumerate(mt) if t.get('n')==q])
        if o.any(): vd[o]=vd[o]*teinte_roche(z['Pd'][o],z['Nd'][o],*C.__dict__.get('MER',(-33.,0.)))
    z['vd']=vd
    x_=z['vd'].max(2,keepdims=True)*exp;z['vd']=z['vd']*np.where(x_>.7,(.7+(x_-.7)/(1+np.maximum(x_-.7,0)/.55))/np.maximum(x_,1e-6),1.)      # pièces collées à une lampe : surbrillance adoucie, pas brûlée
    if vive: z['vv']=lisse(z['Pd'],z['Nd'],z['vv']*C.__dict__.get('VIF',1.),.05)
    if fe.any():
        v=z['vd'][fe];c_=z['Pd'][fe].mean(1);moy=v.mean(1);vd=z['vd'].copy()
        def voisin(d):
            _,iv=np.unique(np.floor(c_/d).astype('i4'),axis=0,return_inverse=True);iv=iv.reshape(-1);k=np.bincount(iv);return np.stack([np.bincount(iv,moy[:,q])/k for q in range(3)],1)[iv]
        vd[fe]=.80*v+(.55*voisin(.8)+.75*voisin(3.2))[:,None]*np.array([1.02,.98,.70]);vd[fe]*=np.array([1.14,.90,1.12]);z=dict(z);z['vd']=vd
    cle=lambda t:(t['role'],round(t['r']*8)/8 if t['r']>.1 else .04,round(t['m']*4)/4,t.get('part',''))
    T=[cle(t) for t in mt];col=np.array([np.clip(t['c'],0,1) for t in mt],'f4');enc=lambda x:np.clip(srgb(x),0,1)
    for k in sorted(set(T)):
        ids=[i for i,t in enumerate(T) if t==k];s=np.isin(z['mp'],ids)
        if s.any(): groupe(z['Pp'][s],z['Np'][s],None,z['Lp'][s],enc(np.repeat(col[z['mp'][s]][:,None],3,1)*teinte_plan(z['Pp'][s],z['Np'][s],z['mp'][s])),dict(t='plan',role=k[0],r=k[1],m=k[2],**({'part':k[3]} if k[3] else {})))
        s=np.isin(z['md'],ids)
        if s.any(): groupe(z['Pd'][s],z['Nd'][s],trame(z['Pd'][s],z['Nd'][s],z['Ud'][s]) if k[0]=='caillebotis' else z['Ud'][s] if k[0] in('feuille','lierre','fleur') else None,None,enc(col[z['md'][s]][:,None]*borne(z['vd'][s]*exp/K)),dict(t='feuille' if k[0] in('feuille','lierre','fleur') else 'caillebotis' if k[0]=='caillebotis' else 'detail',role=k[0],r=k[1],m=k[2],**({'part':k[3]} if k[3] else {})),enc(col[z['md'][s]][:,None]*borne(z['vv'][s]*exp/KV)) if vive else None)
    lu=[(t.get('part',''),bool(t.get('vif'))) if t.get('em') and t['role']!='lave' else None for t in mt]
    for pt in sorted({x for x in lu if x is not None}):
        s=np.array([x==pt for x in lu])[z['ma']] if len(z['ma']) else np.zeros(0,bool)
        if s.any(): groupe(z['Pa'][s],z['Na'][s],None,None,enc(np.repeat(col[z['ma'][s]][:,None],3,1)),dict(t='lueur',**({'part':pt[0]} if pt[0] else {}),**({'vif':1} if pt[1] else {})))
    for i,t in enumerate(mt):
        s=z['ma']==i
        if s.any() and t['role']=='lave': groupe(z['Pa'][s],z['Na'][s],z['Ua'][s],None,enc(np.repeat(col[z['ma'][s]][:,None],3,1)),dict(t='lave',n=t['n'],**({} if t.get('vif') else {'fixe':1}),**({'part':t['part']} if t.get('part') else {})))
        if s.any() and t.get('verre'): groupe(z['Pa'][s],z['Na'][s],None,None,enc(np.repeat(col[z['ma'][s]][:,None],3,1)),dict(t='verre',o=t.get('o',.2),**({'part':t['part']} if t.get('part') else {}),**({'flaque':1} if t.get('flaque') else {})))
        if s.any() and t.get('img') is not None: groupe(z['Pa'][s],z['Na'][s],z['Ua'][s],None,np.ones((s.sum(),3,3),'f4'),dict(t='image',img=t['img'],alpha=bool(t.get('alpha')) or ajouree(t['img']),eclat=t.get('eclat',.34 if t['img'].startswith('s8-') and ajouree(t['img']) else 1.),**({'part':t['part']} if t.get('part') else {})))
    h=json.dumps(dict(v=1,lo=lo.tolist(),ext=ext.tolist(),K=K,KE=KE,exp=exp,S=S,**(dict(KV=KV) if vive else {}),mouille=C.__dict__.get('MOUILLE',0),groups=G)).encode();h+=b' '*(-len(h)%4);raw=b'PW18'+np.uint32(len(h)).tobytes()+h+b''.join(buf)
    open(D+nom+'.bin.gz','wb').write(gzip.compress(raw,9));print(nom,'K',round(K,2),'groupes',len(G),'sommets',sum(g['nv'] for g in G),'tri',sum(g['ni'] for g in G)//3,{f:os.path.getsize(D+nom+f)//1024 for f in('.bin.gz','-lm.webp','-env.webp')},'brut',len(raw))
    for t in mt:
        if t.get('img') is not None: Image.open(f"img/{t['img']}.png").save(D+f"img-{t['img']}.webp",quality=88,method=6)
if __name__=='__main__': emballe(sys.argv[1])
