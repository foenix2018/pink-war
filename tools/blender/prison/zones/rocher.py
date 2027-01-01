# roche de falaise marine : piliers et couloirs (diaclases verticales), faces cassées net, corniches irrégulières, encoche de marée ; teintes par sommet ; éboulis anguleux
import numpy as np,bmesh
from mathutils import Vector,Matrix
from zones.roc import bruit3,fbm3,_G
def lis3(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def blocs(x,y,z,g=0,jeu=.34,pente=.75):
    """blocs à faces planes : chaque bloc (Voronoï) a son retrait et son inclinaison propres. → relief −1..1, distance au joint, hasard du bloc"""
    xi,yi,zi=(np.floor(a).astype(int) for a in(x,y,z));b=np.full(x.shape,9.,'f4');b2=b.copy();v=np.zeros(x.shape,'f4');h=np.zeros(x.shape,'f4')
    for i in(-1,0,1):
        for j in(-1,0,1):
            for k in(-1,0,1):
                a,c,d=(xi+i+g)%48,(yi+j+3*g)%48,(zi+k)%48;r1=_G[a,c,d];r2=_G[(a+11)%48,c,d];r3=_G[a,(c+17)%48,d];dx=x-xi-i-.5-jeu*r1;dy=y-yi-j-.5-jeu*r2;dz=z-zi-k-.5-jeu*r3
                e=np.sqrt(dx*dx+dy*dy+dz*dz);n=e<b;b2=np.where(n,b,np.minimum(b2,e));q=_G[(a+5)%48,(c+23)%48,d]
                v=np.where(n,.55*q+pente*(_G[(a+19)%48,c,(d+7)%48]*dx+.8*_G[a,(c+29)%48,(d+13)%48]*dy+_G[(a+31)%48,(c+5)%48,d]*dz),v);h=np.where(n,q,h);b=np.where(n,e,b)
    return v,b2-b,h
_M=np.random.default_rng(77);_E=_M.uniform(1.3,5.2,64);_H=np.cumsum(_E)-90.;_R=_M.uniform(-1,1,65)
def corniches(u):
    """bancs d'épaisseur très inégale : retrait du banc, arête haute franche"""
    i=np.searchsorted(_H,u);bas=_H[np.clip(i-1,0,63)];haut=_H[np.clip(i,0,63)];t=np.clip((u-bas)/np.maximum(haut-bas,.1),0,1);r=_R[np.clip(i,0,64)]
    return r-.42*np.exp(-(t/.07)**2)+.30*np.exp(-((1-t)/.10)**2)
def pans(u,y,v,g=0,pente=.5,decale=1.):
    """blocs taillés par trois familles de fractures : deux verticales, une couchée ; rangs décalés d'un pilier à l'autre. → retrait du pan (−1..1, plan incliné), distance à la fracture (fraction), hasard"""
    iu=np.floor(u).astype(int);iv=np.floor(v).astype(int);r=_G[(iu+g)%48,(iv+7*g)%48,(3*g)%48];y=y+decale*r*1.7;iy=np.floor(y).astype(int);a,b,c=(iu+g)%48,(iy+5*g)%48,(iv+11*g)%48;du,dy,dv=u-iu-.5,y-iy-.5,v-iv-.5;q=_G[a,b,c]
    r=.72*q+pente*(_G[(a+19)%48,b,(c+7)%48]*du+.55*_G[a,(b+29)%48,(c+13)%48]*dy+_G[(a+31)%48,(b+5)%48,c]*dv)
    return r,.5-np.maximum(np.maximum(np.abs(du),np.abs(dv)),np.abs(dy)),q
def relief(X,Y,Z,mer=-33.,g=0,grand=1.,angle=.42):
    """saillie de la roche (m) par rapport à sa forme d'ensemble : grands piliers, dalles, et quelques couloirs très fracturés"""
    w=fbm3(X*.06+9,Y*.045,Z*.06,3);w2=fbm3(X*.35,Y*.22+5,Z*.35,2);c,s=np.cos(angle),np.sin(angle);u=c*X+s*Z+2.3*w+.16*Y+.22*w2;v=-s*X+c*Z-1.9*w-.12*Y+.22*w2;y=Y+.16*X-.11*Z+1.2*w
    a,ja,ha=pans(u/10.5,y/27.,v/9.5,g,.55);b,jb,hb=pans(u/4.1+.37*ha,y/7.3,v/3.7,g+9,.5);casse=lis3(.02,.34,bruit3(X*.085+4,Y*.05,Z*.085)+.25*hb);d,jd,hd=pans(u/1.5,y/1.9,v/1.35,g+21,.6);e,je,_=pans(u/.62,y/.7,v/.6,g+33,.5)
    r=grand*(2.5*a-1.5*np.exp(-(ja/.05)**2))+1.25*b-.42*np.exp(-(jb/.055)**2)+casse*(.62*d-.26*np.exp(-(jd/.11)**2)+.15*e)+(1-casse)*(.10*d-.10*np.exp(-(jd/.05)**2))+.30*fbm3(X*.30,Y*.22,Z*.30,3,.5)+.07*fbm3(X*1.3,Y*1.3,Z*1.3,2,.5)
    t=Y-mer;return r*(1-.30*np.exp(-((t-1.)/2.4)**2))-1.0*np.exp(-((t-3.4)/1.5)**2)+.8*np.exp(-((t+.5)/1.8)**2)      # encoche creusée par la houle, socle usé
def teinte_roche(P,N,mer=-33.,haut=0.,sec=1.):
    """couleur par sommet, multipliée à la lumière cuite : pans, bancs ocre, lichen, coulures de guano, bande noire de marée, algues"""
    x,y,z=(P[...,i].astype('f8') for i in range(3));n=N[...,1];a,_,ha=blocs(x/6.,y/9.,z/6.,5);b,_,hb=blocs(x/2.1,y/2.6,z/2.1,31);g=fbm3(x*.22,y*.22,z*.22,4);f=fbm3(x*1.6,y*1.6,z*1.6,3)
    L=.98+.10*ha+.07*hb+.20*f+.14*g;T=np.stack([L*(1+.03*ha),L,L*(1-.03*ha)],-1)
    def m(k,c): 
        nonlocal T;k=np.clip(k,0,1)[...,None];T=T*(1-k)+T*np.array(c)*k
    bande=lis3(.10,.55,np.sin((y+.13*x-.09*z+1.6*g)*.55+2.*ha));m(.55*bande*lis3(-.2,.5,g),(1.14,1.02,.86));m(.6*lis3(.25,.6,bruit3(x*.07,y*.16,z*.07+20)),(.66,.70,.78))
    m(lis3(.24,.5,fbm3(x*.9+40,y*.9,z*.9,3))*lis3(-.1,.4,n+.35)*lis3(mer+7,mer+12,y),(1.12,1.16,.90));m(.5*lis3(.44,.66,fbm3(x*.55+11,y*.7,z*.55,4))*lis3(mer+5,mer+7.5,y)*(1-lis3(mer+14,mer+22,y)),(1.32,1.08,.66))
    c=fbm3(x*1.15,y*.07,z*1.15,3);m(.9*lis3(.22,.55,c)*lis3(mer+9,mer+17,y)*(1-lis3(.55,.9,n))*lis3(-.15,.35,bruit3(x*.11,y*.05+8,z*.11)),(1.75,1.72,1.60));m(.55*lis3(.15,.5,fbm3(x*.8+70,y*.05,z*.8,3)),(.50,.50,.53))
    m(.8*lis3(.45,.85,n)*lis3(haut-13,haut-3,y+2*g),(.78,.88,.54))
    t=y-mer+.8*g+.35*f;m(.95*(1-lis3(5.2,7.4,t)),(.42,.43,.45));m(.8*lis3(.6,1.6,t)*(1-lis3(3.,4.4,t))*lis3(-.35,.3,f+g),(.74,.94,.56));m(.55*lis3(3.6,4.4,t)*(1-lis3(4.8,5.6,t))*lis3(0,.35,f),(2.1,2.1,2.0))
    return np.clip(T,.10,2.3).astype('f4')
def eboulis(k,mat,L,rg):
    """blocs tombés : polyèdres cassés net (enveloppe convexe de points tirés sur un pavé), à demi enfouis. L : (x, y, z, taille)"""
    for x,y,z,t in L:
        m=bmesh.new();d=np.array([1,rg.uniform(.55,.85),rg.uniform(.6,1.)]);P=rg.uniform(-1,1,(15,3));P/=(np.abs(P)**5).sum(1,keepdims=True)**.2;P*=rg.uniform(.82,1.,(15,1))*d*t
        for p in P: m.verts.new(p)
        r=bmesh.ops.convex_hull(m,input=m.verts);bmesh.ops.delete(m,geom=[e for e in r['geom_interior'] if isinstance(e,bmesh.types.BMVert)],context='VERTS');bmesh.ops.bevel(m,geom=list(m.edges),offset=t*.045,segments=1,affect='EDGES',profile=.5) if t>.5 else None
        bmesh.ops.triangulate(m,faces=m.faces);bmesh.ops.recalc_face_normals(m,faces=m.faces);k.bm(mat,m,Matrix.Translation((x,y+t*.18,z))@Matrix.Rotation(rg.uniform(0,6.28),4,'Y')@Matrix.Rotation(rg.normal()*.35,4,'X')@Matrix.Rotation(rg.normal()*.3,4,'Z'),30)
def gazon(k,T,N,rg,ou,dens=1.1,h=(.14,.42)):
    """herbe rase et œillets marins accrochés aux replats de la roche ; ou(centres) → densité 0..1"""
    c=T.mean(1);a=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2;n=N.mean(1)[:,1];p=a*dens*lis3(.62,.9,n)*ou(c)*lis3(-.15,.35,fbm3(c[:,0]*.5,c[:,1]*.5,c[:,2]*.5,2));q=rg.poisson(np.minimum(p,6))
    i=np.repeat(np.arange(len(T)),q);
    if not len(i): return 0
    r=rg.random((len(i),2));r=np.where(r.sum(1,keepdims=True)>1,1-r,r);P=T[i,0]+(T[i,1]-T[i,0])*r[:,:1]+(T[i,2]-T[i,0])*r[:,1:];m=rg.integers(7,13,len(P));j=np.repeat(np.arange(len(P)),m);e=rg.normal(0,.085,(len(j),2))
    X,Y,Z=P[j,0]+e[:,0],P[j,1]-.03,P[j,2]+e[:,1];H=rg.uniform(*h,len(X));w=rg.uniform(.012,.024,len(X));t=rg.uniform(0,6.28,len(X));o=H*rg.uniform(.2,.8,len(X));l=t+1.57
    A=np.stack([X-w*np.cos(t),Y,Z-w*np.sin(t)],1);B=np.stack([X+w*np.cos(t),Y,Z+w*np.sin(t)],1);D=np.stack([X+o*np.cos(l),Y+H,Z+o*np.sin(l)],1);Q=np.stack([A,B,D],1);Q=np.concatenate([Q,Q[:,[0,2,1]]]);s=np.tile(rg.random(len(X))<.45,2);U=np.tile(np.array([0,1,.05],'f4'),(len(Q),3,1))
    for f,mm in((~s,'brin'),(s,'brin2')):
        if f.any(): k.tri(mm,Q[f],U[f])
    return len(P)

def relief_par(X,Y,Z,g=1.,n=3,**o):
    """relief calculé par morceaux, un processus par morceau"""
    import os,tempfile
    d=tempfile.mkdtemp(dir='brut');L=np.array_split(np.arange(len(X)),n);G=np.broadcast_to(g,X.shape);pid=[]
    for i,q in enumerate(L):
        e=os.fork()
        if e==0:
            try: np.save(f'{d}/{i}.npy',np.concatenate([relief(X[a],Y[a],Z[a],grand=G[a],**o).astype('f4') for a in np.array_split(q,max(1,len(q)//250000))]))
            finally: os._exit(0)
        pid.append(e)
    for e in pid: os.waitpid(e,0)
    r=np.concatenate([np.load(f'{d}/{i}.npy') for i in range(n)]);[os.remove(f'{d}/{i}.npy') for i in range(n)];os.rmdir(d);return r
