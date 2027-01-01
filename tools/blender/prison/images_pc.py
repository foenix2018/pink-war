# images de l'interlude « Le Prix du choix »
import numpy as np,cv2,os
from PIL import Image,ImageDraw,ImageFont
G=lambda t,b=True:ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf' if b else '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',t)
r=np.random.default_rng(61)
def coulure(nom,c1,c2,force,g):
    """coulures : filets verticaux qui naissent en haut et s'éteignent, sans bord net"""
    r=np.random.default_rng(g);w,h=256,512;a=np.zeros((h,w),'f4');y=np.linspace(0,1,h)[:,None]
    for _ in range(46):
        x=128+r.normal(0,46);l=r.uniform(.25,1.)*(1-abs(x-128)/190);e=r.uniform(1.2,7);q=np.arange(w)[None];a+=r.uniform(.15,.6)*np.exp(-((q-x-3*np.sin(y*9+x))/e)**2)*np.clip(1-y/l,0,1)**1.2
    a=cv2.GaussianBlur(a,(0,0),1.1);a*=np.clip(y*14,0,1)*np.clip((128-np.abs(np.arange(w)-128))/40,0,1)[None];n=cv2.resize(r.random((32,16)).astype('f4'),(w,h),interpolation=2);a=np.clip(a*(.6+.8*n)*force,0,.86);k=np.clip(y+.35*n-.2,0,1)[...,None]
    C=np.array(c1)*(1-k)+np.array(c2)*k;Image.fromarray(np.dstack([C,a*255]).astype('u1'),'RGBA').save(f'img/{nom}.png')
coulure('coul-r',(74,42,28),(58,44,36),.95,3);coulure('coul-r2',(66,40,30),(60,50,44),.85,9);coulure('coul-n',(30,30,31),(46,47,48),.9,5);coulure('coul-s',(150,148,140),(120,120,116),.55,7)
def use(im,f=.25,g=1):
    r=np.random.default_rng(g);a=np.array(im).astype('f4');h,w=a.shape[:2];n=cv2.resize(r.random((h//9+2,w//9+2)).astype('f4'),(w,h),interpolation=2)*.6+r.random((h,w))*.4;a[...,3]*=np.clip((n-f)*7,0,1);return Image.fromarray(a.astype('u1'),'RGBA')
def pochoir(nom,t,taille,c=(206,200,184),w=None,f=.10,g=1,c2=None):
    F=G(taille);L=t.split('\n');W=max(int(F.getlength(x)) for x in L)+30;H=int(taille*1.18*len(L))+24;i=Image.new('RGBA',(w or W,H),c+(0,));d=ImageDraw.Draw(i);[d.text(((w or W)/2,12+taille*1.18*(j+.5)),x,font=F,fill=c+(235,),anchor='mm') for j,x in enumerate(L)];use(i,f,g).save(f'img/{nom}.png')
for n in('L01','L02','L03','L04','R01','R02','R03','R04'): pochoir('n-'+n,n,150,g=sum(map(ord,n)))
for i in range(1,5): pochoir(f'n-LH{i}',f'L1{i}',150,g=i);pochoir(f'n-RH{i}',f'R1{i}',150,g=i+9)
pochoir('p-bloc','BLOC DE DÉTENTION',110);pochoir('p-coll','COLLECTEUR 7',110);pochoir('p-tech','LOCAUX TECHNIQUES',100);pochoir('p-iso','ISOLEMENT',120,(196,60,48));pochoir('p-quai','QUAI D’EXTRACTION',100);pochoir('p-surv','SURVEILLANCE',110);pochoir('p-accosta','DÉBARQUEMENT\nDES DÉTENUS',84,f=.30)
def plaque(nom,L,w,h,fond,enc,g=2):
    i=Image.new('RGBA',(w,h),fond+(255,));d=ImageDraw.Draw(i);d.rectangle((8,8,w-9,h-9),outline=enc+(255,),width=4);y=h*.5-sum(t*1.2 for _,t in L)/2
    for t,s in L: d.text((w/2,y+s*.6),t,font=G(s),fill=enc+(255,),anchor='mm');y+=s*1.2
    a=np.array(i).astype('f4');r=np.random.default_rng(g);n=cv2.resize(r.random((h//24+2,w//24+2)).astype('f4'),(w,h),interpolation=2);a[...,:3]*=(.72+.4*n)[...,None];m=(n>.90)[...,None];a[...,:3]=np.where(m,np.array([92,60,42]),a[...,:3]);Image.fromarray(np.clip(a,0,255).astype('u1'),'RGBA').save(f'img/{nom}.png')
plaque('p-silence',[('SILENCE',120),('TOUTE PAROLE EST UNE INFRACTION',38)],800,300,(188,184,170),(40,42,45));plaque('p-regle',[('COMPTAGE 06 H · 14 H · 22 H',40),('DEBOUT, FACE À LA GRILLE',40)],800,200,(188,184,170),(40,42,45),4)
plaque('p-mer',[('ZONE INTERDITE',76),('TIR SANS SOMMATION',50)],720,260,(170,140,52),(28,28,30),6);plaque('p-guid',[('1  GUICHET    2  GRILLE    3  PORTE',34)],720,90,(60,64,68),(180,182,180),7)
def traits(nom,n,w,h,g,ech=1.):
    """comptage gravé au clou dans le béton : paquets de cinq"""
    r=np.random.default_rng(g);S=3;i=Image.new('RGBA',(w*S,h*S),(198,192,178,0));d=ImageDraw.Draw(i);x,y=26.,30.;p=0
    def t(a,b,l):
        q=[(a[0]+(b[0]-a[0])*u+r.normal(0,.5),a[1]+(b[1]-a[1])*u+r.normal(0,.5)) for u in np.linspace(0,1,7)];[d.line([(q[j][0]*S,q[j][1]*S),(q[j+1][0]*S,q[j+1][1]*S)],fill=(198,192,178,int(r.uniform(150,240))),width=int(l*S)) for j in range(6)]
    for k in range(n):
        if k%5<4: a=x+(k%5)*9*ech;t((a+r.normal(0,1),y+r.normal(0,2)),(a+r.normal(0,1.5),y+40*ech+r.normal(0,3)),r.uniform(2.0,3.2))
        else:
            t((x-7,y+33*ech+r.normal(0,2)),(x+35*ech,y+7*ech+r.normal(0,2)),2.8);x+=54*ech
            if x>w-50*ech: x=24+r.uniform(0,8);y+=56*ech
    i.resize((w,h),Image.LANCZOS).save(f'img/{nom}.png')
traits('traits',83,520,300,12);traits('traits2',31,300,160,13);traits('traits3',17,260,90,14)
# écrans de surveillance (images fixes) : fond de couloir stylisé, tramé ; remplacés par de vraies vues du hall après la première cuisson
def ecran(nom,titre,etat,g,c=(120,190,205)):
    w,h=480,270;r=np.random.default_rng(g);f=f'vu/cam-{nom}.png'
    a=np.array(Image.open(f).convert('L').resize((w,h))).astype('f4')/255 if os.path.exists(f) else np.full((h,w),.12,'f4')+.05*cv2.resize(r.random((6,10)).astype('f4'),(w,h),interpolation=2)
    a=np.clip(a*1.25,0,1)**.9;a*=1-.45*((np.mgrid[:h,:w][0]-h/2)**2/(h*.75)**2+(np.mgrid[:h,:w][1]-w/2)**2/(w*.75)**2);a+=r.normal(0,.03,(h,w));a[::3]*=.82;I=np.clip(a[...,None]*np.array(c),0,255).astype('u1');i=Image.fromarray(I);d=ImageDraw.Draw(i);d.text((14,10),titre,font=G(26),fill=(215,236,240));d.text((w-14,h-12),etat,font=G(20),fill=(255,110,90) if 'ISOL' in etat or 'CONT' in etat else (190,214,218),anchor='rs');d.text((14,h-12),'22:4'+str(g%10),font=G(18,False),fill=(170,196,200),anchor='ls');i.save(f'img/cam-{nom}.png')
for j,(n,e) in enumerate((('L01','PRÉSENT'),('L02','PRÉSENT'),('L03','PRÉSENT'),('L04','PRÉSENT'),('R01','PRÉSENT'),('R02','PRÉSENT'),('R03','PRÉSENT'),('R04','ISOLEMENT'),('HALL','2 GARDES'),('MER','RAS'))): ecran(n,n,e,j)
i=Image.new('RGB',(900,520),(6,14,20));d=ImageDraw.Draw(i);d.text((30,24),'TRANSFERTS DU JOUR',font=G(34),fill=(150,214,228));
for j,(a,b,c) in enumerate((('R04','BIO-LAB · SUJET CAPTURÉ EN SERVICE','ISOLEMENT'),('L04','REFUS DE TRAVAIL','30 J'),('R02','PAROLE EN CELLULE','15 J'),('L01','PAROLE EN CELLULE','15 J'),('L03','SIGNAL SUR CONDUITE','60 J'),('R01','SIGNAL SUR CONDUITE','60 J'))): y=96+j*62;d.rectangle((26,y-8,874,y+44),fill=(12,26,34));d.text((44,y+18),a,font=G(30),fill=(255,120,100) if a=='R04' else (200,226,232),anchor='lm');d.text((150,y+18),b,font=G(24,False),fill=(180,206,214),anchor='lm');d.text((856,y+18),c,font=G(24),fill=(255,120,100) if a=='R04' else (150,190,200),anchor='rm')
d.text((30,488),'FRÉQUENCE DES COUPS SUR CONDUITE : EN HAUSSE',font=G(20),fill=(255,176,96),anchor='lm');i.save('img/registre-pc.png')
