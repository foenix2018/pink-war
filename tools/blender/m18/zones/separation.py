from zones.commun import *
CENTRE=(9.5,1.9,-125.0);CIBLE=0.24;ZA,ZB=-119.16,-144.1
CX,CZ,CR=15.97,-129.99,2.965
def geometrie():
    k=Kit();palette(k);M=k.mat;M('mur','a7aaa6','metal',.55);M('murs','59646c','metal',.5,.25);M('sol','55585a','terrazzo',.18);M('email','d3d8d6','metal',.35);M('neural','c79bff','lueur',em=7);M('chrome','b9c2c8','metal',.2,.75)
    reprise(k,{60:'img',61:'img',62:'img',63:'img',64:'img',65:None,66:'sol',67:None,69:'mur',70:'murs',71:'joint',72:'blanc',73:'charp',74:'email',75:'noir',76:'noir',77:'verre',78:'laiton',79:'peinture',80:'verre',81:'neural',82:'sombre',83:'email',84:'acier',85:'verre',86:'laiton',87:'email',88:'acier',89:'joint',90:'soub',91:'laiton'},{},lambda c,q:(c[:,2]<ZA)&(c[:,2]>ZB)&(c[:,0]>3.9)&(c[:,0]<19.8))
    k.quad('joint',(4,.002,ZA),(19.7,.002,ZA),(19.7,.002,ZB),(4,.002,ZB))
    # éclairage : réglettes de la halle, couronne au-dessus de la cellule, atelier et réserve
    for x in(6.2,10.4): 
        for z in(-121.4,-124.2,-127.0,-129.8): plafonnier(k,x,5.05,z,1.7,'z','froid',5.6)
    for z in(-133.4,-136.0,-138.2):
        for x in(6.1,9.8): plafonnier(k,x,3.52,z,1.4,'x','neutre',3.72)
    for z in(-141.2,-143.0): plafonnier(k,8.2,4.6,z,1.6,'x','froid',5.6)
    A=np.arange(49)*2*np.pi/48;k.tuyau('chrome',[(CX+2.55*np.cos(a),5.42,CZ+2.55*np.sin(a)) for a in A],.07,12,.01,1);k.tuyau('froid',[(CX+2.55*np.cos(a),5.345,CZ+2.55*np.sin(a)) for a in A],.03,8,.01,1)
    # azote liquide : conduites givrées vers la cellule, vase de Dewar, vannes
    for i,(y,c) in enumerate(((5.0,'galva'),(4.78,'bleu'),(4.6,'galva'))): k.tuyau(c,[(19.3-i*.12,.05,-121.0-i*.16),(19.3-i*.12,y,-121.0-i*.16),(17.4-i*.2,y,-122.4),(16.6-i*.25,y,-126.9),(16.6-i*.25,5.35,-127.6)],.05-i*.008,14,.3)
    for z in(-121.05,-122.05):
        k.cyl('chrome',(19.05,.1,z),(19.05,1.15,z),.34,n=32,ch=.05);k.cyl('chrome',(19.05,1.15,z),(19.05,1.32,z),.3,.1,n=32);k.cyl('noir',(19.05,.0,z),(19.05,.1,z),.36,n=24);k.cyl('acier',(19.05,1.32,z),(19.05,1.48,z),.06,n=20);k.boite('laiton',19.05,1.45,z,.18,.05,.05,.01);k.cyl('rouge',(19.05,1.48,z),(19.05,1.55,z),.045,n=16);k.boite('bleu',18.72,.8,z,.01,.2,.26,.003)
    # gaines, chemins de câbles et sprinklers de la halle
    k.gaine('galva',(18.6,4.9,-119.6),(18.6,4.9,-143.6),.25,1.2,'acier',5.68)
    k.chemin('galva',(4.75,4.35,-119.6),(4.75,4.35,-130.9),.34,.08,[('cable',.018),('bleu',.012),('noir',.02),('cable',.014),('laiton',.01)],5.68,2.2)
    k.tuyau('rouge',[(12.2,5.25,-119.4),(12.2,5.25,-143.8)],.036,12)
    for z in np.arange(-121,-143,-3): k.cyl('rouge',(12.2,5.25,z),(12.2,5.08,z),.015,n=10);k.cyl('acier',(12.2,5.08,z),(12.2,5.05,z),.028,n=12)
    k.extincteur('rouge','noir',4.2,.85,-122.9,(1,0,0));k.coffret('blanc','noir',4.19,1.5,-125.2,.6,.8,.16,(1,0,0),['vVert','vVert','ambre'])
    for z in(-121.2,-127.6): prises(k,4.19,.4,z,(1,0,0))
    for z in np.arange(-120.2,-143,-2.6): k.boite('soub',19.56,.6,z,.05,1.2,2.5,.012)
    k.boite('acier',6.03,.002,-119.2,2.24,.022,.22,.003)   # seuil depuis la chambre
    return fin(k)
def observateurs(): return [(x,y,z) for x in(5.4,8.2,11,13,18.9) for y in(.5,1.7,3.4) for z in(-120,-123.5,-126.8,-133.2,-136,-140,-143.2)]+[(16,1.7,-124),(16,1.7,-135),(6,1.7,-116),(6.7,1.7,-147)]
def lumieres(g):
    g['monde'](HDR,.3,ROT);b=g['bpy'];l=b.data.lights.new('n','POINT');l.energy=260;l.color=(.72,.45,1);l.shadow_soft_size=.5;o=b.data.objects.new('n',l);b.context.collection.objects.link(o);o.location=(CX+.92,-(CZ+.57),3.2)
