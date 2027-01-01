import sys;sys.path.insert(0,'.')
from zones.falaise import *
T,N=roche_f();T=T.astype(float);a,c,d=T[:,0],T[:,1],T[:,2];e=(c[:,0]-a[:,0])*(d[:,2]-a[:,2])-(d[:,0]-a[:,0])*(c[:,2]-a[:,2]);e=np.where(abs(e)<1e-9,1e-9,e)
for i,(x0,x1,z0,z1,ya,yb) in enumerate(PAL):
    if i in(0,7): continue
    E=[]
    for x in np.linspace(x0+.5,x1-.5,14):
        for w in np.linspace(z0+.5,z1-.5,14):
            u=((x-a[:,0])*(d[:,2]-a[:,2])-(d[:,0]-a[:,0])*(w-a[:,2]))/e;v=((c[:,0]-a[:,0])*(w-a[:,2])-(x-a[:,0])*(c[:,2]-a[:,2]))/e;o=(u>=0)&(v>=0)&(u+v<=1);h=(a[:,1]+u*(c[:,1]-a[:,1])+v*(d[:,1]-a[:,1]))[o]-ya;h=h[h<2.];E.append(h.max() if len(h) else -9)
    E=np.array(E);print(i,'sol visible - sol réel : min %.2f  p5 %.2f  médiane %.2f  p95 %.2f  max %.2f'%(E.min(),*np.percentile(E,[5,50,95]),E.max()))
