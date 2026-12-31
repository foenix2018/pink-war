"""Réunit le massif pour le jeu : assets/montagne/massif.bin.gz (relief, arbres, rochers, lieux, obstacles) et ses images.
    python emballer.py <relief.so> <travail>        après relief.py, lumiere.py, arbres.py, lieux.py, coeur.py"""
import sys,ctypes,gzip,json,struct,os,math,numpy as np,cv2
from pathlib import Path
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter as G,distance_transform_edt as edt
C=ctypes.CDLL(sys.argv[1]);W=Path(sys.argv[2]);D=Path(__file__).resolve().parents[3]/'dist/assets/montagne';fp=ctypes.POINTER(ctypes.c_float);F=lambda a:a.ctypes.data_as(fp)
M=np.load(W/'massif.npz',allow_pickle=True);K=np.load(W/'carte.npz');A=np.load(W/'arbres.npz');h=M['h'].astype(float);n=641;rg=np.random.default_rng(21);S_=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def bruit(x,z,o,s,m=0):
    x=np.ascontiguousarray(x,'f4');z=np.ascontiguousarray(z,'f4');r=np.empty_like(x);C.bruit(F(x),F(z),F(r),x.size,o,s,m);return r.astype(float)
srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055)
T={'v':1,'n':n,'pas':2,'x0':-640,'z0':-720,'coeur':[-44,44,-14,50]};buf=bytearray()
def mets(a):
    a=np.ascontiguousarray(a);i=len(buf);buf.extend(a.tobytes());buf.extend(b'\0'*(-len(buf)%4));return i
# ---- relief : centimètres, écarts de ligne en ligne
q=np.round(h*100).astype('i4');q[M['interieur']]=np.round(np.minimum(h[M['interieur']],-1.5)*100);T['ymin'],T['ymax']=float(q.min()/100),float(q.max()/100)
d=q.copy();d[:,1:]=q[:,1:]-q[:,:-1];d[1:,0]=q[1:,0]-q[:-1,0];d2=d.copy();d2[1:,1:]=d[1:,1:]-d[:-1,1:];T['relief']=mets(np.stack([(d2&255).astype('u1'),((d2>>8)&255).astype('u1')]))
hq=q/100.;H=lambda x,z:(lambda r:float(r[0]) if np.ndim(x)==0 else r)(map_coordinates(hq,[(np.atleast_1d(np.asarray(z,float))+720)/2,(np.atleast_1d(np.asarray(x,float))+640)/2],order=1,mode='nearest'))
gz,gx=np.gradient(G(h,.7),2.);pente=np.hypot(gx,gz);PE=lambda x,z:map_coordinates(pente,[(np.asarray(z)+720)/2,(np.asarray(x)+640)/2],order=1,mode='nearest')
c=lambda k,x,z:map_coordinates(K[k].astype(float),[(np.asarray(z)+720)/1.25-.5,(np.asarray(x)+640)/1.25-.5],order=1,mode='nearest')
# matière du sol (2 m) : 0 herbe, 1 gravier, 2 roche, 3 neige, 4 litière de forêt
X,Z=np.meshgrid(-640+np.arange(n)*2.,-720+np.arange(n)*2.);m=np.zeros((n,n),'u1');m[c('foret',X,Z)>.4]=4;m[c('roc',X,Z)>.5]=2;m[c('grav',X,Z)>.45]=1;m[c('neige',X,Z)>.5]=3;T['matiere']=mets(m)
# ---- images : couleur éclairée, poids des matières
MAXI=1.6;L=np.clip(K['coul'],0,None);im=srgb(np.clip(L/MAXI,0,1)**.5**1 if 0 else np.clip(L/MAXI,0,1));Image.fromarray((im*255+.5).astype('u1')).save(D/'sol.webp',quality=93,method=6);T['K']=MAXI
P=np.dstack([K['roc'],K['grav'],K['neige']]);Image.fromarray((P*255+.5).astype('u1')).save(D/'poids.webp',quality=90,method=6)
# matières proches : relief lumineux de l'herbe, de la roche et du gravier (rouge, vert, bleu), centré sur le gris
MT=D.parent/'m18';ca=[]
for f_ in('mat-herbe-c.webp','mat-roche-c.webp','mat-gravier-c.webp'):
    a=np.asarray(Image.open(next(p_ for p_ in(MT/f_,D.parent/'creuset'/f_) if p_.exists())).convert('RGB').resize((1024,1024),Image.LANCZOS),float)/255;l=(np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)@[.3,.6,.1]);l=np.log(l+.01);l=l-G(l,170 if 'roche' in f_ else 60,mode='wrap');ca.append(np.clip(.5+l/l.std()*(.20 if 'roche' in f_ else .17),0,1))
Image.fromarray((np.dstack(ca)*255).astype('u1')).save(D/'detail.webp',quality=88,method=6)
# soleil sous le couvert, un point tous les 4 m : l'engin s'assombrit à l'ombre
nc=321;gx_,gz_c=np.meshgrid(-640+np.arange(nc)*4.,-720+np.arange(nc)*4.);cl_=G(c('cime',gx_,gz_c)*(1-.72*c('foret',gx_,gz_c)),.6);T['clarte']=mets(np.round(cl_*255).astype('u1'))
def feuillage(f,s,taille,gain):
    a=cv2.imread(str(W/f),-1).astype('f8')/65535;al=a[...,3];col=a[...,2::-1]/np.maximum(al,.02)[...,None];ok=al>.5
    _,ix=edt(~ok,return_indices=True);col=col[ix[0],ix[1]];r=cv2.resize(np.dstack([col*gain,al]),taille,interpolation=cv2.INTER_AREA);Image.fromarray((np.dstack([srgb(np.clip(r[...,:3],0,1)),np.clip(r[...,3],0,1)])*255+.5).astype('u1'),'RGBA').save(D/s,quality=90,method=6,exact=True)
GA=3.;T['gainFeuille']=GA;feuillage('rameau16.png','rameau.webp',(512,512),GA);feuillage('loin16.png','lointain.webp',(1024,768),GA);feuillage('herbes16.png','herbes.webp',(1024,256),1.5);T['gainHerbe']=1.5
# ---- arbres : rangés par case de 32 m
o=np.lexsort((A['x'],np.floor((A['z']+720)/32)*40+np.floor((A['x']+640)/32)));x,z,ha,e=A['x'][o],A['z'][o],A['h'][o],A['e'][o].astype(int)
bon=(np.hypot(x-M['aires'][0][1]*0-1e6,z)>0)
T['arbres']={'nb':len(x),'p':mets(np.stack([np.round((x+640)*50),np.round((z+720)*50)],1).astype('u2')),'h':mets(np.round(ha*12).astype('u1')),'e':mets(e.astype('u1')),'l':mets(np.stack([A['sol'][o]*255,A['ciel'][o]*255],1).astype('u1'))}
ml=np.load(W/'modeles.npz');T['modeles']=[]
def geo(p,no,i,uv=None,ao=None,col=None):
    r={'nv':len(p),'ni':len(i)*3,'p':mets(p.astype('f4')),'n':mets(np.c_[np.round(no*127),np.zeros(len(p))].astype('i1')),'i':mets(i.astype('u2' if len(p)<65536 else 'u4').reshape(-1))}
    if uv is not None:r['u']=mets(uv.astype('f4'))
    if ao is not None:r['a']=mets(np.round(ao*255).astype('u1'))
    if col is not None:r['c']=mets(np.c_[np.round(srgb(np.clip(col/T['KL'],0,1))*255),np.full(len(p),255)].astype('u1'))
    return r
T['KL']=4.
for k in range(4):
    for v in(0,1):p,f,u,a,no=[ml[f'{q_}_{k}_{v}'] for q_ in 'vfuan'];g=geo(p,no,f,u,np.clip(a,0,1));g.update(e=k,niv=v);T['modeles'].append(g)
ro=np.load(W/'rochers.npz');T['blocs']=[]
for k in range(4):
    for v in(0,1):g=geo(ro[f'v{k}{v}'],ro[f'n{k}{v}'],ro[f'f{k}{v}']);g.update(e=k,niv=v);T['blocs'].append(g)
# ---- rochers : pieds de paroi, bords du ruisseau et du lac, semis en forêt
LX,LZ,LY=M['lac'];cand=int(5e5);px=rg.uniform(-630,630,cand);pz=rg.uniform(-710,550,cand);ij=[(pz+720)/2,(px+640)/2];g_=lambda a:map_coordinates(a.astype(float),ij,order=1)
flou=G((K['roc']>.5).astype(float),5);pied=map_coordinates(flou,[(pz+720)/1.25-.5,(px+640)/1.25-.5],order=1);roc=c('roc',px,pz);pe=PE(px,pz);eP,eR,dc,qq=[g_(M[k]) for k in('eP','eR','dc','q')];rai=np.minimum.reduce([np.hypot(px-a[1],pz-a[2])-a[4] for a in M['aires']])
w=.050*S_(pied,.12,.45)*(1-S_(pe,.75,1.05))+.05*np.exp(-((eR-4.2)/1.8)**2)+.035*np.exp(-((qq-1.12)/.07)**2)+.0022;w*=np.all([np.hypot(px-float(q[0]),pz-float(q[1]))>19 for p in M['pistes'] for q in (p[0],p[-1]) if abs(float(q[1]))>100],0);w*=(eP>5.5)*(dc>2.5)*(rai>1.5)*(H(px,pz)>-62);ok=rg.random(cand)<w;px,pz=px[ok],pz[ok];ph=pied[ok]
t=np.exp(rg.normal(-.45,.55,len(px)))*(1+1.1*ph);t=np.clip(t,.25,3.6)
libre=np.ones(len(px),bool);from scipy.spatial import cKDTree
kt=cKDTree(np.c_[x,z]);dd,_=kt.query(np.c_[px,pz]);libre&=dd>t*.8+.4;px,pz,t=px[libre],pz[libre],t[libre];o=np.argsort(np.floor((pz+720)/32)*40+np.floor((px+640)/32),kind='stable');px,pz,t=px[o],pz[o],t[o]
T['rochers']={'nb':len(px),'p':mets(np.stack([np.round((px+640)*50),np.round((pz+720)*50)],1).astype('u2')),'t':mets(np.round(t*60).clip(0,255).astype('u1')),'l':mets(np.stack([c('cime',px,pz)*255,c('cl',px,pz)*255],1).astype('u1'))}
# ---- bois mort
i=np.where((A['d']>.25))[0];i=rg.choice(i,520,replace=False);bx,bz=A['x'][i]+rg.uniform(-2.5,2.5,520),A['z'][i]+rg.uniform(-2.5,2.5,520);dd,_=kt.query(np.c_[bx,bz]);e_=map_coordinates(M['eP'].astype(float),[(bz+720)/2,(bx+640)/2],order=1);ok=(dd>.9)&(PE(bx,bz)<.5)&(e_>7);bx,bz=bx[ok],bz[ok]
T['bois']={'nb':len(bx),'p':mets(np.stack([np.round((bx+640)*50),np.round((bz+720)*50)],1).astype('u2')),'l':mets(np.stack([c('cime',bx,bz)*180+60,c('cl',bx,bz)*255],1).astype('u1'))}
# ---- lieux posés
AI={a[0]:(float(a[1]),float(a[2]),float(a[3]),float(a[4])) for a in M['aires']};R=np.load(W/'lieux.npz');LI=[];BO=[]
def pose(nom,x,z,yaw=0.,y=None):LI.append([nom,round(x,2),round(float(H(x,z)) if y is None else y,3),round(z,2),round(yaw,3)]);return LI[-1]
def boite(x,z,hx,hz,haut,yaw=0.,y=None):BO.append([round(x,2),round(z,2),hx,hz,round(yaw,3),haut])
def disque(x,z,r,haut):BO.append([round(x,2),round(z,2),r,-1,0,haut])
a=AI['guet'];gx_,gz_=a[0]+11,a[1]-8;pose('tour',gx_,gz_,.35,a[2]);boite(gx_,gz_,2.75,2.75,13.,.35)
a=AI['cabane'];gx_,gz_=a[0]-9.,a[1]-10.;pose('cabane',gx_,gz_,.5,a[2]-.04);boite(gx_,gz_,3.5,2.6,4.8,.5)
a=AI['sommet'];pose('relais',a[0]-7.,a[1]-7.5,0,float(H(a[0]-7.,a[1]-7.5)));disque(a[0]-7,a[1]-7.5,1.2,13.)
for k in('belvedere','lac','sud','guet'):a=AI[k];pose('balises',a[0],a[1],{'belvedere':.4,'lac':1.2,'sud':2.,'guet':3.4}[k],a[2]);yw={'belvedere':.4,'lac':1.2,'sud':2.,'guet':3.4}[k];disque(a[0]+12.1*math.cos(yw),a[1]-12.1*math.sin(yw),.12,4.6)
# ponton : de la rive sud vers le lac
zz=np.arange(LZ,LZ+90,.25);yy=H(np.full(len(zz),-84.),zz);zr=float(zz[np.argmax(yy>LY+.35)]);pose('ponton',-84.,zr+1.2,math.pi,LY);T['ponton']=[-84.,round(zr+1.2,2),LY+.645]
PI=[p.astype(float) for p in M['pistes']];sud=PI[1];j=np.argmin(np.abs(sud[:,1]-541));dx,dz=sud[j-6,:2]-sud[j,:2];yw=math.atan2(dx,dz);pose('barrage',sud[j,0],sud[j,1],yw);boite(sud[j,0],sud[j,1],10.9,.6,2.0,yw)
def carrefour(nom,p,off):x_,z_=p[0]+off[0],p[1]+off[1];pose(nom,x_,z_,0);disque(x_,z_,.12,3.4)
carrefour('pan_fourche',PI[0][-1],(5.6,-5.6));carrefour('pan_ouest',PI[2][-1],(5.5,5.5));carrefour('pan_est',PI[4][-1],(-5.5,5.5));carrefour('pan_lac',PI[3][-1],(5.5,-5.8))
T['lieux']=LI;T['obstacles']=BO;T['aires']=[[k,*[round(v,2) for v in a]] for k,a in AI.items()];T['pieces']={}
for k in R.files:
    nom,role,ch=k.split('|')
    if ch=='p':T['pieces'].setdefault(nom,{})[role]=geo(R[k],R[f'{nom}|{role}|n'],R[f'{nom}|{role}|i'],col=R[f'{nom}|{role}|c'])
# ---- dessus de la falaise au cœur, au nord de la grille de conduite (1 m, z −14…−5)
rel=np.load(W/'rel.npz');top=np.maximum(rel['d'],rel['g'])[-14-int(rel['Z0']):-4-int(rel['Z0']),-44-int(rel['X0']):45-int(rel['X0'])];bon=top>-50;_,ix=edt(~bon,return_indices=True);top=top[ix[0],ix[1]];top=np.maximum(top,cv2.erode(cv2.dilate(top,np.ones((3,3))),np.ones((3,3))));T['toit']={'x0':-44,'z0':-14,'w':top.shape[1],'h':top.shape[0],'p':mets(np.round(top*100).astype('i2'))};print('dessus de la falaise',top.min().round(1),top.max().round(1))
# ---- eau : lac et ruisseau (ruban), pistes simplifiées pour la carte
T['lac']=[LX,LZ,round(LY,3)];r,yr=M['r'],M['yr'];s=np.arange(0,len(r),4);p=r[s];tg=np.gradient(p,axis=0);tg/=np.linalg.norm(tg,axis=1)[:,None];N_=np.stack([-tg[:,1],tg[:,0]],1);ye=np.minimum.accumulate(np.array([H(*q_) for q_ in p])+.42);T['ruisseau']={'nb':len(p),'p':mets(np.c_[p,ye,N_*3.6].astype('f4'))}
T['pistes']=[np.round(np.r_[p[::12,:2],p[-1:,:2]],1).tolist() for p in PI]
# ---- couronne : sommets au-delà de la carte (jamais visités), éclairés de la même façon
tt=np.r_[0,9*(1.155**np.arange(1,34)-1)/.155*.62];tt=tt[tt<2300];tt[1:]=np.interp(np.arange(1,len(tt)),[1,len(tt)-1],[tt[1],2300])*.25+tt[1:]*.75;k=np.arange(0,1280,8.);cote=np.r_[np.c_[k-640,0*k-720],np.c_[0*k+640,k-720],np.c_[640-k,0*k+560],np.c_[0*k-640,560-k]];ctr=np.array([0,-80.]);dirs=cote-ctr;m_=len(cote);RX=np.stack([cote[:,0]*(1+t/640) for t in tt]);RZ=np.stack([(cote[:,1]+80)*(1+t/640)-80 for t in tt]);t=tt[:,None]
bord=H(cote[:,0],cote[:,1])[None];an=np.arctan2(dirs[:,1],dirs[:,0]);sud_=np.exp(-(((an-np.pi/2+np.pi)%(2*np.pi)-np.pi)/.62)**4)[None]
wx_=bruit(RX*.004,RZ*.004,3,141)*70;wz_=bruit(RX*.004,RZ*.004,3,143)*70;cr=bruit((RX+wx_)*.0033,(RZ+wz_)*.0033,5,131,1);lo=bruit(RX*.0011,RZ*.0011,3,133);pt=bruit((RX+wx_)*.013,(RZ+wz_)*.013,4,137,1)
mont=20+S_(t,40,900)*70+(G(cr,(0,1.2))-.15)*(235-40*S_(t,200,1500))+lo*110+(pt-.35)*46;plaine=-70-60*S_(t,60,900)+cr*14;cib=mont*(1-sud_)+plaine*sud_;w=S_(t,0,300);y=bord*(1-w)+cib*w+((pt-.4)*30)*S_(t,0,60)*(1-S_(t,120,400))*(1-sud_);y[0]=bord[0]
Pn=np.stack([RX,y,RZ],2);v1=np.roll(Pn,-1,1)-np.roll(Pn,1,1);v2=np.gradient(Pn,axis=0);nn=np.cross(v1,v2);nn/=np.linalg.norm(nn,axis=2,keepdims=True);nn*=np.sign(nn[...,1:2]);sl=np.sqrt(1-nn[...,1]**2)/np.maximum(nn[...,1],.05)
roc=S_(sl+(cr-.5)*.4,.5,.95)[...,None];ne=(S_(y+lo*60+pt*40,235,300)*S_(1.25-sl,0,.6))[...,None];al=np.array([.040,.042,.024])*(1-roc)+(np.array([.150,.124,.106])*(.62+.8*pt[...,None]))*roc;al=al*(1-ne)+np.array([.62,.64,.70])*ne
SO=K['SOL'];vi=np.ones_like(y)
hz=np.full((560,560),-200.);g0=np.linspace(-2800,2800,560);from scipy.interpolate import LinearNDInterpolator as LI_
ph_=LI_(np.c_[RX.ravel(),RZ.ravel()],y.ravel(),fill_value=-140.);GX,GZ=np.meshgrid(g0,g0);hz=ph_(GX,GZ);de=(np.abs(GX)<640)&(np.abs(GZ+80)<640);hz[de]=H(GX[de],GZ[de])
for s_ in np.arange(15,1500,14.):
    a_,b_=RX+SO[0]/np.hypot(SO[0],SO[2])*s_,RZ+SO[2]/np.hypot(SO[0],SO[2])*s_;hh=map_coordinates(hz,[(b_+2800)/5600*559,(a_+2800)/5600*559],order=1,mode='nearest');vi=np.minimum(vi,np.clip((y+4+SO[1]/np.hypot(SO[0],SO[2])*s_-hh)/(s_*.05+4)+.5,0,1))
li=(vi*np.clip(nn@SO,0,1))[...,None]*np.array([1.,.56,.38])*2.55+(.62+.25*nn[...,1:2])*np.array([.40,.37,.56])*.86+.03;col=al*li;e0=np.array([map_coordinates(K['coul'][...,i],[np.clip((RZ[0]+720)/1.25-.5,2,1021),np.clip((RX[0]+640)/1.25-.5,2,1021)],order=1) for i in range(3)]).T;ww=1-S_(t,0,50);col=col*(1-ww[...,None])+e0[None]*ww[...,None]
I=np.arange(len(tt)*m_).reshape(len(tt),m_);J=np.roll(I,-1,1);tri=np.concatenate([np.stack([I[:-1],I[1:],J[1:]],2).reshape(-1,3),np.stack([I[:-1],J[1:],J[:-1]],2).reshape(-1,3)]);v_=Pn.reshape(-1,3);c_=np.cross(v_[tri[:,1]]-v_[tri[:,0]],v_[tri[:,2]]-v_[tri[:,0]]);tri[c_[:,1]<0]=tri[c_[:,1]<0][:,::-1]
sv=T['KL'];T['KL']=1.6;T['couronne']=geo(v_,nn.reshape(-1,3),tri,col=col.reshape(-1,3));T['KC']=1.6;T['KL']=sv
# ---- brume : teinte de l'horizon du ciel, par direction
ci=np.asarray(Image.open(D/'ciel.webp').convert('RGB'),float)/255;ci=np.where(ci<=.04045,ci/12.92,((ci+.055)/1.055)**2.4);b=ci[1000:1050].mean(0).reshape(64,64,3).mean(1);b=np.stack([G(np.r_[b,b,b][:,i],2.5)[64:128] for i in range(3)],1);T['brume']=np.round(b,4).reshape(-1).tolist()
J_=json.dumps(T,separators=(',',':')).encode();J_+=b' '*(-(8+len(J_))%4);raw=b'PWM1'+struct.pack('<I',len(J_))+J_+bytes(buf);open(D/'massif.bin.gz','wb').write(gzip.compress(raw,9,mtime=0))
print('massif',len(raw)//1024,'Ko,',os.path.getsize(D/'massif.bin.gz')//1024,'Ko compressés · arbres',len(x),'· rochers',len(px),'· bois',len(bx),'· obstacles',len(BO),'· couronne',len(tri),'triangles');print(LI);print({f:os.path.getsize(D/f)//1024 for f in os.listdir(D)});print('brume',b[::8].round(3).tolist())
