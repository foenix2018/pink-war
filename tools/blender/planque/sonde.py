# sonde.py zone : objets visibles sans collision, et collisions sans rien de visible (plan de 5 cm, de 0,25 à 1,70 m au-dessus du sol)
import sys,json,numpy as np
from scipy import ndimage
B=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/';sys.path.insert(0,B)
nom=sys.argv[1];BO={'centre':(-4.55,4.55,-11.4,11.8,0),'ouest':(-10.8,-4.6,-11.3,11.7,0),'est':(4.6,10.8,-11.3,11.7,0),'command':(-26.85,-11.05,-11.4,11.4,0),'clinique':(11.05,26.85,-11.4,11.4,0),'dortoir':(-12.6,-3.6,-4.65,12.85,-4.6),'refectoire':(10.95,25.75,16.45,28.15,-4.6),'repos':(-25.65,-11.15,28.65,36.15,-4.6),'services':(-26.7,19.72,43.25,51.05,-4.6),'biblio':(10.65,26.6,17.15,24.7,0)}
x0,x1,z0,z1,Y=BO[nom];p=.05;W,H=int((x1-x0)/p)+1,int((z1-z0)/p)+1
import os
f=B+f'cuit/{nom}.npz'
if os.path.exists(f): z=np.load(f);P=np.concatenate([z['Pp'],z['Pd']]).astype('f8')
else:
    import importlib;G=importlib.import_module('zones.'+nom).geometrie();P=np.asarray(G[0],'f8')
P=P[(P[:,:,1].max(1)>Y+.25)&(P[:,:,1].min(1)<Y+1.70)]
vu=np.zeros((H,W),bool)
E=np.maximum(np.linalg.norm(P[:,1]-P[:,0],axis=1),np.maximum(np.linalg.norm(P[:,2]-P[:,0],axis=1),np.linalg.norm(P[:,2]-P[:,1],axis=1)))
for lo,hi in((0,.05),(.05,.2),(.2,.8),(.8,3),(3,99)):
    q=P[(E>lo)&(E<=hi)]
    if not len(q): continue
    n=max(1,int(np.ceil(hi/.035))) if hi<99 else 500
    a,b=np.meshgrid(np.arange(n+1)/n,np.arange(n+1)/n);k=a+b<=1.0001;a,b=a[k],b[k]
    for i in range(0,len(q),max(1,2000000//len(a))):
        t=q[i:i+max(1,2000000//len(a))];X=(t[:,0,None]+(t[:,1]-t[:,0])[:,None]*a[None,:,None]+(t[:,2]-t[:,0])[:,None]*b[None,:,None]).reshape(-1,3);X=X[(X[:,1]>Y+.25)&(X[:,1]<Y+1.70)];u=((X[:,0]-x0)/p).astype(int);v=((X[:,2]-z0)/p).astype(int);o=(u>=0)&(u<W)&(v>=0)&(v<H);vu[v[o],u[o]]=True
L=json.load(open(B+'plan.json'));import re;L['colliders']+=[dict(kind='planque-objet',x=v[1],z=v[2],hx=v[3],hz=v[4],y=v[5],height=v[6]) for v in json.loads('['+re.search(r'const V=\[(.*?)\];\nexport',open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../dist/planque-solides.js',encoding='utf8').read(),re.S).group(1)+']') if v[0]==nom];so=np.zeros((H,W),bool);qui=np.full((H,W),-1)
gx,gz=np.meshgrid(x0+(np.arange(W)+.5)*p,z0+(np.arange(H)+.5)*p)
for i,o in enumerate(L['colliders']):
    y=o.get('y',0);h=o.get('height',3)
    if y+h<Y+.25 or y>Y+1.5 or o.get('noCollision'): continue
    c=o.get('collisionYaw') or 0;dx,dz=gx-o['x'],gz-o['z'];u=dx*np.cos(c)-dz*np.sin(c);v=dx*np.sin(c)+dz*np.cos(c);m=(abs(u)<=o['hx'])&(abs(v)<=o['hz']);so|=m;qui[m]=i
def blocs(m,titre,mini):
    l,n=ndimage.label(m);r=[]
    for i,s in enumerate(ndimage.find_objects(l)):
        a=(l[s]==i+1).sum()*p*p
        if a>=mini: r.append((a,x0+s[1].start*p,x0+s[1].stop*p,z0+s[0].start*p,z0+s[0].stop*p,s,i+1))
    print(titre,len(r))
    for a,b,c,d,e,s,i in sorted(r,reverse=True)[:22]:
        k=qui[s][l[s]==i];k=k[k>=0];print('  %.2f m² x %.2f..%.2f z %.2f..%.2f'%(a,b,c,d,e),L['colliders'][np.bincount(k).argmax()]['kind'][:50] if len(k) else '')
R=int(.10/p);D=ndimage.binary_dilation
blocs(ndimage.binary_opening(vu&~D(so,iterations=R),iterations=1),nom+' : visible, sans collision',.02)
blocs(ndimage.binary_opening(so&~D(ndimage.binary_fill_holes(vu),iterations=R+1),iterations=1),nom+' : collision, rien de visible',.05)
