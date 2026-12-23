"""Faces confondues : deux surfaces dans le même plan, tournées du même côté, se disputent chaque point de l'image et scintillent.
Entre deux zones, celle qui regarde la face la garde. Dans une zone, la plus petite surface passe 5 mm devant l'autre."""
import numpy as np
AVANCE=.005;PROCHE=.0024
def retouches(C,z,mt):
    """corrections sans recuire, déclarées par la zone : RETIRE = [boîte] (objets entièrement dedans), BOUGE = [(boîte,(dx,dy,dz))],
    TOURNE = [(x, z, y0, y1, angle, demi-largeur, demi-profondeur)] : demi-tour sur place d'un siège posé à l'envers,
    BORNE = [(boîte, axe, valeur)] : les sommets de la boîte sont ramenés à cette cote (raccourcit une barre), TEINTE = {matière: couleur}"""
    z=dict(z)
    for k,m in(('Pp','mp'),('Pd','md'),('Pa','ma')):
        P=z[k].copy();ok=np.ones(len(P),bool);dedans=lambda B:((P>=np.array(B[:3]))&(P<=np.array(B[3:]))).all(2)
        for B in getattr(C,'RETIRE',()): ok&=~dedans(B).all(1)
        for B,d in getattr(C,'BOUGE',()): P[dedans(B).all(1)]+=np.array(d,P.dtype)
        for x,z_,y0,y1,ry,l,p in getattr(C,'TOURNE',()):
            c,s=np.cos(ry),np.sin(ry);dx,dz=P[...,0]-x,P[...,2]-z_;u,v=dx*c-dz*s,dx*s+dz*c;t=((np.abs(u)<=l)&(np.abs(v)<=p)&(P[...,1]>=y0)&(P[...,1]<=y1)).all(1)
            P[t,:,0]=2*x-P[t,:,0];P[t,:,2]=2*z_-P[t,:,2];N='N'+k[1];z[N]=z[N].copy();z[N][t]*=np.array([-1,1,-1],z[N].dtype);print('demi-tour',k,round(x,2),round(z_,2),int(t.sum()),'triangles') if t.any() else None
        for B,a,v in getattr(C,'BORNE',()): s=dedans(B);P[...,a][s]=v
        n=len(z[k]);z[k]=P[ok]
        for q in {'Pp':('Np','Up','Lp','mp'),'Pd':('Nd','Ud','vd','md','vv'),'Pa':('Na','Ua','ma')}[k]:
            if q in z and len(z[q])==n: z[q]=z[q][ok]
    for i,c in getattr(C,'TEINTE',{}).items():
        for t in mt:
            if t.get('n')==i: t['c']=c
    return z
def ombres_retirees(C,z,lm):
    """OMBRE = [(boîte, axe)] : l'ombre d'un objet déplacé reste dans la lumière cuite ; on la remplace, entre les deux bords de la boîte, par la lumière de part et d'autre"""
    S=lm.shape[0]
    for B,a in getattr(C,'OMBRE',()):
        lo,hi=np.array(B[:3]),np.array(B[3:]);src=lm.copy()
        for P,L in zip(z['Pp'].astype('f8'),z['Lp'].astype('f8')):
            if (P.max(0)<lo).any() or (P.min(0)>hi).any(): continue
            E=np.stack([P[1]-P[0],P[2]-P[0]]);F=np.stack([L[1]-L[0],L[2]-L[0]])*S
            if abs(np.linalg.det(F))<1e-6 or np.linalg.norm(np.cross(*E))<1e-6: continue
            inv=np.linalg.inv(F);dans=lambda p:L[0]*S+np.linalg.lstsq(E.T,p-P[0],rcond=None)[0]@F
            q=L*S;x0,y0=np.floor(q.min(0)).astype(int)-1;x1,y1=np.ceil(q.max(0)).astype(int)+1
            for y in range(max(y0,0),min(y1,S)):
                for x in range(max(x0,0),min(x1,S)):
                    b=(np.array([x+.5,y+.5])-L[0]*S)@inv
                    if b.min()<-.15 or b.sum()>1.15: continue
                    w=P[0]+b@E
                    if (w<lo-1e-6).any() or (w>hi+1e-6).any(): continue
                    t=(w[a]-lo[a])/(hi[a]-lo[a]);v=0
                    for bord,k in((lo[a],1-t),(hi[a],t)):
                        c=w.copy();c[a]=bord;u=dans(c)-.5;ux,uy=int(np.clip(round(u[0]),0,S-1)),int(np.clip(round(u[1]),0,S-1));v=v+src[uy,ux].astype('f8')*k
                    lm[y,x]=v
    return lm
def ajouts(C,z,lm,mt):
    """AJOUT = [(matière, (x0,y0,z0,x1,y1,z1))] : seuils et joints posés sans recuire ; chaque sommet prend la lumière cuite du sol le plus proche"""
    A=getattr(C,'AJOUT',())
    if not A: return z
    from scipy.spatial import cKDTree
    z=dict(z);S=lm.shape[0];nom={t['n']:i for i,t in enumerate(mt)};Pp=z['Pp'].astype('f8');f=np.cross(Pp[:,1]-Pp[:,0],Pp[:,2]-Pp[:,0]);sol=(f[:,1]>.98*np.linalg.norm(f,axis=1))&(np.linalg.norm(f,axis=1)>1e-6);Pp,Lp=Pp[sol],z['Lp'][sol].astype('f8')
    Pd=z['Pd'].astype('f8');g=np.cross(Pd[:,1]-Pd[:,0],Pd[:,2]-Pd[:,0]);dh=g[:,1]>.9*np.maximum(np.linalg.norm(g,axis=1),1e-12);PD,VD=Pd[dh].reshape(-1,3),z['vd'][dh].reshape(-1,3);out=[]
    for m,(x0,y0,z0,x1,y1,z1) in A:
        X=[PD[(PD[:,0]>x0-.8)&(PD[:,0]<x1+.8)&(PD[:,2]>z0-.8)&(PD[:,2]<z1+.8)&(np.abs(PD[:,1]-y1)<.3)]];V=[VD[(PD[:,0]>x0-.8)&(PD[:,0]<x1+.8)&(PD[:,2]>z0-.8)&(PD[:,2]<z1+.8)&(np.abs(PD[:,1]-y1)<.3)]]
        lo,hi=Pp.min(1),Pp.max(1)
        for t,l in zip(*[q[(hi[:,0]>x0-.8)&(lo[:,0]<x1+.8)&(hi[:,2]>z0-.8)&(lo[:,2]<z1+.8)&(np.abs(lo[:,1]-y1)<.3)] for q in(Pp,Lp)]):
            n=int(min(160,max(2,max(np.ptp(t[:,0]),np.ptp(t[:,2]))/.16)));u,v=np.meshgrid(np.linspace(.002,.996,n),np.linspace(.002,.996,n));k=u+v<.998;u,v=u[k][:,None],v[k][:,None];p=t[0]+(t[1]-t[0])*u+(t[2]-t[0])*v;q=(l[0]+(l[1]-l[0])*u+(l[2]-l[0])*v)*S
            k=(p[:,0]>x0-.8)&(p[:,0]<x1+.8)&(p[:,2]>z0-.8)&(p[:,2]<z1+.8)
            if k.any(): q=np.clip(q[k].astype(int),0,S-1);X.append(p[k]);V.append(lm[q[:,1],q[:,0]])
        X,V=np.concatenate(X),np.concatenate(V);assert len(X)>4,(m,x0,z0,'aucun sol voisin');arbre=cKDTree(X[:,[0,2]])
        xs=np.linspace(x0,x1,max(2,int(np.ceil((x1-x0)/.4))+1));zs=np.linspace(z0,z1,max(2,int(np.ceil((z1-z0)/.4))+1));T=[]
        for a,b in zip(xs,xs[1:]):
            for c,d in zip(zs,zs[1:]): T+=[[(a,y1,c),(a,y1,d),(b,y1,d)],[(a,y1,c),(b,y1,d),(b,y1,c)]]
            for c,s_ in((z0,-1),(z1,1)): q=[(a,y0,c),(b,y0,c),(b,y1,c),(a,y1,c)];q=q if s_>0 else q[::-1];T+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
        for c,d in zip(zs,zs[1:]):
            for a,s_ in((x0,-1),(x1,1)): q=[(a,y0,d),(a,y0,c),(a,y1,c),(a,y1,d)];q=q if s_>0 else q[::-1];T+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
        T=np.array(T,'f8');n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True);d,i=arbre.query(T.reshape(-1,3)[:,[0,2]],k=4);w=1/(d+.02);v=(V[i]*w[...,None]).sum(1)/w.sum(1)[:,None];v=v.reshape(-1,3,3)*np.where(n[:,1]>.5,1.,.6)[:,None,None]
        out.append((T,n,v,nom[m]));print('ajout',m,(x0,z0,x1,z1),len(T),'triangles, lumière',np.round(v.mean((0,1)),3).tolist())
    z['Pd']=np.concatenate([z['Pd']]+[o[0].astype('f4') for o in out]);z['Nd']=np.concatenate([z['Nd']]+[np.repeat(o[1][:,None],3,1).astype('f4') for o in out]);z['Ud']=np.concatenate([z['Ud']]+[np.zeros((len(o[0]),3,2),'f4') for o in out]);z['md']=np.concatenate([z['md']]+[np.full(len(o[0]),o[3]) for o in out]);z['vd']=np.concatenate([z['vd']]+[o[2] for o in out])
    return z
def _triangles(z):
    P=np.concatenate([z['Pp'].reshape(-1,3,3),z['Pd'].reshape(-1,3,3),z['Pa'].reshape(-1,3,3)]).astype('f8');jeu=np.r_[np.zeros(len(z['Pp']),int),np.ones(len(z['Pd']),int),np.full(len(z['Pa']),2)]
    m=np.concatenate([z['mp'],z['md'],z['ma']]).astype(int);f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);a=np.linalg.norm(f,axis=1);return P,jeu,m,f/np.maximum(a,1e-12)[:,None],a/2
def _points(t,a):
    """points intérieurs : centre, trois points vers les sommets, puis une trame pour les grandes faces"""
    c=t.mean(0);out=[c]+[c+(s-c)*.72 for s in t]
    if a>.5:
        n=min(9,int(np.sqrt(a)*2)+2)
        out+=[t[0]+(t[1]-t[0])*u+(t[2]-t[0])*v for u in np.linspace(.04,.92,n) for v in np.linspace(.04,.92,n) if u+v<.95]
    return out
def _face(p,n,loc):
    """le point le plus proche est-il en vis-à-vis (et non sur un triangle voisin, à côté) ?"""
    d=(loc[0]-p[0],loc[1]-p[1],loc[2]-p[2]);t=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];return d[0]*d[0]+d[1]*d[1]+d[2]*d[2]-t*t<4e-8
def departage(nom,z,mt,zone=None,voisines=(),cede=lambda nom,autre,proprio:nom>autre):
    """→ masque des triangles gardés, triangles avancés ; `zone(x,z)` : à qui appartient un point ; `voisines` : [(nom, npz)]"""
    from mathutils.bvhtree import BVHTree
    P,jeu,m,n,a=_triangles(z);T=[t.get('verre') is None and t['role'] not in('feuille','lierre','fleur') if 'verre' in t else t['role'] not in('feuille','lierre','fleur') for t in mt];mobile=np.array([bool(t.get('part')) for t in mt])
    ok=np.array(T)[m]&(a>2e-4)&~mobile[m];ids=np.flatnonzero(ok)
    axe=np.abs(n).argmax(1);plan=np.round((P.mean(1)*n).sum(1)/.0015).astype(int);sens=np.round(n*50).astype(int)
    cle=np.c_[m,plan,sens];_,g=np.unique(cle[ids],axis=0,return_inverse=True);g=g.reshape(-1);S=np.bincount(g,a[ids]);aire=np.zeros(len(P));aire[ids]=S[g]*np.array([1e-3 if t['role']=='image' else 1. for t in mt])[m[ids]];groupe=np.full(len(P),-1);groupe[ids]=g
    arbre=BVHTree.FromPolygons(P[ids].reshape(-1,3).tolist(),np.arange(len(ids)*3).reshape(-1,3).tolist(),epsilon=0.)
    avance=np.zeros(len(P),bool);garde=np.ones(len(P),bool);recouvre=0.
    for k,i in enumerate(ids):
        if a[i]<6e-4: continue
        for p in _points(P[i],a[i]):
            fait=False
            for loc,_,j,_ in arbre.find_nearest_range(p.tolist(),PROCHE):
                j=ids[j]
                if j==i or n[i]@n[j]<.999 or not _face(p,n[i],loc) or groupe[i]==groupe[j] and m[i]==m[j] and a[i]>=a[j]: continue
                # la surface la plus petite (un marquage, un joint, une frise) est celle qu'on veut voir ; une image passe toujours devant son support
                if (aire[i],a[i],i)<(aire[j],a[j],j): avance[i]=True;recouvre+=a[i];fait=True;break
            if fait: break
    # Un voisin direct du même objet avance avec lui : pas de marche au milieu d'une frise.
    if avance.any():
        c=np.unique(groupe[avance]);c=c[c>=0];pris=np.isin(groupe,c);part=np.bincount(groupe[pris],a[pris]*avance[pris],groupe.max()+1)/np.maximum(np.bincount(groupe[pris],a[pris],groupe.max()+1),1e-9);avance|=(groupe>=0)&(part[groupe]>.35)
    if __import__('os').environ.get('DETAIL'):
        q=np.flatnonzero(avance);L={}
        for i in q: k=(mt[m[i]]['role'],round(mt[m[i]].get('r',0),2),['plan','detail','lueur'][jeu[i]],tuple(sens[i]//10),round(float(P[i].mean(0)@n[i]),2));e=L.setdefault(k,[0,0.,P[i].min(0),P[i].max(0)]);e[0]+=1;e[1]+=a[i];e[2]=np.minimum(e[2],P[i].min(0));e[3]=np.maximum(e[3],P[i].max(0))
        for k,e in sorted(L.items(),key=lambda x:-x[1][1])[:int(__import__('os').environ['DETAIL'])]: print('  ',k[:3],'normale',k[3],'plan',k[4],'nb',e[0],'aire',round(e[1],2),'de',e[2].round(2).tolist(),'à',e[3].round(2).tolist())
    enleve=0.
    if zone:
        for autre,q in voisines:
            Q,_,mq,nq,aq=_triangles(q);s=aq>2e-4;Q,nq=Q[s],nq[s]
            lo,hi=P[ids].min((0,1))-.05,P[ids].max((0,1))+.05;s=((Q.max(1)>lo)&(Q.min(1)<hi)).all(1);Q,nq=Q[s],nq[s]
            if not len(Q): continue
            b=BVHTree.FromPolygons(Q.reshape(-1,3).tolist(),np.arange(len(Q)*3).reshape(-1,3).tolist(),epsilon=0.);lo,hi=Q.min((0,1))-.01,Q.max((0,1))+.01
            for i in ids[((P[ids].max(1)>lo)&(P[ids].min(1)<hi)).all(1)]:
                pts=_points(P[i],a[i]);touche=[any(n[i]@nq[j]>.999 and _face(p,n[i],loc) for loc,_,j,_ in b.find_nearest_range(p.tolist(),PROCHE)) for p in pts]
                if not any(touche): continue
                c=P[i].mean(0)+n[i]*.35;proprio=zone(c[0],c[2])
                if proprio==nom: continue
                if proprio!=autre and not cede(nom,autre,proprio): continue   # ni l'une ni l'autre : une seule des deux la garde
                if all(touche) or proprio==autre and np.mean(touche)>.5: garde[i]=False;enleve+=a[i]
                elif proprio==autre: avance[i]=False;P[i]-=n[i]*AVANCE   # recouvrement partiel : cette zone passe derrière
    P[avance]+=n[avance][:,None]*AVANCE
    print(nom,'faces confondues : avancées',int((avance&garde).sum()),f'({a[avance&garde].sum():.1f} m²), laissées à la zone voisine',int((~garde).sum()),f'({enleve:.1f} m²)')
    z=dict(z);o=0
    for j,(k,autres) in enumerate((('Pp',('Np','Up','Lp','mp')),('Pd',('Nd','Ud','vd','md','vv')),('Pa',('Na','Ua','ma')))):
        l=len(z[k]);s=slice(o,o+l);o+=l;kp=garde[s];z[k]=P[s].astype('f4').reshape(z[k].shape)[kp]
        for q in autres:
            if q in z and len(z[q])==l: z[q]=z[q][kp]
    return z
