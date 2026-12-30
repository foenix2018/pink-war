import numpy as np;from vol import ss
from lylu_tete import Wi
S,SOL,Z0=2.48e-3,768,1000;KT=1/4.3487;YT=79.04-350.5*KT;ZT=955.7-802.5*KT;GLOBE=(58.2,350.5,831.)
SOURCE='../../../dist/assets/heroes/lylu-civil-v10.glb';COU=(124,140);BASE='base-ghju.npz';BRAS='bras-lylu.npz'
_e=831*KT+ZT
OS=dict(Hips=(0,409,985),Spine=(0,376,990),Spine1=(0,345,990),Spine2=(0,300,990),Neck=(0,152,1002),Head=(0,97,988),UpLeg=(37,418,985),Leg=(55,585,995),Foot=(61,727,1004),ToeBase=(63,754,948),Toe_End=(65,760,918),Shoulder=(9,182,1006),Arm=(69,186,1006),ForeArm=(100,284,1012),Hand=(123.5,375,985),
  LeftEye=(13.4,79.04,_e),RightEye=(-13.4,79.04,_e))
PIECES={'tee':'Oversized tee','pantalon':'Cargo joggers','chaussure':'Sneaker outsole'};MIROIR=('chaussure',);DOUBLE=('Oversized tee','Cargo joggers');LISSE={'tee':12,'pantalon':10,'chaussure':4}
BOITE_MAINS=(1130,720,898,280);TEINT_MAIN=np.array([111.,135.,187.]);SEMELLE=769.;MAIN=1.
# avant-bras de la planche : hauteur, bord intérieur, bord extérieur, avant, arrière
AVB=np.array([(262,79,112,994,1029),(274,79.5,112,993,1029),(286,83,117,995,1030),(298,84,121,991,1026),(310,88,123.5,988,1023),(322,93,125.5,986,1020),(334,100,126,985,1015),(346,105,127.5,982,1009),(358,111,129.5,979,1003),(370,115,132,974,998),(382,115,133,971,995)],float)
def DEF(x):
    x=np.array(x,float);x[:,1]=Wi(x[:,1]);return x
def tronc(v,w,I,k):
    y=v[:,1];a=ss(392,362,y);b=ss(362,328,y);c=ss(326,282,y);w[:,I['Hips']]+=k*(1-a);w[:,I['Spine']]+=k*a*(1-b);w[:,I['Spine1']]+=k*a*b*(1-c);w[:,I['Spine2']]+=k*a*b*c
def poids(p,v,t,w,I):
    x,y,z=v.T;ax=np.abs(x);d=x>0
    def lr(b,k):w[:,I['Left'+b]]+=k*d;w[:,I['Right'+b]]+=k*(~d)
    if p=='tee':
        lx=np.interp(y,[176,200,220,236,250,268],[70,67,65,64,64.5,64]);bras=np.where(y>236,(ax>lx)&(y<275),ss(-13,13,ax-lx-1)).astype(float)
        ep=(1-bras)*ss(12,38,ax)*ss(238,194,y)*.65;co=.45*ss(172,140,y)*ss(52,40,ax)*(1-bras-ep);f=ss(262,300,y);lr('Arm',bras*(1-f));lr('ForeArm',bras*f);lr('Shoulder',ep);w[:,I['Neck']]+=co;tronc(v,w,I,1-bras-ep-co)
    elif p=='pantalon':
        c=ss(410,466,y)*(ss(-2,14,ax)*(1-ss(450,470,y))+ss(450,470,y));g=ss(560,610,y);f=ss(700,724,y)*(ax<78)*(y>696);tronc(v,w,I,1-c);lr('UpLeg',c*(1-g));lr('Leg',c*g*(1-.6*f));lr('Foot',c*g*.6*f)
    else:
        f=ss(700,734,y);o=ss(966,940,z)*ss(730,744,y);lr('Leg',1-f);lr('Foot',f*(1-o));lr('ToeBase',f*o)
def poids_cou(b,w,I):
    y=b[:,1];h=ss(134,110,y)*.6;c=ss(176,142,y);w[:,I['Head']]+=h;w[:,I['Neck']]+=(1-h)*c;w[:,I['Spine2']]+=(1-h)*(1-c)
def poids_cheveux(b,w,I):w[:,I['Head']]=1
