# vides.py : anciens volumes de collision dont l'objet a disparu avec l'ancien décor → liste dans dist/planque-solides.js
import sys,json,os,re,numpy as np
from scipy import ndimage
B=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/';sys.path.insert(0,B);p=.05
import ast
t=open(B+'solides.py',encoding='utf8').read();i=t.index('BO=[');BO=ast.literal_eval(t[i+3:t.index('\n# vol',i)])
VIV=re.compile(re.search(r'PLANQUE_VIVANT=/(.*?)/i',open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../dist/planque-coupe.js',encoding='utf8').read()).group(1),re.I)
L=json.load(open(B+'plan.json'));M=json.load(open(B+'src/meta.json'));R=[]
def trame(P,x0,z0,W,H,Y,vu):
    P=P[(P[:,:,1].max(1)>Y+.12)&(P[:,:,1].min(1)<Y+1.9)]
    E=np.max([np.linalg.norm(P[:,a]-P[:,b],axis=1) for a,b in((0,1),(1,2),(2,0))],0) if len(P) else np.zeros(0)
    for lo,hi in((-1,.05),(.05,.2),(.2,.8),(.8,3),(3,99)):
        q=P[(E>lo)&(E<=hi)]
        if not len(q): continue
        n=max(1,int(np.ceil(min(hi,17)/.035)));a,b=np.meshgrid(np.arange(n+1)/n,np.arange(n+1)/n);k=a+b<=1.0001;a,b=a[k],b[k];pas=max(1,2000000//len(a))
        for i in range(0,len(q),pas):
            t=q[i:i+pas];X=(t[:,0,None]+(t[:,1]-t[:,0])[:,None]*a[None,:,None]+(t[:,2]-t[:,0])[:,None]*b[None,:,None]).reshape(-1,3);X=X[(X[:,1]>Y+.12)&(X[:,1]<Y+1.9)];u=np.floor((X[:,0]-x0)/p).astype(int);v=np.floor((X[:,2]-z0)/p).astype(int);o=(u>=0)&(u<W)&(v>=0)&(v<H);vu[v[o],u[o]]=True
for nom,(x0,x1,z0,z1,Y) in [q for q in BO if q[0] in sys.argv[1:]]:
    W,H=int((x1-x0)/p)+1,int((z1-z0)/p)+1;vu=np.zeros((H,W),bool);z=np.load(B+f'cuit/{nom}.npz');trame(np.concatenate([z['Pp'],z['Pd']]).astype('f8'),x0,z0,W,H,Y,vu)
    for q in M:
        b=q['box']
        if not b or not VIV.search(q['chemin']+' '+q['top']) or b[0][0]>x1 or b[1][0]<x0 or b[0][2]>z1 or b[1][2]<z0 or b[0][1]>Y+1.9 or b[1][1]<Y+.12: continue
        s=np.load(B+f"src/{q['i']}.npz");trame(s['p'][s['i']].astype('f8'),x0,z0,W,H,Y,vu)
    vu=ndimage.binary_dilation(vu,iterations=1);gx,gz=np.meshgrid(x0+(np.arange(W)+.5)*p,z0+(np.arange(H)+.5)*p)
    for o in L['colliders']:
        y=o.get('y',0);h=o.get('height',3)
        if y+h<Y+.25 or y>Y+1.5 or o.get('noCollision') or not(x0<o['x']<x1 and z0<o['z']<z1): continue
        c=o.get('collisionYaw') or 0;dx,dz=gx-o['x'],gz-o['z'];m=(abs(dx*np.cos(c)-dz*np.sin(c))<=o['hx'])&(abs(dx*np.sin(c)+dz*np.cos(c))<=o['hz'])
        if not m.any(): continue
        t=vu[m].mean()
        if t<.30: print(nom,'%3d%%'%(100*t),o['kind'][:44],'x %.2f..%.2f z %.2f..%.2f h %.2f'%(o['x']-o['hx'],o['x']+o['hx'],o['z']-o['hz'],o['z']+o['hz'],h));R.append([nom,o['kind'],round(o['x'],2),round(o['z'],2),round(float(t),2)])
json.dump(R,open(B+'essais/vides-'+'-'.join(sys.argv[1:])+'.json','w'),ensure_ascii=False)
