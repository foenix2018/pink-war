# bruit de gradient vectorisé (numpy) : fbm et relief ridé
import numpy as np
_r=np.random.default_rng(2189);PM=np.concatenate([(p:=_r.permutation(512)),p,p]);GR=_r.uniform(0,2*np.pi,512);GX,GY=np.cos(GR),np.sin(GR)
def perlin(x,y):
    xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);fx,fy=x-xi,y-yi;u=fx**3*(fx*(fx*6-15)+10);v=fy**3*(fy*(fy*6-15)+10)
    def g(a,b): h=PM[(PM[(xi+a)&511]+yi+b)&511];return GX[h]*(fx-a)+GY[h]*(fy-b)
    return ((g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v)*1.5
def fbm(x,y,o=5,lac=2.03,g=.5):
    s=0;a=1
    for i in range(o): s=s+a*perlin(x+i*17.3,y-i*9.1);x,y=x*lac,y*lac;a*=g
    return s
def ride(x,y,o=7,lac=2.07,g=.52):
    """relief ridé : crêtes vives, détail concentré sur les hauteurs"""
    s=0;a=1;w=1
    for i in range(o): n=(1-np.abs(perlin(x+i*31.7,y+i*11.9)))**2*w;s=s+a*n;w=np.clip(n*1.9,0,1);x,y=x*lac,y*lac;a*=g
    return s
def blocs(x,y,g=0,pente=.35):
    """blocs fracturés : cellules de Voronoï, chacune un plan incliné décalé ; rend aussi la distance au joint"""
    xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);b=np.full(x.shape,1e9);b2=b.copy();v=np.zeros(x.shape)
    for i in(-1,0,1):
        for j in(-1,0,1):
            h=PM[(PM[(xi+i+g)&511]+yi+j)&511];r1=(h*.618034)%1;r2=(h*.754877)%1;r3=(h*.569840)%1;cx=xi+i+.15+.7*r1;cy=yi+j+.15+.7*r2;d=np.hypot(x-cx,y-cy)
            val=r3+pente*((x-cx)*(r1-.5)*2+(y-cy)*(r2-.5)*2);n=d<b;b2=np.where(n,b,np.minimum(b2,d));v=np.where(n,val,v);b=np.where(n,d,b)
    return v-.5,b2-b
