from zones.commun import *
CENTRE=(7.0,2.0,-177.5);CIBLE=0.27;ZA,ZB=-167.9,-188.45
def geometrie():
    k=Kit();palette(k);M=k.mat;M('mur','6f7074','coffrage',.78);M('sol','4b4b52','sol',.2);M('acierf','3f444c','metal',.42,.5);M('rack','7d8087','metal',.4,.5);M('blancL','e6ecff','lueur',em=34);M('rose','ff4a9c','lueur',em=8);M('cyan','58d6ee','lueur',em=3)
    reprise(k,{112:None,113:'sol',114:None,115:'img',116:'img',117:None,118:'sol',119:'mur',120:'sombre',121:'rack',122:'blancL',123:'acierf',124:'rose',125:'charp',126:'rack',127:'cyan',128:'joint',129:'soub',130:'acier',131:'ivoire',132:'laiton',133:'ecran'},{},lambda c,q:(c[:,2]<ZA)&(c[:,2]>ZB)&(c[:,0]>-1.6)&(c[:,0]<14.6))
    # 85 cm entre l'estrade et la console : trop étroit pour un trajet obligatoire. L'estrade s'arrête 70 cm plus tôt (1,55 m libres)
    for q in range(len(k.P)):
        P=k.P[q];bas,haut=P.min(1),P.max(1)
        garde=(bas[:,1]>.93)&(haut[:,2]<-187.79)&(bas[:,2]>-188.125) # ventilateur mural, au bout du garde-corps
        poteau=(bas>[4.79,1.1,-180.53]).all(1)&(haut<[4.87,2.07,-180.45]).all(1) # devient le poteau d'angle
        estrade=(haut[:,0]<5.58)&(haut[:,0]>5.45)&(haut[:,1]<2.12)&(bas[:,2]>-188.16)&(haut[:,2]<-180.4)&~garde
        placard=(bas>[3.52,.12,-180.525]).all(1)&(haut<[5.46,1.16,-180.32]).all(1)
        x=P[estrade][:,:,0];x[x>5.45]-=.70;P[estrade,:,0]=x
        P[placard,:,0]=3.50+(P[placard][:,:,0]-3.53)*(1.26/1.92)
        k.P[q],k.N[q],k.U[q],k.m[q]=[t[~poteau] for t in(k.P[q],k.N[q],k.U[q],k.m[q])]
    # un raidisseur du mur tombait dans l'ouverture de sortie : il s'arrête au-dessus du linteau
    for q in range(len(k.P)):
        o=(k.P[q].min(1)>[8.6,.1,-188.45]).all(1)&(k.P[q].max(1)<[9.0,6.45,-188.05]).all(1)&(k.m[q]==k.T['sombre']);k.P[q],k.N[q],k.U[q],k.m[q]=[t[~o] for t in(k.P[q],k.N[q],k.U[q],k.m[q])]
    k.entre('sombre',(8.69,3.42,-188.38),(8.91,6.38,-188.12),.012)
    k.quad('joint',(-1.3,.002,-173.2),(14.3,.002,-173.2),(14.3,.002,-188.4),(-1.3,.002,-188.4))
    for z in(-169.6,-172.0): plafonnier(k,6.68,3.09,z,1.1,'z','neutre')
    # éclairage de travail neutre, câbles d'ancrage gainés, tirants
    for x in(4.4,9.6): 
        for z in(-175.4,-178.6): plafonnier(k,x,5.5,z,1.8,'x','neutre',6.2)
    plafonnier(k,11.6,5.3,-185.4,1.8,'x','neutre',6.2)
    for i in range(3):
        z=-175.2-i*4.4
        for q in(-.14,0,.14): k.tuyau('noir',[(14.05,.1,z+q),(14.05,4.6,z+q),(12.6,5.75+q*.4,z+q),(8.6,5.75+q*.4,z+q)],.045,12,.4)
        for y in(.6,2.0,3.4): k.boite('acier',14.06,y,z,.07,.06,.46,.01)
        k.coffret('soub','noir',14.17,1.3,z-1.3,.8,1.2,.22,(-1,0,0),['vVert','ambre','vVert'])
    k.chemin('galva',(.2,5.2,-173.6),(.2,5.2,-180.2),.36,.08,[('cable',.02),('noir',.016),('cable',.014),('cuivre',.012)],6.3,2.2)
    k.extincteur('rouge','noir',-1.18,.85,-175.0,(1,0,0));prises(k,-1.2,.4,-177.4,(1,0,0))
    for z in(-174.2,-177.4): k.boite('mur',6.5,6.2,z,15.2,.42,.5,.02)
    for x in(-.6,13.6): k.boite('jaune',x,.012,-176.6,.08,.006,6.4,0)
    return fin(k)
def observateurs(): return [(x,y,z) for x in(0,3,6.5,10,13.2) for y in(.5,1.7,3.6) for z in(-174,-176.5,-179.3,-184.5,-187.6)]+[(6.7,1.7,-165),(6.7,1.7,-171),(9.6,1.7,-191),(2,3,-183),(4.8,3,-187)]
def lumieres(g): g['monde'](HDR,.12,ROT)
