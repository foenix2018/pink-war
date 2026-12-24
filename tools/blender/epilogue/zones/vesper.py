from zones.rue_base import *
from zones.ville import Mur,pylone
# Vesper au lever du soleil, vue du toit : îlots à combles de zinc, dôme, gare, viaduc du métro, fleuve et ponts, tours du centre
del contexte
CENTRE=(0,14.,-60.);DMAX=5;SALE=0;MOUILLE=0;EXPO=.62;COUPE=9.;VIF=1.;PANO=1;POSE=0
G=-46.
def loin(c): return np.hypot(c[:,0],c[:,2])>190
FE=['v0','v0','v1','v2','v3','v4','v5']
def mansarde(k,x0,x1,z0,z1,y,rg,h=3.6,m='zinc'):
    """comble brisé : brisis d'ardoise à lucarnes, terrasson de zinc, souches"""
    e=1.5;w,d=x1-x0,z1-z0;q=lambda a,b,c,d_:k.quad(m2,a,b,c,d_);m2='ardoise' if 'ardoise' in k.T else 'toitg'
    A=[(x0,y,z1),(x1,y,z1),(x1,y,z0),(x0,y,z0)];B=[(x0+e,y+h,z1-e),(x1-e,y+h,z1-e),(x1-e,y+h,z0+e),(x0+e,y+h,z0+e)]
    for i in range(4): j=(i+1)%4;q(A[i],A[j],B[j],B[i])
    m2=m;c=(y+h+min(w,d)*.10);R=[((x0+x1)/2-(w/2-e)*.55 if w>d else (x0+x1)/2,c,(z0+z1)/2 if w>d else (z0+z1)/2+(d/2-e)*.55),((x0+x1)/2+(w/2-e)*.55 if w>d else (x0+x1)/2,c,(z0+z1)/2 if w>d else (z0+z1)/2-(d/2-e)*.55)]
    if w>d: q(B[0],B[1],R[1],R[0]);q(B[2],B[3],R[0],R[1]);k.tri(m,[[B[1],B[2],R[1]],[B[3],B[0],R[0]]])
    else: q(B[1],B[2],R[1],R[0]);q(B[3],B[0],R[0],R[1]);k.tri(m,[[B[0],B[1],R[0]],[B[2],B[3],R[1]]])
    for i in range(4):
        j=(i+1)%4;L=np.linalg.norm(np.array(A[j])-A[i]);u=(np.array(A[j])-A[i])/L;n=np.array([u[2]*-1,0,u[0]]) if 0 else np.cross(u,[0,1,0])*-1.;n=-n if np.dot(n,np.array(A[i])-np.array([(x0+x1)/2,y,(z0+z1)/2]))<0 else n
        for t in np.arange(1.9,L-1.6,3.1):
            p=np.array(A[i])+u*t-n*.42;ry=float(np.arctan2(n[0],n[2]));k.boite('blancm',p[0],y+1.25,p[2],1.15,1.9,1.0,0,ry=ry);f=p+n*.52;k.boite(str(rg.choice(FE)) if rg.random()<.22 else 'vitre',f[0],y+1.25,f[2],.78,1.4,.02,0,ry=ry);k.boite(m,p[0],y+2.26,p[2],1.35,.12,1.15,0,ry=ry)
    for _ in range(int(rg.integers(1,4))): x,z=rg.uniform(x0+2.2,x1-2.2),rg.uniform(z0+2.2,z1-2.2);k.boite('brique',x,y+h+1.1,z,.7,2.6,1.9,0);[k.cyl('rouilleb' if 0 else 'brique',(x,y+h+2.4,z+q_),(x,y+h+3.0,z+q_),.16,.12,n=7) for q_ in(-.6,0,.6)]
def immeuble_(k,x0,x1,z0,z1,h,mur,rg,det,cotes):
    y1=G+h;w=lambda L:max(2,int(round(L/2.7)))
    F=dict(s=((x0,G,z1),(1,0,0),(0,0,1),x1-x0),n=((x1,G,z0),(-1,0,0),(0,0,-1),x1-x0),e=((x1,G,z1),(0,0,-1),(1,0,0),z1-z0),w=((x0,G,z0),(0,0,1),(-1,0,0),z1-z0));ne=max(2,int(round((h-1)/3.2)));he=(h-.6)/ne
    for c in 'nsew':
        o,u,nn,L=F[c];f=Mur(k,o,u,nn);f.q(mur,0,L,0,h)
        if c in cotes:
            m=w(L);p=L/m;e0=max(0,ne-(4 if det<2 else 7))
            for e in range(e0,ne):
                y=e*he+.5
                for i in range(m):
                    a=(i+.27)*p;b=(i+.73)*p;l=rg.random();mat=str(rg.choice(FE)) if l<.20 else 'vitre'
                    if det>1: f.q('blancm',a-.13,b+.13,y+.42,y+he-.40,.05);f.q('blancm',a-.22,b+.22,y+.34,y+.46,.16)
                    f.q(mat,a,b,y+.52,y+he-.52,.09)
                    if det>1 and rg.random()<.10: f.q('fonte',a-.25,b+.25,y+.50,y+1.15,.34)
                if det and (e-e0)%2==0: f.bloc('pierre',0,L,y-.10,y+.10,.20)
            f.bloc('pierre',-.2,L+.2,h-.5,h,.45)
        f.fin()
    return y1
def dome(k,x,z,y,r):
    """ancienne chambre des Régies : tambour à colonnes, coupole de cuivre, lanterne"""
    W,D,H=r*3.,r*2.6,y-4.-G;k.boite('pierre',x,(G+y-4)/2,z,W,H,D,.1);k.boite('pierref',x,G+2.6,z,W+.9,5.2,D+.9,.1);q=np.random.default_rng(1871);etages=int((H-6.2)/4.1);he=(H-6.2)/etages
    # quatre façades : travées entre pilastres, corniches, fenêtres hautes ; quelques bureaux travaillent déjà
    for o,u,n,L in(((x-W/2,G,z+D/2),(1,0,0),(0,0,1),W),((x+W/2,G,z-D/2),(-1,0,0),(0,0,-1),W),((x+W/2,G,z+D/2),(0,0,-1),(1,0,0),D),((x-W/2,G,z-D/2),(0,0,1),(-1,0,0),D)):
        f=Mur(k,o,u,n);m=int(L/2.7);p=L/m
        for i in range(0,m+1,2): f.bloc('pierref',max(0,i*p-.35),min(L,i*p+.35),5.2,H-.6,.34)
        for e in range(etages):
            y0=5.6+e*he
            if e%3==0: f.bloc('pierref',-.2,L+.2,y0-.30,y0+.10,.42)
            for i in range(m):
                a,b=(i+.24)*p,(i+.76)*p;t=q.random();f.q('pierref',a-.16,b+.16,y0+.62,y0+he-.42,.05);f.q(str(q.choice(FE)) if t<.24 else 'noirci' if t<.32 else 'vitre',a,b,y0+.80,y0+he-.60,.09)
        for i in range(m): f.q('sombre' if i%3 else 'v1',(i+.2)*p,(i+.8)*p,.4,4.3,.52)
        f.bloc('pierref',-.4,L+.4,H-.7,H,.6);f.fin()
    brulures(k,x-W/2,x+W/2,z-D/2,z+D/2,G,G+H,'sw',q,3,he,2.6)
    k.boite('pierre',x,y-3.6,z,r*3.2,.8,r*2.8,.1);k.cyl('pierre',(x,y-3.4,z),(x,y+2.6,z),r*.86,n=40);[k.cyl('pierre',(x+r*np.cos(a),y-3.2,z+r*np.sin(a)),(x+r*np.cos(a),y+2.0,z+r*np.sin(a)),.34,.28,n=8) for a in np.linspace(0,2*np.pi,21)[:-1]];k.cyl('pierre',(x,y+2.0,z),(x,y+2.9,z),r*1.10,n=40)
    P=[(r*.98*np.cos(t),y+2.9+r*1.05*np.sin(t)) for t in np.linspace(0,1.36,9)];[k.cyl('vert' if 0 else 'patine',(x,a[1],z),(x,b[1],z),a[0],b[0],n=40,bouts=False) for a,b in zip(P,P[1:])]
    for a in np.linspace(0,2*np.pi,17)[:-1]: k.tuyau('patine',[(x+p[0]*1.012*np.cos(a),p[1],z+p[0]*1.012*np.sin(a)) for p in P[::2]],.13,5)
    t=P[-1][1];k.cyl('pierre',(x,t-.2,z),(x,t+2.4,z),1.5,n=16);k.cyl('patine',(x,t+2.4,z),(x,t+4.6,z),1.8,.12,n=16);k.cyl('laiton',(x,t+4.5,z),(x,t+6.6,z),.07,n=6)
def gare(k,x,z,y):
    """gare des Bas-Niveaux : halle à verrière, horloge, quais éclairés"""
    w,l=15.,34.;k.boite('briqueo' if 0 else 'brique',x,(G+y)/2,z+l/2+.6,w+3,y-G,1.6,.1);k.boite('pierre',x,y+.2,z+l/2+.6,w+3.6,.6,2.2,.1);A=[(-w/2*np.cos(t),y-2+5.2*np.sin(t)) for t in np.linspace(0,np.pi,13)]
    for a,b in zip(A,A[1:]): k.quad('verres',(x+a[0],a[1],z+l/2),(x+b[0],b[1],z+l/2),(x+b[0],b[1],z-l/2),(x+a[0],a[1],z-l/2))
    for v in np.linspace(-l/2,l/2,10): k.tuyau('fonte',[(x+a[0],a[1],z+v) for a in A],.12,5)
    [k.boite('brique',x+e*(w/2+.4),(G+y-2)/2,z,.8,y-2-G,l,0) for e in(-1,1)];k.cyl('pierre',(x,y+1.6,z+l/2+.6),(x,y+1.6,z+l/2+1.62),1.9,n=30);k.cyl('chaud' if 0 else 'v2',(x,y+1.6,z+l/2+1.62),(x,y+1.6,z+l/2+1.66),1.55,n=30);k.boite('v2',x,y-6,z,w*.7,.1,l*.9,0)
def viaduc(k,z,y,rg,x0=-230,x1=230,pas=19.):
    for x in np.arange(x0,x1+1,pas): k.boite('betonm',float(x),(G+y)/2,z,2.0,y-G,3.4,.1);k.boite('betonm',float(x),y-.7,z,6.,1.4,5.0,.1)
    k.boite('betonm',(x0+x1)/2,y+.5,z,x1-x0,1.2,7.0,.1);[k.boite('gris',(x0+x1)/2,y+1.7,z+e*3.3,x1-x0,1.2,.14,0) for e in(-1,1)];[k.boite('acier',(x0+x1)/2,y+1.2,z+e,x1-x0,.16,.12,0) for e in(-2.2,-.8,.8,2.2)]
def navette(k,x,y,z,nom,c='laqueb',L=11.):
    """appareil de transport civil : coque profilée, bandeau vitré, deux nacelles carénées, dérives ; pièce mobile, nez vers +x"""
    piece(k,[c,'bleu','noir','verre','gris','galva','ledr','vVert','tube','v2'],nom);q=lambda m:m+'@'+nom
    S=[(-.50,.10,.62,.10),(-.46,.55,.70,.16),(-.34,1.12,1.02,.10),(-.12,1.34,1.22,.02),(.14,1.36,1.24,.0),(.32,1.22,1.10,-.04),(.44,.86,.74,-.14),(.50,.18,.20,-.24)];n=20;R=[]
    for u,w,h,dy in S:
        t=np.linspace(0,2*np.pi,n,endpoint=False);e=2/2.7;C,D=np.cos(t),np.sin(t);R.append(np.stack([np.full(n,x+u*L),y+dy+h*np.sign(D)*np.abs(D)**e,z+w*np.sign(C)*np.abs(C)**e],1))
    for i in range(len(R)-1):
        T=[];V=[]
        for j in range(n):
            m=(j+1)%n;A,B_,E,F_=R[i][j],R[i+1][j],R[i+1][m],R[i][m];hy=(A[1]+B_[1]+E[1]+F_[1])/4-y;vit=i>=5 and .02<hy<.78 or 2<=i<=4 and .30<hy<.72
            (V if vit else T).extend([[A,B_,E],[A,E,F_]])
        if T: k.tri(q(c),np.array(T))
        if V: k.tri(q('noir'),np.array(V))
    k.boite(q('bleu'),x-.02*L,y-.18,z,L*.62,.14,2.70,.03)
    for e in(-1,1):
        for u in(-.05,.05,.15,-.15,-.24): k.boite(q('v2'),x+u*L,y+.52,z+e*1.235,.62,.34,.10,.03)
        k.boite(q('gris'),x-.04*L,y+.50,z+e*2.15,1.0,.16,2.1,.05);k.cyl(q(c),(x-.04*L,y+.16,z+e*3.75),(x-.04*L,y+.92,z+e*3.75),1.42,n=30,bouts=False);k.cyl(q('noir'),(x-.04*L,y+.40,z+e*3.75),(x-.04*L,y+.46,z+e*3.75),1.40,n=30);k.cyl(q('gris'),(x-.04*L,y+.30,z+e*3.75),(x-.04*L,y+.98,z+e*3.75),.22,n=14);[k.boite(q('galva'),x-.04*L,y+.66,z+e*3.75,2.7,.03,.16,0,ry=r) for r in(.3,1.35,2.4)]
        k.boite(q(c),x-.46*L,y+1.15,z+e*.78,1.25,1.55,.10,.03,rz=.28);k.boite(q('bleu'),x-.475*L,y+1.72,z+e*.78,1.0,.30,.11,.02,rz=.28);k.boite(q('gris'),x+.05*L,y-1.34,z+e*.95,3.4,.09,.16,.03);[k.cyl(q('gris'),(x+(.05+o*.11)*L,y-1.32,z+e*.95),(x+(.05+o*.09)*L,y-.95,z+e*.80),.05,n=8) for o in(-1,1)]
        k.cyl(q('ledr' if e<0 else 'vVert'),(x-.04*L,y+.54,z+e*5.18),(x-.04*L,y+.54,z+e*5.26),.10,n=10)
    k.boite(q(c),x-.49*L,y+1.02,z,.62,.10,1.5,.03);[k.cyl(q('tube'),(x+.462*L,y-.36,z+e*.34),(x+.474*L,y-.36,z+e*.34),.12,n=12) for e in(-1,1)]
def metro(k,x,y,z,nom='metro',n=4,L=15.):
    """rame du métro aérien, quatre voitures ; pièce mobile"""
    piece(k,['ivoire','bleu','noir','gris','v2','tube'],nom);q=lambda m:m+'@'+nom
    for i in range(n):
        c=x+i*(L+.5);k.boite(q('ivoire'),c,y+1.75,z,L,2.7,2.6,.22,seg=2);k.boite(q('bleu'),c,y+.95,z,L-.3,.26,2.64,.02);k.boite(q('gris'),c,y+.26,z,L-1.2,.5,2.2,.06);k.boite(q('gris'),c,y+3.2,z,L*.5,.22,1.6,.05)
        for u in np.linspace(-L/2+1.3,L/2-1.3,7): [k.boite(q('v2'),c+float(u),y+2.15,z+e*1.31,1.35,.95,.03,.01) for e in(-1,1)]
        if i<n-1: k.boite(q('noir'),c+L/2+.25,y+1.7,z,.6,2.3,2.0,.02)
def geometrie():
    k=Kit();palette(k);matieres(k);rg=np.random.default_rng(909);k.mat('ardoise','3a4048','peint',.55);k.mat('pierref','8f887c','beton',.8);k.mat('noirci','14120f','peint',.8);k.mat('patine','5d7f74','metal',.6,.2);k.mat('zinc','6f7780','metal',.62,.35)
    for n,(c,e) in VITRES.items(): k.mat(n,c,'lueur',em=e*.45);k.mt[k.T[n]]['c']=(np.array(k.mt[k.T[n]]['c'])*.62).tolist()
    k.boite('asph',0,G-.3,-230,1100,.6,900,0)
    # fleuve et quais
    k.boite('eauf' if 0 else 'vitrec',0,G+.02,-262,1100,.05,46,0);[k.boite('pierre',0,G+1.0,-262+e*24,1100,2.4,1.2,0) for e in(-1,1)]
    for x in(-120,-34,64,170):
        k.boite('pierre',x,G+4.2,-262,9,1.2,56,.1);[k.boite('pierre',x,G+1.6,-262+v,9,4.6,2.4,.1) for v in(-14,0,14)];[k.boite('v0',x+e*4.2,G+7.0,-262+v,.4,.5,.4,0) for e in(-1,1) for v in(-20,-7,7,20)]
    D=[(27,-74,24,22),(-29,-60,20,38)];MUR=['pierre','enduitj','briqpr','enduitg','brique','enduitr','betonm','enduitb']
    def libre(x0,x1,z0,z1): return not any(x0<x+w/2+1 and x1>x-w/2-1 and z0<z+d/2+1 and z1>z-d/2-1 for x,z,w,d in D+[(0,5,24,24)]) and not(z0<-108 and z1>-118) and not(z0<-236 and z1>-288)
    # îlots : quatre immeubles autour d'une cour, rues de 9 m, avenue dans l'axe
    pas=46.;ruine=np.random.default_rng(1944)
    for i in range(-9,10):
        for j in range(-11,3):
            cx,cz=i*pas+(4 if i>0 else -4 if i<0 else 0)+(6 if j%2 else -6),-14+j*pas-(8 if j<0 else 0);R=np.hypot(cx,cz)
            if R>470: continue
            det=2 if R<100 else 1 if R<230 else 0;s=(pas-9.5)/2
            for a,b,c,d in((-s,-1,-s,-s+13),(1,s,-s,-s+13),(-s,-1,s-13,s),(1,s,s-13,s),(-s,-s+12,-s+13,s-13),(s-12,s,-s+13,s-13)):
                x0,x1,z0,z1=cx+a,cx+b,cz+c,cz+d
                if not libre(x0,x1,z0,z1) or (abs((x0+x1)/2)<13 and z1>-52 and z0<30 and z1>-52): continue
                if det==0 and rg.random()<.22: continue
                h=float(rg.uniform(23,35)) if R<150 else float(rg.uniform(20,40));mur=str(rg.choice(MUR));cot='s'+('e' if cx<0 else 'w')+('n' if R<70 else '')
                if det==0:
                    f=k;y1=G+h;k.boite(mur,(x0+x1)/2,(G+y1)/2,(z0+z1)/2,x1-x0,h,z1-z0,0)
                    o=Mur(k,(x0,G,z1),(1,0,0),(0,0,1));n=int((x1-x0)/3.4);[o.q(str(rg.choice(FE)) if rg.random()<.4 else 'vitre',1+u*3.4,2.8+u*3.4,h-2.8-v*3.2,h-1.1-v*3.2,.08) for u in range(n) for v in range(3) if rg.random()<.75];o.fin()
                    if rg.random()<.6: e=1.6;k.quad('ardoise',(x0,y1,z1),(x1,y1,z1),(x1-e,y1+3.4,z1-e),(x0+e,y1+3.4,z1-e));k.quad('ardoise',(x1,y1,z1),(x1,y1,z0),(x1-e,y1+3.4,z0+e),(x1-e,y1+3.4,z1-e));k.quad('ardoise',(x0,y1,z0),(x0,y1,z1),(x0+e,y1+3.4,z1-e),(x0+e,y1+3.4,z0+e));k.quad('zinc',(x0+e,y1+3.4,z1-e),(x1-e,y1+3.4,z1-e),(x1-e,y1+3.4,z0+e),(x0+e,y1+3.4,z0+e))
                    continue
                sort=ruine.random() if R>42 else 1.
                if sort<.13: h*=float(ruine.uniform(.45,.72))
                y1=immeuble_(k,x0,x1,z0,z1,h,mur,rg,det,cot)
                if .13<=sort<.30: brulures(k,x0,x1,z0,z1,G,y1,cot[:2],ruine,3 if det else 2,3.2,2.4)
                if sort<.13: squelette(k,x0,x1,z0,z1,y1,y1+float(ruine.uniform(4,10)),ruine,3.2,'betonm',4.5);brulures(k,x0,x1,z0,z1,G,y1,cot[:2],ruine,2,3.2,2.4)
                elif rg.random()<.72: mansarde(k,x0,x1,z0,z1,y1,rg)
                else:
                    k.boite('sombre',(x0+x1)/2,y1+.05,(z0+z1)/2,x1-x0,.1,z1-z0,0);[k.boite('betonm',(x0+x1)/2+e*((x1-x0)/2-.15),y1+.5,(z0+z1)/2,.3,1.,z1-z0,0) for e in(-1,1)];[k.boite('betonm',(x0+x1)/2,y1+.5,(z0+z1)/2+e*((z1-z0)/2-.15),x1-x0,1.,.3,0) for e in(-1,1)]
                    for _ in range(int(rg.integers(1,4))):
                        x,z=rg.uniform(x0+2,x1-2),rg.uniform(z0+2,z1-2);t=rg.random()
                        if t<.35: k.boite('grisc',x,y1+1.1,z,rg.uniform(1.6,3.4),1.8,rg.uniform(1.4,2.4),0)
                        elif t<.6: k.cyl('marinem',(x,y1+1.2,z),(x,y1+3.4,z),1.2,n=14);k.cyl('gris',(x,y1+3.4,z),(x,y1+4.0,z),1.25,.1,n=14)
                        elif t<.8: [k.boite('terre',x+e*1.1,y1+.35,z,.9,.5,2.4,0) or buisson(k,x+e*1.1,y1+.5,z,.8,.8,rg,7) for e in(-1,1)] if R<90 else None
                        else: k.boite('betonf',x,y1+1.5,z,2.6,3.0,2.4,0)
    dome(k,27,-74,3.,8.2);gare(k,-29,-60,-14.);viaduc(k,-113,-22.,rg,-230,-26.);viaduc(k,-113,-22.,rg,4.,230);bailey(k,-26.,4.,-21.6,-113,3.4,2.5,'orange',2.5);[palee(k,x,G,-22.6,-113) for x in(-18.,-6.)]
    gravats(k,-11.,-108.,9.,5.,2.6,ruine,60,0)
    # tours du centre, écartées du soleil
    for x0,x1,z0,z1,h,m,g in((70,92,-196,-172,118,'betonf','nervures'),(104,126,-220,-196,150,'enduitn','bandes'),(48,66,-228,-208,92,'betons','grille'),(-78,-56,-206,-184,104,'betonf','bandes'),(-300,-278,-216,-192,132,'betons','nervures'),(150,176,-330,-304,176,'betonf','nervures'),(88,112,-352,-326,140,'betons','bandes'),(-136,-108,-372,-344,160,'enduitn','grille'),(196,220,-300,-276,120,'betonf','grille'),(-34,-14,-338,-316,112,'betonf','nervures'),(236,262,-400,-372,190,'betons','bandes')): corps(k,x0,x1,z0,z1,G,G+h,m,g,rg,.13,4.4,'s'+('e' if x0<0 else 'w'))
    for x0,x1,z0,z1,h,y in((70,92,-196,-172,118,24),(48,66,-228,-208,92,30),(-300,-278,-216,-192,132,26),(88,112,-352,-326,140,30),(-34,-14,-338,-316,112,34)): squelette(k,x0,x1,z0,z1,G+h,G+h+y,ruine,3.6,'betonm',5.5);brulures(k,x0,x1,z0,z1,G+h*.35,G+h,'sw' if x0>0 else 'se',ruine,8,3.6,4.)
    for x0,x1,z0,z1,h in((-78,-56,-206,-184,104),(104,126,-220,-196,150),(150,176,-330,-304,176)): brulures(k,x0,x1,z0,z1,G+h*.4,G+h,'sw' if x0>0 else 'se',ruine,6,3.6,4.)
    for x,z,H,a,L in((-48.,-118.,66,.7,40.),(38.,-128.,74,2.6,44.),(118.,-150.,82,1.9,46.),(-132.,-170.,80,-.4,46.),(12.,-214.,96,.2,48.)): grue(k,x,z,G,H,a,L)
    # premiers appareils de transport et métro : pièces mobiles du film
    navette(k,-34.,5.5,-64.,'navette0');navette(k,46.,14.,-92.,'navette1','ivoire',13.);navette(k,-90.,24.,-140.,'navette2','laqueb',15.);navette(k,18.,1.,-38.,'navette3','ivoire',9.);metro(k,-60.,-20.9,-114.5)
    # rues : lampadaires encore allumés, arbres des places
    for i in range(-3,4):
        for z in np.arange(-190,-30,15.): 
            x=i*pas+(27 if i>=0 else -27)-(4 if i<0 else 0)
            if abs(x)<170: k.boite('v0',x,G+6.2,float(z),.5,.22,.5,0);k.cyl('fonte',(x,G,float(z)),(x,G+6.2,float(z)),.07,n=4,bouts=False)
    return fin(k)
def observateurs(): return [(x,y,z) for x in(-34,-12,0,12,34) for y in(2,14,34) for z in(-8,10,34)]+[(x,-26,-40) for x in(-60,60)]
def lumieres(g): g['monde']('aube.hdr',1.0);soleil((1.,.62,.36),30.,vers=(-.60,.20,-.775))
