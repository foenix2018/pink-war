"""Cou et épaules des corps civils (24 décembre 2026) : retouche des GLB, sans Blender.

python3 -I cou_epaules.py lylu|ghju source.glb sortie.glb

LYLU : tête relevée, trapèzes et col abaissés (menton → fourchette du sternum ≈ 10 cm pour 1,84 m).
GHJU : manche de la veste à profil continu (elle gardait la bosse de la manche du t-shirt), t-shirt retiré sous la veste.
Un seul champ de déplacement par héros pour la peau et les tissus : les couches ne peuvent pas se croiser.
Squelette, poids, expressions et animations inchangés, sauf la position de repos de la tête de LYLU.
"""
import json,struct,sys,numpy as np
CT={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
qui,src,out=sys.argv[1:4];d=open(src,'rb').read();n=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+n]);B=bytearray(d[28+n:])
def vue(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];assert not v.get('byteStride');c=NC[a['type']]
    return np.frombuffer(B,CT[a['componentType']],a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)   # vue modifiable du fichier
S=J['skins'][0];IB=vue(S['inverseBindMatrices']).reshape(-1,4,4);nom=[J['nodes'][j]['name'] for j in S['joints']];rep={k:np.linalg.inv(m.T) for k,m in zip(nom,IB)};at={k:m[:3,3] for k,m in rep.items()}
prim=J['meshes'][0]['primitives'];A=prim[0]['attributes'];mats=[m['name'] for m in J['materials']];P=vue(A['POSITION']);N=vue(A['NORMAL']);W=vue(A['WEIGHTS_0']).astype(float);K=vue(A['JOINTS_0']).astype(int)
P0=P.astype(np.float64).copy();D=np.zeros_like(P0);x,y,z=P0.T;ax=abs(x)
lisse=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1));cloche=lambda a,p,q,b,v:lisse(a,p,v)*(1-lisse(q,b,v))
def descend(r):
    par={c:i for i,m in enumerate(J['nodes']) for c in m.get('children',[])};i0=[m.get('name') for m in J['nodes']].index(r);o=set()
    for k,j in enumerate(S['joints']):
        i=j
        while i is not None and i!=i0: i=par.get(i)
        if i==i0: o.add(k)
    return o
part=lambda ids:np.where(np.isin(K,list(ids)),W,0).sum(1)
def sommets(*ms): return np.unique(np.concatenate([vue(q['indices']).ravel() for q in prim if mats[q['material']] in ms]))
if qui=='lylu':
    haut=.018;tete=descend('Head');w=part(tete);D[:,1]+=haut*w
    masque=np.zeros(len(P0));masque[sommets('Skin','Oversized tee','Tee rib')]=1
    # trapèzes : descendent sous la mâchoire et sur l'épaule ; la nuque suit de moitié, l'avant du col ne bouge pas
    cote=cloche(.028,.072,.150,.245,ax);nuque=.92*(1-lisse(.03,.09,ax))*(1-lisse(-.045,.0,z));v=lisse(1.435,1.525,y)*(1-lisse(1.570,1.640,y))
    D[:,1]-=.024*np.maximum(cote,nuque)*v*(1-w)*masque
    # dessous du menton : la peau pendait entre la mâchoire et la gorge
    peau=np.zeros(len(P0));peau[sommets('Skin')]=1;s=cloche(1.540,1.562,1.578,1.600,y)*lisse(.050,.095,z)*(1-lisse(.140,.156,z))*(1-lisse(.045,.075,ax))*peau;D[:,1]+=.009*s;D[:,2]-=.006*s
    i=[m.get('name') for m in J['nodes']].index('Head');par=[k for k,m in enumerate(J['nodes']) if i in m.get('children',[])][0];R=rep[J['nodes'][par]['name']][:3,:3]
    J['nodes'][i]['translation']=[float(v) for v in np.array(J['nodes'][i]['translation'])+np.linalg.inv(R)@np.array([0,haut,0])]
    T=np.eye(4);T[1,3]=-haut
    for k in tete: IB[k]=(IB[k].T@T).T
else:
    # la coque de la veste suivait l'ourlet de la manche du t-shirt : lissage de Taubin des manches et des épaules, repris par les liserés
    fj=np.concatenate([vue(q['indices']).reshape(-1,3) for q in prim if mats[q['material']]=='Track jacket']).astype(int);ij=np.unique(fj);_,rep1,so=np.unique(np.round(P0[ij]*2e4).astype(int),axis=0,return_index=True,return_inverse=True);so=so.ravel();g2=np.zeros(len(P0),int);g2[ij]=so;ff=g2[fj]
    ar=np.unique(np.sort(np.concatenate([ff[:,[0,1]],ff[:,[1,2]],ff[:,[2,0]]]),axis=1),axis=0);ar=ar[ar[:,0]!=ar[:,1]];V0=P0[ij][rep1];V=V0.copy();deg=np.bincount(ar.ravel(),minlength=len(V)).clip(1)[:,None]
    cnt=np.unique(np.sort(np.concatenate([ff[:,[0,1]],ff[:,[1,2]],ff[:,[2,0]]]),axis=1),axis=0,return_counts=True);bord=np.zeros(len(V),bool);bord[cnt[0][cnt[1]==1].ravel()]=True
    wb=part([nom.index(c+k) for c in('Left','Right') for k in('Arm','Shoulder','ForeArm')])[ij][rep1];mk=lisse(.25,.70,wb)
    # l'emmanchure (bord libre de la manche, posé sur l'empiècement) reste en place
    for c in('Left','Right'): e=at[c+'ForeArm']-at[c+'Arm'];mk*=1-(1-lisse(.0,.17,((V0-at[c+'Arm'])@e)/(e@e)))*(np.sign(V0[:,0])==np.sign(e[0]))
    for c in('Left','Right'): e=at[c+'Hand']-at[c+'ForeArm'];mk*=1-lisse(.30,.60,((V0-at[c+'ForeArm'])@e)/(e@e))*(np.sign(V0[:,0])==np.sign(e[0]))
    mk[bord]=0
    for it in range(120):
        for k in(.55,-.565):
            M=np.zeros_like(V);np.add.at(M,ar[:,0],V[ar[:,1]]);np.add.at(M,ar[:,1],V[ar[:,0]]);V+=k*(M/deg-V)*mk[:,None]
    dj=V-V0;lg=np.linalg.norm(dj,axis=1);dj*=np.minimum(1,.016/np.maximum(lg,1e-9))[:,None];V=V0+dj;D[ij]=dj[so]
    # liserés, logo, col : reposés sur la surface lissée (triangle le plus proche, même hauteur au-dessus du tissu)
    autres=np.setdiff1d(sommets('Cotton tee','PW pink','PW white','Jacket rib'),ij);T0=V0[ff];T1=V[ff];cg=T0.mean(1);nf=lambda t:(lambda c:c/np.maximum(np.linalg.norm(c,axis=1),1e-12)[:,None])(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]));n0,n1=nf(T0),nf(T1)
    for v in autres:
        c=np.argpartition(((cg-P0[v])**2).sum(1),40)[:40];a,b,e=T0[c,0],T0[c,1],T0[c,2];ab,ac,ap=b-a,e-a,P0[v]-a;d11,d12,d22=(ab*ab).sum(1),(ab*ac).sum(1),(ac*ac).sum(1);p1,p2=(ap*ab).sum(1),(ap*ac).sum(1);den=np.maximum(d11*d22-d12*d12,1e-18)
        q1=np.clip((d22*p1-d12*p2)/den,0,1);q2=np.clip((d11*p2-d12*p1)/den,0,1);tt=np.maximum(q1+q2,1);q1/=tt;q2/=tt;pr=a+q1[:,None]*ab+q2[:,None]*ac;dist=np.linalg.norm(P0[v]-pr,axis=1);k=int(dist.argmin())
        if dist[k]>.03: continue
        f=c[k];base=T1[f,0]+q1[k]*(T1[f,1]-T1[f,0])+q2[k]*(T1[f,2]-T1[f,0]);h=float((P0[v]-pr[k])@n0[f]);D[v]=(base+n1[f]*h+(P0[v]-pr[k]-n0[f]*h)-P0[v])*(1-lisse(.012,.03,dist[k]))
    # base du cou : la peau dépassait du col de la veste
    pk=np.zeros(len(P0));pk[sommets('Skin')]=1;D[:,0]-=.24*x*pk*cloche(1.285,1.315,1.350,1.375,y)*lisse(.030,.050,ax)*(1-lisse(.09,.11,ax))
    P0b=P0+D
    cible=([-.45,-.20,0,.10,.20,.30,.40,.50,.60,.70,.80,.90,1.0,1.25],[.052,.0555,.0585,.0600,.0590,.0570,.0545,.0520,.0498,.0480,.0466,.0456,.0450,.0445]);veste=sommets('Track jacket');tissus=np.zeros(len(P0));tissus[sommets('Track jacket','Cotton tee','PW pink','Jacket rib','PW white')]=1
    for c in('Left','Right'):
        a,e=at[c+'Arm'],at[c+'ForeArm'];u=e-a;L=np.linalg.norm(u);u/=L;r=P0b-a;s=r@u;q=r-s[:,None]*u;ray=np.linalg.norm(q,axis=1);t=s/L
        w=part(descend(c+'Arm'));bras=part([nom.index(c+'Arm')]);m=veste[(w[veste]>.6)&(ray[veste]<.10)];g=np.linspace(-.45,1.0,30)
        med=np.array([np.median(ray[m][abs(t[m]-k)<.05]) if (abs(t[m]-k)<.05).sum()>5 else np.nan for k in g]);ok=~np.isnan(med);med=np.interp(g,g[ok],med[ok]);med=np.convolve(np.pad(med,2,'edge'),np.ones(5)/5,'valid')
        f=np.interp(t,*cible)/np.interp(t,g,med)-1
        D+=q*(f*lisse(-.04,.16,t)*(1-lisse(.86,1.06,t))*lisse(.10,.75,w)*tissus)[:,None]
        # reste de bosse : écart à la médiane réduit de moitié autour du biceps
        ecart=np.clip(ray/np.interp(t,g,med)-1,-.3,.3);D-=q*(.5*ecart*cloche(-.05,.12,.60,.92,t)*lisse(.4,.9,w)*tissus)[:,None]
    # le t-shirt n'existe que dans l'ouverture de la veste : il ne peut plus ressortir à l'aisselle
    for q in prim:
        if mats[q['material']]!='Cotton tee': continue
        a=J['accessors'][q['indices']];I=vue(q['indices']).reshape(-1,3);X,Z=ax[I],z[I];garde=~((X>.098).all(1)|((y[I]>1.316)&(X>.046)).any(1)|(Z<-.02).all(1)&(y[I]<1.285).all(1)|((part(descend('LeftArm'))+part(descend('RightArm')))[I]>.3).any(1));print('t-shirt',len(I),'→',garde.sum());Q=I[garde].copy();vue(q['indices'])[:len(Q)*3]=Q.reshape(-1,1);a['count']=int(len(Q)*3);a.pop('min',None);a.pop('max',None)
P1=P0+D;P[:]=P1.astype(np.float32);a=J['accessors'][A['POSITION']];a['min']=[float(v) for v in P.min(0)];a['max']=[float(v) for v in P.max(0)]
# normales : on ajoute la variation des normales de faces soudées, les coutures gardent leur ombrage
_,sou=np.unique(np.round(P0*2e4).astype(int),axis=0,return_inverse=True);sou=sou.ravel();F=np.concatenate([vue(q['indices']).reshape(-1,3) for q in prim]).astype(int);bouge=np.linalg.norm(D,axis=1)>1e-6;F=F[bouge[F].any(1)]
def faces(V):
    f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);o=np.zeros((sou.max()+1,3));[np.add.at(o,sou[F[:,k]],f) for k in range(3)];o/=np.maximum(np.linalg.norm(o,axis=1),1e-20)[:,None];return o[sou]
f0,f1=faces(P0),faces(P1);t=np.unique(F);nn=N[t]+(f1-f0)[t]
if qui=='ghju':   # tissu lissé : normales de la nouvelle surface, sans les anciens plis
    lis=np.zeros(len(P0));lis[ij]=np.clip(mk*1.6,0,1)[so];sens=np.sign((f0*N).sum(1))[:,None];k=lis[t][:,None];nn=nn*(1-k)+(f1*sens)[t]*k
N[t]=(nn/np.maximum(np.linalg.norm(nn,axis=1),1e-9)[:,None]).astype(np.float32)
j=json.dumps(J,ensure_ascii=False,separators=(',',':')).encode();j+=b' '*(-len(j)%4);b=bytes(B);open(out,'wb').write(b'glTF'+struct.pack('<II',2,20+len(j)+8+len(b))+struct.pack('<I',len(j))+b'JSON'+j+struct.pack('<I',len(b))+b'BIN\0'+b);print(out,'sommets déplacés',int(bouge.sum()),'max',round(float(np.linalg.norm(D,axis=1).max())*1000,1),'mm')
