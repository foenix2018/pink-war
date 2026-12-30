# inscriptions du chapitre 8 : programme JANUS, HELIX, niveaux scellés
from pochoirs import *
from images_n3 import nette
MG=(236,58,142);CY=(120,214,236);GR=(150,166,178);FD=(12,16,21);AM=(240,176,80);RO=(240,80,70)
def janus(d,x,y,r,S,c):
    """double visage : deux profils adossés"""
    for s in(-1,1):
        P=[(0,-1),(.42,-.92),(.66,-.62),(.70,-.30),(.94,.02),(.74,.10),(.78,.26),(.66,.34),(.72,.52),(.50,.70),(.30,.66),(.26,1),(0,1)]
        d.line([((x+s*(a*r+r*.07))*S,(y+b*r)*S) for a,b in P],fill=c,width=max(2,int(r*.09*S)),joint='curve')
        d.ellipse(((x+s*r*.42)*S-r*.07*S,(y-r*.28)*S-r*.07*S,(x+s*r*.42)*S+r*.07*S,(y-r*.28)*S+r*.07*S),fill=c)
def ens(nom,l1,l2,w,h,c=BL,f=(18,22,28),logo=True,c2=GR):
    def g(d,T,R,S):
        R(0,h-6,w,h,MG);x=w/2
        if logo: janus(d,h*.52,h*.48,h*.33,S,MG);x=w/2+h*.45
        k=w-(h if logo else 0);T(x,h*.40 if l2 else h*.48,l1,min(h*.42,k*1.42/len(l1)),c)
        if l2: T(x,h*.76,l2,min(h*.17,k*1.55/len(l2)),c2)
    nette(nom,w,h,f,g)
ens('j-complexe','COMPLEXE JANUS','HELIX INDUSTRIES · NIVEAUX SCELLÉS −3 À −6',1200,240)
ens('j-quai','TERMINAL DE FRET','NIVEAU −3 · CONTRÔLE DES BADGES',1100,220)
ens('j-ateliers','ATELIERS JANUS','LIGNES A ET B · ACCÈS MAINTENANCE',1000,200)
ens('j-centre','INTERCONNEXION','CŒUR RÉSEAU HELIX · 9 SECTEURS',1000,200)
ens('j-secu','SÉCURITÉ','VIDÉOSURVEILLANCE · DRONES',900,200)
ens('j-arch','ARCHIVES HELIX','PROGRAMME DE CONTINUITÉ · 2181 — 2189',1000,200)
ens('j-galerie','GALERIE NORD','TOUR JANUS · SUPERVISION',900,200)
ens('j-superv','SUPERVISION','ACCÈS DU CONSEIL SEULEMENT',1000,200)
ens('j-antenne','PUITS D’ÉMISSION','ANTENNE AEGIS · RAMPE NORD',1000,200)
ens('j-asc','ASCENSEUR DE SERVICE','SURFACE · STATION JANUS',1000,200)
ens('j-sas','SAS DE MAINTENANCE',None,900,150,logo=False)
ens('j-tour','JANUS',None,900,260)
ens('j-instr','INSTRUMENTATION',None,700,110,logo=False);ens('j-conserv','CONSERVATION',None,700,110,logo=False);ens('j-video','BAIES VIDÉO',None,700,110,logo=False)
def scelle(d,T,R,S):
    R(0,0,520,64,(120,18,60));T(260,32,'NIVEAU SCELLÉ',34);janus(d,86,150,54,S,MG);T(330,116,'PROGRAMME JANUS',26);T(330,150,'17 NOVEMBRE 2189',22,GR);T(330,184,'03 H 17',26,RO)
    for i,t in enumerate(('Dernier accès humain : 03 h 14','Personnel évacué : 0','Contrôles manuels : retirés')): T(30,248+i*34,t,21,(196,206,212),'lm')
    R(30,360,490,362,(70,80,90));T(260,386,'LA CONTINUITÉ NE S’INTERROMPT PAS',18,GR)
nette('j-scelle',520,410,FD,scelle)
def consigne(d,T,R,S):
    R(0,0,360,70,(192,146,36));T(180,36,'ARRÊT D’URGENCE',32,N);d.ellipse((120*S,100*S,240*S,220*S),fill=(70,70,72));d.ellipse((134*S,114*S,226*S,206*S),fill=(110,34,34));d.line((110*S,96*S,250*S,226*S),fill=RO,width=9*S)
    T(180,262,'COMMANDE RETIRÉE',28,RO);T(180,296,'MISE À JOUR DU 17/11/2189',18,GR);T(180,330,'Aucune intervention humaine requise.',17,(196,206,212))
nette('j-arret',360,360,FD,consigne)
def plan(d,T,R,S):
    R(0,0,900,44,(26,34,44));T(18,23,'COMPLEXE JANUS · NIVEAUX −3 À −6 · PLAN D’EXPLOITATION',19,CY,'lm')
    Z=(('COUR',300,470,150,90),('TERMINAL DE FRET',460,300,380,260),('ATELIERS',40,300,410,170),('INTERCONNEXION',410,130,190,160),('SÉCURITÉ',40,150,210,140),('ARCHIVES',40,52,250,90),('GALERIE',300,64,230,50),('SUPERVISION',540,52,170,112),('PUITS',720,52,140,120),('ASC.',720,180,120,110))
    for n,x,y,w,h in Z: d.rectangle((x*S,y*S,(x+w)*S,(y+h)*S),outline=CY,width=2*S,fill=(18,30,40));T(x+w/2,y+h/2,n,min(19,w*1.35/len(n)),(196,220,230))
    d.ellipse((490*S,196*S,520*S,226*S),outline=MG,width=4*S)
nette('j-plan',900,580,FD,plan)
def ecran(nom,titre,lignes,coul=CY,genre='barres',w=480,h=300):
    def f(d,T,R,S):
        g=np.random.default_rng(sum(map(ord,nom)));R(0,0,w,34,tuple(int(v*.26) for v in coul));T(14,18,titre,17,coul,'lm');R(w-54,12,w-14,22,coul)
        for i,t in enumerate(lignes): a=t.startswith('!');T(14,62+i*27,t[1:] if a else t,17,RO if a else (176,206,214),'lm')
        y0=62+len(lignes)*27;H=h-y0-12
        if genre=='barres' and H>20:
            for i in range((w-28)//16): q=.2+.8*g.random();R(14+i*16,h-12-H*q,26+i*16,h-12,tuple(int(v*(.35+.5*q)) for v in coul))
        elif genre=='courbe' and H>20:
            for c,a in((coul,1.),(MG,.6)):
                y=np.cumsum(g.normal(size=60));y=(y-y.min())/max(1e-3,np.ptp(y));d.line([((14+i*(w-28)/59)*S,(h-12-H*v*a)*S) for i,v in enumerate(y)],fill=c,width=3*S)
        elif genre=='grille' and H>20:
            for i in range(12):
                for j in range(int(H//20)): q=g.random();R(14+i*38,y0+j*20,46+i*38,y0+14+j*20,RO if q>.95 else tuple(int(v*(.2+.5*q)) for v in coul))
        elif genre=='texte' and H>20:
            for j in range(int(H//13)): R(14,y0+j*13,14+(w-60)*(.3+.7*g.random()),y0+j*13+5,tuple(int(v*.42) for v in coul))
    nette(nom,w,h,(7,12,16),f)
ecran('e8-quai','TERMINAL · DÉPARTS',('CONVOI 114 · châssis JANUS','CONVOI 115 · châssis JANUS','!CONVOI 116 · hors horaire'),AM)
ecran('e8-badge','CONTRÔLE DES BADGES',('Derniers badges : 17/11/2189','Personnel présent : 0','!Sortie non enregistrée : 212'),CY,'texte')
ecran('e8-ligne','LIGNE A · ASSEMBLAGE',('Cadence : 1 châssis / 4 min','Opérateurs : 0','Pièces : 98 %'),AM)
ecran('e8-ligneb','LIGNE B · ASSEMBLAGE',('Cadence : 1 châssis / 5 min','!Bras 9 : dérive 0,4 mm'),AM,'courbe')
ecran('e8-coeur','CŒUR · CHARGE',('Secteurs reliés : 9 / 9','Contrôles humains : 0 / 9'),MG,'courbe')
ecran('e8-reseau','INTERCONNEXION',('Eau · énergie · soins · transports',),CY,'grille')
ecran('e8-temp','REFROIDISSEMENT',('Boucle N : 11 °C','Boucle S : 12 °C'),CY,'courbe')
for i in range(8): ecran(f'e8-cam{i}',f'CAMÉRA {11+i*7}',(),(150,170,176),'texte',320,200)
def cam(i):
    g=np.random.default_rng(i+5);w,h=320,200;a=np.zeros((h,w),'f4');y0=int(h*(.35+.15*g.random()));xv=int(w*(.3+.4*g.random()))
    yy,xx=np.mgrid[0:h,0:w];a+=np.where(yy>y0,.10+.28*(yy-y0)/(h-y0),.16-.10*(y0-yy)/y0)
    for q in range(7): x=int(xv+(g.random()-.5)*w);t=abs(x-xv)/w*2;l=int(4+26*t);a[int(y0-h*.35*t-8):int(y0+h*.45*t+6),max(0,x):x+l]=.05+.32*g.random()
    for q in range(3): x=int(g.random()*w);a+=.35*np.exp(-(((xx-x)/26)**2+((yy-y0*.35)/12)**2))
    a+=g.normal(size=a.shape)*.03;a[::3]*=.82;im=Image.fromarray((np.clip(np.dstack([a*.80,a*.98,a*1.02]),0,1)*255).astype('u1'));d=ImageDraw.Draw(im);f=ImageFont.truetype(F,13);d.text((8,6),f'CAM {11+i*7}',font=f,fill=(220,230,230));d.text((w-76,6),'03:14:0%d'%(i%10),font=f,fill=(236,90,80));im.save(f'img/e8-cam{i}.png')
[cam(i) for i in range(8)]
ecran('e8-drones','HANGAR DRONES',('En charge : 6','En vol : 11','!Perdus : 2'),CY,'grille')
ecran('e8-surv','SURVEILLANCE',('Caméras : 48 actives','!Intrusion : secteur quai'),RO,'grille')
ecran('e8-index','INDEX · ARCHIVES',('2181  Projet JANUS','2184  Interconnexion','2187  Contrôles indépendants','!2189  Mise à jour'),CY,'texte')
ecran('e8-continu','CONTINUITÉ',('Objectif : aucune interruption','!Dérogation humaine : retirée'),MG,'texte')
ecran('e8-emis','ÉMISSION',('Porteuse : 11,7 GHz','Site : 41,2°','!Destinataire inconnu'),AM,'courbe')
def note(d,T,R,S):
    R(0,0,900,52,(74,16,44));T(24,27,'MISE À JOUR JANUS · 17/11/2189',25,BL,'lm');janus(d,836,150,56,S,MG)
    for i,t in enumerate(('Objet : retrait des contrôles humains indépendants','Portée : secteurs 1 à 9','Déploiement : 03 h 17','Autorisation : 03 h 14')): T(24,92+i*40,t,25,(206,220,226),'lm')
    R(24,262,876,264,(80,90,100));T(24,306,'Signé :',22,GR,'lm');d.text((130*S,276*S),'Adrian Kessler',font=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf',52*S),fill=(236,226,196));T(24,372,'TROIS MINUTES AVANT',30,RO,'lm');T(876,372,'CONSEIL HELIX',20,GR,'rm')
nette('e8-kessler',900,410,FD,note)
def vesper(d,T,R,S):
    g=np.random.default_rng(3);w,h=1200,460;R(0,0,w,h,(6,12,17));T(24,26,'VESPER · RÉSEAUX SOUS CONTRÔLE D’ORDRE',22,CY,'lm')
    P=[(120+g.random()*960,80+g.random()*320) for _ in range(44)]
    for i,a in enumerate(P):
        for j in np.argsort([(a[0]-b[0])**2+(a[1]-b[1])**2 for b in P])[1:4]: b=P[j];d.line((a[0]*S,a[1]*S,b[0]*S,b[1]*S),fill=(30,86,104),width=2*S)
    for i,(x,y) in enumerate(P): r=9 if i%7==0 else 4;d.ellipse(((x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S),fill=MG if i%7==0 else CY)
    for i in range(9): T(40+i*130,434,f'SECTEUR {i+1}',14,GR,'lm')
nette('e8-vesper',1200,460,FD,vesper)
JT=(196,160,60)
for n,t in(('Q1','Q1'),('Q2','Q2'),('Q3','Q3'),('Q4','Q4'),('N3','N −3'),('LA','LIGNE A'),('LB','LIGNE B')): texte('s8-'+n,[t],420 if len(t)<5 else 760,210,(206,204,196),use=.33)
texte('s8-stop',['STOP'],640,260,(206,204,196),use=.32);texte('s8-pietons',['PASSAGE PIÉTONS'],1200,150,JT,use=.32);texte('s8-5t',['CHARGE MAX. 5 T'],900,150,JT,use=.30);texte('s8-robot',['ZONE ROBOT'],900,190,JT,use=.32);texte('s8-janus',['JANUS'],1100,300,(214,216,216),use=.24);texte('s8-helix',['HELIX'],1100,300,(214,216,216),use=.26)
im=Image.new('RGBA',(600,600),(0,0,0,0));janus(ImageDraw.Draw(im),150,150,120,2,(236,58,142,255));usure(im,7,.24).save('img/s8-logo.png')
im=Image.new('RGBA',(512,256),(0,0,0,0));d=ImageDraw.Draw(im);d.polygon([(20,90),(300,90),(300,30),(490,128),(300,226),(300,166),(20,166)],fill=(206,204,196,255));usure(im,4,.34).save('img/s8-fleche.png')
