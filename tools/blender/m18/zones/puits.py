from zones.commun import *
CENTRE=(6.7,1.9,-150.6);CIBLE=0.2;ZA,ZB=-144.05,-169.1
SX,SZ=6.68,-158.1
def geometrie():
    k=Kit();palette(k);M=k.mat;M('mur','6d7376','beton',.75);M('sol','5b6266','sol',.24);M('acierf','3f4c56','metal',.42,.5);M('bord','65747f','metal',.38,.5);M('cobalt','2b5f8c','metal',.42,.25);M('violet','8a4f92','metal',.45,.25);M('glace','a8dcff','lueur',em=14);M('arc','2a9dff','lueur',em=22);M('plasma','ff3aa8','lueur',em=26);M('diode','ff8a2a','lueur',em=4);M('tubev','8fc4e6','verre',.1,verre=1,o=.2)
    reprise(k,{92:None,93:'sol',94:'mur',95:'acierf',96:'bord',97:'gris',98:'sombre',99:'arc',100:'jaune',101:'cobalt',102:'tubev',103:'violet',104:'glace',105:'plasma',106:'diode',107:'acier',108:'soub',109:'joint',110:'ivoire',111:'laiton'},{},lambda c,q:(c[:,2]<ZA)&(c[:,2]>ZB)&(c[:,0]>-5)&(c[:,0]<19))
    # murs, planchers de galerie et panneaux se voient des deux côtés (comme dans la scène d'origine) : seconde face, 12 mm derrière
    for q in range(len(k.P)):
        for c in('mur','sol','gris'):
            t=k.P[q][k.m[q]==k.T[c]]
            if len(t): f=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);f/=np.maximum(np.linalg.norm(f,axis=1,keepdims=True),1e-9);k.tri(c,(t-f[:,None]*.012)[:,::-1])
    # enveloppe intérieure sombre : ferme les joints entre panneaux (elle n'avait de face que vers l'extérieur) ; ouverte aux deux portes
    def couronne(mat,prof,a0,a1,pas=3):
        A=np.radians(np.linspace(a0,a1,max(2,int(np.ceil((a1-a0)/pas))+1)));c,z=np.cos(A),np.sin(A);T=[]
        for (r0,y0),(r1,y1) in zip(prof,prof[1:]):
            for i in range(len(A)-1):
                q=[(SX+r*c[j],y,SZ+r*z[j]) for r,y,j in((r0,y0,i),(r0,y0,i+1),(r1,y1,i+1),(r1,y1,i))];T+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
        T=np.array(T);f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);o=T.mean(1);vers=np.stack([SX-o[:,0],np.full(len(o),.4),SZ-o[:,2]],1);T[(f*vers).sum(1)<0]=T[(f*vers).sum(1)<0][:,::-1];k.tri(mat,T)
    # rayon 10,97 m : derrière les niches techniques (fond à 10,91 m). Entrée au nord (90°), sortie au sud (270°).
    E0,E1,X0,X1=84.0,96.0,262.6,277.4;R,B,H=10.97,-8.,16.6
    couronne('joint',[(R,B),(R,H)],E1,X0);couronne('joint',[(R,B),(R,H)],X1,360+E0)
    for a0,a1 in((E0,E1),(X0,X1)): couronne('joint',[(R,B),(R,-.06)],a0,a1);couronne('joint',[(R,3.24),(R,H)],a0,a1)
    # plinthe en acier : couvre le vide entre la dalle et le mur
    PL=[(9.985,-.04),(9.985,.33),(10.01,.36),(10.2,.36)];couronne('acierf',PL,96.6,261.5);couronne('acierf',PL,278.6,443.2)
    # travée au-dessus de l'entrée et retours de la porte de sortie, au même calepinage que les autres panneaux
    def panneau(a0,a1,y0,y1):
        a=np.radians((a0+a1)/2);l=2*10.12*np.tan(np.radians(a1-a0)/2)-.024;k.boite('mur',SX+10.17*np.cos(a),(y0+y1)/2,SZ+10.17*np.sin(a),.1,y1-y0,l,.008,ry=-a)
    for a0,a1 in((84.2,90.35),(90.35,96.5)):
        for y0,y1 in((3.36,3.91),(4.24,5.64),(5.68,7.97),(8,10.56),(10.58,12.88),(12.9,14.74)): panneau(a0,a1,y0,y1)
    for a0,a1 in((258.4,261.7),(278.4,281.7)): panneau(a0,a1,.36,3.91)
    k.boite('acierf',SX-.06,3.31,SZ+10.02,2.26,.1,.26,.02)
    for d,r,c in((-.055,.07,'galva'),(0,.05,'cobalt'),(.045,.04,'galva')):
        x,z=SX+9.93*np.cos(np.pi/2+d),SZ+9.93*np.sin(np.pi/2+d);k.cyl(c,(x,3.36,z),(x,14.8,z),r,n=14);k.cyl('acier',(x,3.36,z),(x,3.4,z),r*1.7,n=14)
        for y in np.arange(5.7,14.5,2.4): k.cyl('acier',(x,y,z),(x,y+.05,z),r*1.4,n=14)
    # conduites verticales, colliers et armoires entre pilastres ; hublots de service en couronne
    for i in range(24):
        a=(i+.5)*2*np.pi/24
        if abs(np.cos(a))<.3: continue
        for d,r,c in((-.055,.07,'galva'),(0,.05,'cobalt'),(.045,.04,'rouge' if i%3==0 else 'galva')):
            x,z=SX+9.93*np.cos(a+d),SZ+9.93*np.sin(a+d);k.cyl(c,(x,-6.8,z),(x,14.8,z),r,n=14)
            for y in np.arange(.9,14.5,2.4): k.cyl('acier',(x,y,z),(x,y+.05,z),r*1.4,n=14)
    for y in(4.9,9.9,13.6):
        A=np.linspace(0,2*np.pi,61);k.tuyau('acierf',[(SX+9.72*np.cos(a),y,SZ+9.72*np.sin(a)) for a in A],.05,8,.01,1)
    # projecteurs de service (blanc froid) sous la première coursive
    for i in range(12):
        a=(i+.5)*2*np.pi/12
        x,z=SX+9.2*np.cos(a),SZ+9.2*np.sin(a);k.boite('sombre',x,5.05,z,.34,.12,.34,.02,ry=-a);k.boite('froid',x,4.985,z,.26,.02,.26,.004,ry=-a)
    # plasma confiné : âme lumineuse et trois filaments torsadés dans la colonne de verre
    M('ame','bfe4ff','lueur',em=11);M('filet','5db8ff','lueur',em=16)
    k.cyl('ame',(SX,3.3,SZ),(SX,14.6,SZ),.17,n=20)
    rg=np.random.default_rng(8)
    for q in range(3):
        a=q*2.094+np.linspace(0,9.5,70);r=.62+.22*np.sin(np.linspace(0,14,70)+q)+rg.normal(0,.035,70)
        k.tuyau('filet',[(SX+r[i]*np.cos(a[i]),3.3+11.3*i/69,SZ+r[i]*np.sin(a[i])) for i in range(70)],.03,6,.01,1)
    # réglettes verticales sur les pilastres et couronne haute
    for i in range(12):
        a=(i+.5)*2*np.pi/12;x,z=SX+9.72*np.cos(a),SZ+9.72*np.sin(a)
        for y in(3.1,7.9,12.2): k.boite('sombre',x,y,z,.1,1.7,.2,.02,ry=-a);k.boite('froid',x-.055*np.cos(a),y,z-.055*np.sin(a),.02,1.56,.11,.006,ry=-a)
    for z in(-145.4,-147.8): plafonnier(k,6.68,3.12,z,1.1,'z','neutre')
    return fin(k)
def observateurs():
    return [(SX+r*np.cos(a),y,SZ+r*np.sin(a)) for r in(5.6,8.4) for y in(.6,1.7,4.6) for a in np.arange(12)*np.pi/6]+[(6.7,1.7,z) for z in(-142,-146,-149,-168.6)]+[(5,5,-150.5),(9,7,-151)]
def lumieres(g): g['monde'](HDR,.12,ROT)
