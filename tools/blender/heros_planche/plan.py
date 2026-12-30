# vues de la planche préparées par matière : colonnes manquantes (main, manche, cheveux) refermées ligne par ligne
import cv2,numpy as np
def charge(f):
    I=cv2.imread(f+'.png').astype(np.float32);m=cv2.imread(f+'-m.png',0)>0
    b=cv2.GaussianBlur(I,(0,0),1.1);return np.clip(I+(I-b)*.55,0,255),m
def lignes(I,ok,x0,x1,y0,y1,vs=1.6):
    """interpole les points non valides sur chaque ligne, de x0 à x1"""
    O=I[y0:y1,x0:x1].copy();K=ok[y0:y1,x0:x1];xs=np.arange(x1-x0);last=None
    for r in range(y1-y0):
        k=K[r]
        if k.sum()<3:
            if last is not None:O[r]=last
            continue
        for c in range(3):O[r,:,c]=np.interp(xs,xs[k],O[r,k,c])
        last=O[r].copy()
    B=cv2.GaussianBlur(O,(0,0),vs);w=cv2.GaussianBlur((~K).astype(np.float32),(0,0),1.)[...,None];R=I.copy();R[y0:y1,x0:x1]=np.where(K[...,None],O,O*(1-w)+B*w);return R
