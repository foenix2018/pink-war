# solides.py : volumes du stand mesurés sur la géométrie Blender → dist/stand-solides.js
# Déclarés à la main : ligne de feu, boxes ajourés, pupitres, râtelier, murs, toit (identifiants lus par le jeu). Le reste est relevé case par case (5 cm).
import sys,json,os,numpy as np
from scipy import ndimage
B=os.environ.get('STAND',__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/');SORTIE=sys.argv[1] if len(sys.argv)>1 else __import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../dist/stand-solides.js';p=.05
R=lambda v,n=3:round(float(v),n);S=[]
def boite(x,z,hx,hz,y,h,s='metal',**k): S.append({'x':R(x),'z':R(z),'hx':R(hx),'hz':R(hz),'y':R(y,2),'height':R(h,2),'surface':s,**k})
def piece(x0,x1,y0,y1,z0,z1,s='metal'): return {'x':R((x0+x1)/2),'z':R((z0+z1)/2),'hx':R((x1-x0)/2),'hz':R((z1-z0)/2),'y':R(y0),'height':R(y1-y0),'surface':s}
def ajoure(x,z,hx,hz,y,h,P,s='metal',**k):
    a=min(q['x']-q['hx'] for q in P);b=max(q['x']+q['hx'] for q in P);c=min(q['z']-q['hz'] for q in P);d=max(q['z']+q['hz'] for q in P);lo=min(q['y'] for q in P);hi=max(q['y']+q['height'] for q in P)
    boite(x,z,hx,hz,y,h,s,shotParts=P,shotBounds={'x':R((a+b)/2),'z':R((c+d)/2),'hx':R((b-a)/2+.001),'hz':R((d-c)/2+.001),'y':R(lo),'height':R(hi-lo)},**k)
def lire(nom):
    z=np.load(B+f'cuit/{nom}.npz');mt=json.load(open(B+f'cuit/{nom}-mt.json'));return z,mt
Z={n:lire(n) for n in('poste','champ')}
def tri(nom,garde): z,mt=Z[nom];m=np.array([garde(t) for t in mt]);return np.concatenate([z['Pp'][m[z['mp']]] if 'mp' in z else z['Pp'],z['Pd'][m[z['md']]]]).astype('f8')
VOIES=(-9.2,-4.6,0,4.6,9.2);LX=13.36
# ligne de feu : sacs, tablette, lisse, montants — 13 cm de jour entre les sacs et la tablette
P=tri('poste',lambda t:t['n'].startswith('jute'));q=P[(abs(P[:,:,2].mean(1)-19.12)<.5)&(P[:,:,1].max(1)<1.05)];hs=float(np.percentile(q[:,:,1].max(1),99));zs=(float(np.percentile(q[:,:,2],1)),float(np.percentile(q[:,:,2],99)));print('sacs : haut',round(hs,3),'z',zs)
ajoure(0,19.12,12.75,.11,0,1.13,[piece(-13.1,13.1,0,hs,*zs,'fabric'),piece(-12.75,12.75,1.075,1.13,18.92,19.32),piece(-12.75,12.75,.876,.924,18.896,18.944)]+[piece(x-.035,x+.035,0,1.08,18.895,18.945) for x in np.linspace(-12.6,12.6,12)],id='range-safety-rail')
for i,x in enumerate((-11.5,-6.9,-2.3,2.3,6.9,11.5)):
    ajoure(x,21.3,.08,1.65,0,2.42,[piece(x-.056,x+.056,.08,1.455,19.68,22.92)]+[piece(x-.05,x+.05,0,2.42,z-.05,z+.05) for z in(19.7,21.3,22.9)]+[piece(x-.04,x+.04,2.355,2.42,19.7,22.9)])
for i,x in enumerate(VOIES):
    boite(x+1.45,20.67,.54,.31,0,1.79,rangeTerminal=i);boite(x+.55,20.05,.10,.10,0,1.45)
boite(0,34.9,5.975,.35,0,2.95)
# enveloppe
for s in(-1,1): boite(s*13.62,-14,.26,51,0,6.2,'concrete')
boite(0,36.0,14,.16,0,7.4,'concrete');boite(0,-63.9,14,.3,0,7.4,'concrete')
FAIT=[(q['x'],q['z'],q['hx'],q['hz'],q['y'],q['height']) for q in S];n0=len(S)
def hauteurs(P,x0,x1,z0,z1,lo_,hi_):
    P=P[(P[:,:,1].max(1)>lo_)&(P[:,:,1].min(1)<hi_)];W,H=int(round((x1-x0)/p)),int(round((z1-z0)/p));lo=np.full(W*H,9e9);hi=np.full(W*H,-9e9);E=np.max([np.linalg.norm(P[:,a]-P[:,b],axis=1) for a,b in((0,1),(1,2),(2,0))],0)
    for a_,b_ in((0,.05),(.05,.2),(.2,.8),(.8,3),(3,120)):
        q=P[(E>a_)&(E<=b_)];n=max(1,int(np.ceil(min(b_,17)/.035)));a,b=np.meshgrid(np.arange(n+1)/n,np.arange(n+1)/n);k=a+b<=1.0001;a,b=a[k],b[k];pas=max(1,2000000//len(a))
        for i in range(0,len(q),pas):
            t=q[i:i+pas];X=(t[:,0,None]+(t[:,1]-t[:,0])[:,None]*a[None,:,None]+(t[:,2]-t[:,0])[:,None]*b[None,:,None]).reshape(-1,3);X=X[(X[:,1]>lo_)&(X[:,1]<hi_)]
            u=np.floor((X[:,0]-x0)/p).astype(int);v=np.floor((X[:,2]-z0)/p).astype(int);o=(u>=0)&(u<W)&(v>=0)&(v<H)
            if not o.any(): continue
            c=v[o]*W+u[o];w=X[o,1];j=np.lexsort((w,c));c,w=c[j],w[j];d=np.flatnonzero(np.r_[True,c[1:]!=c[:-1]]);e=np.r_[d[1:]-1,len(c)-1];lo[c[d]]=np.minimum(lo[c[d]],w[d]);hi[c[d]]=np.maximum(hi[c[d]],w[e])
    return lo.reshape(H,W),hi.reshape(H,W)
FIN=('acierc','noir','caoutn','corde','laiton')
def surface(nom,x,z,hx,hz,y,h):
    z_,mt=Z[nom];P=z_['Pd'];c=P.mean(1);m=(abs(c[:,0]-x)<hx+.03)&(abs(c[:,2]-z)<hz+.03)&(c[:,1]>y-.02)&(c[:,1]<y+h+.05)
    if not m.any(): return 'metal'
    A=np.linalg.norm(np.cross(P[m][:,1]-P[m][:,0],P[m][:,2]-P[m][:,0]),axis=1);s={}
    for k,a in zip(z_['md'][m],A): n=mt[k]['n'];r=mt[k].get('role') or '';q='fabric' if n.startswith(('jute','sac','gravier')) else 'fabric' if n.startswith(('terre','herbe')) else 'fabric' if n.startswith(('pneu','caout')) else 'concrete' if r in('beton','sol','platre','brique','parpaing') else 'wood' if n.startswith(('kraft','carton')) else 'fabric' if r=='tissu' else 'metal';s[q]=s.get(q,0)+a
    return max(s,key=s.get)
import time
T0=time.time()
def releve(nom,x0,x1,z0,z1,lo_,hi_,mini=.03,y_fin=False):
    MOU=('filet','cable','corde','camo');P=tri(nom,lambda t:t.get('role') not in('feuille','lierre','fleur') and not t['n'].startswith(MOU) and t.get('t')!='image');lo,hi=hauteurs(P,x0,x1,z0,z1,lo_,hi_);H,W=lo.shape;vu=hi>-1e9;so=np.zeros((H,W),bool);gx,gz=np.meshgrid(x0+(np.arange(W)+.5)*p,z0+(np.arange(H)+.5)*p)
    for x,z,hx,hz,y,h in FAIT:
        if y<lo_+.3: so|=(abs(gx-x)<=hx+.10)&(abs(gz-z)<=hz+(.32 if abs(z-19.12)<.01 else .10))
    m=vu&~so;l,n=ndimage.label(ndimage.binary_closing(np.pad(m,3),iterations=2)[3:-3,3:-3]&~so,np.ones((3,3)));r=0
    for i,s in enumerate(ndimage.find_objects(l)):
        k=(l[s]==i+1).copy();bas,haut=lo[s],hi[s]
        if k.sum()*p*p<mini*.6: continue
        # chaque rectangle réunit des cases de hauteur voisine : un bidon près d'une caisse garde sa propre boîte
        T=np.where(haut>-1e9,haut,np.nan);T=np.where(np.isnan(T),ndimage.maximum_filter(np.nan_to_num(T,nan=-9.),5),T);niveau=np.floor(np.clip(T+.02,0,9)/(.14 if y_fin else .45)).astype(int)
        for v_ in np.unique(niveau[k]):
            K=k&(niveau==v_)
            while K.sum()*p*p>=.012:
                h_=np.zeros(K.shape[1],int);best=(0,)
                for v in range(K.shape[0]):
                    h_=np.where(K[v],h_+1,0);pile=[]
                    for u in range(len(h_)+1):
                        c=h_[u] if u<len(h_) else 0;d=u
                        while pile and pile[-1][1]>=c:
                            d,e=pile.pop();q=e*(u-d)
                            if q>best[0]: best=(q,v-e+1,v+1,d,u)
                        pile.append((d,c))
                q,a,b,c,d=best
                if q<8: break
                f=(slice(a,b),slice(c,d));K[f]=False;y1=haut[f][haut[f]>-1e9]
                if not len(y1): continue
                y0=float(bas[f][bas[f]<1e9].min());y0=0. if y0<.45 else y0;y1=float(np.percentile(y1,97));X0,Z0=x0+(s[1].start+c)*p,z0+(s[0].start+a)*p
                if y1-y0<.05: continue
                g=(X0+(d-c)*p/2,Z0+(b-a)*p/2,(d-c)*p/2,(b-a)*p/2,y0,y1-y0);boite(*g,surface(nom,*g));r+=1
    print(nom,(z0,z1),(lo_,hi_),r,'volumes',round(time.time()-T0,1),'s')
releve('poste',-13.3,13.3,19.5,35.8,.25,2.3,y_fin=True)
releve('champ',-13.3,13.3,-47,17.4,.22,2.6,.05)
# butte et mur de pneus : tranches de 1,5 m, à la hauteur réelle
P=tri('champ',lambda t:True);lo,hi=hauteurs(P,-13.3,13.3,-63.6,-47,.1,5.4)
for a in range(0,hi.shape[0],32):
    for b in range(0,hi.shape[1],76):
        q=hi[a:a+32,b:b+76];q=q[q>-1e9]
        if len(q)>40 and np.median(q)>.2: h=float(np.median(q));boite(-13.3+(b+38)*p,-63.6+(a+16)*p,1.9,.80,0,h,'fabric' if -63.6+a*p>-49.9 and h>.9 else 'fabric')
# suspendus : écrans pare-balles, gaine, palan, poutres basses — arrêtent un tir en l'air
releve('poste',-13.2,13.2,17.4,35.8,2.9,5.2,.12)
for z,y,h in((11.4,3.42,1.9),(-6.6,4.15,1.2),(-24.6,4.6,.75)): boite(0,z,13.1,.09,y,h)
# toiture : pans de tôle en marches de 1,6 m
for s in(-1,1):
    for i in range(8): x=s*(i+.5)*LX/8;boite(x,-14,LX/16,51,7.25-(7.25-5.5)*(abs(x)+LX/16)/LX-.02,.5)
t="// Généré par tools/blender/stand/solides.py : ne pas modifier à la main.\n// Volumes du stand mesurés sur le décor visible. Le haut grillagé des boxes et le jour sous la tablette laissent passer les tirs (shotParts). Sacs, pneus et terre portent la matière « fabric » : impact sourd, sans étincelle.\nexport const STAND_SOLIDES=Object.freeze([\n"+',\n'.join(' '+json.dumps(q,separators=(',',':')).replace('"','') if 0 else ' '+json.dumps(q,separators=(',',':')) for q in S)+'\n]);\n'
open(SORTIE,'w',encoding='utf8').write(t);print(len(S),'volumes dont',n0,'déclarés',os.path.getsize(SORTIE)//1024,'Ko')
