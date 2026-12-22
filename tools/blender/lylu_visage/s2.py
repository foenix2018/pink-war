# Étape 2 : retouches de volume, atlas de peau agrandi, cartes position/normale par texel -> head2.blend + bake.npz
import bpy,sys,subprocess,numpy as np,math
exec(open('fit.py').read().split("for it in range(IT):")[0].replace('SRC,DST,IT=sys.argv[1],sys.argv[2],int(sys.argv[3])',"SRC,DST,IT='fit1.blend','head2.blend',0"))
g=lambda X,c,r:np.exp(-(((X-np.array(c))/np.array(r))**2).sum(1))
def brush(o):
    x=co(o,'Basis');q=np.zeros_like(x);sx=np.sign(x[:,0]);ax=np.abs(x);ax=np.c_[ax[:,0],x[:,1:]]
    q[:,1]-=.0045*g(x,(0,-.150,1.600),(.026,.03,.016))              # menton en avant
    q[:,2]-=.0020*g(x,(0,-.150,1.597),(.030,.03,.012))
    q[:,1]-=.0030*g(ax,(.030,-.150,1.722),(.026,.03,.010))          # arcade sourcilière
    q[:,0]-=sx*.0012*g(ax,(.060,-.075,1.613),(.02,.03,.018))        # angle de la mâchoire
    q[:,2]-=.0013*g(ax,(0,-.155,LIPZ),(.020,.03,.0035))
    q[:,2]+=.0014*g(ax,(.026,-.135,LIPZ-.003),(.009,.03,.007))
    # cou d'athlète : élargi, raccordé sous la mâchoire et au col
    if o.name=='Tete':
        z=x[:,2];w=np.clip((z-1.535)/.045,0,1)*np.clip((1.625-z)/.045,0,1)*np.clip((x[:,1]+.115)/.035,0,1)
        q[:,0]+=x[:,0]*.17*w;q[:,1]+=(x[:,1]+.055)*.07*w
    put(o,q)
R,C=setcam(p);M=shot('it2');V=co(head,'Basis');bv=BVHTree.FromPolygons([Vector(v) for v in V],[q.vertices[:] for q in head.data.polygons])
q_=(M[13,:2]+M[14,:2])/2;d_=R.T@np.array([(q_[0]-W/2)/F,(q_[1]-H/2)/F,1.]);LIPZ=bv.ray_cast(Vector(C),Vector(d_/np.linalg.norm(d_)))[0].z;print('bouche z',LIPZ)
for o in parts: brush(o)
me=head.data;uvl=me.uv_layers[0].data;n=len(uvl);uv=np.empty(n*2,'f');uvl.foreach_get('uv',uv);uv=uv.reshape(-1,2);
arm=O['Avant-bras'];ul=arm.data.uv_layers[0].data;a=np.empty(len(ul)*2,'f');ul.foreach_get('uv',a);a=a.reshape(-1,2)
from scipy.interpolate import PchipInterpolator;sys.path.insert(0,'.');from isl import islands
me.calc_loop_triangles();V=co(head,'Basis');N=np.empty(len(V)*3,'f');me.vertices.foreach_get('normal',N);N=N.reshape(-1,3)
T=np.array([(t.vertices[:],t.loops[:]) for t in me.loop_triangles])
arm.data.calc_loop_triangles();Ta=np.array([t.loops[:] for t in arm.data.loop_triangles])

def pack(uv,TL,slots):
    g=islands(uv,TL);r=uv.copy();L=sorted(np.unique(g),key=lambda i:-(g==i).sum()*1e6+uv[g==i][:,0].min())
    for i,(x,y,k) in zip(L,slots,strict=True):
        m=g==i;r[m]=(uv[m]-uv[m].min(0))*k+[x,y]
        if x>.48:   # visage agrandi, crâne et nuque comprimés
            q=r[m];l,h=q.min(0),q.max(0);t=(q-l)/(h-l);t[:,0]=PchipInterpolator([0,.40,.60,1],[0,.13,.40,1])(t[:,0]);t[:,1]=PchipInterpolator([0,.27,.5,.73,1],[0,.11,.5,.89,1])(t[:,1]);r[m]=l+t*(h-l)
    return r
nu=pack(uv,T[:,1],[(.487,.022,1.44),(.01,.80,1.44)]);na=pack(a,Ta,[(.01,.02,1.1),(.235,.02,1.1),(.01,.25,1.1),(.235,.25,1.1)])
uvl.foreach_set('uv',nu.astype('f').ravel());ul.foreach_set('uv',na.astype('f').ravel())
sc['fitp']=list(p);R,C=setcam(p);M=shot('it2')
# visibilité par lancer de rayon sur les sommets
bv=BVHTree.FromPolygons([Vector(v) for v in V],[q.vertices[:] for q in me.polygons]);vis=np.zeros(len(V))
for i,v in enumerate(V):
    d=C-v;d/=np.linalg.norm(d)
    if N[i]@d>0: vis[i]=bv.ray_cast(Vector(v+d*.0006),Vector(d),.3)[0] is None

def depth(u,v):
    d=R.T@np.array([(u-W/2)/F,(v-H/2)/F,1.]);h=bv.ray_cast(Vector(C),Vector(d/np.linalg.norm(d)));return (R@(np.array(h[0])-C))[2] if h[0] else 0
SE=[]
for f in np.linspace(.06,.94,19):   # fente des lèvres : point le plus en retrait de chaque colonne
    c=M[61,:2]*(1-f)+M[291,:2]*f;y0=c[1]+ (min(M[13,1],M[14,1])-(M[61,1]+M[291,1])/2)*(4*f*(1-f));vs=np.arange(y0-9,y0+9,.25);z=np.array([depth(c[0],v) for v in vs])
    bend=z-np.interp(vs,[vs[0],vs[-1]],[z[0],z[-1]]);i=np.argmax(z[8:-8]-np.minimum(np.convolve(z,np.ones(17)/17,'same')[8:-8],9));SE.append((f,c[0],vs[8:-8][i]))
SE=np.array(SE);keep=np.ones(len(SE),bool)
for _ in range(4):
    c_=np.polyfit(SE[keep,0]-.5,SE[keep,2],4);res=np.abs(np.polyval(c_,SE[:,0]-.5)-SE[:,2]);keep=res<max(1.2,2*np.median(res))
SE[:,2]=np.polyval(c_,SE[:,0]-.5);print('fente',SE[:,2].round(1))
np.savez('bake.npz',SE=SE,V=V,N=N,TV=T[:,0],TL=T[:,1],uv0=uv,uv1=nu,vis=vis,p=p,C=C,M=M,ref=ref,TA=Ta,ua0=a,ua1=na)
bpy.ops.wm.save_as_mainfile(filepath='head2.blend')
