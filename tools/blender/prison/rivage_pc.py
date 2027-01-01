import numpy as np;from PIL import Image;from scipy.ndimage import distance_transform_edt as edt,gaussian_filter
O="/home/user/pink-war/dist/assets/prison-b/"
# rivage : distance signée à la terre, carré de 520 m
x0,z0,C,n=-260,-210,520,1024;t=C/n;xs=x0+(np.arange(n)+.5)*t;zs=z0+(np.arange(n)+.5)*t;M=np.zeros((n,n),bool);X,Z=np.meshgrid(xs,zs)
M|=(np.abs(X)<40)&(Z>-68.5)&(Z<160);T=np.concatenate([np.load(f)['T'].astype(float).reshape(-1,3,3) for f in('brut/falaise2-0.32-104000.npz','brut/falaise2-flancs.npz')]);T=T.reshape(-1,3,3);g=T.mean(1);g=g[(g[:,1]>-33.1)];ix=((g[:,0]-x0)/t).astype(int);iz=((g[:,2]-z0)/t).astype(int);ok=(ix>=0)&(ix<n)&(iz>=0)&(iz<n);m2=np.zeros_like(M);m2[iz[ok],ix[ok]]=1;from scipy.ndimage import binary_closing,binary_fill_holes;M|=binary_fill_holes(binary_closing(m2,iterations=4))
T=np.load('brut/large-cap2.npz')['T'].astype(float);g2=T.mean(1);g2=g2[(g2[:,1]>-34)&(g2[:,1]<-31)];ix=((g2[:,0]-x0)/t).astype(int);iz=((g2[:,2]-z0)/t).astype(int);ok=(ix>=0)&(ix<n)&(iz>=0)&(iz<n);m3=np.zeros_like(M);m3[iz[ok],ix[ok]]=1;m3=binary_closing(m3,iterations=6);m3|=(np.maximum.accumulate(m3,0)&(Z<98)&(np.abs(X)<118));M|=m3
for s in(-1,1):
    for z in(-72,-80): M|=(np.abs(X-5*s)<1.8)&(np.abs(Z-z)<1.8)
M|=(X>-13)&(X<2)&(Z>205)&(Z<231.5)
d=np.where(M,edt(M),-edt(~M))*t;Image.fromarray(np.clip((gaussian_filter(d,1.2)+60)/72*255,0,255).astype('u1')).convert('RGB').resize((512,512)).save(O+'rivage.webp',quality=92);print('terre',M.mean(),g[:,0].min(),g[:,0].max(),g[:,2].min(),g[:,2].max())
