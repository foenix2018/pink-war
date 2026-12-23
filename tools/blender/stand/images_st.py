# images du stand : cibles de papier trouées, règles, tableau des scores, étiquettes → img/*.png
import math,random,numpy as np
from PIL import Image,ImageDraw,ImageFont
import importlib.util,sys
D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/img/';R=random.Random(5);B='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf';M='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
F=lambda t,f=B:ImageFont.truetype(f,int(t))
def vieux(im,g=3,tache=24,f=7):
    a=np.asarray(im.convert('RGB')).astype('f4');h,w=a.shape[:2];r=np.random.default_rng(g);q=lambda c,s:np.asarray(Image.fromarray(r.normal(128,s,(h//c+2,w//c+2)).clip(0,255).astype('u1')).resize((w,h),Image.BICUBIC)).astype('f4')-128
    a*=(1+q(60,tache)[...,None]/420+q(9,14)[...,None]/700);a+=r.normal(0,f,(h,w))[...,None];a[h//2-1:h//2+1]*=.86;y,x=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y));a*=np.clip(.66+e/30.,.66,1)[...,None];return Image.fromarray(a.clip(0,255).astype('u1'))
def cible(nom,nb,serre,g,mot):
    w,h=420,620;im=Image.new('RGB',(w,h),(196,186,160));d=ImageDraw.Draw(im);r=random.Random(g);N=(34,34,36)
    O=[(-.27,-.94),(-.30,-.35),(-.52,-.30),(-.56,.30),(-.44,.52),(-.16,.60),(-.13,.70),(-.20,.84),(-.17,1.02),(0,1.10),(.17,1.02),(.20,.84),(.13,.70),(.16,.60),(.44,.52),(.56,.30),(.52,-.30),(.30,-.35),(.27,-.94)];P=[(w/2+x*268,h*.52-y*248) for x,y in O];d.polygon(P,fill=N)
    for i,q in enumerate((34,66,100,136)): d.ellipse([w/2-q,h*.52-q*1.15-20,w/2+q,h*.52+q*1.15-20],outline=(196,186,160) if i<3 else (110,106,96),width=3)
    d.text((24,20),mot,fill=(150,40,60),font=F(30));d.text((w-24,h-26),'%d / %d'%(nb-r.randrange(0,3),nb),fill=(28,52,120),font=F(34),anchor='rm')
    for i in range(nb):
        x,y=w/2+r.gauss(0,serre),h*.49+r.gauss(0,serre*1.2);q=r.uniform(4.5,7);d.ellipse([x-q*1.7,y-q*1.7,x+q*1.7,y+q*1.7],fill=(150,142,124));d.ellipse([x-q,y-q,x+q,y+q],fill=(12,12,12));[d.line([x,y,x+math.cos(a)*q*2.2,y+math.sin(a)*q*2.2],fill=(150,142,124),width=2) for a in [r.uniform(0,6.3) for _ in range(3)]]
    vieux(im,g).save(D+nom+'.png')
cible('cible1',12,30,4,'LYLU');cible('cible2',15,46,8,'GHJU');cible('cible3',10,74,12,'NOA');cible('cible4',14,22,19,'TONY')
def regles():
    w,h=640,900;im=Image.new('RGB',(w,h),(188,180,154));d=ImageDraw.Draw(im);d.rectangle([0,0,w,120],fill=(150,56,92));d.text((w/2,44),'RÈGLES DU STAND',fill=(236,226,204),font=F(50),anchor='mm');d.text((w/2,92),'REFUGE AEGIS  ·  HALLE DE TRI',fill=(236,226,204),font=F(24),anchor='mm')
    L=['CANON VERS LE CHAMP','DOIGT HORS DÉTENTE','PERSONNE DEVANT LA LIGNE','CASQUE SUR LES OREILLES','CESSEZ-LE-FEU : TOUT LE MONDE','DOUILLES DANS LE SEAU','ON SORT ARME VIDE']
    for i,t in enumerate(L): y=164+i*96;d.rectangle([36,y,104,y+66],fill=(38,40,40));d.text((70,y+33),str(i+1),fill=(214,176,80),font=F(44),anchor='mm');d.text((124,y+33),t,fill=(38,40,40),font=F(29),anchor='lm')
    d.text((w/2,864),'CHAQUE BALLE COMPTE',fill=(140,34,40),font=F(36),anchor='mm');vieux(im,21).save(D+'regles.png')
regles()
def scores():
    w,h=960,640;im=Image.new('RGB',(w,h),(34,42,42));d=ImageDraw.Draw(im);C=(214,212,202);d.text((40,30),'TIR DE LA SEMAINE',fill=C,font=F(50));d.text((w-40,46),'60 M',fill=(214,120,156),font=F(40),anchor='ra');d.line([40,104,w-40,104],fill=(120,128,124),width=3)
    for i,(n,a,b) in enumerate((('LYLU','47 / 50','4,1 S'),('GHJU','46 / 50','3,8 S'),('TONY','41 / 50','5,2 S'),('IDRIS','38 / 50','5,0 S'),('ELSA','36 / 50','6,3 S'),('NOA','29 / 50','7,7 S'))):
        y=152+i*78;q=lambda v:v+R.randrange(-5,5);d.text((60,q(y)),str(i+1),fill=(196,166,84),font=F(42),anchor='lm');d.text((140,q(y)),n,fill=(222,130,164) if i<2 else C,font=F(44),anchor='lm');d.text((520,q(y)),a,fill=C,font=F(42),anchor='lm');d.text((780,q(y)),b,fill=C,font=F(42),anchor='lm')
    a=np.asarray(im).astype('f4');r=np.random.default_rng(5);g=np.asarray(Image.fromarray(r.normal(128,46,(14,20)).clip(0,255).astype('u1')).resize((w,h),Image.BICUBIC)).astype('f4')-128;a+=g[...,None]*.18+r.normal(0,5,(h,w))[...,None];Image.fromarray(a.clip(0,255).astype('u1')).save(D+'scores.png')
scores()
print('images')
