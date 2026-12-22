from zones.commun import *
from zones.arbres import arbre
CENTRE=(38,2.2,-41.8);DMAX=45;EXPO=DEHORS*1.95;MOUILLE=1.;SALE=1.1
def loin(c): return (c[:,1]>13)|(c[:,2]<-51.6)|(c[:,2]>-32.2)&(c[:,0]>14)|(c[:,0]>66.6)
def test(c,q):
    if q['top'].startswith(('Annexe','Boutique','Carrefour')) or q['i']<4: return False
    a=(c[:,0]>-13.3)&(c[:,0]<=13.1)&(c[:,2]>-46)&(c[:,2]<=-37.21)&(c[:,1]<9);b=(c[:,0]>13.1)&(c[:,0]<68.2)&(c[:,2]>-53)&(c[:,2]<-31)
    return a|(b if not q['top'].startswith('AEGIS') or 1 else b)
def piece(q): return 'porteG' if 'Quartier04_Porte_G' in q['chemin'] else 'porteD' if 'Quartier04_Porte_D' in q['chemin'] else None
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(13)
    Reprise(k)(test,force={251:None,222:None,252:None,253:None,24:'asph',27:None,34:None},part=piece)
    # rive de toiture du hangar côté desserte
    k.boite('gris',0,7.62,-37.42,26.4,.12,.34,.02);k.tuyau('galva',[(-12.7,7.5,-37.5),(12.7,7.5,-37.5)],.07,10)
    for x in(-12.6,12.4): k.tuyau('galva',[(x,7.45,-37.5),(x,7.2,-37.42),(x,.12,-37.42),(x,.05,-37.6)],.05,10,.12)
    # avenue : rails de caniveau, tampons, passages pour piétons effacés, places
    for x,z in((22.8,-40.2),(36.4,-43.6),(49.2,-40.8),(5.2,-43.2),(60.3,-42.6)):
        k.cyl('sombre',(x,-.01,z),(x,.010,z),.42,n=36);k.cyl('gris',(x,0,z),(x,.013,z),.35,n=36)
        for i in range(-3,4): k.boite('sombre',x+i*.09,.0145,z,.022,.004,.5*np.sqrt(1-(i/4)**2),0)
    for i in range(9): k.boite('ivoireu',20.0,.0035,-45.2+i*.98,2.6,.003,.46,0)
    # câbles aériens et lanternes tendues d'une façade à l'autre
    for x in(17.6,31.2,44.8,58.2):
        P=[(x+q*.05,6.6-1.05*np.sin(np.pi*q/12)+(0 if q else 0),-48.6+q*(13.6/12)) for q in range(13)]
        k.tuyau('cable',P,.012,6,.01,1)
        c=P[6];k.cyl('gris',(c[0],c[1]-.32,c[2]),(c[0],c[1],c[2]),.03,n=8);k.cyl('gris',(c[0],c[1]-.40,c[2]),(c[0],c[1]-.30,c[2]),.22,.06,n=22);k.cyl('ambre' if x in(17.6,44.8) else 'opale',(c[0],c[1]-.45,c[2]),(c[0],c[1]-.39,c[2]),.17,n=22)
    # arbres qui ont percé les trottoirs, lierre des façades, herbes folles
    for x,z,h in((41.6,-36.0,8.2),(57.9,-47.6,7.2),(18.4,-47.7,6.4)):
        arbre(k,x,-.05,z,h,rg,1);eclats(k,'dalle',x,z,.6,.6,14,rg,0,(.05,.16))
        for i in range(5): a=i*1.257+.3;k.boite('dalle',x+.62*np.cos(a),.07,z+.62*np.sin(a),.55,.07,.5,.01,ry=-a,rz=.16)
    for x,z,n,L,H in((14.8,-49.0,1,6,7.5),(27.0,-34.62,-1,7.5,9),(37.4,-49.0,1,5.5,8.5),(48.6,-34.62,-1,6.5,10),(58.2,-49.0,1,5.5,9.5),(-12.8,-45.12,1,4.5,3.2),(-3.2,-45.12,1,6.5,3.1),(8.2,-45.12,1,4,3.)): lierre(k,(x,0,z),(1,0,0),(0,1,0),(0,0,n),L,H,rg,6,(.48,.85))
    for z,L in((-44.9,5.4),): lierre(k,(-12.72,0,z),(0,0,1),(0,1,0),(1,0,0),L,3.2,rg,8,(.42,.7))
    lierre(k,(64.7,0,-48.4),(0,0,1),(0,1,0),(-1,0,0),6.5,4.6,rg,7,(.45,.8))
    for x,z,r,h in((16.2,-35.3,.7,1.1),(33.8,-35.2,.6,.9),(46.8,-35.1,.7,1.2),(62.4,-47.9,.8,1.5),(63.9,-36.6,.7,1.3),(41.2,-48.3,.6,1.),(-12.2,-44.6,.6,1.1),(12.2,-45.0,.5,.8),(-6.4,-44.95,.45,.6)): buisson(k,x,0,z,r,h,rg,24)
    n=9000;c=rg.random(n);X=rg.uniform(13.5,65,n);Z=np.where(c<.3,-46.62+rg.normal(0,.09,n),np.where(c<.6,-36.62+rg.normal(0,.09,n),np.where(c<.8,-48.75+np.abs(rg.normal(0,.12,n)),-34.8-np.abs(rg.normal(0,.12,n)))));q=(np.sin(X*.9+Z)+np.sin(X*2.3)+rg.normal(0,.5,n)>.05)&~((X>23)&(X<33)&(Z<-46));touffes(k,X[q],Z[q],.01,rg,(.05,.26))
    n=2600;X=rg.uniform(-12.8,12.8,n);Z=np.where(rg.random(n)<.6,-45.05+np.abs(rg.normal(0,.14,n)),-37.5-np.abs(rg.normal(0,.05,n)));q=(np.sin(X*1.3)+rg.normal(0,.5,n)>0)&~((X>-1.2)&(X<5.6)&(Z>-39));touffes(k,X[q],Z[q],0,rg,(.05,.22))
    # gravats tombés des corniches, papiers, sacs de sable d'un ancien poste
    for x,z,n_ in((29.5,-35.2,40),(51.5,-48.2,46),(60.5,-35.4,40),(38.6,-48.2,26)): eclats(k,'betons',x,z,1.5,.45,n_,rg,.02,(.03,.24));eclats(k,'briques',x+.4,z,1.6,.5,n_//2,rg,.02,(.03,.11))
    sacs(k,15.1,-46.2,1.571,5,4,rg);sacs(k,16.4,-45.0,0,4,3,rg)
    for x,z,r in((-10.9,-39.2,0),(-10.9,-39.2,.05),(-10.9,-39.2,-.04)): palette_bois(k,x,.146*(r!=0)*(1 if r>0 else 2),z,r)
    for x,z,a,b,w in((19.5,-42.3,2.2,.9,.1),(27.6,-39.2,1.8,.7,.2),(43.3,-42.8,2.6,1.,-.1),(53.7,-39.6,1.9,.8,.3),(35.8,-37.6,1.5,.5,0),(-6.2,-41.6,1.6,.7,.4),(10.1,-41.4,1.3,.6,.2)): flaque(k,x,z,a,b,rg,.005,w)
    T=[]
    for i in range(620):
        x,z=rg.uniform(14,64.5),rg.uniform(-48.6,-34.8);a=rg.uniform(0,6.28);s=rg.uniform(.025,.055);y=.02 if -46.5<z<-36.7 else .09;u=np.array([np.cos(a),rg.uniform(-.2,.2),np.sin(a)])*s;v=np.array([-np.sin(a),rg.uniform(-.2,.2),np.cos(a)])*s*.6;p=np.array([x,y,z]);T+=[[p-u,p+v,p+u],[p-u,p+u,p-v]]
    k.tri('fane',T,np.tile(np.array([0,1,0],'f4'),(len(T),3,1)));return fin(k)
def contexte():
    k=Kit();palette(k);vehicules(k,lambda c,q:(c[:,2]<-34)&(c[:,2]>-49)&(c[:,0]<60));k.quad('gris',(-.75,0,-37.15),(5.05,0,-37.15),(5.05,5.45,-37.15),(-.75,5.45,-37.15))
    k.boite('toitg',0,7.5,-25,26,.2,24,0);k.boite('toitg',28,3.8,-57.5,13,.2,14.6,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(15,21,28,35,42,49,56,63) for y in(.6,1.7,3.2) for z in(-47.4,-44,-40,-36)]+[(x,y,z) for x in(-11,-5,1,7,11.5) for y in(.6,1.7,3) for z in(-44.4,-41,-38.2)]+[(2,1.7,-33),(28,1.7,-52),(28,1.7,-56),(4,1.7,-28)]
def lumieres(g): jour(g)
