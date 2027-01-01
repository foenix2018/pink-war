# zone.py <config> [densité S] [spp] : cuit une zone, écrit cuit/<nom>.npz + <nom>-lm.npy + <nom>-env.exr
import sys,importlib;sys.path.insert(0,'.')
from cuisson import *
nom=sys.argv[1];S=int(sys.argv[2]);spp=int(sys.argv[3]);C=importlib.import_module('zones.'+nom)
s=scene0();P,N,U,m,mt=C.geometrie()
if C.__dict__.get('POSE',1) and nom!='ville':
    from flottants import repose
    from emballe import VOISINES
    lb=~np.array([bool(t.get('fixe')) for t in mt])[m];P=P.copy();P[lb]=repose(P[lb],m[lb],mt,nom,VOISINES.get(nom,()))[0].astype(P.dtype)      # `fixe` : filets, laissés tels quels
open(f'cuit/{nom}-mt.json','w').write(__import__('json').dumps(mt,default=float))          # mt : liste de matières {role,c,r,m,em,verre,img}
log('triangles',len(P))
g=np.array([not(t.get('img') is not None or t.get('verre') or t.get('em')) for t in mt])[m]
# hors champ : jamais vu depuis la zone praticable
r,n,A=regions(P,m);vg=np.array([t['role'] in('feuille','lierre','fleur','ecorce') or t.get('n') in('herbe','brin','brin2','joint','tranche')+tuple(C.__dict__.get('GARDE',())) or bool(C.__dict__.get('TOUT',0)) for t in mt],bool)[m];vu=vg.copy();vu[~vg]=visible(P[~vg],n[~vg],C.observateurs(),np.array([t.get('img') is None and not t.get('verre') and t['role']!='caillebotis' for t in mt])[m][~vg],C.__dict__.get('KVU',4));vu|=rayons(P,n,C.observateurs(),np.array([t['role'] not in('feuille','caillebotis') and not t.get('verre') for t in mt])[m]);vr=np.bincount(r,vu)>0;k=vr[r];log('vus',k.sum(),'sur',len(P))
if C.__dict__.get('VOISINS',0):      # roche : une face vue garde ses voisines (sommets communs), sinon la paroi est percée d'éclats
    vu=np.asarray(vu).astype(bool)
    _q=np.round(np.asarray(P).reshape(-1,3)*2000).astype('i8');_u,_i=np.unique(_q,axis=0,return_inverse=True);_i=_i.reshape(-1,3);_r=np.array([t['role'] in C.VOISINS_ROLES for t in mt])[m];_a=int(vu.sum())
    for _ in range(C.VOISINS): _s=np.zeros(len(_u),bool);_s[_i[vu&_r].ravel()]=True;vu|=_r&_s[_i].any(1)
    vr=np.bincount(r,vu)>0;k=vr[r];log('voisines gardées',int(vu.sum())-_a,'soit',int(k.sum()))
cache=(P[~k&g],m[~k&g]);P,N,U,m,g=P[k],N[k],U[k],m[k],g[k];r,n,A=regions(P,m);R=np.bincount(r,A)
lo=np.full((len(R),3),1e9);hi=-lo
for q in range(3): np.minimum.at(lo,r,P[:,q]);np.maximum.at(hi,r,P[:,q])
D=np.linalg.norm(hi-lo,axis=1);G=np.bincount(r,g)>0;fe=np.array([t['role'] in('feuille','lierre','fleur') for t in mt]);loin=C.loin((lo+hi)/2) if hasattr(C,'loin') else np.zeros(len(R),bool);plis=np.array([t['role'] in('tissu','caillebotis') or t.get('detail') is not None for t in mt]);sel=G&(R>C.__dict__.get('PLAN',(.03,.7))[0])&(D>C.__dict__.get('PLAN',(.03,.7))[1])&~loin&(np.bincount(r,(fe|plis)[m])==0);F=cadres(P,r,n,A,sel);F=[(q,t,u*f,v*f,a0*f,b0*f,w*f,h*f) for (q,t,u,v,a0,b0,w,h),f in((x,C.DENS(P[x[1]].mean((0,1)))) for x in F)] if hasattr(C,'DENS') else F;d,W,H,fl,(X,Y)=atlas(F,S,C.__dict__.get('DMAX',90));log('plans',len(F),'m²',R[sel].sum().round(),'densité',round(d,1),'texels/m')
uv=np.zeros((len(P),3,2),'f4')
for i,(q,t,u,v,a0,b0,w,h) in enumerate(F):
    a=(P[t]@u-a0)*d+.5;b=(P[t]@v-b0)*d+.5
    if fl[i]: a,b=b,a
    uv[t,:,0]=(X[i]+a+1)/S;uv[t,:,1]=(Y[i]+b+1)/S
plan=sel[r]
# détails : arêtes ≤ 0,6 m, sondes par sommet
dt=np.where(~plan&g)[0];fl_=loin[r[dt]]|fe[m[dt]];a_=[x[dt[~fl_]] for x in(P,N,U,m)];b_=[x[dt[fl_]] for x in(P,N,U,m)];Pd,Nd,Ud,md=[np.concatenate(x) for x in zip(coupe(*a_,C.__dict__.get('COUPE',.9)),coupe(*b_,C.__dict__.get('COUPELOIN',6)))];nd=np.cross(Pd[:,1]-Pd[:,0],Pd[:,2]-Pd[:,0]);nd/=np.maximum(np.linalg.norm(nd,axis=1,keepdims=True),1e-12)
Nd=np.where((np.abs(Nd).sum(2,keepdims=True)>.1),Nd,nd[:,None]);Nd/=np.maximum(np.linalg.norm(Nd,axis=2,keepdims=True),1e-9)
key=np.concatenate([np.round(Pd.reshape(-1,3)/1e-3),np.round(Nd.reshape(-1,3)*12),md.repeat(3)[:,None]],1).astype(np.int64);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);nv=len(first)
cen=Pd.mean(1,keepdims=True)-Pd;L=np.linalg.norm(cen,axis=2,keepdims=True);pp=(Pd+cen*np.minimum(.25,.03/np.maximum(L,1e-6))+nd[:,None]*.006).reshape(-1,3)
cnt=np.bincount(inv,minlength=nv);po=np.stack([np.bincount(inv,pp[:,q],nv) for q in range(3)],1)/cnt[:,None];no=Nd.reshape(-1,3)[first];log('détails',len(Pd),'tri',nv,'sondes')
# scène Cycles
M=[mat(f'm{i}'+('f' if t['role'] in('feuille','lierre','fleur') else 'g' if t['role']=='caillebotis' else ''),np.clip(np.array(t['c']),.02,.85) if not t.get('verre') else (.85,.9,.93),em=t.get('em',0),verre=t.get('verre',0)) for i,t in enumerate(mt)]
for i in range(len(mt)):
    q=(m==i)&~plan
    if q.any() and mt[i].get('img') is None: maille(f'd{i}',P[q],M[i])
    q=cache[1]==i
    if q.any(): maille(f'h{i}',cache[0][q],M[i])
PP=P[plan];mp=m[plan];pl=maille('plans',PP,M[0],uv[plan]);ids=np.unique(mp)
for i in ids[ids!=0]: pl.data.materials.append(M[i])
slot={i:(0 if i==0 else 1+list(ids[ids!=0]).index(i)) for i in ids};pl.data.polygons.foreach_set('material_index',np.array([slot[i] for i in mp],'i4'))
if hasattr(C,'contexte'):
    P2,_,_,m2,mt2=C.contexte()
    for i,t in enumerate(mt2):
        q=m2==i
        if q.any() and t.get('img') is None: maille(f'c{i}',P2[q],mat(f'mc{i}',np.clip(np.array(t['c']),.02,.85) if not t.get('verre') else (.85,.9,.93),em=t.get('em',0),verre=t.get('verre',0)))
C.lumieres(globals())
# lumière vive (métal en fusion, réacteur) : cuite à part pour pouvoir trembler, s'éteindre ou s'allumer dans le jeu
VIF=[(x.node_tree.nodes['Emission'].inputs[1],bool(t.get('vif'))) for x,t in zip(M,mt) if t.get('em')]+[(ob_.data.materials[0].node_tree.nodes['Emission'].inputs[1],bool(mt2[int(ob_.name[1:].split('.')[0])].get('vif'))) for ob_ in list(bpy.data.objects) if ob_.name[0]=='c' and ob_.name[1:].split('.')[0].isdigit() and ob_.data.materials[0].node_tree.nodes.get('Emission')]
VAL=[a.default_value for a,_ in VIF];LAMPES=[(o,o.name.startswith('vif')) for o in bpy.data.objects if o.type=='LIGHT'];FOND=bpy.context.scene.world.node_tree.nodes['Background'].inputs[1];FV=FOND.default_value;vive=any(b for _,b in VIF) or any(b for _,b in LAMPES)
def eclaire(quoi):
    for (a,b),v in zip(VIF,VAL): a.default_value=v if quoi=='tout' or b==(quoi=='vif') else 0.
    for o,b in LAMPES: o.hide_render=not(quoi=='tout' or b==(quoi=='vif'))
    FOND.default_value=0. if quoi=='vif' else FV
if C.__dict__.get('PANO',1): panorama(C.CENTRE,f'cuit/{nom}-env.exr',512,64);log('panorama')
if __import__('os').environ.get('SEUL')=='pano': sys.exit()   # reflets seuls : CENTRE déplacé, le reste de la cuisson est gardé
eclaire('fixe');lm=debruite(bake(pl,S,spp));log('lightmap')
if vive: eclaire('vif');lv=debruite(bake(pl,S,spp));log('lightmap vive')
# sondes : petits carrés invisibles
Q=int(np.ceil(np.sqrt(nv)));QS=Q*3;t1=np.cross(no,np.where(np.abs(no[:,1:2])<.9,[[0,1,0]],[[1,0,0]]));t1/=np.linalg.norm(t1,axis=1,keepdims=True);t2=np.cross(no,t1);e=.002
c4=[po+e*(a*t1+b*t2) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))];tri=np.concatenate([np.stack([c4[0],c4[1],c4[2]],1),np.stack([c4[0],c4[2],c4[3]],1)]);ix=np.arange(nv)%Q;iy=np.arange(nv)//Q;o=np.stack([ix,iy],1)*3/QS;k3=3/QS
q4=[o+k3*np.array(c) for c in((0,0),(1,0),(1,1),(0,1))];tuv=np.concatenate([np.stack([q4[0],q4[1],q4[2]],1),np.stack([q4[0],q4[2],q4[3]],1)])
pb=maille('sondes',tri,mat('sonde',(.5,.5,.5)),tuv)
for a in('camera','diffuse','glossy','transmission','volume_scatter','shadow'): setattr(pb,'visible_'+a,False)
lis=lambda v:np.stack([v[iy*3+a,ix*3+b] for a in range(3) for b in range(3)]).mean(0);eclaire('fixe');v=lis(bake(pb,QS,spp*3)[...,:3])
if vive: eclaire('vif');vv=lis(bake(pb,QS,spp*3)[...,:3])
else: vv=None
log('sondes')
fs=C.__dict__.get('SALE',1.)
if fs:
    # matières qui ne se salissent pas : verre, eau, feuilles, toiles claires
    ms=salete(fs);pr=np.array([.35 if t['role'] in('metal','peint','carreau','terrazzo') else 0. if t['role'] in('feuille','lierre','fleur','eau','vitre','tissu') or t.get('n') in('papier','brin','brin2') else 1. for t in mt]);eclaire('fixe');k_=teinte(pl,S,ms);d_=np.where(k_>0,k_,1.);lm[...,:3]*=d_
    if vive: lv[...,:3]*=d_
    t_=lis(teinte(pb,QS,ms));vi=np.zeros(nv);np.maximum.at(vi,inv,pr[md].repeat(3));sl=1-(1-np.where(t_>0,t_,1.))*vi[:,None];v=v*sl;vv=vv*sl if vive else None;log('salissures')
np.savez(f'cuit/{nom}.npz',Pp=PP,Np=np.where((np.abs(N[plan]).sum(2,keepdims=True)>.1),N[plan],n[plan][:,None]),Up=U[plan],mp=mp,Lp=uv[plan],Pd=Pd,Nd=Nd,Ud=Ud,md=md,vd=v[inv].reshape(-1,3,3),**(dict(vv=vv[inv].reshape(-1,3,3)) if vive else {}),Pa=P[~g],Na=N[~g],Ua=U[~g],ma=m[~g]);np.save(f'cuit/{nom}-lm.npy',lm.astype('f2'));np.save(f'cuit/{nom}-lv.npy',lv.astype('f2')) if vive else None;log('fini',np.percentile(lm[lm.sum(2)>0],[5,50,95,99.5]).round(3),np.percentile(v,[5,50,95,99.5]).round(3))
