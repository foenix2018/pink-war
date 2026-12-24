# images de l'épilogue : fresque sur l'emblème d'ORDRE, mur de mémoire, tram, école, radio, écrans d'un automate qui attend un humain
import os
import math,random,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
D=os.path.dirname(os.path.abspath(__file__))+'/img/';L='/usr/share/fonts/truetype/'
B=L+'liberation/LiberationSans-Bold.ttf';M=L+'dejavu/DejaVuSansMono-Bold.ttf';I=L+'crosextra/Caladea-BoldItalic.ttf'
F=lambda t,f=B:ImageFont.truetype(f,int(t))
def bruit(h,w,c,s,g): r=np.random.default_rng(g);return np.asarray(Image.fromarray(r.normal(128,s,(h//c+2,w//c+2)).clip(0,255).astype('u1')).resize((w,h),Image.BICUBIC)).astype('f4')-128
def use(im,g=3,tache=22,f=6,bord=.7):
    a=np.asarray(im.convert('RGB')).astype('f4');h,w=a.shape[:2];r=np.random.default_rng(g);a*=(1+bruit(h,w,60,tache,g)[...,None]/420+bruit(h,w,9,14,g+1)[...,None]/700);a+=r.normal(0,f,(h,w))[...,None];y,x=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y));a*=np.clip(bord+e/30.,bord,1)[...,None];return Image.fromarray(a.clip(0,255).astype('u1'))
def portrait(d,x,y,w,h,r,fond):
    """tirage photo : buste stylisé, cheveux, col"""
    d.rectangle([x,y,x+w,y+h],fill=(214,206,188));m=w*.07;X,Y,W,H=x+m,y+m,w-2*m,h-w*.24-m;d.rectangle([X,Y,X+W,Y+H],fill=fond)
    peau=r.choice([(196,150,120),(150,104,78),(112,74,54),(214,172,142),(172,126,96)]);chev=r.choice([(40,30,26),(74,50,34),(120,112,104),(26,24,28),(140,92,52)]);col=r.choice([(70,84,96),(120,58,62),(86,96,74),(150,140,120),(60,58,66)]);c=X+W/2;t=W*.21;yt=Y+H*.40
    d.pieslice([c-W*.40,Y+H*.66,c+W*.40,Y+H*1.5],180,360,fill=col);d.rectangle([X-1,Y+H,X+W+1,y+h],fill=(214,206,188));d.rectangle([c-t*.42,yt+t*.6,c+t*.42,Y+H*.76],fill=tuple(int(v*.86) for v in peau))
    if r.random()<.5: d.ellipse([c-t*1.35,yt-t*1.5,c+t*1.35,yt+t*1.7],fill=chev)
    d.ellipse([c-t,yt-t*1.22,c+t,yt+t*1.22],fill=peau);d.pieslice([c-t*1.1,yt-t*1.42,c+t*1.1,yt+t*.7],180,360,fill=chev)
    for e in(-1,1): d.ellipse([c+e*t*.42-3,yt-2,c+e*t*.42+3,yt+4],fill=(40,30,28))
    d.arc([c-t*.4,yt+t*.2,c+t*.4,yt+t*.75],20,160,fill=(110,60,54),width=max(2,int(t*.08)))
def fresque():
    """le mur où ORDRE avait peint son emblème, repeint par le quartier : deux sphères, rose et bleue, au-dessus d'une ville au matin"""
    w,h=1536,1024;yy,xx=np.mgrid[0:h,0:w].astype('f4');t=(yy/h)[...,None];a=np.array([92,116,168.])*(1-t)+np.array([244,178,140.])*t
    a=np.where(t>.55,a*.5+np.array([248,196,150.])*.5,a);im=Image.fromarray(a.clip(0,255).astype('u1'));d=ImageDraw.Draw(im);r=random.Random(12)
    for i in range(16): q=i/16*math.pi+math.pi;d.polygon([(768,760),(768+1500*math.cos(q-.05),760+1500*math.sin(q-.05)),(768+1500*math.cos(q+.05),760+1500*math.sin(q+.05))],fill=(250,206,150))
    d.ellipse([768-190,570,768+190,950],fill=(252,226,160))
    for i in range(46):
        x=r.randrange(-40,w);W=r.randrange(46,130);H=r.randrange(120,360) if abs(x-768)>200 else r.randrange(60,170);c=r.choice([(66,72,112),(88,82,124),(112,86,120),(74,96,128),(134,96,112)]);d.rectangle([x,840-H,x+W,h],fill=c)
        for yy_ in range(850-H,840,26):
            for xx_ in range(x+8,x+W-10,20):
                if r.random()<.5: d.rectangle([xx_,yy_,xx_+9,yy_+13],fill=(252,214,140) if r.random()<.7 else (240,150,170))
    for x,y,R,c,c2 in((560,330,118,(232,112,158),(250,190,212)),(980,300,118,(92,162,222),(186,222,246))):
        for q in(1.5,1.25): d.ellipse([x-R*q,y-R*q,x+R*q,y+R*q],outline=c2,width=9)
        d.ellipse([x-R,y-R,x+R,y+R],fill=c);d.ellipse([x-R*.52,y-R*.52,x+R*.52,y+R*.52],fill=(250,246,236));d.ellipse([x-R*.28,y-R*.28,x+R*.28,y+R*.28],fill=(58,56,84));d.arc([x-R*.82,y-R*.82,x+R*.82,y+R*.82],200,290,fill=c2,width=10)
    # mains d'enfants au bas du mur
    for i in range(34):
        x,y=r.randrange(40,w-40),r.randrange(880,1000);c=r.choice([(236,120,160),(110,176,226),(250,206,110),(240,236,220),(140,196,140),(226,120,84)]);s=r.uniform(.8,1.25);d.ellipse([x-17*s,y-15*s,x+17*s,y+19*s],fill=c)
        for k,(u,v,l) in enumerate(((-15,-14,22),(-7,-20,28),(2,-21,30),(11,-17,26),(19,-2,20))): d.line([x+u*.7*s,y+v*.4*s,x+u*1.35*s,y+(v-l*.62)*s],fill=c,width=int(8*s))
    d=ImageDraw.Draw(im);d.text((w/2,96),'PERSONNE NE DÉCIDE À NOTRE PLACE',fill=(250,244,230),font=F(66),anchor='mm',stroke_width=3,stroke_fill=(70,62,98))
    im=im.filter(ImageFilter.GaussianBlur(.8));a=np.asarray(im).astype('f4');a*=1+bruit(h,w,34,24,8)[...,None]/300;a+=bruit(h,w,5,16,9)[...,None]*.35
    # l'ancien emblème transparaît sous la peinture
    o=Image.new('L',(w,h),0);q=ImageDraw.Draw(o);q.regular_polygon((768,560,330),6,outline=255,width=44);q.text((768,560),'ORDRE',fill=255,font=F(150),anchor='mm');a*=1-np.asarray(o.filter(ImageFilter.GaussianBlur(3))).astype('f4')[...,None]/255*.13
    e=bruit(h,w,10,60,14)+bruit(h,w,46,60,15);a=np.where((e>86)[...,None],a*.35+np.array([150,112,96.])*.65,a);Image.fromarray(a.clip(0,255).astype('u1')).save(D+'fresque.png')
def ancien():
    """avant : l'emblème d'ORDRE, lacéré, rouge passé"""
    w,h=1536,1024;im=Image.new('RGB',(w,h),(104,30,36));d=ImageDraw.Draw(im);d.regular_polygon((768,470,330),6,outline=(206,196,178),width=44);d.text((768,470),'ORDRE',fill=(206,196,178),font=F(150),anchor='mm');d.text((w/2,892),'UNE SEULE VOLONTÉ',fill=(206,196,178),font=F(76),anchor='mm')
    r=random.Random(3)
    for i in range(16): x,y=r.randrange(0,w),r.randrange(0,h);d.line([x,y,x+r.randrange(-260,260),y+r.randrange(160,520)],fill=(134,104,92),width=r.randrange(5,20))
    a=np.asarray(im).astype('f4');a*=1+bruit(h,w,30,30,5)[...,None]/240;e=bruit(h,w,12,60,6)+bruit(h,w,60,70,7);a=np.where((e>62)[...,None],a*.25+np.array([142,108,92.])*.75,a);a-=np.maximum(0,bruit(h,w,18,40,11))[...,None]*.5;Image.fromarray(a.clip(0,255).astype('u1')).save(D+'ancien.png')
NOMS='ADÈLE R.;MARTIN O.;SOFIA L.;KARIM B.;JEANNE V.;PAUL N.;ILAN C.;ROSE M.;TOMAS E.;LÉA D.;YANIS F.;MIREILLE A.;HUGO S.;NADIA K.;VICTOR P.;ANOUK G.;SAMIR T.;ELISE W.;BASTIEN J.;CLARA H.;OMAR Z.;LOUISE B.;PIOTR S.;INÈS A.;MARCUS L.;THÉA C.;EMIL R.;SAÏDA M.;ANTON V.;LILA P.;JONAS K.;MAUD T.'.split(';')
def memoire(n,g):
    w,h=1024,1024;im=Image.new('RGB',(w,h),(126,112,92));d=ImageDraw.Draw(im);r=random.Random(g)
    for x in range(0,w,170): d.line([x,0,x,h],fill=(84,72,58),width=5)
    for i in range(27):
        x,y=r.randrange(-10,w-150),r.randrange(-10,h-160);t=r.random();q=Image.new('RGBA',(300,340),(0,0,0,0));e=ImageDraw.Draw(q);nom=r.choice(NOMS)
        if t<.62: W=r.randrange(120,176);H=int(W*1.28);portrait(e,40,40,W,H,r,r.choice([(120,132,138),(150,140,120),(98,110,96),(138,116,112),(86,98,120)]));e.text((40+W/2,40+H-W*.13),nom,fill=(52,48,46),font=F(W*.125,I),anchor='mm')
        elif t<.86: e.rectangle([30,40,230,190],fill=r.choice([(226,218,194),(232,206,150),(206,220,214),(232,196,200)]));[e.text((46,54+j*30),s,fill=(56,54,74),font=F(20,I)) for j,s in enumerate(r.choice([('Tu avais raison.','On est encore là.'),('Le pain est','meilleur depuis.'),('Rentre quand','tu veux, la clé est','au même endroit.'),('Je t’ai gardé','ta place.'),('Merci d’avoir','tenu la porte.'),('Il marche,','maintenant.')]))]
        else: c=r.choice([(214,90,130),(90,150,206),(226,186,90)]);e.polygon([(60,40),(120,40),(130,230),(96,196),(56,240)],fill=c)
        e.ellipse([128,34,142,48],fill=(170,40,44));q=q.rotate(r.uniform(-9,9),expand=True,resample=Image.BICUBIC);o=Image.new('RGBA',q.size,(20,16,12,0));o.putalpha(q.getchannel('A').point(lambda v:v*2//5));o=o.filter(ImageFilter.GaussianBlur(5));im.paste(o,(x-28,y-26),o);im.paste(q,(x-34,y-34),q)
    use(im,g,18,5,.86).save(D+n+'.png')
def noms():
    w,h=900,1100;im=Image.new('RGB',(w,h),(58,60,62));d=ImageDraw.Draw(im);C=(218,214,202);d.text((w/2,86),'ILS ONT TENU',fill=C,font=F(84),anchor='mm');d.line([80,150,w-80,150],fill=(150,146,138),width=4)
    for i,n in enumerate(NOMS): d.text((90+(i%2)*400,186+(i//2)*44),n,fill=C,font=F(31),anchor='la')
    y=930;d.line([80,y-28,w-80,y-28],fill=(150,146,138),width=3);d.text((w/2-190,y+44),'GABRIELLE',fill=(240,150,184),font=F(58),anchor='mm');d.text((w/2+210,y+44),'CARLA',fill=(140,196,236),font=F(58),anchor='mm');d.text((w/2,y+120),'elles ont ouvert la porte',fill=C,font=F(36,I),anchor='mm');use(im,31,14,4,.9).save(D+'noms.png')
def affiche(nom,w,h,fond,L,g=5):
    im=Image.new('RGB',(w,h),fond);d=ImageDraw.Draw(im)
    for t,y,s,c,*f in L: d.text((w/2,y),t,fill=c,font=F(s,*(f or [B])),anchor='mm')
    use(im,g).save(D+nom+'.png')
N=(34,34,38);P=(238,230,210)
def main():
    fresque();ancien()
    for i in range(3): memoire('memoire%d'%i,40+i*7)
    noms()
    affiche('radiov',640,900,(224,214,190),[('RADIO',130,120,(170,46,84)),('VESPER',250,120,(170,46,84)),('98.2',430,190,N),('VOIX HUMAINES',580,66,N),('BULLETIN À 6 H 12',690,48,(60,88,120)),('« Posez vos questions.',790,38,N,I),('On cherchera ensemble. »',836,38,N,I)],7)
    affiche('ecole',1000,420,(236,206,120),[('L’ÉCOLE ROUVRE LUNDI',130,76,N),('on manque de chaises',240,58,(160,48,70),I),('8 H 30  ·  COUR DES LAVOIRS',340,46,N)],8)
    affiche('votes',640,900,(206,220,220),[('ASSEMBLÉE',120,96,(38,70,96)),('DU QUARTIER',220,80,(38,70,96)),('JEUDI 19 H',370,92,N),('ORDRE DU JOUR :',500,46,N),('1. L’EAU',570,52,N),('2. LES MACHINES',640,52,N),('3. QUI FAIT QUOI',710,52,N),('une voix par personne',820,44,(160,48,70),I)],9)
    affiche('tramdest',900,150,(12,12,14),[('1   LES ÉPARS  ·  HÔPITAL',76,62,(255,190,84),M)],2)
    affiche('tramflanc',1200,150,(222,216,200),[('CONDUITE HUMAINE  ·  MONTÉE LIBRE',76,58,(150,46,84))],3)
    affiche('ardoise',600,860,(38,44,42),[('CAFÉ',130,140,P),('VRAI',250,96,(240,190,110)),('pain du matin',400,66,P,I),('soupe',490,66,P,I),('prix libre',640,78,(240,150,180),I),('Rosa',770,60,P,I)],6)
    affiche('gare',1400,260,(40,60,82),[('LES BAS-NIVEAUX',100,130,P),('tous les trains, tous les jours',206,52,(240,190,110),I)],4)
    for n,L_,f in(('attente',[('PLAN DE LIVRAISON',90,46,(150,210,226)),('EN ATTENTE',250,104,(255,190,84)),('D’UNE DÉCISION',370,76,(255,190,84)),('HUMAINE',480,104,(255,190,84)),('▲  ACCEPTER   ·   REFUSER  ▼',620,38,(150,210,226))],(8,20,26)),('merci',[('PLAN DE LIVRAISON',90,46,(150,226,190)),('ACCEPTÉ',260,120,(120,240,176)),('PAR INÈS A.',400,82,(214,240,226)),('MERCI.',560,110,(214,240,226))],(8,26,20))):
        im=Image.new('RGB',(900,700),f);d=ImageDraw.Draw(im);[d.text((450,y),t,fill=c,font=F(s,M if s<60 else B),anchor='mm') for t,y,s,c in L_];d.rectangle([14,14,886,686],outline=L_[0][3],width=5);a=np.asarray(im).astype('f4');a[::4]*=.82;Image.fromarray(a.astype('u1')).save(D+n+'.png')
if __name__=='__main__': main()
