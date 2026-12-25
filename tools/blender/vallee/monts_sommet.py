# Hautes montagnes de la vallée : relief ridé en couronne, éclairé par le ciel et le soleil, rendu en panorama. Le jeu n'en garde que l'image du ciel.
import sys;sys.path.insert(0,'.')
from cuisson import *
from mathutils import noise
from rgbe import lire
from PIL import Image
from scipy.ndimage import gaussian_filter1d as gf
W=int(os.environ.get('L','4096'));spp=int(os.environ.get('SPP','40'))
SOLEIL=np.array([-.43,.20,.88]);SOLEIL/=np.linalg.norm(SOLEIL)
def ecrit(f,a):
    m=a.max(2);e=np.where(m>1e-9,np.floor(np.log2(np.maximum(m,1e-9)))+1,0);q=np.where((m>1e-9)[...,None],a/np.exp2(e)[...,None]*256,0).clip(0,255);o=np.concatenate([q,np.where(m>1e-9,e+128,0)[...,None]],2).astype('u1')
    open(f,'wb').write(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n'%a.shape[:2]+o.tobytes())
a=lire('hdr/belfast_4k.hdr');h,w=a.shape[:2];u0=.5+37.6/360;u1=.5+np.arctan2(SOLEIL[2],SOLEIL[0])/(2*np.pi);a=np.roll(a,int(round((u1-u0)*w)),1);a=np.minimum(a,60)
a=a[::4096//w*(2 if W<2048 else 1),::(2 if W<2048 else 1)] if W<2048 else a;h,w=a.shape[:2]
el=(90-(np.arange(h)+.5)/h*180)[:,None,None];hz=gf(a[int(h*.470):int(h*.496)].mean(0,keepdims=True),w*.02,axis=1,mode='wrap');k=np.clip(-el/3,0,1);a=a*(1-k)+hz*.35*k
lum=a.mean(2,keepdims=True);a=(a*.80+lum*.20)*np.array([.90,.70,.86]);lum=a.mean(2,keepdims=True);fl_=gf(gf(lum,w*.03,axis=1,mode='wrap'),h*.03,axis=0);a=a*np.clip(lum/fl_,.3,2.)**1.4*.46/(1+fl_/.55)*(1-.45*np.clip(el/60,0,1))
# la ville que GHJU et LYLU voient par la baie : la même image, posée dans l'axe de la vitre (+z), 118 degrés de large
pl=np.array(Image.open('/home/user/pink-war/dist/assets/hideout/vesper-horizon-window.webp').convert('RGB'),float)/255;pl=np.where(pl<=.04045,pl/12.92,((pl+.055)/1.055)**2.4);EXC=float(os.environ.get('EXC','.8'));xt=np.geomspace(1e-5,30,6000);yt=np.clip(xt*(2.51*xt+.03)/(xt*(2.43*xt+.59)+.14),0,1);pl=np.interp(pl,yt,xt)/(EXC*np.array([1.05,.97,.98]))
LARG,HZ=118.,.705;az_=(np.arange(w)+.5)/w*360-180;dx=((az_-90+180)%360-180);px=dx/LARG+.5;py=HZ-el[:,0,0]/LARG*3.;PX,PY=np.meshgrid(px,py);c0=np.clip(PX*1920-.5,0,1918.9);l0=np.clip(PY*640-.5,0,638.9);ci,li=c0.astype(int),l0.astype(int);fc,fl=(c0-ci)[...,None],(l0-li)[...,None]
v=(pl[li,ci]*(1-fc)+pl[li,ci+1]*fc)*(1-fl)+(pl[li+1,ci]*(1-fc)+pl[li+1,ci+1]*fc)*fl
S_=lambda x,p,q:(lambda t:t*t*(3-2*t))(np.clip((x-p)/(q-p),0,1))
VM=(S_(PX,0,.16)*S_(1-PX,0,.16)*S_(PY,0,.34)*(1-.0*PY))[...,None];VILLE=v;print('ville',v.mean(),'ciel',a[:h//2].mean())
a=a*(1-VM)+v*VM
ecrit('cielS0.hdr',a[::2,::2] if W>=2048 else a);print('ciel moyen',a[:h//2].mean((0,1)))
# relief : anneau polaire, r croissant ; plus bas dans l'axe d'où vient le chemin
from bruits import *
na,nr=(2400,420) if W>=2048 else (1400,260);A=np.linspace(0,2*np.pi,na,endpoint=False);R=110*np.exp(np.linspace(0,np.log(34),nr))
X=R[:,None]*np.cos(A);Z=R[:,None]*np.sin(A);qx=fbm(X*.0011,Z*.0011,3)*260;qz=fbm(X*.0011+40,Z*.0011,3)*260
H=ride((X+qx)*.00105+5,(Z+qz)*.00105,8)*.75+fbm(X*.0006,Z*.0006+20,3)*.45
H=(H-np.percentile(H,3))/(np.percentile(H,98)-np.percentile(H,3));t=np.clip((R-130)/1050,0,1)[:,None];t=t*t*(3-2*t)
az=lambda d,s:np.exp(-((A-d+np.pi)%(2*np.pi)-np.pi)**2/(2*s*s))
# ouverte vers la ville (+z), fermée partout ailleurs
dv=np.degrees(np.abs((A-np.pi/2+np.pi)%(2*np.pi)-np.pi))[None,:]+11*(ride(X*.0021+9,Z*.0021+3,6)-.45)+5*fbm(X*.0009+7,Z*.0009,3)-3*np.clip((R-500)/2400,0,1)[:,None];ouv=np.clip((dv-38)/27,0,1)**1.25
amp=640*(1+.45*az(-np.pi*.5-.18,.30)+.30*az(.1,.4)+.25*az(np.pi,.35))
Y=-6+t*amp*(.16+.84*np.clip(H,0,1.4)**1.15)+np.clip((R-110)/300,0,1)[:,None]*34*np.clip(H,0,1);pr=np.clip((R-115)/260,0,1)[:,None]*np.clip((2300-R)/1500,0,1)[:,None];Y=Y+pr*(85*(ride(X*.0046+2,Z*.0046+6,7)-.42)+20*(ride(X*.017,Z*.017+4,5)-.45));Y=Y*ouv-(1-ouv)*np.minimum(np.clip((R-90)*.9,0,1500),90+R*.17+np.clip(R-700,0,None)*.7)[:,None]
s=scene0();P=np.stack([X,Y,Z],2);i=np.arange(nr-1)[:,None];j=np.arange(na)[None];I=lambda a,b:(a*na+b%na)
F=np.stack([I(i,j),I(i+1,j),I(i+1,j+1),I(i,j+1)],-1).reshape(-1,4)
me=bpy.data.meshes.new('monts');me.vertices.add(nr*na);me.vertices.foreach_set('co',B(P).reshape(-1));me.loops.add(len(F)*4);me.loops.foreach_set('vertex_index',F.reshape(-1).astype('i4'));me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,len(F)*4,4,dtype='i4'));me.polygons.foreach_set('loop_total',np.full(len(F),4,'i4'));me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.update();ob=bpy.data.objects.new('monts',me);bpy.context.collection.objects.link(ob)
M=bpy.data.materials.new('mont');M.use_nodes=True;N,L=M.node_tree.nodes,M.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=1.;b.inputs['Specular IOR Level'].default_value=0.
g=N.new('ShaderNodeNewGeometry');sn=N.new('ShaderNodeSeparateXYZ');sp=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Position'],sp.inputs[0])
def m(op,a,b_=None,cl=False):
    x=N.new('ShaderNodeMath');x.operation=op;x.use_clamp=cl
    for i_,v in enumerate((a,b_)):
        if v is None: continue
        if isinstance(v,(int,float)): x.inputs[i_].default_value=v
        else: L.new(v,x.inputs[i_])
    return x.outputs[0]
ramp=lambda v,a,c:m('DIVIDE',m('SUBTRACT',v,a),c-a,True)
def bruit(sc,det=8.,ro=.6):
    t_=N.new('ShaderNodeTexNoise');t_.inputs['Scale'].default_value=sc;t_.inputs['Detail'].default_value=det;t_.inputs['Roughness'].default_value=ro;L.new(g.outputs['Position'],t_.inputs['Vector']);return t_.outputs[0]
bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=1.;bu.inputs['Distance'].default_value=26.;L.new(bruit(.012,12.,.68),bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal']);L.new(bu.outputs[0],sn.inputs[0]);nz=sn.outputs[2]
def mix(f,a,c):
    x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(f,x.inputs[0])
    for i_,v in((6,a),(7,c)):
        if isinstance(v,tuple): x.inputs[i_].default_value=(*v,1)
        else: L.new(v,x.inputs[i_])
    return x.outputs[2]
alt=m('ADD',sp.outputs[2],m('MULTIPLY',m('SUBTRACT',bruit(.006),.5),150.))
roche=mix(ramp(bruit(.02,10.,.7),.35,.65),(.075,.066,.062),(.17,.152,.14));herbe=mix(ramp(bruit(.05,6.),.4,.6),(.030,.038,.018),(.070,.068,.032))
foret=mix(ramp(bruit(.11,3.),.42,.58),(.010,.017,.010),(.030,.040,.020));veg=mix(ramp(m('ADD',alt,m('MULTIPLY',m('SUBTRACT',bruit(.004,4.),.5),220.)),95.,170.),foret,herbe)
sol=mix(m('MULTIPLY',ramp(nz,.60,.78),m('SUBTRACT',1.,ramp(alt,190.,280.))),roche,veg);nei=m('MULTIPLY',ramp(nz,.38,.55),ramp(alt,215.,300.));L.new(mix(nei,sol,(.72,.74,.80)),b.inputs['Base Color']);me.materials.append(M)
monde('cielS0.hdr',1.0,sun=SOLEIL,sunf=6.,sunc=(1.,.50,.36),ang=.02)
s.view_layers[0].use_pass_z=True
panorama((0,34,0),'montsS.exr',W,spp)
im=bpy.data.images.load(os.path.abspath('montsS.exr'));im.colorspace_settings.name='Non-Color';w,h=im.size;x=np.empty(w*h*4,'f4');im.pixels.foreach_get(x);x=x.reshape(h,w,4)[::-1,:,:3].copy()
# brume : distance trouvée par lancer de rayons sur l'anneau (rayon constant par colonne)
el=np.radians(90-(np.arange(h)+.5)/h*180);D=np.full((h,w),1e9);jc=((np.arange(w)+.5)/w-.5)*2*np.pi
for c in range(w):
    j_=int(round((jc[c]%(2*np.pi))/(2*np.pi)*na))%na;e=np.arctan2(Y[:,j_]-34,R);mx=np.maximum.accumulate(e);q=np.searchsorted(mx,el);D[:,c]=np.where(q<nr,R[np.minimum(q,nr-1)],1e9)
hz=gf(a[int(a.shape[0]*.40):int(a.shape[0]*.49)].mean(0,keepdims=True),a.shape[1]*.05,axis=1,mode='wrap')[:, :: a.shape[1]//w] if a.shape[1]>=w else None
hz=np.repeat(hz,w//hz.shape[1],1) if hz.shape[1]!=w else hz;hz=(hz*.18+hz.mean()*np.array([.95,.78,1.05])*.82)*.62
f=(1-np.exp(-np.maximum(D-60,0)/2600))*(D<1e8);bas=np.exp(-np.maximum(np.degrees(el),0)/5.)[:,None]*.35*(D<1e8)*np.clip(D/500,0,1);f=np.clip(f+bas,0,.85)[...,None]
from scipy.ndimage import gaussian_filter;f=gaussian_filter(f[...,0],(w/2048,w/2048),mode=('nearest','wrap'))[...,None];x=x*(1-f)+hz*f;so=np.clip((-np.degrees(el)-11.8)/7,0,1)[:,None,None];x=x*(1-so)+np.array([.075,.055,.075])*so;ecrit('valleeS.hdr',np.array(x[::2,::2]) if w>=2048 else x);np.save('montsS.npy',x.astype('f2'));print('fini',x[:h//2].mean((0,1)))
def film(x): x=np.clip(x,0,None);return np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1)
def srgb(x): return np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
c=film(x*EXC*np.array([1.05,.97,.98]));Image.fromarray((np.clip(srgb(c),0,1)*255).astype('u1')).save('montsS.png')
