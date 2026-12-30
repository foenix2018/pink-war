# planche de tête de LYLU dans le repère de GHJU : face, côté, dos (lt.png), masque, repères
import cv2,numpy as np
import lylu_tete as H
I=cv2.imread('l.png').astype('f');m=(cv2.imread('l-m.png',0)>0).astype('f');X,Y=np.meshgrid(np.arange(1983),np.arange(793));yt=H.Wi(Y.ravel().clip(0,774)).reshape(Y.shape);sy=H.SEY+(yt-350.5)/H.KF
sx=np.where(X<661,H.SAX+(X-H.AXF)/H.KF,np.where(X<1322,H.SZ+(X-802.5)/H.KF,H.SBX+(X-H.AXB)/H.KF))
o=cv2.remap(I,sx.astype('f'),sy.astype('f'),cv2.INTER_LANCZOS4);b=cv2.GaussianBlur(o,(0,0),2.5);o=np.clip(o+(o-b)*.6,0,255);cv2.imwrite('lt.png',o)
mm=cv2.GaussianBlur(cv2.remap(m,sx.astype('f'),sy.astype('f'),cv2.INTER_CUBIC),(0,0),1.6);cv2.imwrite('lt-m.png',((mm>.5)*255).astype(np.uint8))
f=np.load('lf.npy');g=f.copy();x=f[:,0]/6+426;y=f[:,1]/6+5;g[:,0]=H.AXF+(x-H.SAX)*H.KF;g[:,1]=H.W(350.5+(y-H.SEY)*H.KF);np.save('lgf.npy',g);print(g[[468,473,152,4]][:,:2].round(1).tolist())
