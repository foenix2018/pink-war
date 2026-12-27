# solides.py : volumes de collision tirés des objets visibles qui n'en avaient pas → dist/planque-solides.js
import sys,json,os,importlib,numpy as np
from scipy import ndimage
B=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/';sys.path.insert(0,B);p=.05
BO=[('centre',(-4.55,4.55,-11.4,11.8,0)),('ouest',(-10.8,-4.6,-11.3,11.7,0)),('est',(4.6,10.8,-11.3,11.7,0)),('command',(-26.85,-11.05,-11.4,11.4,0)),('clinique',(11.05,26.85,-11.4,11.4,0)),('dortoir',(-12.6,-3.6,-4.65,12.85,-4.6)),('refectoire',(10.95,25.75,16.45,28.15,-4.6)),('repos',(-25.65,-11.15,28.65,36.15,-4.6)),('services',(-26.7,19.72,43.25,51.05,-4.6)),('biblio',(10.65,26.6,17.15,24.7,0)),
 ('rue',(-26.7,26.7,12.05,16.95,0)),('terrasse',(-26.8,-9.1,17.05,28.4,0)),('terrasse',(-25.9,-7.1,28.45,36.3,0)),('coursives',(-8.6,8.2,2.5,10.9,4.95)),('coursives',(16.45,25.9,15,24.7,4.15)),('coursives',(18.5,26.45,18,24.7,6.95)),
 ('cour',(-26.6,26.6,13.2,42.9,-4.6)),('couloir',(-26.6,26.6,33.05,41.4,-9.2)),('couloir',(20,26.7,41.5,50.6,-9.2)),('armes',(-12.6,9.3,21,32.6,-9.2)),('quai',(10.45,26.5,21,32.6,-9.2))]
# volées d'escalier : leur pente a sa propre règle, on ne les prend pas pour des obstacles
VOLEES=[('rue',8.0,16.3,11.5,16.95),('rue',18.2,25.5,15.1,16.95),('coursives',18.2,24.8,17.8,19.9),('terrasse',-9.15,-6.9,24.5,36.4),('cour',4.55,8.45,23.0,29.5),('cour',-9.15,-6.9,24.5,36.4),('cour',19.75,23.65,36.9,42.95),('couloir',19.75,23.65,37.0,49.5),('cour',10.66,26.05,16.2,28.45),('cour',-25.95,-10.86,28.36,36.45)]
L=json.load(open(B+'plan.json'));S=[]
VIDES=[('ouest','AEGIS / banquette',-9.22,5.07)]
def hauteurs(nom,x0,x1,z0,z1,Y):
    """bas et haut de ce qui est visible au-dessus de chaque case du plan, feuillage et tissus suspendus exclus"""
    z=np.load(B+f'cuit/{nom}.npz');mt=json.load(open(B+f'cuit/{nom}-mt.json'));mou=np.array([t.get('role') in('feuille','lierre','fleur') or t['n'].startswith(('feuille','lierre','brin','petale')) for t in mt])
    P=np.concatenate([z['Pp'],z['Pd'][~mou[z['md']]]]).astype('f8');P=P[(P[:,:,1].max(1)>Y+.25)&(P[:,:,1].min(1)<Y+1.80)];W,H=int(round((x1-x0)/p)),int(round((z1-z0)/p));lo=np.full(W*H,9e9);hi=np.full(W*H,-9e9)
    E=np.max([np.linalg.norm(P[:,a]-P[:,b],axis=1) for a,b in((0,1),(1,2),(2,0))],0)
    for a_,b_ in((0,.05),(.05,.2),(.2,.8),(.8,3),(3,99)):
        q=P[(E>a_)&(E<=b_)];n=max(1,int(np.ceil(min(b_,17)/.035)));a,b=np.meshgrid(np.arange(n+1)/n,np.arange(n+1)/n);k=a+b<=1.0001;a,b=a[k],b[k];pas=max(1,2000000//len(a))
        for i in range(0,len(q),pas):
            t=q[i:i+pas];X=(t[:,0,None]+(t[:,1]-t[:,0])[:,None]*a[None,:,None]+(t[:,2]-t[:,0])[:,None]*b[None,:,None]).reshape(-1,3);X=X[(X[:,1]>Y+.25)&(X[:,1]<Y+1.80)]
            u=((X[:,0]-x0)/p).astype(int);v=((X[:,2]-z0)/p).astype(int);o=(X[:,0]>=x0)&(u<W)&(X[:,2]>=z0)&(v<H);c=v[o]*W+u[o];np.minimum.at(lo,c,X[o,1]);np.maximum.at(hi,c,X[o,1])
    return lo.reshape(H,W),hi.reshape(H,W)
for nom,(x0,x1,z0,z1,Y) in BO:
    if not os.path.exists(B+f'cuit/{nom}.npz') or not os.path.exists(B+f'cuit/{nom}-mt.json'): print(nom,'non cuit');continue
    lo,hi=hauteurs(nom,x0,x1,z0,z1,Y);H,W=lo.shape;vu=hi>-1e9;so=np.zeros((H,W),bool);gx,gz=np.meshgrid(x0+(np.arange(W)+.5)*p,z0+(np.arange(H)+.5)*p)
    for o in L['colliders']+L['doors']:
        if any(o.get('kind')==k and abs(o['x']-x)<.1 and abs(o['z']-z)<.1 for _,k,x,z in VIDES): continue
        porte='width' in o;y=o.get('y',0);h=2.6 if porte else o.get('height',3)
        if y+h<Y+.25 or y>Y+1.5 or o.get('noCollision'): continue
        hx,hz=((.45,o['width']/2+.1) if o['axis']=='x' else (o['width']/2+.1,.45)) if porte else (o['hx'],o['hz'])
        c=0 if porte else o.get('collisionYaw') or 0;dx,dz=gx-o['x'],gz-o['z'];so|=(abs(dx*np.cos(c)-dz*np.sin(c))<=hx)&(abs(dx*np.sin(c)+dz*np.cos(c))<=hz)
    for q,a0,a1,b0,b1 in VOLEES:
        if q==nom: vu&=~((gx>a0)&(gx<a1)&(gz>b0)&(gz<b1))
    m=vu&~ndimage.binary_dilation(so,iterations=2);l,n=ndimage.label(ndimage.binary_closing(np.pad(m,3),iterations=2)[3:-3,3:-3]&~so,np.ones((3,3)));r=0
    for i,s in enumerate(ndimage.find_objects(l)):
        k=l[s]==i+1
        if k.sum()*p*p<.018: continue
        # découpe en rectangles : le plus grand d'abord
        k=k.copy();bas,haut=lo[s],hi[s]
        while k.sum()*p*p>=.012:
            h_=np.zeros(k.shape[1],int);best=(0,)
            for v in range(k.shape[0]):
                h_=np.where(k[v],h_+1,0);pile=[]
                for u in range(len(h_)+1):
                    c=h_[u] if u<len(h_) else 0;d=u
                    while pile and pile[-1][1]>=c:
                        d,e=pile.pop();q=e*(u-d)
                        if q>best[0]: best=(q,v-e+1,v+1,d,u)
                    pile.append((d,c))
            _,a,b,c,d=best
            if _<4: break
            f=(slice(a,b),slice(c,d));k[f]=False;y1=haut[f][haut[f]>-1e9]
            if not len(y1): continue
            y0=bas[f][bas[f]<1e9].min();y0=Y if y0<Y+.45 else y0
            X0,Z0=x0+(s[1].start+c)*p,z0+(s[0].start+a)*p;S.append([nom,round(X0+(d-c)*p/2,3),round(Z0+(b-a)*p/2,3),round((d-c)*p/2,3),round((b-a)*p/2,3),round(float(y0),2),round(float(np.percentile(y1,98)-y0),2)]);r+=1
    # Manteaux accrochés face à GAB-1 : du tissu de 25 cm contre le mur ; un volume y fermerait le passage de l'appartement.
    S[:]=[v for v in S if not(v[0]=='centre' and v[1]<-4.1 and 5.2<v[2]<6.7)]
    print(nom,r,'volumes')
# Deux serviettes suspendues du bain LYLU : tissu souple, hors collision solide. Les cloisons restent solides.
S[:]=[v for v in S if not(v[0]=='ouest' and .80<=v[5]<=.85 and abs(v[2]-.10)<.035 and -10.0<v[1]<-9.3)]
VI=[[n,k,x,z] for n,k,x,z in VIDES if any(v[0]==n for v in S)]
t='// Objets visibles des pièces refaites qui n\'avaient pas de volume : mesurés sur la géométrie (tools/blender/planque/solides.py).\n// [pièce, x, z, demi-largeur, demi-profondeur, bas, hauteur]\nconst V='+json.dumps(S,ensure_ascii=False,separators=(',',':')).replace('],[','],\n[')+';\nexport const planqueSolides=(pieces)=>V.filter(v=>pieces.includes(v[0])).map(([piece,x,z,hx,hz,y,height])=>({kind:\'planque-objet\',piece,x,z,hx,hz,y,height}));\n'
t+='\n// Volumes de l\'ancien décor dont l\'objet a disparu (tools/blender/planque/vides.py) : ils deviendraient des murs invisibles.\nconst VIDES='+json.dumps(VI,ensure_ascii=False,separators=(',',':'))+';\nexport const planqueVide=(pieces,c)=>VIDES.some(([p,k,x,z])=>pieces.includes(p)&&c.kind===k&&Math.abs(c.x-x)<.1&&Math.abs(c.z-z)<.1);\n'
open(sys.argv[1] if len(sys.argv)>1 else __import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../dist/planque-solides.js','w',encoding='utf8').write(t);print(len(S),'volumes')
