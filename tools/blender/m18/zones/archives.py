from zones.commun import *
CENTRE=(10.5,2.0,-63.0);CIBLE=0.34;ZA,ZB=-53.05,-78.1
def geometrie():
    k=Kit();palette(k);M=k.mat;M('mur','a39a88','platre',.8);M('sol','5a554d','terrazzo',.2);M('acoust','6b4a2e','bois',.5);M('ray','39464a','metal',.5,.25)
    P,N,m,j=reprise(k,{42:None,43:'sol',46:'img',47:'img',48:'img',49:'sol',50:'mur',51:'ray',52:'verre',53:'charp',54:'blanc',55:'sombre',56:'chaud',57:'noir',58:'kraft',59:'carton'},{58:(['kraft','cartonf','bois'],[.55,.35,.1]),59:(['carton','papier','kraft','bleu','gris'],[.45,.2,.2,.05,.1])},lambda c,q:(c[:,2]<ZA)&(c[:,2]>ZB)&(c[:,0]>2.6)&(c[:,0]<18.3))
    # lambris acoustique à tasseaux, mur droit et fond
    for z0,z1 in((-54.2,-57.3),(-58.3,-61.4),(-62.4,-65.5),(-66.5,-69.6),(-70.6,-73.7),(-74.7,-77.6)):
        k.boite('noir',17.925,2.35,(z0+z1)/2,.03,3.5,z0-z1,.004);k.boite('boisf',17.9,.56,(z0+z1)/2,.05,.1,z0-z1,.006);k.boite('boisf',17.9,4.12,(z0+z1)/2,.05,.06,z0-z1,.006)
        for z in np.arange(z1+.04,z0-.02,.075): k.boite('acoust',17.895,2.35,z,.036,3.44,.042,.004)
    # fichiers à tiroirs le long du mur droit
    rg=np.random.default_rng(8)
    for z in np.arange(-70.9,-73.6,-.52):
        k.boite('soub',17.72,.72,z,.34,1.44,.5,.01)
        for q in range(5): k.boite('ray',17.54,.2+q*.27,z,.02,.25,.47,.006);k.boite('laiton',17.525,.24+q*.27,z,.014,.03,.1,.004);k.boite('papier',17.527,.17+q*.27,z,.006,.03,.09,0)
    livres(k,17.86,1.45,-73.6,-70.8,.24,-1,rg)
    # échelle roulante sur rail devant les rayonnages
    k.tuyau('laiton',[(4.72,4.1,-57.9),(4.72,4.1,-67.1)],.018,10)
    for z in(-58.2,-61,-64,-66.8): k.boite('laiton',4.66,4.1,z,.12,.03,.03,.004)
    for z in(-63.2,-63.68):
        k.profil('boisf',[(-.014,-.035),(.014,-.035),(.014,.035),(-.014,.035)],(5.02,.08,z),(4.74,4.05,z),(1,0,0));k.cyl('noir',(5.02,.05,z-.015),(5.02,.05,z+.015),.05,n=18);k.cyl('laiton',(4.74,4.1,z-.02),(4.74,4.1,z+.02),.035,n=16)
    for q in np.arange(.35,3.9,.29): x=5.02-.28*q/4;k.boite('boisf',x,q,-63.44,.1,.022,.46,.004)
    # gaine rectangulaire, diffuseurs, chemins de câbles, sprinklers
    k.boite('galva',14.9,7.25,-65.5,.75,.42,24.6,.01)
    for z in np.arange(-54.2,-78,-1.25): k.boite('acier',14.9,7.25,z,.82,.49,.035,.004)
    for z in(-57.5,-63.5,-69.5,-75.0): k.grille('blanc','noir',14.5,7.22,z,.7,.24,(-1,0,0),6)
    k.chemin('galva',(6.6,7.0,-53.3),(6.6,7.0,-77.9),.3,.07,[('cable',.016),('noir',.013),('cable',.01),('noir',.018)],8.2,2.4)
    k.tuyau('rouge',[(12.7,7.55,-53.2),(12.7,7.55,-77.9)],.04,12)
    for z in np.arange(-54.8,-78,-3): k.cyl('rouge',(12.7,7.55,z),(12.7,7.36,z),.016,n=10);k.cyl('acier',(12.7,7.36,z),(12.7,7.32,z),.03,n=12);k.cyl('acier',(12.7,7.55,z-.05),(12.7,7.55,z+.05),.052,n=16)
    # plinthes, sécurité, prises
    for x,s in((17.93,-1),(2.97,1)): k.boite('boisf',x,.07,-65.5,.03,.14,24.8,.005)
    k.extincteur('rouge','noir',17.93,.9,-62.0,(-1,0,0));k.extincteur('rouge','noir',17.93,.9,-74.1,(-1,0,0));k.coffret('blanc','noir',17.93,1.55,-57.8,.42,.6,.12,(-1,0,0),['vVert','vVert','ambre'])
    for z in(-61.9,-65.95,-70.15): prises(k,17.93,.4,z,(-1,0,0))
    # lampe d'architecte et dossiers ouverts sur le bureau
    k.boite('noir',15.05,.8,-66.45,.18,.03,.18,.01)
    k.boite('acier',9.65,.002,-78.11,3.3,.022,.16,.003)   # seuil vers le bunker
    return fin(k)
def observateurs(): return [(x,y,z) for x in(5.6,8.2,10.8,14,16.8) for y in(.5,1.7,4.2) for z in(-54,-59,-64,-69,-74,-77.5)]+[(3.4,1.7,-58),(3.4,1.7,-68.2),(3.4,1.7,-77),(8.5,1.7,-45),(10.4,1.7,-84)]
def lumieres(g): g['monde'](HDR,1.5,ROT,SOL,6,SOLC,.03)
