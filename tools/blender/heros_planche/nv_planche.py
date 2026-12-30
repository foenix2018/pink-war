# nouvelle planche de LYLU -> images et mesures dans le repère réel (1 unité = 1/0,845 px ; yeux à y=350,5 ; cornée à z=802,5)
import cv2,numpy as np
KU=.8473;AXn,EYn,ZXn=297.6,356.,1062.
I=cv2.imread('nv.png').astype('f');bg=np.median(I[20:60,560:600].reshape(-1,3),0)
fond=np.abs(I-bg).max(-1);w=I[...,2]-I[...,0]
m=(fond>24)
tis=(np.abs(I[...,2]-I[...,0])<22)&(I.max(-1)>85)&(np.arange(887)[:,None]>640)   # t-shirt
peau=(w>28)&(I.max(-1)>62)
F=np.load('nf.npy')[:,:2]/2
fy=lambda Y:350.5+(Y-EYn)*KU
def col(a,pas='g'):return a
print('FACE  y : gauche droite (peau) unités')
for Y in range(250,800,20):
    k=np.where(peau[Y,60:560])[0]+60
    if len(k):print(round(fy(Y)),round((k.min()-AXn)*KU),round((k.max()-AXn)*KU),end=' | ')
print('\nMASQUE face');
for Y in range(20,480,24):
    k=np.where(m[Y,40:560])[0]+40;print(round(fy(Y)),round((k.min()-AXn)*KU),round((k.max()-AXn)*KU),end=' | ')
z=lambda X:802.5+(ZXn-X)*KU
print('\nPROFIL y : avant arrière (tout) ; avant, arrière peau')
for Y in range(30,780,20):
    k=np.where(np.convolve(m[Y,600:1180],np.ones(4),'same')>=4)[0]+600;p=np.where(np.convolve(peau[Y,600:1180],np.ones(4),'same')>=4)[0]+600
    if not len(k):continue
    print(round(fy(Y)),round(z(k.max())),round(z(k.min())),*( (round(z(p.max())),round(z(p.min()))) if len(p) else ('-','-')),end=' | ')
g=lambda i:(round((F[i,0]-AXn)*KU,1),round(float(fy(F[i,1])),1))
print('\novale',[g(i) for i in(356,454,323,361,288,397,365,379,378,400,377,152)])
print('autres',{n:g(i) for n,i in dict(sousnez=2,pointe=4,levh=0,fente=13,levb=17,comG=61,comD=291,ailG=129,ailD=358,oeilint=362,oeilext=263).items()})
c=cv2.resize(cv2.imread('nv.png')[300:480,960:1130],None,fx=6,fy=6,interpolation=cv2.INTER_CUBIC);d=cv2.resize(cv2.imread('nv.png')[290:460,760:930],None,fx=6,fy=6,interpolation=cv2.INTER_CUBIC)[:1020]
for i in range(0,1020,60):cv2.putText(c,str(960+i//6),(i,14),0,.4,(0,255,255),1);cv2.line(c,(i,0),(i,1080),(0,255,255) if i%300==0 else (60,90,90),1)
cv2.imwrite('b.jpg',np.hstack([c[:1020],d]))
