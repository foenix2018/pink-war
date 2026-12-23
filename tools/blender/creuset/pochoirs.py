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
    im=im.resize((w,h),Image.LANCZOS);usure(im,abs(hash(nom))%999,use).save(f'img/{nom}.png')
B=(232,226,212);J=(214,166,48);R=(226,70,58)
texte('creuset',['LE CREUSET'],640,104,sous=None);texte('securite',['SÉCURITÉ'],512,128);texte('vide',['DANGER · VIDE'],512,110,J)
texte('ordre',['ORDRE'],768,250,sous="CONTRÔLE D'ACCÈS · NIVEAU −3");texte('analyse',['ANALYSE CORPORELLE'],768,150,J);texte('derivation',['DÉRIVATION'],512,110,J)
texte('obeir',['OBÉIR','PROTÈGE'],640,220);texte('chaine1',['CHAÎNE 1'],1024,340,(170,166,154),use=.25);texte('chaine2',['CHAÎNE 2'],1024,340,(170,166,154),use=.25)
texte('produire',['PRODUIRE','SANS QUESTION'],1024,320);texte('fonderie',['← FONDERIE'],512,130,J);texte('danger',['MÉTAL EN FUSION'],768,120,J);texte('four',['FOUR 1'],512,170,(190,180,160),use=.36);texte('four2',['FOUR 2'],512,170,(190,180,160),use=.36)
texte('controle',['SALLE DE CONTRÔLE'],768,110,J);texte('passerelles',['PASSERELLES'],512,96,J);texte('bas',['−6 m'],320,150,J);texte('median',['0 m'],320,150,J);texte('haut',['+6 m'],320,150,J)
texte('cerbere',['CERBÈRE'],1024,260,sous="RÉACTEUR D'ÉVEIL · ACCÈS INTERDIT");texte('archives',['ARCHIVES'],640,150,sous='MONTE-CHARGE');texte('reacteur',['RÉACTEUR'],512,120,J);texte('charge',['CHARGE MAX. 32 T'],640,96,(20,20,20))
im=Image.new('RGBA',(128,128),(0,0,0,0));d=ImageDraw.Draw(im);d.rectangle((48,14,80,114),fill=R+(255,));d.rectangle((14,48,114,80),fill=R+(255,));im.save('img/croix.png')
# écrans de supervision : synoptique de coulée, températures, plan du complexe, journal de production
FM='/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf'
def ecran(nom,c,dessin,w=560,h=300):
    S=2;im=Image.new('RGB',(w*S,h*S),tuple(int(v*.07+4) for v in c));d=ImageDraw.Draw(im);T=lambda x,y,t,s=15,k=1.:d.text((x*S,y*S),t,font=ImageFont.truetype(FM,s*S),fill=tuple(int(v*k) for v in c));L=lambda P,e=2,k=1.:d.line([(x*S,y*S) for x,y in P],fill=tuple(int(v*k) for v in c),width=e*S,joint='curve');R=lambda x,y,a,b,k=1.,plein=False:d.rectangle((x*S,y*S,a*S,b*S),outline=tuple(int(v*k) for v in c),width=2*S,fill=tuple(int(v*k) for v in c) if plein else None)
    dessin(d,T,L,R);R(4,4,w-5,h-5,.45);im=im.resize((w,h),Image.LANCZOS);q=np.asarray(im,'f4');q[::3]*=.80;g=Image.fromarray(q.astype('u1'));b=g.filter(ImageFilter.GaussianBlur(5));im=Image.fromarray(np.clip(np.asarray(g,'f4')+.45*np.asarray(b,'f4'),0,255).astype('u1')).convert('RGBA');im.save(f'img/{nom}.png')
CY=(134,214,232);AM=(255,178,98)
def coulee(d,T,L,R):
    T(18,14,'SYNOPTIQUE DE COULÉE',17);R(26,60,120,140);T(36,88,'FOUR 1',15);R(26,184,120,264);T(36,212,'FOUR 2',15);L([(120,100),(250,100),(250,224),(120,224)],5);L([(250,162),(430,162)],5);R(430,120,530,206);T(441,150,'POCHE',15);L([(330,162),(330,250)],3,.6);T(286,256,'MOULES 1-6',13,.7);T(262,74,'1 420 °C',20);T(442,216,'32 T',18);[R(150+i*24,112,166+i*24,120,.8,True) for i in range(4)]
def temp(d,T,L,R):
    T(18,14,'TEMPÉRATURES · 24 H',17);L([(50,46),(50,256),(536,256)],2,.6);r=np.random.default_rng(5);[L([(50,256-42*i),(536,256-42*i)],1,.22) for i in range(1,5)]
    for a,k,e in((150,1.,3),(96,.55,2)): y=np.cumsum(r.normal(0,5,60));y=a-y*.6-12*np.sin(np.arange(60)*.22);L([(50+i*8.2,float(np.clip(v,54,248))) for i,v in enumerate(y)],e,k)
    T(420,52,'ALERTE',17);[T(10,248-42*i,str(i*400),11,.7) for i in range(5)]
def plan(d,T,L,R):
    T(18,14,'COMPLEXE · NIVEAU −3',17);X=[(20,60),(84,46),(150,90),(256,110),(256,70),(366,90),(464,50),(464,0)]
    for x,y,a,b,t in((24,130,86,166,'DES'),(92,120,140,176,'SÉC'),(146,100,238,196,'ASSEMBLAGE'),(244,100,330,196,'FONDERIE'),(262,56,330,94,'CTRL'),(336,96,412,200,'PASS.')): R(x,y,a,b,.8);T(x+6,(y+b)//2-7,t,12)
    d.ellipse((836,180,1044,388),outline=CY,width=5);T(430,134,'CERBÈRE',15);T(440,154,'EN VEILLE',12,.7);[L([(24+i*48,240),(48+i*48,240)],6,1. if i<8 else .3) for i in range(11)];T(24,254,'PORTES : 7 / 7 VERROUILLÉES',14)
def journal(d,T,L,R):
    T(18,14,'JOURNAL DE PRODUCTION',17);[T(18,46+i*27,t,15,k) for i,(t,k) in enumerate((('04:12  LOT 114  CHÂSSIS SY · CONFORME',1),('04:31  LOT 115  CHÂSSIS SY · CONFORME',1),('05:02  ÉQUIPE DE NUIT RELEVÉE',.7),('05:03  12 VOLONTAIRES / 12',.7),('05:40  RÉACTEUR : EN ATTENTE',1),('05:58  INTRUSION · CAGE PRINCIPALE',1),('05:59  > CONSIGNE ORDRE : TENIR',1),('06:00  _',1)))];R(12,178,548,202,.9)
ecran('sc1',AM,coulee);ecran('sc2',CY,temp);ecran('sc3',CY,plan);ecran('sc4',AM,journal)
