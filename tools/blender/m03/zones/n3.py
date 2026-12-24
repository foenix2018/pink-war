# Secteur 03 de Vesper, la nuit du convoi : éléments communs aux zones du chapitre 3
from zones.facades import *
from zones.ville import corps,VITRES,toiture
from zones.guerre import *
from zones import facades as F_
TR=.134    # hauteur des trottoirs et des sols intérieurs, reprise du moteur
def tourne(k,f,x,z,a,y=0.):
    """place un objet décrit autour de l'origine : rotation a puis translation"""
    q=Kit();q.mt=k.mt;q.T=k.T;f(q);c,s=np.cos(a),np.sin(a);R=np.array([[c,0,s],[0,1,0],[-s,0,c]])
    for P,N,U,m in zip(q.P,q.N,q.U,q.m): k.P.append((P@R.T+np.array([x,y,z])).astype(P.dtype));k.N.append((N@R.T).astype(N.dtype));k.U.append(U);k.m.append(m)
def debut():
    k=Kit();palette(k);matieres(k);k.mt[k.T['goudron']]['c']=(np.array(k.mt[k.T['goudron']]['c'])*2.0).tolist();[k.mat(n,c,'lueur',em=e) for n,(c,e) in VITRES.items()];LUM.clear()
    for m in('fena','fenb','fenr'): k.mt[k.T[m]]['em']*=.55;k.mt[k.T[m]]['c']=(np.array(k.mt[k.T[m]]['c'])*.8).tolist()   # couvre-feu : lampes baissées derrière les rideaux
    return k
def chaussee(k,z0,z1,rg,bandes=True,cotes=(-1,1),x=8.0,X=10.99):
    """chaussée |x| < 8, bordures de granit, trottoirs dallés à 13,4 cm, caniveaux ; rapiéçages et ligne axiale usée"""
    L=z1-z0;zc=(z0+z1)/2;k.boite('asph',0,-.06,zc,2*x,.12,L,0)
    for s in cotes:
        k.boite('pierre',s*(x+.11),TR/2-.02,zc,.22,TR+.04,L,.012);k.boite('dallet',s*(x+.22+X)/2,TR-.06,zc,X-x-.22,.12,L,0);k.boite('noir',s*(x-.10),.0035,zc,.20,.003,L,0)
        for z in np.arange(z0+.6,z1,1.2): k.boite('noir',s*(x+.22+X)/2,TR+.0012,float(z),X-x-.26,.002,.012,0)
        for u in(x+1.2,x+2.2): k.boite('noir',s*u,TR+.0012,zc,.012,.002,L,0)
    for _ in range(int(L/7)): a,b=float(rg.uniform(-6.4,6.4)),float(rg.uniform(z0+1.5,z1-1.5));w,d=float(rg.uniform(.7,2.4)),float(rg.uniform(.9,3.4));k.boite('goudron',a,.0022,b,w,.004,d,0)
    if bandes:
        for z in np.arange(z0+1.2,z1-1.,4.6): k.boite('passp',0,.0026,float(z)+.9,.14,.0032,1.9,0)
def crateres(k,L,rg):
    """impacts de mortier dans la chaussée : cuvette ouverte peu profonde, lèvres d'enrobé, menus débris"""
    for x,z,r in L:
        n=18;A=np.linspace(0,2*np.pi,n,endpoint=False);R=r*rg.uniform(.82,1.16,n);P=lambda q,y,i:(x+R[i%n]*q*np.cos(A[i%n]),y,z+R[i%n]*q*np.sin(A[i%n]))
        T=[];Q=[]
        for i in range(n): T+=[[P(1.,.012,i),P(.62,.006,i+1),P(1.,.012,i+1)],[P(1.,.012,i),P(.62,.006,i),P(.62,.006,i+1)]];Q+=[[(x,.0055,z),P(.63,.0062,i+1),P(.63,.0062,i)]]
        k.tri('goudron',T);k.tri('calcine',Q)
        for i in range(n):
            if rg.random()<.8: X,_,Z=P(1.02,0,i);k.boite('asphs',X,.03,Z,float(rg.uniform(.14,.34)),.07,float(rg.uniform(.10,.2)),.01,ry=float(rg.uniform(0,3)),rx=float(rg.normal(0,.25)))
        eclats(k,'asphs',x,z,r*1.9,r*1.9,int(16*r),rg,.0,(.03,.13))
def reverbere(k,x,z,etat='on',y=TR):
    """mât d'éclairage de l'avenue ; éteint, brisé ou allumé"""
    s=1 if x>0 else -1;n0=len(k.P)
    if etat=='couche':
        def f(q): q.cyl('fonte',(0,0,0),(0,.55,0),.19,.12,n=16);q.cyl('fonte',(.05,.50,0),(1.15,.13,0),.075,.07,n=12);q.cyl('fonte',(1.15,.13,0),(5.0,.10,0),.07,.05,n=12);q.cyl('fonte',(5.0,.10,0),(5.6,.22,0),.034,n=8)
        tourne(k,f,x,z,float(etat=='couche')*2.2 if s>0 else .9,y);return
    p=lampadaire(k,x,z,s,etat=='on')
    for i in range(n0,len(k.P)): k.P[i]=k.P[i]+np.array([0,y,0],k.P[i].dtype)
    if p: LUM.append(((p[0],p[1]+y,p[2]),105,(1,.60,.24),'s'))
def coque(k,m,G,angle=48):
    """volume lissé tendu sur une suite d'anneaux fermés de même nombre de points"""
    import bmesh
    b=bmesh.new();V=[[b.verts.new(tuple(map(float,p))) for p in r] for r in G];n=len(G[0])
    for A,B in zip(V,V[1:]):
        for i in range(n):
            j=(i+1)%n
            try: b.faces.new((A[i],B[i],B[j],A[j]))
            except ValueError: pass
    for r in(V[0],V[-1]):
        try: b.faces.new(r)
        except ValueError: pass
    bmesh.ops.recalc_face_normals(b,faces=b.faces);k.bm(m,b,None,angle)
def voiture(k,x,z,ry,rg,m='bleu',etat='epave'):
    """berline de Vesper : caisse galbée, pavillon, baies, passages de roues, calandre ; épave brûlée, sur le toit ou abandonnée"""
    def f(q):
        br=etat=='brulee';c='brule' if br else m;G=[]
        for u in np.concatenate([[-2.24,-2.20,-2.10],np.linspace(-1.95,1.95,14),[2.10,2.20,2.24]]):
            t=abs(u)/2.24;w=.875*(1-t**9)**.30 if t<1 else .52;w=max(w,.52);bas=.24+.16*t**8;ep=(.88-.10*max(0,(u-1.05)/1.2)-.10*max(0,(u-1.9)/.34)) if u>0 else (.92-.02*max(0,(-u-1.5)/.7)-.12*max(0,(-u-1.95)/.29));cr=ep-.055-.02*t
            G.append([(u,bas,w*.62),(u,bas+.03,w*.90),(u,bas+.14,w*.985),(u,(bas+cr)*.5,w),(u,cr-.05,w*.985),(u,cr,w*.94),(u,ep-.01,w*.82),(u,ep,w*.45),(u,ep,-w*.45),(u,ep-.01,-w*.82),(u,cr,-w*.94),(u,cr-.05,-w*.985),(u,(bas+cr)*.5,-w),(u,bas+.14,-w*.985),(u,bas+.03,-w*.90),(u,bas,-w*.62)])
        coque(q,c,G)
        T=[]
        for u,y,w in((-1.72,.88,.76),(-1.60,.94,.75),(-1.02,1.36,.635),(-.86,1.405,.625),(-.30,1.43,.62),(.22,1.415,.62),(.42,1.37,.63),(1.18,.90,.74),(1.30,.84,.75)): T.append([(u,.80,w),(u,y-.05 if y>.95 else y-.02,w),(u,y-.012,w*.95),(u,y,w*.80),(u,y,-w*.80),(u,y-.012,-w*.95),(u,y-.05 if y>.95 else y-.02,-w),(u,.80,-w)])
        coque(q,c,T,40);v='vitre' if not br else 'noir'
        for a,b,e in(((-1.55,.985,.66),(-1.05,1.345,.56),-1),((1.10,.965,.66),(.50,1.345,.56),1)): d=.012*e;P=[(a[0]+d,a[1]+.012,a[2]),(b[0]+d,b[1]+.012,b[2]),(b[0]+d,b[1]+.012,-b[2]),(a[0]+d,a[1]+.012,-a[2])];q.quad(v,*(P if e>0 else P[::-1]))
        for e in(-1,1):
            for a,b,h0,h1 in((-1.36,-.98,.96,1.30),(-.92,-.30,.95,1.345),(-.22,.36,.95,1.335),(.42,.98,.95,1.14)):
                w=lambda y:.752-.118*(y-.90)/.46+.012;hb=h1 if b<.4 else .985;ha=h1 if a>-1.3 else 1.02;P=[(a,h0,e*w(h0)),(b,h0,e*w(h0)),(b,hb,e*w(hb)),(a,ha,e*w(ha))];q.quad(v,*(P if e>0 else P[::-1]))
            for u in(-1.36,1.36): q.cyl('noir',(u,.35,e*.70),(u,.35,e*.884),.385,n=26);q.cyl('caout' if not br else 'brule',(u,.31,e*.68),(u,.31,e*.892),.305,n=24,ch=.02);q.cyl('acier' if not br else 'rouillev',(u,.31,e*.892),(u,.31,e*.902),.20,n=20);[q.cyl('noir',(u+.12*np.cos(a),.31+.12*np.sin(a),e*.902),(u+.12*np.cos(a),.31+.12*np.sin(a),e*.906),.035,n=8) for a in np.arange(5)*1.2566]
            [q.boite('noir',u,.62,e*.880,.012,.50,.012,0) for u in(-.95,-.26,.62)];q.boite('gris',0,.33,e*.868,1.9,.06,.03,.01);[q.boite(c,u,.80,e*.885,.17,.028,.03,.01) for u in(-.42,.28)];q.boite(c,.78,.98,e*.86,.10,.10,.17,.03)
            q.boite('opale' if not br else 'noir',2.13,.62,e*.60,.10,.12,.30,.03);q.boite('rouge' if not br else 'noir',-2.17,.68,e*.62,.08,.13,.26,.03)
        q.boite('noir',2.205,.56,0,.03,.10,.66,.01);q.boite('gris',2.21,.36,0,.07,.13,1.30,.03);q.boite('gris',-2.21,.38,0,.07,.14,1.30,.03);q.boite('ivoire' if not br else 'rouillev',2.250,.37,0,.008,.10,.46,.003)
        if br: [q.boite('rouillev',float(rg.uniform(.9,1.9)),.86,float(rg.uniform(-.5,.5)),.5,.02,.4,.004,rx=float(rg.normal(0,.1))) for _ in range(4)]
    if etat=='toit': # retournée
        q=Kit();q.mt=k.mt;q.T=k.T;f(q);c,s=np.cos(ry),np.sin(ry);R=np.array([[c,0,s],[0,1,0],[-s,0,c]])@np.diag([1.,-1.,-1.])
        for P,N,U,mm in zip(q.P,q.N,q.U,q.m): k.P.append((P@R.T+np.array([x,1.45,z])).astype(P.dtype));k.N.append((N@R.T).astype(N.dtype));k.U.append(U);k.m.append(mm)
    else: tourne(k,f,x,z,ry)
def totem(k,x,z,ry,img,w=.96,h=1.44,y=TR,lum='neonx'):
    """borne d'affichage du Directoire : pied de tôle, dalle lumineuse, casquette, caméra"""
    def f(q):
        q.boite('laque',0,.10,0,w+.30,.20,.46,.02);q.boite('laque',0,.20+(h+.34)/2,0,w+.14,h+.34,.20,.02);q.boite('noir',0,.36+h/2,.102,w+.05,h+.05,.01,0);q.boite('laque',0,h+.62,.06,w+.30,.07,.44,.02);q.boite(lum,0,h+.575,.20,w*.8,.02,.03,0)
        q.boite('gris',0,h+.72,0,.12,.14,.12,.02);q.cyl('noir',(0,h+.84,-.06),(0,h+.84,.18),.055,n=14);q.cyl('ledr',(0,h+.84,.18),(0,h+.84,.186),.022,n=10);image(q,img,(0,.36+h/2,.112),(0,0,1),w,h,eclat=1.6,d=.002)
    tourne(k,f,x,z,ry,y);c,s=np.cos(ry),np.sin(ry);LUM.append(((x+s*.8,y+1.2,z+c*.8),9,(1,.42,.36)))
def abribus(k,x,z,s,rg):
    """abri de la ligne 12 : vitres brisées, banc, plan"""
    y=TR;L=3.6
    for e in(-1,1): [k.boite('gris',x+s*a,y+1.2,z+e*L/2,.07,2.4,.07,.008) for a in(0,1.15)]
    k.boite('gris',x+s*.55,y+2.44,z,1.5,.08,L+.4,.02);k.boite('verres',x+s*.55,y+2.49,z,1.3,.015,L+.2,0);k.boite('verref',x+s*1.15,y+1.25,z-L/4,.012,1.9,L/2-.1,0)
    for t in np.arange(-L/2+.1,L/2,.42): k.boite('noyer' if 0 else 'boisf',x+s*.92,y+.46,z+t+.05,.38,.04,.36,.006)
    [k.boite('gris',x+s*.92,y+.23,z+e*1.4,.30,.44,.05,.006) for e in(-1,1)];image(k,'arret',(x+s*1.10,y+1.45,z+1.0),(-s,0,0),1.05,.94,d=.012)
    for _ in range(34): k.boite('verres',x+s*float(rg.uniform(-.2,1.4)),y+.006,z+float(rg.uniform(.0,1.9)),float(rg.uniform(.03,.14)),.006,float(rg.uniform(.03,.12)),0,ry=float(rg.uniform(0,3)))
def barrageordre(k,x,z,ry,rg,w=2.2,h=1.06):
    """bloc de barrage d'ORDRE : béton, bandeau rouge, catadioptres"""
    c,s=np.cos(ry),np.sin(ry);M=lambda u,q,v:(x+u*c+v*s,q,z-u*s+v*c);k.profil('betons',[(-.34,0),(.34,0),(.34,.12),(.20,.34),(.13,h),(-.13,h),(-.20,.34),(-.34,.12)],M(-w/2,0,0),M(w/2,0,0));k.profil('laquer',[(-.142,h-.18),(.142,h-.18),(.136,h-.05),(-.136,h-.05)],M(-w/2+.004,0,0),M(w/2-.004,0,0))
    for u in(-w*.36,w*.36):
        for v in(-1,1): k.boite('orange',*M(u,h-.32,v*.155),.10,.06,.02,.004,ry=ry)
def pose_lumieres(g,f=.10):
    nuitville(g,f)
def lampes_zone(g,L=None):
    for q in(L if L is not None else LUM):
        p,w,c=q[:3]
        if len(q)>3: g['projecteur'](p,(p[0],0,p[2]),w*9,c,128,.12,.75)
        else: lampe(g,p,w,c,.22)
