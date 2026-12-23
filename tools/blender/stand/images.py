# images.py : écrans, cartes, photos, pages et affiches de la planque → img/*.png (dessinés ici, aucune photo de personne réelle)
import numpy as np,math,random
from PIL import Image,ImageDraw,ImageFont,ImageFilter
D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/img/';R=random.Random(12);B='/usr/share/fonts/truetype/'
def F(t,g=True,s=False): return ImageFont.truetype(B+('dejavu/DejaVuSansMono.ttf' if s else 'liberation/LiberationSans-Bold.ttf' if g else 'liberation/LiberationSans-Regular.ttf'),t)
def grain(im,f=6,papier=False):
    a=np.asarray(im.convert('RGB')).astype('f4');r=np.random.default_rng(3);n=r.normal(0,f,a.shape[:2]);a+=n[...,None]
    if papier: g=np.asarray(Image.fromarray(r.normal(128,40,(a.shape[0]//24+2,a.shape[1]//24+2)).clip(0,255).astype('u1')).resize(im.size,Image.BICUBIC)).astype('f4')-128;a+=g[...,None]*.12
    return Image.fromarray(a.clip(0,255).astype('u1'))
def ville(d,w,h,c,n=9,cx=None,cy=None,r0=.10):
    """plan de Vesper : anneaux, avenues, fleuve"""
    cx,cy=cx or w*.52,cy or h*.5
    for i in range(1,n): 
        q=i*h*r0*.62;P=[(cx+q*1.3*math.cos(a)*(1+.05*math.sin(3*a+i)),cy+q*math.sin(a)*(1+.05*math.cos(5*a))) for a in np.linspace(0,6.283,60)];d.line(P,fill=c,width=1+(i%3==0))
    for a in np.arange(14)*.4488: d.line([(cx,cy),(cx+w*math.cos(a),cy+w*math.sin(a))],fill=c,width=1+(int(a*10)%3==0))
    d.line([(x,h*.78+math.sin(x/w*7)*h*.10) for x in range(0,w+20,20)],fill=c,width=max(4,h//50))
def carte(nom,fond,trait,pin,texte,w=1024,h=640):
    im=Image.new('RGB',(w,h),fond);d=ImageDraw.Draw(im);r=random.Random(4)
    for _ in range(420):
        x,y=r.randrange(w),r.randrange(h);a,b=r.randrange(8,34),r.randrange(8,30);c=tuple(int(v*(.86+.2*r.random())) for v in fond);d.rectangle([x,y,x+a,y+b],fill=c)
    ville(d,w,h,trait);P=[(w*.2,h*.3),(w*.36,h*.62),(w*.55,h*.28),(w*.70,h*.55),(w*.84,h*.24),(w*.62,h*.80)];d.line(P[:5],fill=pin,width=3)
    for i,(x,y) in enumerate(P): d.ellipse([x-9,y-9,x+9,y+9],outline=pin,width=3);d.text((x+14,y-9),texte[i%len(texte)],fill=pin,font=F(18))
    d.text((24,18),'VESPER',fill=trait,font=F(44));d.text((26,66),'plan des niveaux bas',fill=trait,font=F(20,False));return im
grain(carte('m',(196,180,146),(96,78,60),(150,30,40),['HELIX','DÉPÔT','MARCHÉ','TOUR','RADIO','REFUGE']),7,True).save(D+'cartemur.png')
carte('e',(9,20,30),(38,96,120),(255,96,150),['HELIX','DÉPÔT','MARCHÉ','TOUR','RADIO','REFUGE']).save(D+'ecrancarte.png')
def terminal(nom,titre,lignes,c=(120,220,235),w=768,h=450):
    im=Image.new('RGB',(w,h),(8,14,20));d=ImageDraw.Draw(im);d.rectangle([0,0,w,44],fill=(16,34,46));d.text((18,9),titre,fill=c,font=F(22));y=66
    for l in lignes: d.text((20,y),l,fill=tuple(int(v*(1 if l[:1]!=' ' else .62)) for v in c),font=F(17,s=True));y+=26
    for i in range(26): b=R.randrange(8,70);d.rectangle([w-250+i*9,h-24-b,w-244+i*9,h-24],fill=tuple(int(v*.7) for v in c))
    im.save(D+nom+'.png')
terminal('ecranarch','ARCHIVES AEGIS / INDEX',['> dossiers HELIX ....... 214',' lots 04 à 11  relus',' lot 12        chiffré','> témoignages .......... 58',' marché des Épars  12',' tour du Transit    7','> plans récupérés ....... 9'])
terminal('ecransys','REFUGE / ÉTAT',['> énergie       82 %','> eau           71 %',' filtre B à changer','> air           nominal','> sas nord      fermé','> veille radio  active'],(150,235,180))
terminal('ecranmed','CLINIQUE / SUIVI',['> lit 1   libre','> lit 2   repos 22 h',' contrôle 06:00','> lit 3   libre','> stock   pansements 40',' antiseptique 12'],(150,230,215))
terminal('ecranradio','TRANSMISSIONS',['> 148.200  relais Épars','> 151.750  veille',' brouillage ORDRE faible','> 156.400  convoi 03','> messages en attente 3'],(255,190,120))
def onde(nom,c):
    im=Image.new('RGB',(768,450),(8,12,18));d=ImageDraw.Draw(im)
    for x in range(0,768,48): d.line([(x,0),(x,450)],fill=(22,34,44))
    for y in range(0,450,45): d.line([(0,y),(768,y)],fill=(22,34,44))
    for k in range(3): d.line([(x,90+k*135+34*math.sin(x/(19+k*7))*math.exp(-((x%256-128)/70)**2)+4*R.random()) for x in range(0,768,3)],fill=c[k],width=3)
    im.save(D+nom+'.png')
onde('ecranonde',[(255,110,160),(110,210,255),(240,220,150)])
# pages du livre de l'Histoire
for n in(0,1):
    im=Image.new('RGB',(620,860),(226,214,186));d=ImageDraw.Draw(im);y=70
    if n==0: d.text((70,60),'Livre',fill=(70,40,30),font=F(52));d.text((70,116),"de l'Histoire",fill=(70,40,30),font=F(34,False));y=190
    while y<800:
        if n==1 and 90<y<330:
            d.rectangle([80,90,540,330],outline=(110,80,60),width=3);ville(d,620,860,(140,110,86),6,300,210,.05);y=356;d.rectangle([0,331,620,352],fill=(226,214,186));continue
        x=70
        while x<540: a=R.randrange(14,64);d.rectangle([x,y,min(x+a,548),y+7],fill=(96,76,60));x+=a+9
        y+=22 if R.random()>.12 else 40
    grain(im,4,True).save(D+f'livre{n}.png')
# photos : silhouettes peintes, sans visage
def photo(nom,ciel,sol,f):
    im=Image.new('RGB',(480,360));d=ImageDraw.Draw(im)
    for y in range(360): t=y/360;d.line([(0,y),(480,y)],fill=tuple(int(a*(1-t)+b*t) for a,b in zip(ciel,sol)))
    f(d);im=im.filter(ImageFilter.GaussianBlur(1.6));grain(im,8).save(D+nom+'.png')
def toits(d,c=(40,30,46),y0=220):
    x=0
    while x<480: a=R.randrange(18,52);b=R.randrange(20,130);d.rectangle([x,y0-b,x+a,360],fill=c);[d.rectangle([x+5+i*9,y0-b+8+j*14,x+8+i*9,y0-b+13+j*14],fill=(250,200,140)) for i in range((a-8)//9) for j in range(b//18) if R.random()<.35];x+=a+2
def corps(d,x,y,h,c,coiffe=None):
    d.ellipse([x-h*.075,y-h,x+h*.075,y-h*.83],fill=c);d.polygon([(x-h*.13,y-h*.80),(x+h*.13,y-h*.80),(x+h*.10,y-h*.42),(x+h*.09,y),(x-h*.09,y),(x-h*.10,y-h*.42)],fill=c)
    if coiffe: d.polygon([(x-h*.08,y-h*.95),(x-h*.16,y-h*.70),(x-h*.05,y-h*.84)],fill=coiffe)
photo('photo0',(250,150,120),(120,60,90),lambda d:(toits(d),corps(d,190,340,210,(26,20,30),(60,34,30)),corps(d,270,340,226,(20,24,36))))
photo('photo1',(120,150,170),(60,80,70),lambda d:(d.polygon([(0,300),(150,150),(260,260),(360,120),(480,280),(480,360),(0,360)],fill=(48,66,62)),d.ellipse([210,40,262,92],fill=(250,236,200))))
photo('photo2',(236,214,180),(140,96,70),lambda d:([d.rectangle([60+i*70,120,118+i*70,300],fill=(110,60+i*8,50)) for i in range(5)],d.rectangle([0,300,480,360],fill=(80,60,50)),corps(d,150,330,150,(34,28,32)),corps(d,215,332,96,(50,36,40)),corps(d,262,332,104,(36,44,60))))
photo('photo3',(30,34,60),(220,90,130),lambda d:(toits(d,(16,14,26),250),d.ellipse([330,60,390,120],fill=(255,236,220))))
photo('photo4',(210,190,160),(120,110,96),lambda d:(d.rectangle([90,180,390,330],fill=(86,70,58)),[d.ellipse([110+i*62,196,152+i*62,238],fill=(150,120,90)) for i in range(5)],d.line([(90,180),(240,90),(390,180)],fill=(70,50,40),width=9)))
# tableau de liège : fiches, coupures, fil rouge
im=Image.new('RGB',(1280,760),(150,112,72));d=ImageDraw.Draw(im);r=np.random.default_rng(5)
for _ in range(5200): x,y=r.integers(1280),r.integers(760);c=int(r.integers(-26,26));d.ellipse([x,y,x+3,y+2],fill=(150+c,112+c,72+c))
Q=[]
for i,(x,y,w,h,t) in enumerate([(60,60,230,300,'HELIX'),(330,40,250,170,'LOT 12 ?'),(620,70,210,270,'CONVOI 03'),(880,50,300,190,'QUI SIGNE ?'),(90,410,280,200,'LES ÉPARS'),(420,260,170,230,''),(430,530,300,170,'JANUS'),(790,390,190,270,''),(1010,300,220,300,'REFUGE')]):
    s=Image.new('RGB',(w,h),[(232,224,204),(214,206,186),(240,236,226)][i%3]);e=ImageDraw.Draw(s)
    if t: e.text((14,12),t,fill=(120,24,34) if i%2 else (40,36,34),font=F(26))
    if i in(5,7): ph=Image.open(D+f'photo{i-5 if i==5 else 3}.png').resize((w-20,h-60));s.paste(ph,(10,10))
    else:
        yy=54
        while yy<h-20: e.rectangle([14,yy,14+int(r.integers(w//2,w-30)),yy+5],fill=(120,110,100));yy+=15
    s=s.convert('RGBA').rotate(float(r.uniform(-5,5)),expand=True,resample=Image.BICUBIC);im.paste(Image.new('RGB',s.size,(70,48,30)),(x+7,y+9),s.split()[3].point(lambda v:v//3));im.paste(s,(x,y),s);Q.append((x+w//2,y+14))
for a,b in((0,2),(2,3),(3,8),(0,6),(6,8),(4,6),(1,7)): d.line([Q[a],Q[b]],fill=(170,26,40),width=4)
for x,y in Q: d.ellipse([x-8,y-8,x+8,y+8],fill=(190,30,44));d.ellipse([x-4,y-6,x,y-2],fill=(250,170,170))
im.save(D+'tableau.png')
def affiche(nom,fond,l,c,w=520,h=740,symb=True):
    im=Image.new('RGB',(w,h),fond);d=ImageDraw.Draw(im)
    if symb: a=w*.30;x,y=w/2,h*.36;d.polygon([(x,y-a),(x+a*.86,y+a*.7),(x+a*.42,y+a*.7),(x,y-a*.2),(x-a*.42,y+a*.7),(x-a*.86,y+a*.7)],fill=c)
    y=h*.66 if symb else h*.12
    for t,s in l: q=F(s);d.text(((w-d.textlength(t,font=q))/2,y),t,fill=c,font=q);y+=s*1.25
    grain(im,6,True).save(D+nom+'.png')
affiche('affaegis',(74,26,44),[('AEGIS',86),('ON RESTE ENSEMBLE',34)],(232,220,206))
affiche('affrefuge',(38,58,64),[('REFUGE',74),('EAU · LUMIÈRE · ENTRAIDE',28)],(226,214,186))
# enseigne AEGIS au pochoir (alpha)
im=Image.new('RGBA',(900,200),(0,0,0,0));d=ImageDraw.Draw(im);q=F(150);d.text(((900-d.textlength('A E G I S',font=q))/2,16),'A E G I S',fill=(224,214,198,255),font=q);im.save(D+'aegis.png')
for n,t in(('gab1','GAB-1'),('car14','CAR-14')): im=Image.new('RGBA',(420,120),(0,0,0,0));d=ImageDraw.Draw(im);q=F(92);d.text(((420-d.textlength(t,font=q))/2,8),t,fill=(232,226,214,255),font=q);im.save(D+n+'.png')
