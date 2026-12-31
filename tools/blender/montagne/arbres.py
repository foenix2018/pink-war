"""Conifères du massif, modélisés dans Blender : rameau d'aiguilles (vraie géométrie, rendue en image), quatre arbres en trois niveaux de détail,
puis vues lointaines rendues depuis le modèle de près.   python arbres.py <travail> [rameau|arbres|lointain]"""
import bpy,sys,numpy as np,cv2,json,math
from pathlib import Path
from mathutils import Vector
W=Path(sys.argv[1]);D=Path(__file__).resolve().parents[3]/'dist/assets/montagne';ET=sys.argv[2:] or ['rameau','arbres','lointain']
def neuve(spp,l,h,ortho,fond=True):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=False;s.render.film_transparent=fond;s.render.resolution_x,s.render.resolution_y=l,h;s.view_settings.view_transform='Raw';s.render.image_settings.color_mode='RGBA';s.render.image_settings.color_depth='16'
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=ortho;c.clip_end=200;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.;return s,o
def maille(nom,V,F,mat,uv=None,col=None):
    me=bpy.data.meshes.new(nom);me.from_pydata([tuple(v) for v in V],[],[tuple(f) for f in F]);me.materials.append(mat)
    if uv is not None:me.uv_layers.new(name='uv').data.foreach_set('uv',np.asarray(uv,'f4')[np.array([i for f in F for i in f])].reshape(-1))
    if col is not None:a=me.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype('f4').reshape(-1))
    o=bpy.data.objects.new(nom,me);bpy.context.collection.objects.link(o);return o
def matiere(nom,coul=None,attr=False,image=None,trans=.0):
    m=bpy.data.materials.new(nom);m.use_nodes=True;N,L=m.node_tree.nodes,m.node_tree.links;N.clear();out=N.new('ShaderNodeOutputMaterial');d=N.new('ShaderNodeBsdfDiffuse');L.new(d.outputs[0],out.inputs[0])
    if attr:a=N.new('ShaderNodeVertexColor');a.layer_name='c';L.new(a.outputs[0],d.inputs[0])
    elif image:
        t=N.new('ShaderNodeTexImage');t.image=image;t.interpolation='Linear';L.new(t.outputs[0],d.inputs[0]);tr=N.new('ShaderNodeBsdfTransparent');g=N.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=.4;L.new(t.outputs[1],g.inputs[0]);x=N.new('ShaderNodeMixShader');L.new(g.outputs[0],x.inputs[0]);L.new(tr.outputs[0],x.inputs[1]);L.new(d.outputs[0],x.inputs[2]);L.new(x.outputs[0],out.inputs[0])
        if attr is None:a=N.new('ShaderNodeVertexColor');a.layer_name='c';mu=N.new('ShaderNodeMix');mu.data_type='RGBA';mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1.;L.new(t.outputs[0],mu.inputs[6]);L.new(a.outputs[0],mu.inputs[7]);L.new(mu.outputs[2],d.inputs[0])
    else:d.inputs[0].default_value=(*coul,1)
    return m
# ---- rameaux : deux moitiés d'atlas, fourni et clairsemé ; tige vers +u
def rameau(rg,dense):
    V,F,Cc=[],[],[]
    def brin(a,b,r0,r1,c0,c1,n=4):
        d=b-a;d/=np.linalg.norm(d)+1e-9;u=np.cross(d,[0,0,1.]);u/=np.linalg.norm(u)+1e-9;v=np.cross(d,u);k=len(V)
        for p,r,c in((a,r0,c0),(b,r1,c1)):
            for i in range(n):t=2*np.pi*i/n;V.append(p+(u*np.cos(t)+v*np.sin(t))*r);Cc.append(c)
        F.extend([(k+i,k+(i+1)%n,k+n+(i+1)%n,k+n+i) for i in range(n)])
    bois=np.array([.085,.052,.032])
    def tige(a,d,L,r,prof):
        n=max(4,int(L/(.052 if prof else .036)));p=a.copy();dd=d/np.linalg.norm(d)
        for i in range(n):
            t=i/n;q=p+dd*L/n;brin(p,q,r*(1-t*.8),r*(1-(t+1/n)*.8),bois*(.8+.4*rg.random()),bois)
            for _ in range(15 if dense else 11):
                f=rg.random();b=p+(q-p)*f;an=rg.uniform(0,2*np.pi);s=np.cross(dd,[0,0,1.]);s/=np.linalg.norm(s);w=np.array([0,0,1.]);o=s*np.cos(an)+w*np.sin(an)*.7;l=rg.uniform(.046,.074)*(1.15-.45*t);e=b+(o*.80+dd*.62)*l;j=rg.random();cc=np.array([.030,.058,.028])*(1-j)+np.array([.075,.112,.045])*j;cc=cc*(1.35 if prof and t>.72 else 1.);brin(b,e,.0050,.0022,cc*.75,cc*1.15,3)
            if prof==0 and .06<t<.94 and rg.random()<(.97 if dense else .70):
                for sg in(-1,1):
                    if rg.random()<.12:continue
                    s=np.cross(dd,[0,0,1.])*sg;tige(p,s*.92+dd*.52+np.array([0,0,rg.normal(0,.10)]),(.40*math.sin(math.pi*min(1,.16+t*.86))**.8+.05)*rg.uniform(.8,1.1),r*.5,1)
            p=q;dd=dd+np.array([0,rg.normal(0,.012),-.004]);dd/=np.linalg.norm(dd)
    tige(np.array([-.5,0,0.]),np.array([1.,0,0]),.98,.011,0);return np.array(V),F,np.array(Cc)
def image_blender():
    im=bpy.data.images.load(str(W/'rameau16.png'));im.colorspace_settings.name='Non-Color';return im
def ecrire_png(f):
    a=cv2.imread(str(f),-1).astype('f8')/65535;return a
if 'rameau' in ET:
    s,o=neuve(20,1024,1024,2.08);o.location=(0,0,5);M=matiere('m',attr=True)
    for k,y in((0,.52),(1,-.52)):
        V,F,c=rameau(np.random.default_rng(5+k),k==0);maille('r',V*np.array([2.0,1.06,1])+[0,y,0],F,M,col=c)
    s.render.filepath=str(W/'rameau16.png');bpy.ops.render.render(write_still=True);a=ecrire_png(W/'rameau16.png');print('rameau',a.shape,(a[...,3]>.4).mean().round(2))
# ---- arbres : base au sol, hauteur 1 ; u,v de l'atlas, nuance (occultation) par sommet
UV=((.0,.5),(.5,1.))
def arbre(esp,niv):
    rg=np.random.default_rng(20+esp);V,F,U,A=[],[],[],[];b=len
    larg,b0,Vt,ret=((.215,.07,30,.84),(.160,.13,34,.78),(.235,.02,17,.92),(.17,.22,16,.75))[esp];mort=esp==3;pen=rg.normal(0,.010,2);tr=lambda t:np.array([pen[0]*math.sin(t*3),t,pen[1]*math.sin(t*2.4)])
    n=(8,5,3)[niv];r0=(.0125,.0105,.013,.013)[esp];K=((0,.02,.08,.3,.65,1.) if niv==0 else (0,.35,1.));m0=len(V)
    for i,t in enumerate(K):
        r=r0*((1-t)**.85)+.0008+(.007 if i==0 and niv==0 else 0)
        for j in range(n):a=2*np.pi*j/n;V.append(tr(t)+[np.cos(a)*r,0,np.sin(a)*r]);U.append((-1-j/n*2,t*14));A.append(.42+.4*t)
    for i in range(len(K)-1):
        for j in range(n):p=m0+i*n+j;q=m0+i*n+(j+1)%n;F.append((p,p+n,q));F.append((q,p+n,q+n))
    nb=(Vt,int(Vt*.55),0)[niv];a0=rg.uniform(0,6.28)
    for i in range(nb):
        t=b0+(1-b0)*((i+.3*rg.random())/nb)**.90;L=((1-t)**ret*larg*(1+.28*math.sin(i*2.7+esp))+.016)*(1.0 if niv==0 else 1.12);m=(7,6)[niv] if t<.80 else 5
        if t>.95:m=3
        for j in range(m):
            if mort and rg.random()<.55:continue
            a=a0+i*1.23+j*2*np.pi/m+rg.normal(0,.17);l=L*rg.uniform(.74,1.12);d=np.array([np.cos(a),0,np.sin(a)]);s=np.array([-d[2],0,d[0]]);p=tr(t);tomb=(-.36-.42*(1-t)) if esp!=2 else -.12;mont=.12 if esp!=2 else .42
            q=lambda u:p+d*l*u+np.array([0,(tomb*u*u+mont*u)*l,0])
            if mort:
                k=len(V);[V.append(x) for x in(q(0)-[0,.0025,0],q(0)+[0,.0025,0],q(.8))];U+= [(-1,0),(-1.3,0),(-1.1,1)];A+=[.5,.55,.8];F.append((k,k+1,k+2));continue
            w=l*(.78 if niv==0 else .95);v0,v1=UV[0 if rg.random()<(.75 if niv==0 else 1) else 1];pl=rg.normal(0,.22);k=len(V);R=((0,.5,1.) if niv==0 else (0,1.))
            for u in R:
                c=q(u);dr=.30*w*(1 if niv==0 else .8)
                for sg in(-1,0,1) if niv==0 else(-1,1):
                    V.append(c+s*sg*w*.5+np.array([0,-abs(sg)*dr*(.5+.6*u)+sg*pl*w*.3,0]));U.append((u*.97+.015,v0+(v1-v0)*(sg*.48+.5)));A.append((.30+.70*(u**.7))*(.62+.38*t))
            c=3 if niv==0 else 2
            for x in range(len(R)-1):
                for y in range(c-1):p0=k+x*c+y;F.append((p0,p0+1,p0+c));F.append((p0+1,p0+c+1,p0+c))
    V=np.array(V);o=V.copy();o[:,1]=.10+.0*V[:,1];rad=np.hypot(V[:,0],V[:,2]);N=np.stack([V[:,0],np.full(len(V),.055),V[:,2]],1);N/=np.linalg.norm(N,axis=1,keepdims=True);return V,np.array(F),np.array(U),np.array(A),N
if 'arbres' in ET:
    R={}
    for e in range(4):
        for niv in(0,1):R[e,niv]=arbre(e,niv);print('arbre',e,niv,len(R[e,niv][1]),'triangles',len(R[e,niv][0]),'sommets')
    np.savez(W/'modeles.npz',**{f'{k}_{e}_{n}':v for (e,n),t in R.items() for k,v in zip('vfuan',t)})
if 'lointain' in ET:
    Z=np.load(W/'modeles.npz');T=[]
    for e in range(4):
        V,F,U,A=[Z[f'{k}_{e}_0'] for k in 'vfua'];B=np.stack([V[:,0],-V[:,2],V[:,1]],1);fe=U[F[:,0],0]>=0;par=[]
        for vue in('c','h'):
            s,o=neuve(24,256,256 if vue=='h' else 512,1.03 if vue=='c' else .64);im=image_blender()
            if vue=='c':o.location=(0,-6,.5);o.rotation_euler=(math.pi/2,0,0)
            else:o.location=(0,0,6)
            for ok,m in((fe,matiere('f',image=im,attr=None)),(~fe,matiere('t',attr=True))):
                if not ok.any():continue
                f=F[ok];u,ix=np.unique(f,return_inverse=True);c=np.repeat(A[u][:,None],3,1)
                if m.name=='t':c=c*np.array([.115,.085,.065])
                maille('a',B[u],ix.reshape(-1,3),m,uv=np.clip(U[u],0,1),col=c)
            s.render.filepath=str(W/f'loin_{e}{vue}.png');bpy.ops.render.render(write_still=True);par.append(cv2.imread(str(W/f'loin_{e}{vue}.png'),-1))
        T.append(np.vstack(par))
    cv2.imwrite(str(W/'loin16.png'),np.hstack(T));print('lointain',np.hstack(T).shape)
if 'herbes' in ET:                                                    # sous-bois : herbe haute, fougère, myrtillier, fleurs ; quatre images côte à côte
    s,o=neuve(20,2048,512,4.);o.location=(0,-6,.5);o.rotation_euler=(math.pi/2,0,0);M=matiere('m',attr=True);rg=np.random.default_rng(3);V,F,Cc=[],[],[]
    def lame(p,d,L,w,c0,c1,courbe,n=5):
        k=len(V);s_=np.array([1.,0,0]) if abs(d[0])<.9 else np.array([.6,0,.8]);q=p.copy();dd=d/np.linalg.norm(d)
        for i in range(n+1):
            t=i/n;l=w*(1-t**1.6)*(.55+.45*math.sin(min(1,t*3)*math.pi/2))
            for sg in(-1,1):V.append(q+s_*sg*l/2);Cc.append(c0*(1-t)+c1*t)
            if i<n:q=q+dd*L/n;dd=dd+np.array([np.sign(d[0])*courbe*.5,0,-courbe])/n*1.;dd/=np.linalg.norm(dd)
        F.extend([(k+2*i,k+2*i+1,k+2*i+3,k+2*i+2) for i in range(n)]);return q
    v0,v1,paille,brun=map(np.array,((.030,.048,.016),(.095,.125,.042),(.21,.165,.085),(.075,.048,.03)))
    for i in range(150):x=rg.normal(0,.17);j=rg.random();lame(np.array([-1.5+x,rg.uniform(-.2,.2),.0]),np.array([x*1.6+rg.normal(0,.2),0,1.]),rg.uniform(.4,.98),rg.uniform(.012,.024),v0,(v1 if j<.62 else paille)*rg.uniform(.8,1.2),rg.uniform(.1,1.0))
    for i in range(13):                                                # fougère
        a=(i/12-.5)*2.5;q=np.array([-.5,rg.uniform(-.1,.1),.02]);dd=np.array([math.sin(a),0,math.cos(a)*1.1]);dd/=np.linalg.norm(dd);L=rg.uniform(.62,.86);n=26
        for j in range(n):
            t=j/n;p=q+dd*L/n;lame(q,p-q,L/n*1.1,.008,brun,v0,0,1);n_=np.array([-dd[2],0,dd[0]]);l=.17*math.sin(min(1,t*1.15+.12)*math.pi)**.8+.01;c=(v0*.7+v1*.55)*rg.uniform(.8,1.15)
            for sg in(-1,1):lame(q,n_*sg+dd*.45,l,.030,c*.75,c*1.1,.12,3)
            q=p;dd=dd+np.array([math.copysign(.045,a),0,-.045*abs(a)*1.3]);dd/=np.linalg.norm(dd)
    for i in range(34):                                                # myrtillier
        x=rg.normal(0,.12);q=np.array([.5+x,rg.uniform(-.15,.15),0]);dd=np.array([x*3+rg.normal(0,.3),0,1.]);L=rg.uniform(.3,.62)
        for j in range(9):
            dd=dd+np.array([rg.normal(0,.22),0,rg.normal(0,.06)]);dd/=np.linalg.norm(dd);p=q+dd*L/9;lame(q,p-q,L/9*1.05,.009,brun,brun*1.2,0,1)
            for _ in range(5 if j>1 else 1):a=rg.uniform(-2.3,2.3);c=(np.array([.040,.062,.022])*(1-(u:=rg.random()))+np.array([.17,.050,.030])*u**3*1.2+v1*.35*u);lame(q+(p-q)*rg.random(),np.array([math.sin(a),0,math.cos(a)]),rg.uniform(.035,.062),.030,c*.8,c*1.2,.2,3)
            q=p
    for i in range(70):x=rg.normal(0,.2);lame(np.array([1.5+x,rg.uniform(-.2,.2),0]),np.array([x*1.4+rg.normal(0,.25),0,1.]),rg.uniform(.2,.55),.014,v0,v1*rg.uniform(.7,1.2),rg.uniform(.2,1.2))
    for i in range(15):
        x=rg.normal(0,.19);q=lame(np.array([1.5+x,-.25,0]),np.array([x+rg.normal(0,.12),0,1.]),rg.uniform(.45,.85),.010,v0,v1,.12);c=np.array([(.42,.20,.52),(.60,.56,.50),(.56,.36,.08)][i%3])
        for j in range(8):a=j*math.pi/4+rg.normal(0,.1);lame(q,np.array([math.sin(a),-.1,math.cos(a)]),.036,.024,c*.7,c,.0,2)
    maille('h',V,F,M,col=np.array(Cc));s.render.filepath=str(W/'herbes16.png');bpy.ops.render.render(write_still=True)
g=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055)
L=[]
for f in('rameau16.png','loin16.png') if 'herbes' not in ET else('herbes16.png',):
    a=ecrire_png(W/f);k=a[...,3:];c=a[...,:3]/np.maximum(k,.02)*(k>.02);c=g(np.clip(c*3.2,0,1))*k+np.array([.75,.62,.70])*(1-k);h=768;L.append(cv2.resize(c,(int(c.shape[1]*h/c.shape[0]),h)))
cv2.imwrite(str(W/'b.jpg'),(np.hstack(L)*255).astype('u1'))
