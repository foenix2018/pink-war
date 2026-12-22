import numpy as np,cv2
from scipy.spatial.transform import Rotation as Rot
from scipy.interpolate import RBFInterpolator
B=np.load('bake.npz');Z=2048;SS=1
def raster(uv,tl,attrs,Z=Z):
    out=np.zeros((Z,Z,attrs.shape[2]),'f');m=np.zeros((Z,Z),bool)
    P=uv[tl]*[Z,-Z]+[0,Z]-.5
    for t,q in enumerate(P):
        x0,y0=np.floor(q.min(0)-1).astype(int);x1,y1=np.ceil(q.max(0)+1).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,Z-1);y1=min(y1,Z-1)
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));a,b,c=q;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;w0=1-w1-w2
        e=-.02;k=(w0>=e)&(w1>=e)&(w2>=e)
        yy,xx=Y[k],X[k];out[yy,xx]=w0[k][:,None]*attrs[t,0]+w1[k][:,None]*attrs[t,1]+w2[k][:,None]*attrs[t,2];m[yy,xx]=1
    return out,m
tv,tl=B['TV'],B['TL'];at=np.concatenate([B['V'],B['N'],B['vis'][:,None]],1)[tv];at=np.concatenate([at,B['uv0'][tl]],2)
A,mask=raster(B['uv1'],tl,at);Aa,ma=raster(B['ua1'],B['TA'],B['ua0'][B['TA']])
np.savez('raster.npz',A=A.astype('f'),mask=mask,Aa=Aa.astype('f'),ma=ma);print('texels tete',mask.sum(),'bras',ma.sum())
