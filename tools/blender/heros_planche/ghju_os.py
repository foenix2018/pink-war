import numpy as np;from vol import ss
S,SOL,Z0=2.165e-3,768,990;KT,YT,ZT=.2385,10.9,749.9;GLOBE=(58.2,350.5,831.)
SOURCE='/home/user/pink-war/dist/assets/heroes/ghju-civil-v5.glb'
OS=dict(Hips=(0,392,985),Spine=(0,357.8,998),Spine1=(0,330,996),Spine2=(0,291,995),Neck=(0,159,992),Head=(0,109,978),UpLeg=(42,400,985),Leg=(50.5,565,985),Foot=(60,724,990),ToeBase=(63,752,945),Toe_End=(65,758,905),Shoulder=(10,191,995),Arm=(66,188,995),ForeArm=(90,292,997),Hand=(118,394,977),
  LeftEye=(13.88,94.5,948.1),RightEye=(-13.88,94.5,948.1))
PIECES={'veste':'Track jacket','tee':'Cotton tee','pantalon':'Cargo joggers','chaussure':'Shoes'};MIROIR=('chaussure',);DOUBLE=('Track jacket','Cotton tee');LISSE={'veste':14,'tee':6,'pantalon':10,'chaussure':4}
BOITE_MAINS=(1130,720,898,280);TEINT_MAIN=None;SEMELLE=768.6;MAIN=1.
def tronc(v,w,I,k):
    y=v[:,1];a=ss(372,345,y);b=ss(346,314,y);c=ss(314,270,y);w[:,I['Hips']]+=k*(1-a);w[:,I['Spine']]+=k*a*(1-b);w[:,I['Spine1']]+=k*a*b*(1-c);w[:,I['Spine2']]+=k*a*b*c
def poids(p,v,t,w,I):
    x,y,z=v.T;ax=np.abs(x);d=x>0;n=len(v)
    def lr(b,k):w[:,I['Left'+b]]+=k*d;w[:,I['Right'+b]]+=k*(~d)
    if p in('veste','tee'):
        bras=np.zeros(n)
        if p=='veste':
            from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as CC
            _,i=np.unique(v.round(3),axis=0,return_inverse=True);i=i.ravel();T=i[t];ym=np.zeros(i.max()+1);ym[i]=y;xm=np.zeros(i.max()+1);xm[i]=x;T=T[(ym[T]>244).all(1)];_,l=CC(coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),shape=(len(ym),)*2),directed=False)
            my=np.abs(np.bincount(l,xm)/np.bincount(l));lab=(my[l]>50)[i];lx=52+(y-172)/71*13;bras=np.where(y>244,lab,ss(-12,13,ax-lx))
        ep=(1-bras)*ss(12,36,ax)*ss(238,196,y)*.65;co=.45*ss(178,142,y)*ss(56,44,ax)*(p=='veste');co=co*(1-bras-ep);f=ss(270,314,y);lr('Arm',bras*(1-f));lr('ForeArm',bras*f);lr('Shoulder',ep);w[:,I['Neck']]+=co;tronc(v,w,I,1-bras-ep-co)
    elif p=='pantalon':
        c=ss(392,446,y)*(ss(-2,14,ax)*(1-ss(430,450,y))+ss(430,450,y));g=ss(540,590,y);tronc(v,w,I,1-c);lr('UpLeg',c*(1-g));lr('Leg',c*g)
    else:
        f=ss(700,738,y);o=ss(962,936,z)*ss(728,742,y);lr('Leg',1-f);lr('Foot',f*(1-o));lr('ToeBase',f*o)
def poids_cou(b,w,I):
    y=b[:,1];h=ss(142,118,y)*.6;c=ss(184,150,y);w[:,I['Head']]+=h;w[:,I['Neck']]+=(1-h)*c;w[:,I['Spine2']]+=(1-h)*(1-c)
def poids_cheveux(b,w,I):
    y=b[:,1];q=ss(122,172,y);w[:,I['Head']]+=1-.62*q;w[:,I['Neck']]+=.3*q;w[:,I['Spine2']]+=.32*q
