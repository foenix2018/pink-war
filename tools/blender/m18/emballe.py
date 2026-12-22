# cuit/<nom>.* → dist/assets/m18/<nom>.bin.gz + <nom>-lm.webp + <nom>-env.webp
import sys,json,gzip,importlib,numpy as np,cv2,os
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
from PIL import Image
sys.path.insert(0,'.')
from prep import *
D='../../../dist/assets/m18/'
# pochoirs sombres repeints en clair quand leur mur est sombre
CLAIR={47:(206,200,184)}
def pochoir(i):
    m=Image.open(f"src/t{i}.png")
    if i in CLAIR: a=m.convert('RGBA').getchannel('A').point(lambda v:int(v*.86));m=Image.new('RGBA',m.size,CLAIR[i]+(0,));m.putalpha(a)
    return m
def env(nom,exp,K=8):
    import bpy;im=bpy.data.images.load(os.path.abspath(f'cuit/{nom}-env.exr'));im.colorspace_settings.name='Non-Color';w,h=im.size;a=np.empty(w*h*4,'f4');im.pixels.foreach_get(a);a=a.reshape(h,w,4)[::-1,:,:3]*exp
    Image.fromarray((np.clip(srgb(np.clip(a/K,0,1)),0,1)*255+.5).astype('u1')).save(D+nom+'-env.webp',quality=88,method=6);return K
def emballe(nom):
    C=importlib.import_module('zones.'+nom);mt=C.geometrie()[4];z=np.load(f'cuit/{nom}.npz');lm=np.load(f'cuit/{nom}-lm.npy').astype('f4');ok=lm.sum(2)>.004;med=float(np.median(lm[ok]));exp=C.__dict__.get('CIBLE',.3)/med;print('médiane',round(med,3),'×',round(exp,2));lm*=exp
    ok=lm.sum(2)>0;K=float(np.clip(np.percentile(lm[ok],99.5),1,7));S=lm.shape[0]
    Image.fromarray((np.clip(srgb(np.clip(lm/K,0,1)),0,1)*255+.5).astype('u1')[::-1]).save(D+nom+'-lm.webp',quality=90,method=6)
    Image.open(D+nom+'-lm.webp').resize((1024,1024),Image.LANCZOS).save(D+nom+'-lm-m.webp',quality=88,method=6)
    KE=env(nom,exp);allP=np.concatenate([z['Pp'].reshape(-1,3),z['Pd'].reshape(-1,3),z['Pa'].reshape(-1,3)]);lo=allP.min(0);ext=np.maximum(np.ptp(allP,axis=0),1e-3);buf=[];off=0;G=[]
    def put(a):
        nonlocal off
        b=a.tobytes();b+=b'\0'*(-len(b)%4);buf.append(b);o=off;off+=len(b);return o
    def groupe(P,N,U,L,c,info):
        """soude les sommets identiques"""
        n=len(P);f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);ax=np.abs(f).argmax(1).repeat(3);p=np.round((P.reshape(-1,3)-lo)/ext*65535).astype('u2');v=N.reshape(-1,3);v=v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9);q=np.round(v*127).astype('i1')
        cols=[p.astype('i8'),q.astype('i8'),ax[:,None],np.round(c.reshape(-1,3)*255).astype('i8')]
        if L is not None: l=np.round(np.clip(L.reshape(-1,2),0,1)*65535).astype('u2');cols.append(l.astype('i8'))
        if U is not None: u=U.reshape(-1,2).astype('f4');cols.append(np.round(u*4096).astype('i8'))
        _,fi,iv=np.unique(np.concatenate(cols,1),axis=0,return_index=True,return_inverse=True);o=dict(info,nv=len(fi),ni=n*3,p=put(p[fi]),n=put(q[fi]),a=put(ax[fi].astype('u1')),c=put(np.round(c.reshape(-1,3)[fi]*255).astype('u1')),i=put(iv.reshape(-1).astype('u4')))
        if L is not None:o['l']=put(l[fi])
        if U is not None:o['u']=put(u[fi])
        G.append(o)
    cle=lambda t:(t['role'],round(t['r']*8)/8,round(t['m']*4)/4)
    T=[cle(t) for t in mt];col=np.array([np.clip(t['c'],0,1) for t in mt],'f4');enc=lambda x:np.clip(srgb(x),0,1)
    for k in sorted(set(T)):
        ids=[i for i,t in enumerate(T) if t==k];s=np.isin(z['mp'],ids)
        if s.any(): groupe(z['Pp'][s],z['Np'][s],None,z['Lp'][s],enc(np.repeat(col[z['mp'][s]][:,None],3,1)),dict(t='plan',role=k[0],r=k[1],m=k[2]))
        s=np.isin(z['md'],ids)
        if s.any(): groupe(z['Pd'][s],z['Nd'][s],z['Ud'][s] if k[0]=='feuille' else None,None,enc(col[z['md'][s]][:,None]*np.clip(z['vd'][s]*exp/K,0,1)),dict(t='feuille' if k[0]=='feuille' else 'detail',role=k[0],r=k[1],m=k[2]))
    s=np.array([bool(t.get('em')) for t in mt])[z['ma']] if len(z['ma']) else np.zeros(0,bool)
    if s.any(): groupe(z['Pa'][s],z['Na'][s],None,None,enc(np.repeat(col[z['ma'][s]][:,None],3,1)),dict(t='lueur'))
    for i,t in enumerate(mt):
        s=z['ma']==i
        if s.any() and t.get('verre'): groupe(z['Pa'][s],z['Na'][s],None,None,enc(np.repeat(col[z['ma'][s]][:,None],3,1)),dict(t='verre',o=t.get('o',.2)))
        if s.any() and t.get('img') is not None: groupe(z['Pa'][s],z['Na'][s],z['Ua'][s],None,np.ones((s.sum(),3,3),'f4'),dict(t='image',img=t['img'],alpha=bool(META[t['src']]['mat']['t'] or META[t['src']]['mat'].get('at'))))
    h=json.dumps(dict(v=1,lo=lo.tolist(),ext=ext.tolist(),K=K,KE=KE,exp=exp,S=S,groups=G)).encode();h+=b' '*(-len(h)%4);raw=b'PW18'+np.uint32(len(h)).tobytes()+h+b''.join(buf)
    open(D+nom+'.bin.gz','wb').write(gzip.compress(raw,9));print(nom,'K',round(K,2),'groupes',len(G),'sommets',sum(g['nv'] for g in G),'tri',sum(g['ni'] for g in G)//3,{f:os.path.getsize(D+nom+f)//1024 for f in('.bin.gz','-lm.webp','-env.webp')},'brut',len(raw))
    for t in mt:
        if t.get('img') is not None: pochoir(t['img']).save(D+f"img-{t['img']}.webp",quality=88,method=6)
if __name__=='__main__': emballe(sys.argv[1])
