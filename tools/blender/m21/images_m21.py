# inscriptions de l'interlude I : mine, poste de nuit, Secteur Zéro
from pochoirs import *
from images_n3 import nette
CR=(214,212,200)
def craie(nom,w,h,fond,L,g=3,trace=None):
    """écrit à la craie : traits irréguliers, effacés par endroits"""
    S=2;im=Image.new('RGBA',(w*S,h*S),(0,0,0,0));d=ImageDraw.Draw(im);r=np.random.default_rng(g)
    for x,y,t,s in L:
        f=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf',int(s*S));u=x*S
        for c in t: d.text((u,y*S+r.normal(0,s*.03)*S),c,font=f,fill=CR+(int(r.uniform(190,255)),),anchor='lm');u+=d.textlength(c,font=f)*r.uniform(.97,1.05)
    if trace: trace(d,S,r)
    a=np.asarray(im,'f4').copy();n=np.asarray(Image.fromarray((r.random((h,w))*255).astype('u1')).resize((w*S,h*S),Image.BICUBIC),'f4')/255;a[...,3]*=np.clip(n*1.9-.10,0,1);im=Image.fromarray(a.astype('u1')).resize((w,h),Image.LANCZOS)
    if fond:
        q=sum(np.asarray(Image.fromarray((r.random((max(2,h*k//w+2),k+2))*255).astype('u1')).resize((w,h),Image.BICUBIC),'f4')/255*p for k,p in((4,.5),(15,.3),(60,.2)));b=np.array(fond,'f4')*(.75+.5*q[...,None])+q[...,None]*14;b=Image.fromarray(np.clip(b,0,255).astype('u1')).convert('RGBA');b.alpha_composite(im);im=b
    im.save(f'img/{nom}.png')
J_=['17 NOV.','18 NOV.','19 NOV.','20 NOV.','21 NOV.','22 NOV.','23 NOV.','24 NOV.']
craie('m-tableau',900,620,(34,42,38),[(40,46,'POSTE DE NUIT',50),(560,46,'ON EST 11',50)]+[(40,122+i*48,j,30) for i,j in enumerate(J_)]+[(230,122+i*48,'Appelé. Pas de réponse.',30) for i in range(8)]+[(40,512,'25 NOV.',30),(230,512,'Il reste deux jours d’eau.',30),(230,564,'On cherche un passage par le haut.',34)],7,lambda d,S,r:[d.line((640*S+i*22*S,(596)*S,646*S+i*22*S,(572)*S),fill=CR+(220,),width=4*S) for i in range(0)] and None)
def fleche(d,S,r):
    d.line([(40*S,150*S),(200*S,146*S),(330*S,152*S)],fill=CR+(240,),width=11*S,joint='curve');d.line([(262*S,92*S),(334*S,152*S),(258*S,208*S)],fill=CR+(240,),width=11*S,joint='curve')
craie('m-marque',380,300,None,[(60,252,'11',72)],5,fleche)
craie('m-serres',760,300,None,[(20,70,'VESPER',92),(20,190,'LES SERRES',84)],9,lambda d,S,r:(d.line([(470*S,250*S),(730*S,246*S)],fill=CR+(240,),width=10*S),d.line([(680*S,206*S),(734*S,246*S),(676*S,286*S)],fill=CR+(240,),width=10*S,joint='curve')))
texte('m-lamp',['LAMPISTERIE'],720,130,B,sous='UN JETON, UNE VIE');texte('m-vest',['VESTIAIRE'],640,120,B,sous='POSTES DE JOUR · DE SOIR · DE NUIT');texte('m-puits',['PUITS N° 3'],560,150,J,sous='REMONTÉE · 11 PERSONNES AU PLUS');texte('m-nord',['GALERIE NORD'],620,110,B)
def reg(d,T,R,S):
    T(210,34,'REGISTRE DES LAMPES',22);T(210,60,'POSTE DE NUIT · 16 NOVEMBRE 2089',13);R(20,78,400,80,N)
    for i in range(11): T(34,104+i*30,f'{(7,12,19,23,31,38,44,52,60,71,85)[i]:02d}',17,N,'lm');T(90,104+i*30,'sortie  21 h 40',14,N,'lm');T(250,104+i*30,'retour',14,(120,110,96),'lm');R(300,113+i*30,392,114+i*30,(150,140,120))
    T(210,456,'BADGE TECHNIQUE : TIROIR DU CHEF DE POSTE',12,(132,30,38))
carton('m-registre',420,480,(206,198,176),reg,11,.05)
def secu(d,T,R,S):
    R(0,0,400,84,(188,142,36));T(200,44,'AVANT DE DESCENDRE',28)
    for i,t in enumerate(('Prends ta lampe.','Accroche ton jeton.','Dis où tu vas.','Au retour, reprends ton jeton.')): T(200,140+i*62,t,23)
    R(60,392,340,394,N);T(200,436,'Un jeton au tableau,',20);T(200,466,'c’est quelqu’un en bas.',20)
carton('m-consigne',400,520,(210,202,180),secu,13,.13)
def planm(d,T,R,S):
    L=lambda P,w,c=(46,66,92):d.line([(a*S,b*S) for a,b in P],fill=c,width=w*S,joint='curve')
    T(300,34,'MINE DES SABLES · PLAN DU FOND',24,(46,66,92));L([(300,80),(300,300)],14);L([(300,170),(480,170)],12);L([(300,280),(110,280),(110,400),(300,400)],12);T(330,84,'PUITS 3',14,(132,30,38),'lm');T(486,140,'LAMPES',14,(46,66,92),'rm');T(130,340,'VESTIAIRE',14,(46,66,92),'lm');L([(300,400),(400,410),(470,380),(520,300)],3,(150,60,50));T(430,350,'faille ?',17,(150,60,50))
    [L([(x,60),(x,430)],1,(150,160,170)) for x in range(40,600,40)];[L([(20,y),(580,y)],1,(150,160,170)) for y in range(60,440,40)]
carton('m-plan',600,450,(196,200,192),planm,17,.10)
AC=(206,214,220);RO=(232,64,58)
def ord_(nom,l1,l2,w,h):
    def g(d,T,R,S): R(0,0,10,h,RO);T(w/2+6,h*.40 if l2 else h*.5,l1,min(h*.42,w*1.35/len(l1)),AC);l2 and T(w/2+6,h*.77,l2,min(h*.17,w*1.5/len(l2)),(140,150,158))
    nette(nom,w,h,(14,17,20),g)
ord_('z-acces','SECTEUR ZÉRO','ACCÈS TECHNIQUE · HORS PLAN',900,200);ord_('z-energie','ÉNERGIE','ALIMENTATION LOCALE',700,170);ord_('z-radio','RELAIS','RÉCEPTION · TRI · RÉTENTION',700,170);ord_('z-archives','ARCHIVES','CONSERVATION SANS CONSULTATION',800,170);ord_('z-sortie','SERVICE SUPÉRIEUR',None,800,130);ord_('z-galerie','GALERIE DE SERVICE',None,800,130)
for i in range(1,6): ord_(f'z-n{i}',f'NIVEAU {i}',None,420,130)
