# plaques et marquages peints : lettres au pochoir, usées
from PIL import Image,ImageDraw,ImageFont,ImageFilter;import numpy as np
F='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
def usure(im,g,seuil=.30):
    w,h=im.size;r=np.random.default_rng(g);a=np.zeros((h,w))
    for k,p in((6,.5),(18,.3),(60,.2)):
        q=Image.fromarray((r.random((max(2,h*k//w+2),k+2))*255).astype('u1')).resize((w,h),Image.BICUBIC);a+=np.asarray(q)/255*p
    m=np.clip((a-seuil)/.10,0,1);x=np.asarray(im).copy().astype('f4');x[...,3]*=m;return Image.fromarray(x.astype('u1'))
def texte(nom,l,w,h,coul=(232,226,212),fond=None,serre=.80,use=.30,sous=None):
    S=2;im=Image.new('RGBA',(w*S,h*S),fond or (0,0,0,0));d=ImageDraw.Draw(im);n=len(l);H=h*S/(n+(.15 if not sous else .7))
    for i,t in enumerate(l):
        f=ImageFont.truetype(F,int(H*.80));b=d.textbbox((0,0),t,font=f);tw,th=b[2]-b[0],b[3]-b[1];q=Image.new('RGBA',(tw+8,int(H)),(0,0,0,0));ImageDraw.Draw(q).text((4-b[0],(H-th)/2-b[1]),t,font=f,fill=coul+(255,));k=min(serre,(w*S*.96)/tw);q=q.resize((max(1,int(q.width*k)),q.height),Image.LANCZOS);im.alpha_composite(q,((w*S-q.width)//2,int(H*(i+.08))))
    if sous: f=ImageFont.truetype(F,int(H*.26));b=d.textbbox((0,0),sous,font=f);d.text(((w*S-(b[2]-b[0]))/2,int(H*(n+.12))),sous,font=f,fill=coul+(230,))
    im=im.resize((w,h),Image.LANCZOS);usure(im,sum(map(ord,nom))%999,use).save(f'img/{nom}.png')
B=(232,226,212);J=(214,166,48);R=(226,70,58)
V=(120,206,150);N=(24,22,20);BL=(230,236,238)
texte('mc3t',['MONTE-CHARGE','CHARGE MAX. 3 T'],640,300,J);texte('radio',['LOCAL RADIO'],640,150,B,sous='147.3 MHz');texte('fleche',['MARCHÉ →'],640,150,B);texte('epars',['ON VEILLE LES UNS SUR LES AUTRES'],1400,210,(236,120,150),use=.33)
def carton(nom,w,h,fond,dessin,g=1,us=.16):
    """affiche imprimée : papier jauni, plis, coins usés"""
    S=2;im=Image.new('RGB',(w*S,h*S),fond);d=ImageDraw.Draw(im);T=lambda x,y,t,s,c=N,anc='mm',f=F:d.text((x*S,y*S),t,font=ImageFont.truetype(f,int(s*S)),fill=c,anchor=anc);R=lambda x,y,a,b,c:d.rectangle((x*S,y*S,a*S,b*S),fill=c)
    dessin(d,T,R,S);im=im.resize((w,h),Image.LANCZOS);r=np.random.default_rng(g);x=np.asarray(im,'f4')
    q=sum(np.asarray(Image.fromarray((r.random((max(2,h*k//w+2),k+2))*255).astype('u1')).resize((w,h),Image.BICUBIC),'f4')/255*p for k,p in((5,.5),(17,.3),(70,.2)));x*=(.80+.30*q)[...,None]
    for y in(h//2,): x[y-1:y+1]*=.82
    x[:,w//2-1:w//2+1]*=.90;a=np.where(q>us,255,0);Image.fromarray(np.dstack([np.clip(x,0,255),a]).astype('u1')).save(f'img/{nom}.png')
def recens(d,T,R,S):
    R(0,0,400,96,(132,30,38));T(200,34,'DIRECTOIRE DE VESPER',25,BL);T(200,68,'BAS-NIVEAUX · SECTEURS 1 À 9',16,BL);T(200,140,'RECENSEMENT',44);T(200,182,'OBLIGATOIRE',44)
    P=[((200+72*np.cos(t))*S,(285+72*np.sin(t))*S) for t in np.arange(6)*np.pi/3+np.pi/6];d.line(P+P[:2],fill=(132,30,38),width=9*S,joint='curve');d.polygon([(200*S,238*S),(226*S,300*S),(200*S,332*S),(174*S,300*S)],fill=(132,30,38));d.ellipse((190*S,278*S,210*S,298*S),fill=(214,204,178))
    for i,t in enumerate(('Présentez-vous au poste de contrôle','avec votre carte de rationnement.','Toute absence sera signalée.')): T(200,392+i*26,t,17)
    R(30,482,370,484,N);T(200,520,'SERVIR, C’EST ENTRER',26,(132,30,38));T(200,550,'DANS L’ORDRE',26,(132,30,38))
carton('recens',400,570,(214,204,178),recens,3)
def mcsec(d,T,R,S):
    R(0,0,300,64,(196,150,40));T(150,33,'CONSIGNES',28)
    for i,t in enumerate(('1. Fermer le vantail','2. Rester derrière la lisse','3. Aucun passager debout','    sur le chargement','4. En cas de panne :','    frapper trois coups')): T(20,100+i*44,t,20,N,'lm')
    T(150,372,'ARCHIVES VÉGÉTALES',16)
carton('mcsec',300,396,(206,200,184),mcsec,5,.12)
def picto(nom,fond,dessin):
    S=2;im=Image.new('RGBA',(256*S,256*S),(0,0,0,0));d=ImageDraw.Draw(im);d.rounded_rectangle((8*S,8*S,248*S,248*S),20*S,fill=fond+(255,));dessin(d,S);im=im.resize((256,256),Image.LANCZOS);usure(im,len(nom),.24).save(f'img/{nom}.png')
picto('croixp',(38,122,84),lambda d,S:(d.rectangle((104*S,52*S,152*S,204*S),fill=BL),d.rectangle((52*S,104*S,204*S,152*S),fill=BL)))
picto('ria',(164,34,34),lambda d,S:(d.ellipse((58*S,58*S,198*S,198*S),outline=BL,width=16*S),d.ellipse((108*S,108*S,148*S,148*S),fill=BL),d.rectangle((182*S,120*S,222*S,204*S),fill=BL)))
picto('danger',(206,160,40),lambda d,S:d.polygon([(x*S,y*S) for x,y in((146,38),(84,142),(124,142),(104,220),(176,110),(134,110),(158,38))],fill=N))

def hygiene(d,T,R,S):
    R(0,0,360,60,(38,112,84));T(180,31,'SE LAVER LES MAINS',25,BL)
    for i,(a,b) in enumerate((('1','Mouiller'),('2','Savonner 30 s'),('3','Rincer'),('4','S\u00e9cher'))): d.ellipse((34*S,(92+i*84)*S,86*S,(144+i*84)*S),fill=(38,112,84));T(60,118+i*84,a,28,BL);T(110,118+i*84,b,25,N,'lm')
    T(180,452,'L\u2019eau est rare : un gobelet suffit.',16)
carton('hygiene',360,490,(222,218,202),hygiene,7,.10)
def planning(d,T,R,S):
    T(260,30,'GARDES \u00b7 SEMAINE',26)
    for j in range(8): d.line([(20*S,(60+j*34)*S),(500*S,(60+j*34)*S)],fill=N,width=2*S)
    for i in range(6): d.line([((20+i*96)*S,60*S),((20+i*96)*S,298*S)],fill=N,width=2*S)
    L=['','MATIN','MIDI','SOIR','NUIT'];J_=['LUN','MAR','MER','JEU','VEN','SAM'];M_=['In\u00e8s','Sol','No\u00e9','Lina','Karim','In\u00e8s','Maud','Jo']
    for i in range(5): T(68+i*96,77,L[i],16)
    for j,q in enumerate(J_): T(68,111+j*34,q,16);[T(164+i*96,111+j*34,M_[(i*3+j*2)%8],16,(150,40,60) if (i+j)%4==0 else (40,60,110)) for i in range(4)]
carton('planning',520,350,(220,216,204),planning,9,.10)
def dessin(g):
    def f(d,T,R,S):
        r=np.random.default_rng(g);C=[(220,70,80),(60,110,200),(240,180,50),(70,160,90),(230,120,180)];R(0,150,240,176,C[3])
        for i in range(3): x=30+i*70+int(r.integers(-8,8));c=C[int(r.integers(5))];h=int(r.integers(46,72));d.line([(x*S,(150-h+22)*S),(x*S,(150-14)*S)],fill=c,width=9*S);d.ellipse(((x-11)*S,(150-h)*S,(x+11)*S,(150-h+22)*S),fill=(240,205,170));[d.line([(x*S,(150-16)*S),((x+q)*S,150*S)],fill=c,width=5*S) for q in(-9,9)];[d.line([(x*S,(150-h+34)*S),((x+q)*S,(150-h+44)*S)],fill=c,width=5*S) for q in(-18,18)]
        d.ellipse((186*S,14*S,226*S,54*S),fill=C[2]);[d.line([(x*S,20*S),((x+4)*S,44*S)],fill=C[1],width=3*S) for x in range(20,170,22)] if g%2 else R(150,70,210,150,C[g%5])
    return f
for i in range(4): carton(f'dessin{i}',240,176,(232,228,216),dessin(i+1),i+20,.06)
def carte(d,T,R,S):
    r=np.random.default_rng(4)
    for i in range(16):
        for j in range(10):
            if r.random()<.86: x,y=18+i*36,18+j*36;w,h=int(r.integers(18,31)),int(r.integers(18,31));R(x,y,x+w,y+h,(196,184,150) if r.random()<.7 else (176,160,128))
    d.line([(0,250*S),(180*S,214*S),(330*S,262*S),(600*S,206*S)],fill=(120,150,168),width=20*S,joint='curve');d.line([(300*S,0),(300*S,380*S)],fill=(230,220,190),width=11*S);T(300,20,'VESPER \u00b7 BAS-NIVEAUX',20)
    for x,y,t in((130,98,'ENCLAVE'),(395,150,'TRANSIT'),(470,300,'QUAI'),(210,320,'SERRES')): d.ellipse(((x-40)*S,(y-16)*S,(x+40)*S,(y+16)*S),outline=(170,40,50),width=3*S);T(x,y,t,13,(170,40,50))
carton('carte',600,375,(214,204,172),carte,11,.08)
def frequences(d,T,R,S):
    R(0,0,480,320,(34,46,44));c=(214,220,210)
    for i,t in enumerate(('147.3   ENCLAVE \u00b7 IN\u00c8S','151.0   SERRES (silence)','138.6   DIRECTOIRE \u00b7 cod\u00e9','162.4   QUAI ? convoi 03','','Relever \u00e0 chaque heure.','Ne jamais donner de nom.')): T(26,40+i*40,t,22,c if i!=3 else (240,150,150),'lm')
carton('frequences',480,320,(34,46,44),frequences,13,.02)

texte('marche',['MARCHÉ COUVERT · LES ÉPARS'],1400,190,(236,206,140),use=.27);texte('versserv',['← SOINS · RADIO'],640,150,B)
for a,t in(('boutpri','PRIMEURS'),('boutcor','CORDIER'),('boutépi','ÉPICIER')): texte(a,[t],900,140,(206,176,110),use=.42)
texte('epcaisse',['ENTRAIDE','DES ÉPARS'],480,230,(60,40,26),use=.36);texte('dircaisse',['DIRECTOIRE','RATION · LOT 03'],480,230,(140,34,40),use=.36)
def ban(nom,l1,l2,c,g):
    S=2;w,h=560,410;im=Image.new('RGBA',(w*S,h*S),(0,0,0,0));d=ImageDraw.Draw(im);d.rounded_rectangle((10*S,10*S,(w-10)*S,(h-10)*S),14*S,outline=c+(255,),width=6*S)
    for y,t,s in((96,l1,74),(h-78,l2,46)): d.text((w*S/2,y*S),t,font=ImageFont.truetype(F,s*S),fill=c+(255,),anchor='mm')
    cx,cy=w*S/2,h*S*.52
    if g==1: [d.ellipse((cx-r*S,cy-r*S,cx+r*S,cy+r*S),outline=c+(255,),width=8*S) for r in(22,46,70)]
    elif g==2: d.polygon([(cx-70*S,cy+44*S),(cx,cy-56*S),(cx+70*S,cy+44*S)],outline=c+(255,),width=9*S);d.rectangle((cx-14*S,cy+2*S,cx+14*S,cy+44*S),fill=c+(255,))
    else: [d.ellipse((cx+(i*62-24)*S,cy-24*S,cx+(i*62+24)*S,cy+24*S),outline=c+(255,),width=8*S) for i in(-1,0,1)]
    usure(im.resize((w,h),Image.LANCZOS),g+40,.24).save(f'img/{nom}.png')
ban('b1','VEILLE','ON RESTE',(238,222,184),1);ban('b2','UN TOIT','POUR TOUS',(232,226,206),2);ban('b3','ENSEMBLE','ON PARTAGE',(66,38,26),3)
def epcouvre(d,T,R,S):
    T(200,50,'COUVRE-FEU',44,(150,34,44));T(200,96,'22 H \u2014 5 H',34);R(30,122,370,125,N)
    for i,t in enumerate(('\u00c0 l\u2019appel : fermer les rideaux,','couper les guirlandes,','compter les enfants.','','La grille reste \u00e0 la manivelle.','Personne ne sort seul.')): T(200,164+i*34,t,20)
    d.ellipse((150*S,392*S,250*S,492*S),outline=(150,34,44),width=7*S);T(200,442,'\u00c9PARS',19,(150,34,44));T(200,534,'In\u00e8s \u00b7 pour le conseil',17)
carton('epcouvre',400,570,(222,214,190),epcouvre,31,.10)
def ration(d,T,R,S):
    T(200,48,'PART DU JOUR',38)
    for i,(a,b) in enumerate((('Soupe','2 louches'),('Pain','1/4'),('Eau','3 gobelets'),('Conserve','1 pour 3'))): T(40,120+i*62,a,27,N,'lm');T(360,120+i*62,b,27,(150,34,44),'rm');R(40,148+i*62,360,149+i*62,N)
    T(200,420,'Les enfants d\u2019abord.',25);T(200,466,'Les bless\u00e9s ensuite.',25);T(200,512,'Le reste se partage.',25)
carton('ration',400,570,(226,218,196),ration,33,.10)

texte('postesoins',["POSTE D'INÈS"],760,170,(38,96,72),use=.24);texte('helixb',['HELIX · LIAISON PUBLIQUE'],1000,90,(150,30,40),use=.18)
def tag(nom,t,c,g):
    S=2;w,h=560,280;im=Image.new('RGBA',(w*S,h*S),(0,0,0,0));d=ImageDraw.Draw(im);f=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf',118*S);b=d.textbbox((0,0),t,font=f);k=min(1,(w*S*.9)/(b[2]-b[0]));f=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf',int(118*S*k))
    d.text((w*S/2+5*S,h*S/2+6*S),t,font=f,fill=(20,16,24,255),anchor='mm',stroke_width=10*S,stroke_fill=(20,16,24,255));d.text((w*S/2,h*S/2),t,font=f,fill=c+(255,),anchor='mm',stroke_width=3*S,stroke_fill=(240,236,230,255));r=np.random.default_rng(g)
    for _ in range(9): x=int(r.integers(60,w-60))*S;y=int(h*.62)*S;d.line([(x,y),(x,y+int(r.integers(20,80))*S)],fill=c+(220,),width=4*S)
    im=im.rotate(6,Image.BICUBIC).resize((w,h),Image.LANCZOS);usure(im,g,.20).save(f'img/{nom}.png')
for i,(t,c) in enumerate((('VEILLE',(226,60,130)),('ÉPARS',(70,190,210)),('ON RESTE',(238,176,60)),('NOUS',(160,110,230)))): tag(f'tag{i}',t,c,i+61)
def dirban():
    S=2;w,h=300,840;im=Image.new('RGBA',(w*S,h*S),(0,0,0,0));d=ImageDraw.Draw(im);c=(226,220,206,255);P=[((150+92*np.cos(t))*S,(250+92*np.sin(t))*S) for t in np.arange(6)*np.pi/3+np.pi/6];d.line(P+P[:2],fill=c,width=12*S,joint='curve');d.polygon([(150*S,192*S),(182*S,270*S),(150*S,310*S),(118*S,270*S)],fill=c);d.ellipse((138*S,240*S,162*S,264*S),fill=(110,28,40,255))
    for y,t,s in((430,'SERVIR',52),(500,'PROTÉGER',42),(566,'TENIR',52)): d.text((150*S,y*S),t,font=ImageFont.truetype(F,s*S),fill=c,anchor='mm')
    d.rectangle((40*S,640*S,260*S,645*S),fill=c);d.text((150*S,690*S),'DIRECTOIRE',font=ImageFont.truetype(F,34*S),fill=c,anchor='mm');usure(im.resize((w,h),Image.LANCZOS),77,.22).save('img/dirban.png')
dirban()
def recensl(d,T,R,S):
    R(0,0,650,300,(196,200,202));R(0,0,210,300,(132,30,38));P=[((105+62*np.cos(t))*S,(150+62*np.sin(t))*S) for t in np.arange(6)*np.pi/3+np.pi/6];d.line(P+P[:2],fill=BL,width=9*S,joint='curve');d.polygon([(105*S,110*S),(127*S,164*S),(105*S,190*S),(83*S,164*S)],fill=BL)
    T(430,70,'ILS ONT CHOISI',38);T(430,116,"L'ORDRE. ET VOUS ?",38);R(250,150,610,153,N);T(430,186,'12 400 volontaires cette ann\u00e9e.',22);T(430,218,'Logement. Rations. Uniforme.',22);T(430,262,'BUREAU DE LA TOUR DE TRANSIT',19,(132,30,38))
carton('recensl',650,300,(196,200,202),recensl,41,.05)
texte('transitz',['ZONE DE TRANSIT','CONTRÔLE OBLIGATOIRE'],900,400,(226,222,208),use=.30)
def consigne2(d,T,R,S):
    R(0,0,400,560,(214,210,198));R(0,0,400,96,(132,30,38));T(200,50,'CONTRÔLE',52,BL)
    for i,(a,b) in enumerate((('1','Présentez vos deux mains.'),('2','Déclarez tout système autonome.'),('3','Suivez la ligne rouge.'),('4','Ne parlez pas aux agents.'))): d.ellipse((34*S,(134+i*84)*S,84*S,(184+i*84)*S),fill=(132,30,38,255));T(59,160+i*84,a,32,BL);T(236,160+i*84,b,20,N)
    T(200,512,'DIRECTOIRE DE VESPER',22,(132,30,38))
carton('consigne2',400,560,(214,210,198),consigne2,51,.05)
texte('coffre2',['ARCHIVES SCELLÉES'],700,120,(226,216,196),use=.12);texte('quai2',['QUAI DU CONVOI'],700,120,(236,190,90),use=.12)
def carteville():
    S=2;w,h=1160,400;im=Image.new('RGBA',(w*S,h*S),(8,20,30,255));d=ImageDraw.Draw(im);r=np.random.default_rng(12);c=(90,190,220,255);f=(30,70,90,255)
    for i in range(0,w,40): d.line((i*S,0,i*S,h*S),fill=f,width=S)
    for i in range(0,h,40): d.line((0,i*S,w*S,i*S),fill=f,width=S)
    for _ in range(150): x,y=r.integers(20,820),r.integers(50,h-40);a,b=r.integers(10,46,2);d.rectangle((x*S,y*S,(x+a)*S,(y+b)*S),outline=c,width=S)
    P=[(40,330),(210,300),(330,210),(520,230),(640,120),(820,90)];d.line([(x*S,y*S) for x,y in P],fill=(255,90,80,255),width=5*S,joint='curve')
    for i,(x,y) in enumerate(P): d.ellipse(((x-9)*S,(y-9)*S,(x+9)*S,(y+9)*S),fill=(255,90,80,255));d.text(((x+14)*S,(y-30)*S),['MARCHÉ','ENCLAVE','PASSERELLE','TRANSIT','TOUR','QUAI'][i],font=ImageFont.truetype(F,20*S),fill=(255,230,220,255))
    d.text((24*S,12*S),'BAS-NIVEAUX · SURVEILLANCE',font=ImageFont.truetype(F,26*S),fill=c)
    for i,(a,b) in enumerate((('CONVOI 03','CHARGEMENT'),('GAB-1','RECHERCHÉ'),('CAR-14','RECHERCHÉ'),('RADIO ÉPARS','ÉCOUTE'))): d.rectangle((860*S,(56+i*82)*S,1140*S,(124+i*82)*S),outline=c,width=2*S);d.text((874*S,(66+i*82)*S),a,font=ImageFont.truetype(F,24*S),fill=c);d.text((874*S,(96+i*82)*S),b,font=ImageFont.truetype(F,20*S),fill=(255,120,100,255))
    im.resize((w,h),Image.LANCZOS).save('img/carteville.png')
carteville()
for i in(1,2,3): texte(f'baie{i}',[f'ALLÉE {i}'],320,168,(236,232,222),use=.10)
texte('scelle',['ACCÈS RÉSERVÉ · DIRECTOIRE'],900,175,(150,34,44),use=.2);texte('convoi03',['CONVOI 03','ANNEAU LOGISTIQUE'],1000,385,(232,226,210),use=.28);texte('charge',['CHARGE MAX 5 T'],700,115,(24,22,20),use=.14)
