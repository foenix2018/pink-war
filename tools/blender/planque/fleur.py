# fleur.py : rameau de cerisier en fleur (découpe alpha) → fleur.webp
import sys,math,random,numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=2048;R=random.Random(41);im=Image.new('RGBA',(S,S),(205,96,138,0))
def petale(L,l,c0,c1):
    n=int(L*1.3);p=Image.new('RGBA',(n,n));a=np.zeros((n,n,4),float);y,x=np.mgrid[0:n,0:n];u=(n-y)/L;v=(x-n/2)/(l/2);w=np.clip(np.sin(np.clip(u,0,1)*math.pi*.86)**.62,0,1);ech=.10*np.exp(-(v*3.2)**2)*(u>.8);d=(np.abs(v)<w)&(u>0)&(u<1-ech)
    t=np.clip(u,0,1)[...,None]**.8;ner=.93+.07*np.cos(v*16)[...,None];a[...,:3]=(np.array(c0)*(1-t)+np.array(c1)*t)*ner*(1-.16*np.abs(v)[...,None]);a[...,3]=d*255;return Image.fromarray(a.clip(0,255).astype('u1'))
def fleur(x,y,r,rot,plat):
    c=R.random();c0=(168,30,84);c1=(236-22*c,150-30*c,184-24*c)
    F=Image.new('RGBA',(int(r*3),int(r*3)));m=r*1.5
    for i in range(5):
        p=petale(r*1.12,r*1.02,c0,c1);n=p.size[0];q=Image.new('RGBA',F.size);q.paste(p,(int(m-n/2),int(m-n)),p);q=q.rotate(i*72+rot,center=(m,m),resample=Image.BICUBIC);F.alpha_composite(q)
    d=ImageDraw.Draw(F)
    for i in range(11): a=i*.571+rot;L=r*R.uniform(.22,.40);d.line([(m,m),(m+L*math.cos(a),m+L*math.sin(a))],fill=(226,120,150,255),width=max(2,int(r*.03)));e=r*.045;X,Y=m+L*math.cos(a),m+L*math.sin(a);d.ellipse([X-e,Y-e,X+e,Y+e],fill=(232,190,96,255))
    d.ellipse([m-r*.09,m-r*.09,m+r*.09,m+r*.09],fill=(150,40,70,255));F=F.resize((F.size[0],int(F.size[1]*plat)),Image.LANCZOS).rotate(R.uniform(0,360),expand=True,resample=Image.BICUBIC)
    o=Image.new('RGBA',F.size,(60,10,30,0));o.putalpha(F.getchannel('A').filter(ImageFilter.GaussianBlur(r*.10)).point(lambda v:int(v*.35)));im.alpha_composite(o,(int(max(0,x-F.size[0]/2)),int(max(0,y-F.size[1]/2+r*.12))));im.alpha_composite(F,(int(max(0,x-F.size[0]/2)),int(max(0,y-F.size[1]/2))))
d=ImageDraw.Draw(im);B=[]
def rameau(x,y,a,L,w,n):
    for i in range(12):
        X,Y=x+L/12*math.sin(a),y-L/12*math.cos(a);d.line([(x,y),(X,Y)],fill=(74,48,40,255),width=max(3,int(w)));x,y=X,Y;a+=R.uniform(-.09,.09);w*=.95;B.append((x,y))
        if n and i in(2,4,6,8,10): rameau(x,y,a+R.choice([-1,1])*R.uniform(.5,.95),L*R.uniform(.35,.55),w*.7,n-1)
rameau(S/2,S-4,0,S*.80,26,2)
for i in range(15): x,y=R.choice(B);a=R.uniform(0,360);p=Image.new('RGBA',(220,220));q=ImageDraw.Draw(p);q.polygon([(110,10),(150,80),(140,150),(110,205),(80,150),(70,80)],fill=(98,112,58,255));q.line([(110,20),(110,200)],fill=(132,146,84,255),width=5);p=p.rotate(a,resample=Image.BICUBIC);im.alpha_composite(p,(int(np.clip(x-110,0,S-220)),int(np.clip(y-110,0,S-220))))
P=[(x+R.gauss(0,58),y+R.gauss(0,58)) for x,y in R.sample(B,min(len(B),104))]
for x,y in P: r=R.uniform(74,112);fleur(np.clip(x,r*1.6,S-r*1.6),np.clip(y,r*1.6,S-r*1.6),r,R.uniform(0,72),R.uniform(.62,1.))
a=np.array(im.resize((512,512),Image.LANCZOS)).astype(float);m=a[...,3:]/255;f=np.array([204.,100,140]);k=np.clip(m*1.6,0,1);a[...,:3]=a[...,:3]*k+f*(1-k);o=Image.fromarray(a.clip(0,255).astype('u1'));o.save(sys.argv[1],quality=86,method=6);print(o.size,'opaque %.2f'%(a[...,3]>107).mean())
g=Image.new('RGB',(512,512),(30,26,34));g.paste(o,(0,0),o);g.save('fleur-vue.png')
