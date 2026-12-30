from vol import *
S=2.48e-3;CX=496;CXB=1491;Z0=1000;SOL=768
torse=Loft([(0,0,0,0,0),(126,-26,26,967.5,1023),(138,-27,27,968,1024),(146,-28.8,28.8,968,1027.5),(152,-31.7,31.7,968,1030.5),(158,-37,37,967,1034),(164,-46,46,964.5,1036.5),(170,-56,56,961,1038),(177,-65,65,956,1040.5),(184,-68,68,951,1042),(190,-68,68,948,1043),(200,-66,66,944,1044),(215,-64,64,941.5,1043),(230,-61,61,941,1042),(250,-60,60,940,1041),(270,-59.5,59.5,938,1040),(290,-60.5,60.5,936,1038),(310,-62.5,62.5,935,1036),(325,-65.5,65.5,934,1035),(340,-68,68,934.5,1037),(352,-70,70,935,1039),(362,-71.5,71.5,934.5,1039),(372,-72.5,72.5,935,1038),(388,-73.5,73.5,935.5,1037)][1:],n=2.5,nb=2.3,cap=5)
manche=Loft([(176,48,88,987,1022),(184,50,92.5,981,1027),(192,52,95.7,978,1031),(200,55,98,976,1033),(210,58.5,101,975.5,1034),(220,62,104,976,1034),(230,65,107.5,977,1034),(240,67,111,978,1034),(250,70,114.5,979,1034),(262,73,117.5,980,1034),(276,76,120,981,1034)],n=2.2,cap=9)
def tee_plein(X,Y,Z):
    A=np.abs(X);t=torse(A,Y,Z);m=su(manche(A,Y,Z),ell(A,Y,Z,(72,183,1005),(20,20,24)),8);m=su(m,cone(A,Y,Z,(30,154.5,1008),(75,181,1006),11,18),8);return su(t,m,8)
def col(Y,Z):return 137+np.maximum(1013-Z,0)*19/43-Y
def ourlet_m(A,Y):return Y-(252+(115-A)*15/43)
def ourlet_b(A,Y,Z):return Y-(376+6*np.clip(1-(A/62)**2,0,1)*(1-ss(960,1000,Z)))
EP=3.
def tee(X,Y,Z):
    A=np.abs(X);d=norme(tee_plein,X,Y,Z);c=col(Y,Z);cote=(ss(1.2,2.2,-c)*(1-ss(8.2,9.2,-c)))*(1-ss(38,44,A));om=ourlet_m(A,Y);ob=ourlet_b(A,Y,Z);br=manche(A,Y,Z)<torse(A,Y,Z)
    d=d-1.1*cote-.5*np.where(br&(Y>225),ss(-5.5,-4.5,om),0)-.5*np.where(~br,ss(-6,-5,ob),0)
    s=np.maximum(d,-(d+EP));s=smax(s,c,1.5);return smax(s,np.where(br&(A>62),np.where(Y>200,om,-20),ob),1.2)
bassin=Loft([(352,-66,66,939,1034),(366,-70,70,937,1035),(380,-74,74,935.5,1036),(394,-76.5,76.5,936,1035),(412,-77.5,77.5,937,1031),(430,-79,79,940,1029),(446,-79.5,79.5,943,1022),(456,-78,78,945,1014)],n=2.4,nb=2.3,cap=9)
jambe=Loft([(404,8,76,938,1031),(420,3,78,939,1030),(436,1,79.5,941,1028.5),(452,3.2,80.3,943,1027),(466,6,80.5,944,1025),(484,8.7,80.7,946,1025),(502,12.3,80.4,948,1023),(520,15.5,79.7,949,1022),(538,19,81.5,951,1025),(556,22,82.7,954,1028),(574,25.3,83.5,958,1032),(592,26,86,965,1033),(610,27,86,967,1032),(628,28.3,85.6,968,1031),(646,31,86.6,971,1032),(660,33.5,88,975.5,1031.5),(670,36.5,86.5,979,1030),(677,42,80.5,980.5,1027),(684,45,77.3,981,1023),(692,46,76,981.5,1021.5),(702,46.5,75.5,981.5,1021)],n=2.35,nb=2.3,cap=2.5)
chaussette=Loft([(690,49,73,985,1018),(704,49.5,72.5,985,1017.5),(722,48,74,983,1020)],n=2.,cap=2)
def boite(u,a,b,e):return ss(a-e,a+e,u)*(1-ss(b-e,b+e,u))
def poche(A,Y,Z):
    zc=ss(944,948,Z);w=boite(Z,948,1017,1.3)*ss(50,54,A);return w*(3.3*boite(Y,441,521,1.2)+1.7*boite(Y,440,463,.9)-.7*boite(Z,964,966,.6)*boite(Y,464,519,1)-.7*boite(Z,993,995,.6)*boite(Y,464,519,1))
def pantalon(X,Y,Z):
    A=np.abs(X);d=su(bassin(X,Y,Z),jambe(A,Y,Z),7);d=d-poche(A,Y,Z);d=np.minimum(d,chaussette(A,Y,Z));return np.maximum(d,361-Y)
tige=Loft([(700,48.5,74.5,968,1021),(708,47,76,967,1025),(714,45.5,78.3,965,1027),(720,43.8,81,962,1029),(726,42.7,82.3,953,1029.5),(732,42.3,83.5,943,1030),(738,42.2,86,924,1031.5),(744,41.8,88.3,912.5,1033),(750,40.3,90.6,910,1034.3),(756,39,92,911,1035.5),(762,38,92.8,914,1034.5),(768,38.5,91.5,921,1031)],n=2.45,nb=2.4,cap=2.5)
HAUT=PI([905,955,966,972,976,981,988,998,1008,1014,1018,1022,1026,1030,1040],[690,700,708,703,702,706,716,721,720.5,716,709,707,710,716,722])
def chaussure(X,Y,Z):
    A=np.abs(X);c=65;t=ss(925,1000,Z);A2=c+(A-c)/(1-.12*t);d=tige(A2,Y,Z);sem=ss(747,749,Y)*.9-.9*boite(Y,744.5,747,.5);d=d-sem*.6
    d=np.where(Y<728,np.maximum(d,-(norme(tige,A2,Y,Z)+3.)),d) if False else d;return smax(d,HAUT(np.clip(Z,905,1040))-Y,2.)
PIECES=[('tee',tee,(-124,130,928),(124,388,1050),1.2),('pantalon',pantalon,(-92,358,929),(92,724,1042),1.6),('chaussure',chaussure,(34,698,905),(96,771,1040),1.2)]
def _gt(X,Y,Z):
    A=np.abs(X);d=norme(tee_plein,X,Y,Z);br=manche(A,Y,Z)<torse(A,Y,Z);b=np.maximum(col(Y,Z),np.where(br&(A>62),np.where(Y>200,ourlet_m(A,Y),-20),ourlet_b(A,Y,Z)));return (d>-EP*.72)|(b>-6)
FIN={'tee':(_gt,tee,15000),'pantalon':(lambda X,Y,Z:Y>362.5,pantalon,13000),'chaussure':(lambda X,Y,Z:Y>690,chaussure,4600)}
def membre(p,c):
    x=c[:,0];y=c[:,1]
    if p=='tee':
        bx=np.interp(y,[176,200,220,240,266],[72,67,65,64,66]);return np.where((x>bx)&(y<272),1,np.where((x<-bx)&(y<272),2,0))
    if p=='pantalon':return np.where(x>0,1,2)
    return np.zeros(len(c),int)
BIAIS={'tee':1.6};MINI=60.;DENS={'chaussure':1.3}
def vues():
    import cv2;from plan import charge,lignes
    I,m=charge('l');K=np.ones((3,3),np.uint8);er=cv2.erode(m.astype(np.uint8),K)>0;yy,xx=np.mgrid[:I.shape[0],:I.shape[1]]
    mx=I.max(-1);warm=I[...,2]-I[...,0];peau=cv2.dilate(((warm>26)&(mx>62)&(yy<455)).astype(np.uint8),np.ones((5,5),np.uint8))>0
    clair=er&~peau&(mx>100)&(yy>132)&(yy<386)
    ma=(xx>np.interp(yy,[150,165,190,240,262],[986,980,975,976,979]))&(xx<np.interp(yy,[150,165,200,240,262],[1026,1031,1035,1035,1035]))&(yy>158)&(yy<264)
    F=lignes(I,clair,370,625,134,388);B=lignes(I,clair,1365,1620,134,388);SB=lignes(I,clair&~ma,900,1062,134,388,2.2);SM=lignes(I,clair&ma,900,1062,160,272,1.)
    noir=er&~peau&(yy>370)&~((yy<386)&(mx>100));main=(xx>950)&(xx<1003)&(yy<456)
    PF=lignes(I,noir,400,592,370,712);PB=lignes(I,noir,1395,1588,370,712);PS=lignes(I,noir&~main,900,1062,370,712,1.4)
    for X in(PF,PB,PS):X[355:391]=cv2.GaussianBlur(X[392:393],(0,0),1.5)
    ii=lambda x0,x1:lignes(I,er,x0,x1,700,772,.6);vues.SM=SM
    return {'tee':(F,SB,B),'pantalon':(PF,PS,PB),'chaussure':(ii(395,600),ii(900,1045),ii(1392,1592))}
def lin(x):return (np.clip(np.asarray(x,float),0,255)/255)**2.2
def trait(c,m,col):return c*(1-m[:,None])+lin(col)*m[:,None]
def peint(p,x,y,z,N,c):
    import cv2
    A=np.abs(x);r=np.full(len(x),.86);m=np.zeros(len(x))
    if p=='tee':
        bras=(A>np.interp(y,[176,200,220,240,266],[72,67,65,64,66]))&(y<272)
        sm=np.concatenate([cv2.remap(vues.SM,z[i:i+32000][None].astype('f'),y[i:i+32000][None].astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)[0] for i in range(0,len(z),32000)])
        w=ss(.45,.8,np.abs(N[:,0]))*bras*(np.sign(x)*N[:,0]>0);c=c*(1-w[:,None])+lin(sm)*w[:,None]
        # intérieur des manches et du col : teinte moyenne assombrie ; ombres peintes atténuées
        T=np.median(c[(A<40)&(y>190)&(y<330)],0);l=c.mean(1,keepdims=True)/T.mean();c=c/np.maximum(l,1e-3)*l**.72;c=np.clip(c,T*.45,T*1.6)
        cc=-col(y,z);q=ss(1.,2.,cc)*(1-ss(8.4,9.4,cc))*(1-ss(38,44,A));ang=np.arctan2(x,-(z-998));c=c*(1-.13*q*(np.sin(ang*150)>0))[:,None];c=c*(1-.22*np.exp(-((cc-9.4)/.6)**2)*(1-ss(38,44,A)))[:,None];r[:]=.93
    if p=='pantalon':
        T=np.median(c[(y>540)&(y<640)],0);l=c.mean(1,keepdims=True)/T.mean();c=c/np.maximum(l,1e-3)*l**.8;so=ss(702.5,703.5,y);c=c*(1-so[:,None])+lin((26,24,24))*so[:,None];co=ss(676,679,y)*(1-so);c=c*(1-.18*co*(np.sin(np.arctan2(z-1001,A-61)*46)>0))[:,None];r[:]=.9
    if p=='chaussure':r[:]=.6;r+=.15*(y>748)
    return c,r,m
