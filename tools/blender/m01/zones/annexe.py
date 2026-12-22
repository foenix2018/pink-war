from zones.commun import *
CENTRE=(28,1.9,-57.5);DMAX=90;CIBLE=.14;SALE=.75
XT,ZT=(29.4,31.8),(-60.4,-58.2)   # toiture crevée
def test(c,q): return q['top'].startswith('Annexe')&(c[:,2]<0) if 0 else (c[:,2]<-49.7)&(c[:,2]>-63.95) if q['top'].startswith('Annexe') else False
def piece(q): return 'ouestG' if 'Annexe05_Ouest_G' in q['chemin'] else 'ouestD' if 'Annexe05_Ouest_D' in q['chemin'] else None
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(15)
    Reprise(k)(test,force={257:'mur',264:None,278:None,279:None},part=piece)
    bandeau(k,'mur','faience',1.55)
    for z,x0,x1 in((-53.17,22,25.3),(-53.17,30.5,34),(-63.72,22,26.6),(-63.72,29.6,34)): k.boite('vert',(x0+x1)/2,1.56,z,x1-x0,.045,.02,.004)
    for x,s in((21.98,1),(34.02,-1)): k.boite('vert',x,1.56,-58.45,.02,.045,10.6,.004);k.boite('noir',x,.07,-58.45,.025,.14,10.6,.004)
    # plafond : dalles sur ossature, chute autour de la brèche ; toiture au-dessus
    def libre(x,z): return not(XT[0]-.9<x<XT[1]+.3 and ZT[0]-.9<z<ZT[1]+.3)
    for x in np.arange(21.9,34.2,1.2): 
        for a,b in((-63.7,ZT[0]-.5),(ZT[1]+.4,-50.1)) if XT[0]-.5<x<XT[1]+.5 else ((-63.7,-50.1),): k.boite('blanc',x,3.33,(a+b)/2,.024,.03,b-a,0)
    for z in np.arange(-63.7,-50.1,.6):
        for a,b in((21.7,XT[0]-.5),(XT[1]+.5,34.3)) if ZT[0]-.4<z<ZT[1]+.4 else ((21.7,34.3),): k.boite('blanc',(a+b)/2,3.33,z,b-a,.03,.024,0)
        for x in np.arange(21.9,34.0,1.2):
            if not libre(x+.6,z+.3) or rg.random()<.035: continue
            a=min(x+1.188,34.3);k.quad('dalleplafond',(x+.012,3.334,z+.012),(a,3.334,z+.012),(a,3.334,z+.588),(x+.012,3.334,z+.588))
    for a,b,c,d in((21.5,XT[0],-64,-50),(XT[1],34.5,-64,-50),(XT[0],XT[1],-64,ZT[0]),(XT[0],XT[1],ZT[1],-50)): k.quad('betons',(a,3.62,c),(b,3.62,c),(b,3.62,d),(a,3.62,d));
    for i in range(26): # bords déchiquetés et fers
        s=i%4;u=rg.random();x,z=[(XT[0]+u*(XT[1]-XT[0]),ZT[0]),(XT[0]+u*(XT[1]-XT[0]),ZT[1]),(XT[0],ZT[0]+u*(ZT[1]-ZT[0])),(XT[1],ZT[0]+u*(ZT[1]-ZT[0]))][s];k.boite('betons',x,3.74,z,rg.uniform(.2,.5),.24,rg.uniform(.2,.5),.03,ry=rg.uniform(0,3))
        dx,dz=[(0,1),(0,-1),(1,0),(-1,0)][s];k.tuyau('rouille',[(x,3.70,z),(x+dx*.25,3.66,z+dz*.25),(x+dx*.42,rg.uniform(3.2,3.6),z+dz*.42)],.009,5,.08)
    for x,z,r in((XT[0]-.35,-59.6,.5),(30.4,ZT[1]+.35,-.6)): k.boite('dalleplafond',x,3.06,z,1.15,.02,.57,0,rz=r)
    lierre(k,(XT[0]+.1,1.9,ZT[0]+.05),(1,0,0),(0,1,0),(0,0,1),1.7,1.75,rg,9,(.34,.55));lierre(k,(XT[1]-.05,2.2,ZT[0]+.3),(0,0,1),(0,1,0),(-1,0,0),1.5,1.4,rg,9,(.34,.55))
    flaque(k,30.5,-59.2,.95,.7,rg,.046,.4);eclats(k,'betons',30.6,-59.3,.7,.6,34,rg,.04,(.01,.05));eclats(k,'dalleplafond',30.4,-59.0,.8,.7,22,rg,.04,(.015,.05))
    n=260;touffes(k,30.6+rg.normal(0,.35,n),-59.3+rg.normal(0,.3,n),.04,rg,(.04,.16))
    # plafonniers : ceux de l'accueil et du fond éclairent encore
    for x,z,on in((23.9,-55.2,1),(32.1,-55.2,1),(28.0,-55.8,0),(23.9,-59.2,0),(23.9,-62.4,1),(28.0,-62.2,1),(32.4,-62.6,0),(28.0,-51.4,1)):
        k.boite('blanc',x,3.31,z,1.2,.05,.32,.01);k.boite('froid' if on else 'opale',x,3.295,z,1.1,.04,.24,.008)
        for i in range(9): k.boite('alu',x-.5+i*.125,3.28,z,.006,.04,.24,0)
    # rails muraux d'oxygène et prises, affiches, chariot de linge, porte-manteau, fauteuil roulant
    for x,s in((21.98,1),(34.02,-1)):
        k.boite('alu',x+s*.03,1.30,-59.4,.06,.13,6.2,.012)
        for z in np.arange(-62,-56.6,.9): k.cyl('vert' if int(z*10)%2 else 'blanc',(x+s*.06,1.30,z),(x+s*.085,1.30,z),.028,n=14);prises(k,x,1.12,z+.3,(s,0,0))
    k.extincteur('rouge','noir',33.98,.85,-54.1,(-1,0,0));k.coffret('blanc','noir',22.0,1.75,-54.0,.4,.5,.12,(1,0,0),['vVert'])
    k.boite('alu',22.55,.45,-54.6,.5,.03,.62,.006);
    for i in range(7): k.boite(['drap','blancm','couv','drap','rose','drap','couv'][i],22.55,.49+i*.055,-54.6,.42,.05,.54,.016,seg=2)
    for a in(-.21,.21):
        for b in(-.27,.27): k.cyl('alu',(22.55+a,.05,-54.6+b),(22.55+a,.92,-54.6+b),.012,n=8);k.cyl('noir',(22.55+a-.012,.05,-54.6+b),(22.55+a+.012,.05,-54.6+b),.045,n=14)
    return fin(k)
def contexte():
    k=Kit();palette(k);Reprise(k)(lambda c,q:(c[:,0]>20)&(c[:,0]<36)&(c[:,2]>-50.4)&(c[:,2]<-47) if q['top'].startswith('Quartier') else False);Reprise(k)(lambda c,q:(c[:,2]>-76.6) if q['top'].startswith('Boutique') else False);k.quad('asph',(20,0,-38),(36,0,-38),(36,0,-47),(20,0,-47));return fin(k)
def observateurs(): return [(x,y,z) for x in(23,25.5,28,30.5,33) for y in(.5,1.7,2.7) for z in(-51.2,-54.2,-57,-60,-63.2)]+[(28,1.7,-46),(28,1.7,-42),(28,1.7,-66),(28,1.7,-70)]
def lumieres(g): jour(g);lampes(g,5)
