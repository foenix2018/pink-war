# ciel de la prison : nuit couverte déchirée autour de la lune, brume froide au ras de la mer ; et carte du rivage
import numpy as np;from PIL import Image;from scipy.ndimage import distance_transform_edt as edt,gaussian_filter
from bruits import fbm
O='/home/user/pink-war/dist/assets/prison-b/';W,H=2048,1024
el=90-(np.arange(H)+.5)/H*180;az=((np.arange(W)+.5)/W-.5)*2*np.pi;E,A=np.meshgrid(np.radians(el),az,indexing='ij');D=np.stack([np.cos(E)*np.cos(A),np.sin(E),np.cos(E)*np.sin(A)],-1);e=np.degrees(E)
film=lambda x:np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1);srgb=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
L=np.array([-.52,.60,.62]);L/=np.linalg.norm(L);an=np.degrees(np.arccos(np.clip(D@L,-1,1)));V=lambda c:np.array(c)
b=V([.016,.022,.038])*(1-.45*np.clip(e/70,0,1))[...,None]+V([.030,.038,.052])*np.exp(-np.maximum(e,0)/9)[...,None]+V([.11,.13,.17])*(np.exp(-an/17)*.55+np.exp(-an/5)*.9)[...,None]
# nappes de nuages projetées sur un plafond : elles s'aplatissent vers l'horizon
h=np.maximum(D[...,1],.0)+.16;X,Z=D[...,0]/h*1.25,D[...,2]/h*1.25;q=fbm(X*.55+7,Z*.55-3,5);n=fbm(X*1.25+1.1*q,Z*.95+3+1.1*q,7);n2=fbm((X-.06*L[0])*1.25+1.1*q,(Z-.06*L[2])*.95+3+1.1*q,7)
c=np.clip((n+.16)*2.3,0,1);c=c*c*(3-2*c)*np.clip((e+1)/7,0,1)*(1-.72*np.exp(-(an/13)**2));bord=np.clip((n2-n)*4.5+.35,0,1)*(1-c*.45)
nu=V([.014,.018,.028])+V([.20,.235,.30])*(np.exp(-an/24)*.95+.075)[...,None]*bord[...,None];b=b*(1-c*.90)[...,None]+nu*(c*.94)[...,None]
k=np.clip(-e/4,0,1)[...,None];hz=b[int(H*.482):int(H*.497)].mean((0,1));b=np.where(e[...,None]<0,hz*(1-k)+V([.018,.023,.032])*k,b);print('horizon',hz)
i=srgb(film(b*2.0))*255+np.random.default_rng(3).normal(0,.9,(H,W))[...,None];im=Image.fromarray(np.clip(i,0,255).astype('u1'));im.save(O+'ciel.webp',quality=93,method=6);im.save(O+'ciel-m.webp',quality=86,method=6);im.resize((1000,500)).save('vu/ciel-pc.jpg',quality=88)
# rivage : distance signée à la terre, carré de 520 m
x0,z0,C,n=-260,-210,520,1024;t=C/n;xs=x0+(np.arange(n)+.5)*t;zs=z0+(np.arange(n)+.5)*t;M=np.zeros((n,n),bool);X,Z=np.meshgrid(xs,zs)
M|=(np.abs(X)<40)&(Z>-68.5)&(Z<160);F=np.load('brut/falaise-0.34-128000.npz');T=F[F.files[0]].astype(float);T=T.reshape(-1,3,3);g=T.mean(1);g=g[(g[:,1]>-33.1)];ix=((g[:,0]-x0)/t).astype(int);iz=((g[:,2]-z0)/t).astype(int);ok=(ix>=0)&(ix<n)&(iz>=0)&(iz<n);m2=np.zeros_like(M);m2[iz[ok],ix[ok]]=1;from scipy.ndimage import binary_closing,binary_fill_holes;M|=binary_fill_holes(binary_closing(m2,iterations=4))
for s in(-1,1):
    for z in(-72,-80): M|=(np.abs(X-5*s)<1.8)&(np.abs(Z-z)<1.8)
M|=(X>-13)&(X<2)&(Z>205)&(Z<231.5)
d=np.where(M,edt(M),-edt(~M))*t;Image.fromarray(np.clip((gaussian_filter(d,1.2)+60)/72*255,0,255).astype('u1')).convert('RGB').resize((512,512)).save(O+'rivage.webp',quality=92);print('terre',M.mean(),g[:,0].min(),g[:,0].max(),g[:,2].min(),g[:,2].max())
