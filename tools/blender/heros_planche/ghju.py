from vol import *
S=2.165e-3;CX=492.5;Z0=990;SOL=768
torse=Loft([(0,0,0,0,0),(134,-27,27,966,1003),(145,-29,29,963,1010),(157,-36,36,958,1017),(162,-48,48,954,1020),(168,-58,58,951,1022),(176,-65,65,948,1024),(190,-66,66,938,1029),(205,-64,64,927,1030),(220,-62,62,920,1028),(235,-60,60,920,1023),(250,-57,57,923,1019),(265,-54.7,54.7,924.5,1017),(280,-52,52,925,1016),(295,-52.5,52.5,925,1016),(310,-55,55,925,1016.5),(325,-59.7,59.7,925,1018),(340,-64.7,64.7,925,1021.5),(350,-67.5,67.5,925,1025),(360,-69,69,925,1027),(380,-69,69,925,1028)][1:],n=2.35,nb=2.6)
manche=Loft([(178,50,82,974,1016),(188,51,87.5,972,1018),(200,53,90.5,972,1018),(220,57,92.5,973,1018),(235,60,94.5,974,1017),(250,61.5,97.5,976,1016),(265,63.7,100,978,1015),(280,67.5,105,980,1014),(295,72,110.5,980,1013),(310,76.5,114.5,978,1010),(325,81.3,118.5,976,1007),(340,87.5,122,973,1004),(355,94,125.5,970,1000),(367,99,127.7,968,997),(371,101.5,127.2,968.5,995),(380,104.5,127.6,967,993),(392,107,129,965,989),(400,108,130,964,988)],n=2.2)
def veste_plein(X,Y,Z):
    A=np.abs(X);t=torse(A,Y,Z);m=su(manche(A,Y,Z),ell(A,Y,Z,(66,187,996),(21.5,20,23)),8);m=su(m,cone(A,Y,Z,(30,167,993),(68,186,996),13,17.5),10);return su(t,m,9)
OUV=PI([120,150,158,162,165,169,175,180,183,190,200,220,250,280,300,330,350,372],[30,24,21,17,12.5,13,18,23,21,19.5,18.3,16.5,15,14.5,15,17,19,20.6])
def col(Y,Z):return (137+(1004-Z)*26/48)-Y     # >0 : au-dessus du col
EP=2.6
def veste(X,Y,Z):
    d=norme(veste_plein,X,Y,Z);A=np.abs(X);rib=.8*(ss(349,351,Y)*(A<80))
    s=np.maximum(d,-(d+EP));o=np.where(Z<982,OUV(np.clip(Y,120,372))-A,-9);s=smax(s,o,1.5);s=smax(s,col(Y,Z),1.5)
    bas=np.where(A<84,Y-366,Y-392);return smax(s,bas,1.5)
def tee(X,Y,Z):
    d=norme(torse,X,Y,Z)+4.6;s=np.maximum(d,-(d+2.));A=np.abs(X);s=np.maximum(s,Z-972);s=np.maximum(s,A-34)
    s=smax(s,(175.5-(A/24)**2*6)-Y,1.2);return smax(s,Y-354,1.2)
bassin=Loft([(338,-58,58,931,1016),(350,-62,62,930,1021),(365,-67,67,930,1026),(380,-69.7,69.7,931,1028),(400,-73.5,73.5,933,1025),(415,-75.5,75.5,932.5,1015),(424,-75,75,933,1010)],n=2.4,nb=2.3,cap=9)
jambe=Loft([(385,6,69,935,1024),(400,4,72.5,934,1022),(415,2.2,75,932.5,1015),(430,3.6,75,932.5,1011),(445,5.7,73.5,933,1009),(460,9,73,935,1009),(475,11,72.5,937,1009),(490,12,72,938,1007),(505,14,71,941,1007),(520,16.5,70.5,943,1006),(535,18.5,72,946,1007),(550,21,71.6,949,1011),(565,24.5,74,953,1014),(580,26.5,77,960,1018),(595,26.5,79.5,961,1021),(610,28,80.5,962,1022),(625,30,80,964,1021),(640,32,79,967,1018),(655,33.5,79.5,969,1017),(670,37,78.5,969,1015),(685,38,79,970,1013),(694,41,77,971,1012),(700,43.5,75,972,1010),(708,46,72.5,975,1008)],n=2.3)
def boite(u,a,b,e):return ss(a-e,a+e,u)*(1-ss(b-e,b+e,u))
def poche(A,Y,Z):
    w=boite(Z,935,991,1.2)*ss(47,50,A);return w*(4.6*boite(Y,430,502,1.2)+2.2*boite(Y,429,452,.9))
def pantalon(X,Y,Z):
    A=np.abs(X);d=su(bassin(X,Y,Z),jambe(A,Y,Z),7);d=d-poche(A,Y,Z);return np.maximum(d,345-Y)
tige=Loft([(694,45.5,74,970,1009),(702,44.5,75.5,968,1010),(712,44,76,965.5,1011),(720,44,76,957,1011),(730,43.7,76.5,948,1012),(738,43.8,78.5,935,1013),(744,44,80.5,921,1014.5),(750,43.8,82.5,916,1016.5),(756,43,85,914,1019),(761,42.7,86,914,1021),(766,43.3,85.6,918,1019.5),(769,45,84,923,1016)],n=2.5,nb=2.3,cap=2)
def chaussure(X,Y,Z):
    A=np.abs(X);c=64;t=ss(925,1000,Z);A2=c+(A-c)/(1-.13*t)+.0;return np.maximum(tige(A2,Y,Z),697-Y)
PIECES=[('veste',veste,(-133,130,915),(133,396,1034),1.25),('tee',tee,(-36,165,918),(36,357,976),1.2),('pantalon',pantalon,(-86,343,925),(86,711,1032),1.6),('chaussure',chaussure,(38,694,909),(90,771,1025),1.2)]
def _gv(X,Y,Z):
    d=norme(veste_plein,X,Y,Z);A=np.abs(X);o=np.where(Z<985,OUV(np.clip(Y,120,372))-A,-99);bord=np.maximum(np.maximum(o,col(Y,Z)),np.where(A<84,Y-366,Y-392));return (d>-EP*.72)|(bord>-7)
def _gp(X,Y,Z):return Y>346.5
FIN={'veste':(_gv,veste,15000),'tee':(lambda X,Y,Z:(norme(torse,X,Y,Z)+4.6>-1.2)&(Z<970.5)&(np.abs(X)<33),tee,1000),'pantalon':(_gp,pantalon,11000),'chaussure':(lambda X,Y,Z:Y>698.5,chaussure,3600)}
def membre(p,c):
    x=c[:,0];y=c[:,1]
    if p=='veste':
        bx=np.interp(y,[176,200,235,265,300,345,366],[68,64,60,58,63,76,86]);return np.where(x>bx,1,np.where(x<-bx,2,0))
    if p=='pantalon':return np.where(x>0,1,2)
    return np.zeros(len(c),int)
BIAIS={'tee':3.};MINI=60.;DENS={'chaussure':1.25,'tee':.9}
CXB=1489.5
ROSE=np.array([150,60,225.])   # BGR sRGB
B1=PI([150,156,170,200,260,288,300,330,372,380],[984.5,985.5,988,990,991,992,989.3,983,974.8,973]);B2=PI([150,155,170,200,260,290,300,330,373,380],[992.5,993,997,999,999,999,997,991,982.6,981])
def vues():
    import cv2;from plan import charge,lignes
    I,m=charge('g');er=cv2.erode(m.astype(np.uint8),np.ones((3,3),np.uint8))>0
    mx=I.max(-1);warm=I[...,2]-I[...,0];rose=(I[...,2]-I[...,1]>32);rose=cv2.dilate(rose.astype(np.uint8),np.ones((3,3),np.uint8))>0
    peau=(warm>28)&(mx>70);clair=(mx>105);non=cv2.dilate((peau|clair).astype(np.uint8),np.ones((5,5),np.uint8))>0
    noir=er&~non&~rose
    zip_=np.zeros_like(noir);zip_[285:345,934:952]=1;zip_[285:345,436:456]=1;zip_[285:345,532:556]=1;noir|=(zip_&er)
    # veste : face, côté (manche), côté (buste derrière la manche), dos
    F=lignes(I,noir,350,640,128,400);B=lignes(I,noir,1345,1640,128,400);S=lignes(I,noir,905,1062,128,400)
    bu=noir.copy();yy,xx=np.mgrid[:I.shape[0],:I.shape[1]];ma=(xx>np.interp(yy,[150,165,190,240,300,366],[978,974,968,970,975,964]))&(xx<np.interp(yy,[150,165,200,260,300,340,366],[1004,1012,1021,1018,1016,1006,1002]));bu&=~(ma&(yy>150));SB=lignes(I,bu,905,1062,128,400,2.2)
    mn=noir&ma;SM=lignes(I,mn,905,1062,150,400,1.)
    # pantalon : main effacée
    pa=noir.copy();pa[:372,905:1062]=0;main=np.zeros_like(pa);main[360:462,952:992]=1;pc=pa&~(main&(yy<459));PS=lignes(I,pc,905,1062,360,705,1.2)
    PF=lignes(I,noir,395,592,366,705);PB=lignes(I,noir,1395,1590,366,705)
    for X in(PF,PB):X[330:367]=X[367:368]
    PS[330:367]=PS[373:374]
    # chaussures
    ii=lambda x0,x1:lignes(I,er,x0,x1,696,772,.6)
    # t-shirt
    tc=er&(I.min(-1)>120);TF=lignes(I,tc,470,520,170,356,1.)
    vues.SM=SM;return {'veste':(F,SB,B),'pantalon':(PF,PS,PB),'chaussure':(ii(395,592),ii(905,1062),ii(1395,1590)),'tee':(TF,TF,TF)}
def lin(x):return (np.clip(np.asarray(x,float),0,255)/255)**2.2
def trait(c,m,col):return c*(1-m[:,None])+lin(col)*m[:,None]
def peint(p,x,y,z,N,c):
    import cv2
    A=np.abs(x);r=np.full(len(x),.82);m=np.zeros(len(x));L=lambda d,w,f=.45:1-ss(w-f,w+f,np.abs(d))
    if p=='veste':
        bras=(A>np.interp(y,[176,200,235,265,300,345,366],[68,64,60,58,63,76,86]))
        sm=np.concatenate([cv2.remap(vues.SM,z[i:i+32000][None].astype('f'),y[i:i+32000][None].astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)[0] for i in range(0,len(z),32000)])
        w=ss(.45,.8,np.abs(N[:,0]))*bras;w=w*(np.sign(x)*N[:,0]>0);c=c*(1-w[:,None])+lin(sm)*w[:,None]
        lat=ss(.0,.12,np.sign(x)*N[:,0]-.0)*((bras)|(y<200))*(1-ss(370,371.5,y))
        q=(A>np.interp(y,[150,157,162,168],[36,36,36,30]))*lat
        b=np.maximum(L(z-B1(np.clip(y,150,380)),1.75),L(z-B2(np.clip(y,150,380)),1.75))*q
        c=trait(c,b,ROSE);r-=.22*b
        o=OUV(np.clip(y,120,372));dv=(z<980)*(N[:,2]<.3)
        t=L(A-(o+1.4),1.5)*dv*(y>179);c=trait(c,t*.75,(46,44,46));dent=t*(np.sin(y*np.pi/1.1)>0)*(np.abs(A-(o+1.2))<.9);c=trait(c,dent*.7,(118,116,116));r-=.35*dent;m+=.7*dent
        g=L(A-(o+4.3),1.0)*dv*(x>0)*(y>180.5)*(1-ss(351,352,y));c=trait(c,g,ROSE);r-=.2*g
    if p=='pantalon':
        zl=np.interp(y,[345,400,430,503,550,580,600,640,700],[962,962,966,975,983,990,994,995,994.3]);k=L(z-zl,.95)*(np.sign(x)*N[:,0]>.15)*(((y<429)|(y>502.5))&(y<699));c=trait(c,k,ROSE);r-=.2*k;r-=.04
    if p=='chaussure':r[:]=.62;r+=.12*(y>752)
    if p=='tee':
        l=c.mean(1,keepdims=True);c=.12*c+.88*l*np.array([1.0,.985,.985]);c=np.clip(c*1.0,0,.80);r[:]=.9
    return c,r,m
