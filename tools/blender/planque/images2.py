# images2.py : affiches et tableaux du refuge de survivants (consignes, garde, rations, disparus, secteurs) → img/*.png
import math,random,numpy as np,sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/img/';R=random.Random(77);B='/usr/share/fonts/truetype/'
F=lambda t,k='B':ImageFont.truetype(B+{'B':'liberation/LiberationSans-Bold.ttf','N':'liberation/LiberationSans-Regular.ttf','M':'dejavu/DejaVuSansMono.ttf','C':'liberation/LiberationSans-Bold.ttf'}[k],int(t*(.80 if k=='C' else 1)))
def vieux(im,f=8,tache=26,bord=True):
    """papier passé : grain, auréoles, plis, coins usés"""
    a=np.asarray(im.convert('RGB')).astype('f4');h,w=a.shape[:2];r=np.random.default_rng(R.randrange(9999));g=lambda c,s:np.asarray(Image.fromarray(r.normal(128,s,(h//c+2,w//c+2)).clip(0,255).astype('u1')).resize((w,h),Image.BICUBIC)).astype('f4')-128
    a*=(1+g(60,tache)[...,None]/420+g(9,14)[...,None]/700);a+=r.normal(0,f,(h,w))[...,None]
    for u in(w//2,): a[:,u-1:u+1]*=.86
    for v in(h//3,2*h//3): a[v-1:v+1]*=.88
    if bord: y,x=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y));a*=np.clip(.62+e/26.,.62,1)[...,None]
    return Image.fromarray(a.clip(0,255).astype('u1'))
def pochoir(d,xy,t,f,c,an='mm'):
    d.text(xy,t,fill=c,font=f,anchor=an)
def consignes():
    w,h=512,720;im=Image.new('RGB',(w,h),(196,186,158));d=ImageDraw.Draw(im);d.rectangle([0,0,w,118],fill=(128,30,34));d.text((w/2,42),"EN CAS D'ALERTE",fill=(236,226,204),font=F(46,'C'),anchor='mm');d.text((w/2,88),'REFUGE AEGIS',fill=(236,226,204),font=F(26,'C'),anchor='mm')
    L=['LUMIÈRES COUPÉES','PORTES VERROUILLÉES','CIVILS NIVEAU -2','ARMES AU RÂTELIER A','SILENCE RADIO','ATTENDRE LE SIGNAL']
    for i,t in enumerate(L): y=160+i*82;d.rectangle([34,y,92,y+58],fill=(40,38,36));d.text((63,y+29),str(i+1),fill=(226,196,96),font=F(40,'C'),anchor='mm');d.text((112,y+29),t,fill=(40,38,36),font=F(34,'C'),anchor='lm')
    d.line([30,664,w-30,664],fill=(40,38,36),width=3);d.text((w/2,690),'PERSONNE NE RESTE DERRIÈRE',fill=(128,30,34),font=F(27,'C'),anchor='mm');return vieux(im)
def garde():
    w,h=900,620;im=Image.new('RGB',(w,h),(34,44,42));d=ImageDraw.Draw(im);d.text((36,24),'TOUR DE GARDE',fill=(214,210,196),font=F(48,'C'));d.text((w-36,36),'SEMAINE 41',fill=(190,160,80),font=F(30,'C'),anchor='ra')
    P=['PORTE NORD','PUITS','RADIO','QUAI -2','RONDE'];H=['20 H','00 H','04 H','08 H'];N=['TONY','LYLU','GHJU','IDRIS','NOA','SAMI','ELSA','MARC','JADE','OMAR']
    for i in range(6): d.line([36,104+i*92,w-36,104+i*92],fill=(120,128,120),width=2)
    for j in range(5): x=36+[0,220,374,528,682][j];d.line([x,104,x,564],fill=(120,128,120),width=2)
    d.line([w-36,104,w-36,564],fill=(120,128,120),width=2)
    for j,t in enumerate(H): d.text((36+220+j*154+77,150),t,fill=(190,160,80),font=F(34,'C'),anchor='mm')
    q=0
    for i,p in enumerate(P[:4]):
        d.text((52,150+92*(i+1)),p,fill=(214,210,196),font=F(32,'C'),anchor='lm')
        for j in range(4): d.text((36+220+j*154+77+R.randrange(-8,8),150+92*(i+1)+R.randrange(-5,5)),N[q%10],fill=(216,220,212) if (q*7)%5 else (222,120,150),font=F(32,'N'),anchor='mm');q+=3
    a=np.asarray(im).astype('f4');r=np.random.default_rng(5);g=np.asarray(Image.fromarray(r.normal(128,40,(12,18)).clip(0,255).astype('u1')).resize((w,h),Image.BICUBIC)).astype('f4')-128;a+=g[...,None]*.16+r.normal(0,4,(h,w))[...,None];return Image.fromarray(a.clip(0,255).astype('u1'))
def rations():
    w,h=512,720;im=Image.new('RGB',(w,h),(186,176,146));d=ImageDraw.Draw(im);d.text((w/2,50),'RATIONS DU JOUR',fill=(38,44,38),font=F(50,'C'),anchor='mm');d.rectangle([30,86,w-30,92],fill=(38,44,38))
    for i,(t,v,p) in enumerate((('EAU','2 L',.72),('RIZ','180 G',.45),('LÉGUMES','250 G',.6),('PROTÉINES','90 G',.3),('PILES','1',.2))):
        y=126+i*98;d.text((36,y),t,fill=(38,44,38),font=F(38,'C'));d.text((w-36,y),v,fill=(128,30,34),font=F(38,'C'),anchor='ra');d.rectangle([36,y+50,w-36,y+70],outline=(38,44,38),width=3);d.rectangle([40,y+54,40+(w-80)*p,y+66],fill=(70,86,62))
    d.text((w/2,650),'92 PERSONNES  ·  11 JOURS',fill=(38,44,38),font=F(34,'C'),anchor='mm');d.text((w/2,690),'on partage, on tient',fill=(90,70,60),font=F(24,'N'),anchor='mm');return vieux(im)
def disparus():
    """mur des absents : silhouettes seulement, aucun visage"""
    w,h=1000,640;im=Image.new('RGB',(w,h),(74,66,56));d=ImageDraw.Draw(im);N=['ILAN','MAYA','JO','ANNA','LÉO','KIM','PAUL','INÈS','THÉO','LINA','ALI','ROSE','HUGO','ZOÉ','MAX']
    for i in range(15):
        x,y=40+(i%5)*190+R.randrange(-10,10),30+(i//5)*204+R.randrange(-8,8);c=Image.new('RGB',(150,184),(206,198,176));e=ImageDraw.Draw(c);t=R.choice([(96,92,86),(112,98,82),(80,88,94)]);e.rectangle([10,10,140,138],fill=t);s=tuple(int(v*.45) for v in t);e.ellipse([52,34,98,88],fill=s);e.pieslice([22,88,128,200],180,360,fill=s);e.rectangle([10,138,140,184],fill=(206,198,176));e.text((75,160),N[i],fill=(50,44,40),font=F(24,'C'),anchor='mm')
        c=c.rotate(R.uniform(-5,5),expand=True,fillcolor=(74,66,56),resample=Image.BICUBIC);im.paste(c,(x,y));d.ellipse([x+78,y+2,x+90,y+14],fill=(140,34,38))
    return vieux(im,6,20,False)
def secteurs():
    w,h=1000,640;im=Image.new('RGB',(w,h),(172,162,132));d=ImageDraw.Draw(im);r=random.Random(9)
    for _ in range(520): x,y,q=r.randrange(w),r.randrange(h),.82+.2*r.random();d.rectangle([x,y,x+r.randrange(8,30),y+r.randrange(8,26)],fill=tuple(int(v*q) for v in (172,162,132)))
    for i in range(1,8): d.ellipse([w*.52-i*64,h*.5-i*44,w*.52+i*64,h*.5+i*44],outline=(96,84,66),width=2)
    for a in range(12): d.line([w*.52,h*.5,w*.52+900*math.cos(a*.52),h*.5+900*math.sin(a*.52)],fill=(96,84,66),width=2)
    for x,y,rr,t in((300,190,80,'TENU PAR ORDRE'),(690,210,96,'TENU PAR ORDRE'),(720,470,70,'MINES'),(330,470,60,'EAU')):
        c=(134,26,30) if t!='EAU' else (32,70,100)
        for k in range(-rr,rr,12): q=math.sqrt(max(0,rr*rr-k*k));d.line([x+k-q*.4,y-q,x+k+q*.4,y+q],fill=c,width=2)
        d.ellipse([x-rr,y-rr,x+rr,y+rr],outline=c,width=5);d.text((x,y+rr+18),t,fill=c,font=F(26,'C'),anchor='mm')
    P=[(500,330),(430,300),(404,400),(300,470)];d.line(P,fill=(28,60,44),width=7);[d.ellipse([x-9,y-9,x+9,y+9],fill=(28,60,44)) for x,y in P];d.text((520,352),'REFUGE',fill=(28,60,44),font=F(34,'C'));d.text((28,16),'VESPER  ·  SECTEURS ET PASSAGES',fill=(50,42,34),font=F(38,'C'));return vieux(im,7,24)
def mur_marques():
    """jours comptés à la craie"""
    w,h=700,420;im=Image.new('RGB',(w,h),(58,58,56));d=ImageDraw.Draw(im)
    for i in range(58):
        x,y=40+(i%10)*64,36+(i//10)*62
        for j in range(4): d.line([x+j*10+R.randrange(-2,2),y+R.randrange(-3,3),x+j*10+R.randrange(-2,2),y+40+R.randrange(-3,3)],fill=(196,194,186),width=3)
        d.line([x-6,y+34,x+38,y+6],fill=(196,194,186),width=3)
    return vieux(im,9,30,False)
if __name__=='__main__':
    L=dict(consignes=consignes,garde=garde,rations=rations,disparus=disparus,secteurs=secteurs,jours=mur_marques);ims={}
    for n,f in L.items(): ims[n]=f();ims[n].save(D+n+'.png')
    S=Image.new('RGB',(1500,900));x=y=0
    for i,(n,im) in enumerate(ims.items()): q=im.copy();q.thumbnail((490,440));S.paste(q,((i%3)*500,(i//3)*450))
    S.save('img2.jpg',quality=85)
# les paysages de vacances des pièces déjà cuites cèdent la place aux documents du refuge (mêmes formats, donc sans recuire)
if __name__=='__main__':
    def couvre(im,w=480,h=360): r=max(w/im.width,h/im.height);q=im.resize((int(im.width*r+.5),int(im.height*r+.5)),Image.LANCZOS);a,b=(q.width-w)//2,(q.height-h)//2;return q.crop((a,b,a+w,b+h))
    def bord(im,c=(206,198,176),m=10): q=Image.new('RGB',(480,360),c);q.paste(im.resize((480-2*m,360-2*m),Image.LANCZOS),(m,m));return q
    bord(ims['secteurs']).save(D+'photo1.png');bord(ims['garde'],(40,46,44),6).save(D+'photo2.png');couvre(ims['disparus']).save(D+'photo3.png');bord(ims['jours'],(58,58,56),4).save(D+'photo4.png')
