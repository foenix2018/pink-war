from zones.commun import *
from zones.arbres import arbre,lisiere
CENTRE=(9.6,2.2,-206.0);CIBLE=0.3;DMAX=60;ZA,ZB=-188.45,-231
def vantaux(k):
    """la porte est tranchée en son milieu : deux vantaux qui coulissent dans la façade"""
    k.mat('tranche','2a3036','lueur',em=.16)
    P,N,U,m=fend(*[np.concatenate(x) for x in(k.P,k.N,k.U)],np.concatenate(k.m),np.ones(sum(map(len,k.P)),bool),0,9.6);k.P,k.N,k.U,k.m=[P],[N],[U],[m]
    for s in(-1,1): # champ des vantaux : tôle, dents d'emboîtement, joint lumineux
        k.boite('tranche',9.6+s*.012,6.28,-224.27,.018,11.3,.86,0)
        for i,y in enumerate(np.arange(1.3,11.6,.92)): k.boite('tranche',9.6+s*.05,y,-224.27+(.2 if (i%2)==(s>0) else -.2),.09,.5,.3,.01)
        k.boite('braise',9.6+s*.024,6.28,-223.98,.008,11.0,.035,0)
    return fin(k)
def cercle(x,y,z,r,n=48): a=np.arange(n+1)*math_tau/n;return [(x+r*np.cos(t),y+r*np.sin(t),z) for t in a]
math_tau=6.283185307
def sas(k):
    """derrière la porte : la salle de l'anneau, visible dès que les vantaux s'écartent, et le corps du bâtiment"""
    M=k.mat;M('tole','3e454b','metal',.42,.55);M('masse2','87827a','coffrage',.8);M('toit2','33383c','metal',.5,.5);M('tolec','8d9499','metal',.5,.1);M('toled','757d84','metal',.45,.15)
    X0,X1,Z0,Z1,Y0,Y1=2.75,16.45,-224.95,-229.95,.42,12.75
    # coque : dos, côtés, plafond, planchers de part et d'autre du tunnel
    k.entre('murs',(X0-.35,-.6,Z1-.35),(X1+.35,Y1+.35,Z1));k.entre('murs',(X0-.35,Y1,Z0),(X1+.35,Y1+.35,Z1))
    k.entre('murs',(X0-.35,-.6,Z0),(X0,Y1+.35,Z1));k.entre('murs',(X1,-.6,Z0),(X1+.35,Y1+.35,Z1))
    for a,b in((X0,6.97),(12.27,X1)):
        k.entre('tole',(a,.26,-223.1),(b,Y0,Z1),.01)
        for z in np.arange(-225.5,-229.8,-.62): k.boite('sombre',(a+b)/2,Y0+.004,z,b-a-.3,.008,.05,0)
        for z in(-223.42,-225.08): k.boite('jaune',(a+b)/2,Y0+.006,z,b-a,.01,.09,0)
    # fond de joint continu : sans lui, le ciel passe entre les tôles
    k.entre('joint',(X0,Y0-.2,Z1-.02),(X1,Y1,Z1+.004),0)
    for x,s in((X0,1),(X1,-1)): k.entre('joint',(x-s*.02,Y0-.2,Z1),(x+s*.004,Y1,Z0),0)
    # dos : tôles, poteaux, poutres
    for i in range(5):
        for j in range(4): k.boite('tolec' if (i+j)%3 else 'toled',X0+(i+.5)*(X1-X0)/5,Y0+(j+.5)*(Y1-Y0)/4,Z1+.03,(X1-X0)/5-.05,(Y1-Y0)/4-.05,.06,.014)
    for x in(4.12,6.74,12.46,15.08): k.ipe('acierf',(x,Y0,Z1+.2),(x,Y1,Z1+.2),.26,.22,.014,(0,0,1))
    for y in(5.62,11.35): k.ipe('acierf',(X0,y,Z1+.19),(X1,y,Z1+.19),.26,.2,.014)
    # anneau du cœur au-dessus du tunnel
    c=(9.6,8.45);z=Z1+.36
    k.cyl('anthra',(*c,Z1+.06),(*c,z),2.42,n=64,ch=.03);k.tuyau('fonte',cercle(*c,z+.02,2.5,64),.16,14,.001,1);k.tuyau('acierp',cercle(*c,z+.06,1.98,64),.06,10,.001,1);k.tuyau('acierp',cercle(*c,z+.06,.98,48),.05,10,.001,1)
    for i in range(8):
        a=i*math_tau/8;k.boite('fonte',c[0]+1.48*np.cos(a),c[1]+1.48*np.sin(a),z+.05,.84,.4,.12,.03,rz=a);k.boite('acierp',c[0]+1.48*np.cos(a),c[1]+1.48*np.sin(a),z+.12,.5,.1,.04,.01,rz=a)
        a+=math_tau/16;k.boite('braise',c[0]+1.48*np.cos(a),c[1]+1.48*np.sin(a),z+.03,.78,.05,.03,0,rz=a)
    for i in range(24): a=(i+.5)*math_tau/24;k.cyl('acierp',(c[0]+2.24*np.cos(a),c[1]+2.24*np.sin(a),z),(c[0]+2.24*np.cos(a),c[1]+2.24*np.sin(a),z+.05),.045,n=8)
    k.cyl('fonte',(*c,z),(*c,z+.26),.72,n=40,ch=.05);k.cyl('braise',(*c,z+.26),(*c,z+.275),.36,n=32);k.tuyau('acierp',cercle(*c,z+.27,.46,36),.045,10,.001,1)
    # câbles de puissance, tuyauteries et vannes
    for s in(-1,1):
        X=lambda u:9.6+s*u
        for i,(r,m) in enumerate(((.085,'noir'),(.07,'cable'),(.085,'noir'),(.055,'bleu'))): d=i*.21;k.tuyau(m,[(X(2.35),9.35-d*1.6,z),(X(3.5),9.9-d,z+.35),(X(4.7-d*.5),9.1-d,z+.55),(X(4.95-d*.5),5.2,z+.42),(X(5.0-d*.5),1.75,z+.3)],r,9,.7,7)
        k.coffre('charp','acier',X(4.65),Y0,Z1+.45,1.35,1.35,.55,(0,0,1)) if hasattr(k,'coffre') else k.coffret('charp','acier',X(4.65),1.1,Z1+.2,1.35,1.3,.5,(0,0,1),['vVert','vVert','ambre'])
        for x,r,m in((6.1,.14,'galva'),(6.48,.1,'rouge')):
            k.cyl(m,(X(x),Y0,Z1+.62),(X(x),Y1,Z1+.62),r,n=20)
            for y in np.arange(1.5,12.6,1.85): k.cyl('acier',(X(x),y-.02,Z1+.62),(X(x),y+.02,Z1+.62),r*1.5,n=20);k.boite('charp',X(x),y+.1,Z1+.35,.05,.05,.6,.004)
        k.cyl('acier',(X(6.48),3.4,Z1+.62),(X(6.48),3.4,Z1+.98),.022,n=10);k.tuyau('rouge',cercle(X(6.48),3.4,Z1+.98,.17,20),.018,8,.001,1)
        for a in(0,2.094,4.188): k.cyl('rouge',(X(6.48),3.4,Z1+.98),(X(6.48)+.17*np.cos(a),3.4+.17*np.sin(a),Z1+.98),.01,n=6)
        # flancs : tôles, grilles, réglettes verticales, filet rose
        x=X0 if s<0 else X1;n=(-s,0,0)
        for i in range(2):
            for j in range(4): k.boite('tolec' if (i+j)%2 else 'toled',x-s*.03,Y0+(j+.5)*(Y1-Y0)/4,-226.2-(i+.5)*1.85,.06,(Y1-Y0)/4-.05,1.8,.014)
        k.grille('sombre','noir',x-s*.07,9.2,-228.2,1.3,1.0,n,8)
        for zz in(-227.3,-229.1): k.boite('charp',x-s*.09,4.2,zz,.07,2.7,.16,.012);k.boite('chaud',x-s*.13,4.2,zz,.02,2.5,.09,0)
        k.boite('rose',x-s*.07,6.55,-228.05,.03,.07,3.6,0)
    # plafond : poutres et réglettes suspendues
    for zz in(-226.0,-228.1): k.ipe('acierf',(X0,Y1-.16,zz),(X1,Y1-.16,zz),.3,.2,.014)
    for x in(5.6,9.6,13.6):
        for zz in(-226.9,-229.0): plafonnier(k,x,11.95,zz,2.6,'x','neutre',Y1)
    # tunnel : cerclages et conduits sur sa face extérieure
    for zz in(-225.5,-227.3,-229.1):
        k.boite('acierf',9.6,5.3,zz,5.66,.13,.22,.012);[k.boite('acierf',9.6+s*2.76,2.85,zz,.13,4.85,.22,.012) for s in(-1,1)]
    for x,r in((8.1,.09),(8.4,.06),(11.0,.09)): k.cyl('galva',(x,5.46,-224.95),(x,5.46,Z1+.06),r,n=14)
    # fond du tunnel : porte intérieure du cœur
    zf=-229.6
    for s in(-1,1):
        k.boite('acierf',9.6+s*2.28,2.72,zf,.36,4.36,.2,.02);k.boite('toled',9.6+s*1.055,2.53,zf-.02,2.08,3.94,.12,.025)
        for y in(1.05,2.0,3.05,4.0): k.boite('charp',9.6+s*1.18,y,zf+.05,1.6,.13,.05,.012)
        k.boite('braise',9.6+s*.02,2.53,zf+.045,.014,3.9,.012,0);k.coffret('charp','acier',9.6+s*2.28,1.75,zf+.1,.26,.42,.08,(0,0,1),['vRouge'] if s>0 else ['ambre'])
        for i in range(6): k.boite('jaune',9.6+s*(.25+i*.33),.7,zf+.046,.13,.2,.006,0,rz=-.6*s)
    k.boite('acierf',9.6,4.72,zf,4.92,.46,.24,.02);k.boite('charp',9.6,4.62,zf+.16,2.5,.08,.12,.012);k.boite('chaud',9.6,4.575,zf+.16,2.3,.02,.08,0)
    k.tuyau('acierp',cercle(9.6,2.53,zf+.09,.56,40),.055,10,.001,1);k.cyl('fonte',(9.6,2.53,zf+.03),(9.6,2.53,zf+.13),.34,n=32,ch=.02);k.cyl('braise',(9.6,2.53,zf+.13),(9.6,2.53,zf+.14),.13,n=24)
    # corps du bâtiment derrière la façade : volumes, acrotères, édicules
    for x,w,h,za,zb in((9.6,19,11.2,-230.3,-243),(-.6,5.9,8.2,-226.9,-238),(19.8,5.9,8.2,-226.9,-238)):
        k.entre('masse2',(x-w/2,-1.2,zb),(x+w/2,h,za),.03);k.boite('toit2',x,h+.1,(za+zb)/2,w+.3,.22,za-zb+.3,.02)
    for x,z,w in((5.4,-234.5,2.4),(13.2,-236.2,3.0)): k.boite('gris',x,11.95,z,w,1.3,1.8,.04);k.grille('sombre','noir',x,11.95,z+.92,w*.7,.9,(0,0,1),7)
    for x in(8.6,10.4): k.cyl('galva',(x,11.3,-233),(x,13.0,-233),.24,n=20);k.cyl('galva',(x,13.0,-233),(x,13.14,-233),.36,n=20)
def geometrie(porte=False):
    k=Kit();palette(k);M=k.mat;M('mur','84817b','coffrage',.8);M('murs','6c6a67','beton',.78);M('sol','4a4b50','asphalte',.42);M('acierf','424a54','metal',.42,.5);M('rose','ff4a9c','lueur',em=18);M('fonte','4e545c','metal',.38,.75);M('anthra','3a4148','metal',.42,.5);M('acierp','7c858e','metal',.3,.75);M('braise','ff5aa8','lueur',em=9)
    R={134:'noir',153:'joint',154:'fonte',155:'anthra',156:'acierp',157:'braise'} if porte else {135:'img',136:'img',137:None,138:None,139:None,140:None,141:'sol',142:'mur',143:'acierf',144:'gris',145:'sombre',146:'chaud',147:'jaune',148:'charp',149:'rose',150:'gris',151:'sombre',152:'ivoire'}
    reprise(k,R,{},lambda c,q:(c[:,2]<ZA)&(c[:,2]>ZB))
    if porte: return vantaux(k)
    # le couloir d'accès dépassait de 1,2 m dans la salle des ancrages : il commence au nu arrière du mur percé
    for q in range(len(k.P)):
        o=(k.P[q][:,:,0].min(1)>7.8)&(k.P[q][:,:,0].max(1)<11.5)&(k.P[q][:,:,1].max(1)<3.6)&(k.P[q][:,:,2].min(1)>-196.2);k.P[q][o,:,2]=np.minimum(k.P[q][o,:,2],-188.54)
    sas(k)
    M('herbe','444a34','herbe',.95);M('ecorce','6e5f4c','ecorce',.9);M('feuille','828a6c','feuille',.8);M('masse','8b867c','coffrage',.8);M('toit','33383c','metal',.5,.5);M('vitre','4a5964','vitre',.06,1.)
    # bâtiment des ancrages au-dessus du mur d'entrée : volume, acrotère, fenêtres hautes, édicules
    for x,w,h,z,d in((6.5,25,9.2,-184.5,11.2),(-9.5,7,6.4,-185.5,9.2),(23.5,9,7.4,-185.5,9.2)):
        if x==6.5: # percé au droit du couloir : sinon son mur bouchait la vue vers les ancrages
            for (x0,y0),(x1,y1) in(((-6,0),(7.96,9.2)),((11.28,0),(19,9.2)),((7.96,3.5),(11.28,9.2))): k.entre('masse',(x0,y0,-190.1),(x1,y1,-178.9),0)
            for q in range(len(k.P)): # ses faces tournées vers le percement se verraient depuis la salle des ancrages
                P=k.P[q];o=(k.m[q]==k.T['masse'])&((np.abs(P[:,:,0]-7.96)<.01).all(1)|(np.abs(P[:,:,0]-11.28)<.01).all(1)|((np.abs(P[:,:,1]-3.5)<.01).all(1)))
                k.P[q],k.N[q],k.U[q],k.m[q]=[t[~o] for t in(k.P[q],k.N[q],k.U[q],k.m[q])]
        else: k.boite('masse',x,h/2,z,w,h,d,.03)
        k.boite('toit',x,h+.09,z,w+.3,.2,d+.3,.02)
        zf=z-d/2-.02
        for i in range(int(w//2.6)):
            u=x-w/2+1.5+i*2.6
            if h>7: k.boite('sombre',u,h-1.7,zf,1.7,1.0,.1,.01);k.boite('vitre',u,h-1.7,zf-.06,1.5,.8,.02,0);k.boite('charp',u,h-1.7,zf-.08,.04,.8,.04,0)
        k.boite('gris',x-w*.28,h+.75,z,2.2,1.2,1.6,.04);k.grille('sombre','noir',x-w*.28-1.12,h+.75,z,1.2,.8,(-1,0,0),6);k.cyl('galva',(x+w*.3,h,z),(x+w*.3,h+1.5,z),.24,n=20);k.cyl('galva',(x+w*.3,h+1.5,z),(x+w*.3,h+1.62,z),.34,n=20)
    # versants boisés autour de la cour
    rg=np.random.default_rng(31);T=[]
    xs=np.concatenate([np.linspace(-120,-13,20),np.linspace(-13,33,8)[1:],np.linspace(33,140,20)[1:]]);zs=np.linspace(-120,-330,34);H=lambda x,z:-.6+np.minimum(1,np.maximum(0,np.maximum(np.maximum(-13-x,x-33),np.maximum(-233-z,z+176)))/40)**2*(9+4*np.sin(x*.05+2)*np.cos(z*.04))
    for i in range(len(xs)-1):
        for j in range(len(zs)-1):
            cx,cz=(xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2
            if -13<cx<33 and -233<cz<-140: continue
            a,b,c,d=[(x,float(H(x,z)),z) for x,z in((xs[i],zs[j]),(xs[i+1],zs[j]),(xs[i+1],zs[j+1]),(xs[i],zs[j+1]))];T+=[[a,b,c],[a,c,d]]
    k.tri('herbe',T)
    n=0
    while n<16:
        a=rg.uniform(0,6.283);d=rg.uniform(34,72);x,z=9.6+d*np.cos(a),-207+d*np.sin(a)
        if -17<x<37 and -236<z<-172 or z>-172 and -8<x<28: continue
        arbre(k,x,float(H(x,z))-.1,z,rg.uniform(9,14),rg,0);n+=1
    lisiere(k,9.6,-207,H,130,rg,lambda x,z:z<-172,56,100)
    return fin(k)
def loin(c): return (c[:,0]<-14)|(c[:,0]>34)|(c[:,2]<-234)
def observateurs(): return [(x,y,z) for x in(-1,4.5,9.6,14.5,20) for y in(.6,1.7,5.0) for z in(-190.5,-197,-203,-209,-215,-220)]+[(9.6,12,-206),(2,12,-214),(18,12,-214),(9.6,17,-196),(9.6,1.7,-224.6),(4.6,1.7,-221.5),(14.6,1.7,-221.5),(9.6,1.7,-226),(9.6,2.2,-229),(9.6,1.7,-184),(8.6,1.7,-228)]
def lumieres(g):
    g['monde'](HDR,1.5,ROT,SOL,12,SOLC,.03)
