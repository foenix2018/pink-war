from zones.commun import *
from zones.arbres import arbre,lisiere
CENTRE=(1.2,2.0,-14.0);CIBLE=.3;DMAX=60
def loin(c): return (c[:,2]<-73)|(c[:,2]>9)|(c[:,0]<-15)|(c[:,0]>26)|((c[:,1]>9.6)&(c[:,2]<-52))
def terrain(x,z):
    d=np.maximum(0,np.maximum(np.maximum(-15-x,x-26),np.maximum(z-9,-250-z)));f=np.minimum(1,d/45)
    return -.08-.6*np.clip((-72-z)/6,0,1)+f*f*(5.5*np.sin(x*.031+1)*np.cos(z*.027)+6.5+2*np.sin(x*.07+z*.05))
def barre(k,mat,a,b,z,h,d):
    k.boite(mat,(a[0]+b[0])/2,(a[1]+b[1])/2,z,float(np.hypot(b[0]-a[0],b[1]-a[1])),h,d,.006,rz=float(np.arctan2(b[1]-a[1],b[0]-a[0])))
def geometrie():
    k=Kit();palette(k);M=k.mat
    M('asph','575551','asphalte',.4);M('trott','827e76','gravier',.75);M('dalle','8c8a84','sol',.6);M('beton','9a958b','beton',.8);M('helix','b3a78f','coffrage',.8);M('pare','8b8d8c','metal',.5,.25);M('bard','5b6670','metal',.42,.5);M('bards','3e4851','metal',.42,.5);M('toit','33383c','metal',.5,.5);M('vitre','4a5964','vitre',.06,1.);M('lum','ffcf96','lueur',em=1.6);M('herbe','485035','herbe',.95);M('ecorce','6e5f4c','ecorce',.9);M('feuille','8c9274','feuille',.8);M('brin','6d7a44','peint',.9);M('brin2','8a8a52','peint',.9);M('haie','46552f','peint',.95);M('loint','4b5648','peint',1.);M('blancp','d8d5cc','peint',.6)
    reprise(k,{1:None,2:None,3:None,4:'img',5:'img',7:'asph',8:'trott',9:'beton',10:'blancp',11:'asph',12:'beton',13:'bards',14:'bard',15:'toit',16:'chaud',17:'vitre',18:'pare',19:'vitre',20:'lum',21:'sombre',22:'jaune',23:'galva',24:'beton',25:'helix',26:'toit',27:'bard',28:'galva',29:'bards',30:'toit',31:'bard',32:'bard',33:'pare',34:'vitre',35:'vitre',36:'lum',37:'bards',251:'beton',252:'sombre',253:'acier',254:'charp',255:'rouge',256:'ambre',257:'jaune'},{},lambda c,q:(c[:,2]>-100));q=k.m[-1]==[i for i,t in enumerate(k.mt) if t.get('src')==5][0];k.P[-1][q]+=np.array([0,0,.16],'f4')
    # bornes lumineuses ramenées contre le muret, hors du passage
    Q=k.P[-1];q=np.zeros(len(Q),bool)
    for z in(-29.3,-25.15,-21.2,-17.35,-13.48): q|=((Q[:,:,0]>4.55)&(Q[:,:,0]<5.12)&(np.abs(Q[:,:,2]-z)<.3)&(Q[:,:,1]>.12)&(Q[:,:,1]<1.5)).all(1)
    Q[:,:,0]=np.where((Q[:,:,2]<-35.7)&(Q[:,:,2]>-76)&(Q[:,:,0]>2.7)&(Q[:,:,0]<4),2.7,Q[:,:,0]) # rien ne dépasse dans l'atelier ni les archives
    Q[q]+=np.array([.75,0,0],'f4')
    # la main courante jaune barrait l'accès au boîtier du sas (étape « Rétablir le sas ») : sa première travée est ouverte
    j=(k.m[-1]==k.T['jaune'])&(Q[:,:,0]>4.3).all(1)&(Q[:,:,0]<4.5).all(1)&(Q[:,:,2]>-16.3).all(1)&(Q[:,:,2]<-12.6).all(1)&(Q[:,:,1]<1.05).all(1);o=j&(Q[:,:,2]>-12.8).all(1)&(Q[:,:,2]<-12.6).all(1)&((Q[:,:,1]<.86)|(Q[:,:,1]>.96)).any(1)
    Q[j&~o,:,2]=np.minimum(Q[j&~o,:,2],-14.40);k.P[-1],k.N[-1],k.U[-1],k.m[-1]=[t[~o] for t in(k.P[-1],k.N[-1],k.U[-1],k.m[-1])]
    rg=np.random.default_rng(21)
    # pelouse praticable et terrain vallonné jusqu'à l'horizon
    k.quad('herbe',(-15,-.08,9),(26,-.08,9),(26,-.08,-76),(-15,-.08,-76))
    xs=np.concatenate([np.linspace(-150,-15,24),np.linspace(-15,26,8)[1:],np.linspace(26,160,24)[1:]]);zs=np.concatenate([np.linspace(130,9,22),np.linspace(9,-76,14)[1:],np.linspace(-76,-190,20)[1:]]);T=[]
    for i in range(len(xs)-1):
        for j in range(len(zs)-1):
            if -15<=xs[i]<26 and -76<zs[j]<=9: continue
            a,b,c,d=[(x,float(terrain(x,z)),z) for x,z in((xs[i],zs[j]),(xs[i+1],zs[j]),(xs[i+1],zs[j+1]),(xs[i],zs[j+1]))];T+=[[a,b,c],[a,c,d]]
    T=np.array(T,'f4');k.tri('herbe',T,np.concatenate([np.stack([-(terrain(T[...,0]+1,T[...,2])-terrain(T[...,0]-1,T[...,2]))/2,np.ones(T.shape[:2]),-(terrain(T[...,0],T[...,2]+1)-terrain(T[...,0],T[...,2]-1))/2],-1)]))
    # arbres du campus (mêmes emplacements que les anciens près de l'allée), puis bosquets et lisière
    for x,z,h in((-10.4,-5.4,10.5),(-9.0,-15.2,9.2),(-12.2,-24.6,11.),(11.2,-13.5,8.8),(16.2,-21.5,10.),(20.8,-10.5,9.4),(12.8,-1.5,9.8),(-12.6,3.5,10.)): arbre(k,x,-.08,z,h,rg)
    for i in range(16):
        a=rg.uniform(0,6.283);d=rg.uniform(38,70);x,z=5+d*np.cos(a),-20+d*np.sin(a)*1.1
        if -30<x<42 and z<12: continue
        arbre(k,x,float(terrain(x,z))-.1,z,rg.uniform(9,14),rg,0)
    lisiere(k,5,-28,terrain,170,rg,lambda x,z:not(-40<x<50 and z<14),64,112)
    # touffes d'herbe le long des bordures
    n=9000;X=np.concatenate([rg.uniform(-14.5,-7.4,n//2),rg.uniform(6.6,25,n//2)]);Z=rg.uniform(-34,8,n);g=np.sin(X*1.7)+np.sin(Z*1.3+X)+rg.normal(0,.6,n);q=(g>-.2)&~((np.abs(X+6.9)<.8)&(np.abs(Z+9)<3.6));X,Z=X[q],Z[q];n=len(X);h=rg.uniform(.05,.17,n);a=rg.uniform(0,6.283,n);w=.012;y=-.08;L=rg.uniform(.02,.09,n);b=a+1.57
    P=np.stack([np.stack([X-w*np.cos(a),np.full(n,y),Z-w*np.sin(a)],1),np.stack([X+w*np.cos(a),np.full(n,y),Z+w*np.sin(a)],1),np.stack([X+L*np.cos(b),y+h,Z+L*np.sin(b)],1)],1);s=rg.random(n)<.7;up=np.tile(np.array([0,1,.05]),(n,3,1))
    for t,nm in((s,'brin'),(~s,'brin2')): k.tri(nm,np.concatenate([P[t],P[t][:,[0,2,1]]]),np.concatenate([up[t],up[t]]))
    # JANUS : pignon vitré, couverture à joints debout, longs pans en panneaux
    x0,x1,xa,yb,yh=2.85,18.05,10.45,8.32,12.02;zf=-35.06;pente=lambda x:yb+(yh-yb)*(1-abs(x-xa)/(x1-xa))
    k.tri('vitre',[[(x0,yb,zf),(x1,yb,zf),(xa,yh,zf)]])
    for x in np.arange(x0+1.27,x1-.6,1.27): k.boite('bard',x,(yb+pente(x))/2,zf+.05,.09,pente(x)-yb,.12,.01)
    for y in(yb+.09,yb+1.3): e=(x1-xa)*(1-(y-yb)/(yh-yb));k.boite('bard',xa,y,zf+.06,2*e,.11,.13,.01)
    for s in(-1,1): xe=xa+s*(x1-xa+.35);barre(k,'bards',(xe,yb-.1),(xa,yh+.09),zf+.1,.34,.26)
    for a,b in(((xa,yh+.05),(x1+.3,yb-.1)),): k.quad('toit',(a[0],a[1],-35.0),(b[0],b[1],-35.0),(b[0],b[1],-52.95),(a[0],a[1],-52.95))
    for z in np.arange(-35.4,-52.9,-.62): barre(k,'toit',(xa,yh+.07),(x1+.3,yb-.08),z,.05,.03)
    k.quad('beton',(18.2,.02,-35.1),(18.2,.02,-52.9),(18.2,8.44,-52.9),(18.2,8.44,-35.1));k.quad('beton',(2.71,.02,-52.9),(2.71,.02,-35.1),(2.71,8.44,-35.1),(2.71,8.44,-52.9))
    for z in np.arange(-36.6,-52,-3.4):
        k.boite('bards',18.24,4.2,z,.1,8.3,.16,.01);k.boite('sombre',18.23,5.6,z-1.7,.08,1.5,2.3,.01);k.boite('vitre',18.28,5.6,z-1.7,.02,1.3,2.1,0)
    k.tuyau('galva',[(18.5,8.3,-35.3),(18.5,8.3,-52.8)],.07,10);k.tuyau('galva',[(18.45,8.2,-52.4),(18.3,7.9,-52.4),(18.3,.05,-52.4)],.05,10,.2)
    return fin(k)
def observateurs(): return [(x,y,z) for x in(-3,.5,3.8) for y in(.8,1.7,3.5) for z in(5,-3,-9,-16,-23,-30,-36)]+[(x,1.7,z) for x in(-11,10,20) for z in(3,-8,-20,-29)]+[(0,1.7,-44),(0,1.7,-55),(0,1.7,-63),(7.8,1.7,-32),(8,1.7,-38)]
def lumieres(g): g['monde'](HDR,1.5,ROT,SOL,15,SOLC,.03)
