# inscriptions du chapitre 3 : occupation du secteur 03, convoi, gare de fret, graffitis des habitants
from pochoirs import *
RG=(150,26,34);FD=(16,20,26)
def nette(nom,w,h,fond,dessin,S=2):
    im=Image.new('RGB',(w*S,h*S),fond);d=ImageDraw.Draw(im)
    T=lambda x,y,t,s,c=BL,anc='mm',f=F:d.text((x*S,y*S),t,font=ImageFont.truetype(f,int(s*S)),fill=c,anchor=anc);R=lambda x,y,a,b,c:d.rectangle((x*S,y*S,a*S,b*S),fill=c)
    dessin(d,T,R,S);im.resize((w,h),Image.LANCZOS).save(f'img/{nom}.png')
def losange(d,x,y,r,S,c): d.polygon([((x)*S,(y-r)*S),((x+r*.72)*S,y*S),(x*S,(y+r)*S),((x-r*.72)*S,y*S)],outline=c,width=int(r*.17*S));d.polygon([(x*S,(y-r*.45)*S),((x+r*.32)*S,y*S),(x*S,(y+r*.45)*S),((x-r*.32)*S,y*S)],fill=c)
def couvre(d,T,R,S):
    R(0,0,360,86,RG);losange(d,48,43,28,S,BL);T(212,32,'DIRECTOIRE DE VESPER',19);T(212,58,'SECTEUR 03',17)
    T(180,150,'COUVRE-FEU',50,(236,72,64));T(180,226,'20 H — 6 H',46);R(40,270,320,272,(90,100,110))
    for i,t in enumerate(('Restez derrière vos portes.','Éteignez vos lampes.','Les absents sont transférés','pour leur sécurité.')): T(180,304+i*32,t,21,(196,204,210))
    T(180,474,'SERVIR L’ORDRE',26,(236,72,64));T(180,506,'C’EST PROTÉGER LES VÔTRES',19,(196,204,210))
nette('couvrefeu',360,540,FD,couvre)
im=Image.open('img/couvrefeu.png').convert('RGB');q=Image.new('RGBA',(330,60),(0,0,0,0));ImageDraw.Draw(q).text((165,30),'Les ambulances non plus, normalement.',font=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf',19),fill=(236,226,190,255),anchor='mm');q=q.rotate(4,Image.BICUBIC,expand=True);im.paste(q,(12,404),q);im.save('img/couvrefeu.png')
def convoi(d,T,R,S):
    R(0,0,560,56,RG);T(280,28,'CONVOI 02',32)
    for i,(a,b) in enumerate((('PRISONNIERS','41'),('LOT TECHNIQUE','7'),('MOTIF','TRANSFERT PRIORITAIRE'),('DESTINATION','ANNEAU LOGISTIQUE'))): T(24,92+i*48,a,20,(140,156,168),'lm');T(536,92+i*48,b,24,(240,176,80) if i<3 else (236,72,64),'rm')
nette('convoi3',560,284,FD,convoi)
def ecran(nom,titre,lignes,coul=(120,214,226),barres=True,w=420,h=280):
    def f(d,T,R,S):
        R(0,0,w,34,tuple(int(v*.28) for v in coul));T(14,18,titre,17,coul,'lm')
        for i,t in enumerate(lignes): T(14,62+i*28,t,17,(236,72,64) if t.startswith('!') else (176,206,214),'lm') if not t.startswith('!') else T(14,62+i*28,t[1:],17,(240,96,80),'lm')
        if barres:
            r=np.random.default_rng(len(titre));[R(14+i*20,h-20-int(8+r.random()*56),28+i*20,h-20,(lambda q:tuple(int(v*q) for v in coul))(.35+.5*r.random())) for i in range((w-28)//20)]
    nette(nom,w,h,(8,14,18),f)
ecran('ecr-manifeste','MANIFESTE · CONVOI 02',('41 prisonniers · 7 au lot technique','Destination : Anneau logistique','!Hadi, A. : non coopératif','Vérins : banc de levage'))
ecran('ecr-relais','RELAIS A3 · PYLÔNE 03',('Liaison ORDRE : active','Message déposé : S. Ravel','!Barrage 03 verrouillé','Poste électrique : coupé'))
ecran('ecr-carte','SECTEUR 03 · ITINÉRAIRE',('Avenue → barrage 03','Échangeur : bretelle fragilisée','Gare de fret, voie 2','!Train sanitaire 7 en attente'),(150,196,255))
ecran('ecr-usine','LIGNE R · RECONDITIONNEMENT',('Unités en ligne : 6','Cadence : 1 unité / 9 min','Pièces récupérées : 71 %','!Ne pas interrompre'),(255,176,90))
ecran('ecr-regul','RÉGULATION · VOIE 2',('Train sanitaire 7 · 4 voitures','Destination : Anneau logistique','Une ambulance · non contrôlée','!Convoi 02 : arrivé, quai B'),(120,214,226))
ecran('ecr-cellule','RÉTENTION · MODULES R-01 / R-02',('Personnel de l’annexe : 4','Affectation : convoi suivant','!Accès réservé au Directoire'),(255,120,96),False)
ecran('ecr-soins','DIAGNOSTIC · SALLE 2',('Pouls 112 · SpO₂ 91 %','Tension 9 / 6','!Secteur : hors tension'),(120,226,170))
def enseigne(nom,l1,l2,w,h,fond,c=BL,c2=None):
    def f(d,T,R,S): T(w/2,h*.38 if l2 else h/2,l1,min(h*.44,w*1.36/len(l1)) if l2 else h*.56,c);l2 and T(w/2,h*.78,l2,min(h*.20,w*1.40/len(l2)),c2 or c)
    nette(nom,w,h,fond,f)
enseigne('ens-soins','DISPENSAIRE','SECTEUR 03 · ANNEXE MÉDICALE',900,220,(18,58,46),BL,(150,214,186))
enseigne('ens-gare','GARE DE FRET','LIGNE DE L’ANNEAU',1100,240,(24,34,48),BL,(150,176,206))
enseigne('ens-relais','RELAIS A3',None,560,120,(24,34,48))
enseigne('ens-usine','RECONDITIONNEMENT','UNITÉ 3 · ACCÈS RÉSERVÉ AUX MACHINES',1200,240,(34,20,22),(244,96,80),(214,150,140))
enseigne('ens-voie','VOIE 2','TRAIN SANITAIRE 7',560,200,(24,34,48),BL,(240,176,80))
def arret(d,T,R,S): R(0,0,360,60,(24,52,86));T(180,30,'AVENUE DES SECOURS',24);T(180,104,'LIGNE 12',34,(40,60,84));T(180,150,'SERVICE SUSPENDU',26,(170,40,40));[T(24,196+i*26,t,17,N,'lm') for i,t in enumerate(('Hôpital des Épars','Dispensaire','Échangeur','Gare de fret'))]
carton('arret',360,320,(206,204,194),arret,8,.10)
def ptexte(*a,use=.30,**k): texte(*a,use=min(use,.36)*.5,**k)      # marquages encore lisibles : l'usure n'emporte aucune lettre
ptexte('p-atelier',['ATELIER TECHNIQUE'],1500,200,B,use=.22);ptexte('p-depot',['DÉPÔT 03'],1100,300,B,use=.22);ptexte('p-directoire',['DIRECTOIRE — LOGISTIQUE'],1500,170,(226,90,78),use=.20)
ptexte('p-quai',['QUAI CENTRAL'],900,150,B);ptexte('p-regul',['RÉGULATION'],900,150,B);ptexte('p-voie1',['1'],200,240,J);ptexte('p-voie2',['2'],200,240,J);ptexte('p-r01',['R-01'],420,180,B);ptexte('p-r02',['R-02'],420,180,B);ptexte('p-t01',['T-01'],420,180,J);ptexte('p-t02',['T-02'],420,180,J)
ptexte('p-barrage',['BARRAGE 03','ARRÊT OBLIGATOIRE'],1100,300,B,use=.20);ptexte('p-hauteur',['3,80 m'],420,160,N);ptexte('p-anneau',['ANNEAU LOGISTIQUE ↑'],1300,180,B,use=.26);ptexte('p-secours',['SECOURS'],1200,260,B,use=.42)
# graffitis : pinceau, coulures
def graffiti(nom,lignes,w,h,c,g,pol='/usr/share/fonts/truetype/freefont/FreeSansBoldOblique.ttf'):
    import os
    S=2;im=Image.new('RGBA',(w*S,h*S),(0,0,0,0));d=ImageDraw.Draw(im);r=np.random.default_rng(g);H=h*S/len(lignes);P=pol if os.path.exists(pol) else F
    for i,t in enumerate(lignes):
        f=ImageFont.truetype(P,int(H*.70));b=d.textbbox((0,0),t,font=f);k=min(1.,w*S*.92/(b[2]-b[0]));f=ImageFont.truetype(P,int(H*.70*k));x=w*S*.04
        for ch in t: y=H*(i+.46)+r.normal(0,H*.025);d.text((x,y),ch,font=f,fill=c+(255,),anchor='lm',stroke_width=int(H*.012),stroke_fill=c+(255,));x+=d.textlength(ch,font=f)*1.02
    x=np.asarray(im).copy();a=x[...,3]
    for _ in range(26):
        u=int(r.integers(0,w*S));c_=np.where(a[:,u]>120)[0]
        if len(c_): y=int(c_[-1]);L=int(r.uniform(.05,.28)*h*S);e=int(r.integers(2,5));x[y:min(h*S,y+L),max(0,u-e):u+e]=(*c,210)
    im=Image.fromarray(x).filter(ImageFilter.GaussianBlur(1.6)).resize((w,h),Image.LANCZOS);usure(im,g,.24).save(f'img/{nom}.png')
graffiti('g-ouson',['OÙ SONT-ILS ?'],1100,260,(214,206,192),4);graffiti('g-rendez',['RENDEZ','LES ABSENTS'],900,420,(226,72,120),7);graffiti('g-41',['41 PERSONNES','41 NOMS'],1100,360,(214,206,192),9);graffiti('g-nuit',['ILS PRENNENT LA NUIT'],1200,220,(96,186,224),12);graffiti('g-convoi',['PAS UN CONVOI DE PLUS'],1300,230,(226,72,120),15)
