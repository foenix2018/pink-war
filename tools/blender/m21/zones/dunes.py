# relief des Sables muets : seule définition des dunes (Blender, jeu et collisions)
import numpy as np
from bruits import perlin,fbm
DEPART=(-145.,155.);PUITS=(22.,155-(250**2-167**2)**.5);PAS=1.;N=512
lis=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def famille(x,z,ang,L,A,ond,g):
    """dunes transverses : pente douce au vent, crête vive, talus raide sous le vent ; la crête serpente et s'interrompt"""
    c,s=np.cos(ang),np.sin(ang);u=x*c+z*s;v=-x*s+z*c;w=u+ond*L*(perlin(v/L*.42+g,u/L*.16+g)+.35*perlin(v/L*1.1+g*3,g))+.10*L*perlin(u/L*.7,v/L*.7+g*5);p=w/L;i=np.floor(p);t=p-i;q=.74
    h=np.where(t<q,(t/q)**1.55*(1+.16*np.sin(np.pi*t/q)),1-lis(0,1,(t-q)/(1-q))**.85*1.);a=np.clip(.62+.75*perlin(i*7.31+g*11,v/L*.38),.10,1.15);b=np.clip(.62+.75*perlin((i+1)*7.31+g*11,v/L*.38),.10,1.15);a=a+(b-a)*lis(.93,1,t)
    return A*a*h
def hauteur(x,z):
    x,z=np.asarray(x,float),np.asarray(z,float);r=np.hypot(x-PUITS[0],z-PUITS[1]);d=np.hypot(x-DEPART[0],z-DEPART[1])
    base=6+4.2*perlin(x*.0062+3,z*.0062)+1.6*perlin(x*.017,z*.017+9);plat=lis(9,46,r)*(.25+.75*lis(4,24,d))*(.30+.70*lis(-.35,.25,perlin(x*.0085+21,z*.0085+4)))
    h=base+plat*(famille(x,z,-.42,66.,10.5,.42,1.7)+famille(x,z,-.15,21.,1.7,.45,5.2)*lis(-.2,.4,perlin(x*.02+40,z*.02)))
    y0=float(6+4.2*perlin(np.array(PUITS[0]*.0062+3),np.array(PUITS[1]*.0062))+1.6*perlin(np.array(PUITS[0]*.017),np.array(PUITS[1]*.017+9)))-.4
    h=y0+(h-y0)*lis(5.,22.,r)+.16*np.exp(-((r-6.4)/2.)**2)*np.sin(np.arctan2(z-PUITS[1],x-PUITS[0])*3+.4)
    a,b=(x+83)*.814-(z-66)*.581,(x+83)*.581+(z-66)*.814;h=h+1.25*np.exp(-(a/5.2)**2-((b+2.0)/1.7)**2)+.5*np.exp(-((a+4)/2.6)**2-(b/2.2)**2)
    bord=lis(.0,1.,(np.maximum(np.abs(x),np.abs(z))-236)/40);return h+bord*7*(.6+.5*perlin(x*.03+8,z*.03))
def ombrage(f='vu/dunes.jpg'):
    import cv2;g=np.arange(-250,250.1,1.);X,Z=np.meshgrid(g,g);H=hauteur(X,Z);gz,gx=np.gradient(H);n=np.stack([-gx,np.ones_like(H),-gz],-1);n/=np.linalg.norm(n,axis=2,keepdims=True);M=np.array([.62,.27,-.74]);M/=np.linalg.norm(M);l=np.clip(n@M,0,1)*2.2+.18
    I=np.clip(l*255,0,255).astype('u1');I=cv2.resize(I,(1000,1000));
    for (a,b),c in((DEPART,255),(PUITS,0)): cv2.circle(I,(int((a+250)*2),int((b+250)*2)),7,c,3)
    cv2.imwrite(f,I);print('H',H.min().round(2),H.max().round(2),'pente max',np.degrees(np.arctan(np.hypot(gx,gz))).max().round(1),'p99',np.percentile(np.degrees(np.arctan(np.hypot(gx,gz))),99).round(1))
    t=np.linspace(0,1,26);print('trajet',np.round(hauteur(DEPART[0]+(PUITS[0]-DEPART[0])*t,DEPART[1]+(PUITS[1]-DEPART[1])*t),1))

def grille_(X,Z,H,k,mat):
    G=np.stack(np.broadcast_arrays(X,H,Z),-1);a,b,c,d=G[:-1,:-1],G[1:,:-1],G[1:,1:],G[:-1,1:]
    N=np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0));N/=np.linalg.norm(N,axis=2,keepdims=True);N*=np.sign(N[...,1:2]);A,B_,C,D=N[:-1,:-1],N[1:,:-1],N[1:,1:],N[:-1,1:]
    par=(np.add.outer(np.arange(a.shape[0]),np.arange(a.shape[1]))%2==0)[...,None,None]
    T1=np.where(par,np.stack([a,c,b],2),np.stack([a,d,b],2));T2=np.where(par,np.stack([a,d,c],2),np.stack([b,d,c],2));M1=np.where(par,np.stack([A,C,B_],2),np.stack([A,D,B_],2));M2=np.where(par,np.stack([A,D,C],2),np.stack([B_,D,C],2))
    T=np.concatenate([T1.reshape(-1,3,3),T2.reshape(-1,3,3)]);N=np.concatenate([M1.reshape(-1,3,3),M2.reshape(-1,3,3)]);return T,N

if __name__=='__main__': ombrage()
