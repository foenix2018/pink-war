from monter import *
import io,json
from PIL import Image
from PIL import ImageFile
D='/home/user/pink-war/dist/assets/tenues/';os.makedirs(D,exist_ok=True);os.makedirs(D+'lite',exist_ok=True)
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);sr=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055)
BASE={}
def neutre(C,zone,cible):
    """tissu civil ramené à un gris clair : sa couleur devient une teinte réglable, plis et coutures gardés"""
    L=lin(C/255.);m=np.median(L[zone&(C.max(2)>24)],0);N=L/m*cible;g=N.mean(2,keepdims=True);N=g+(N-g)*.35;N=np.where(N>.62,.62+(1-np.exp(-(N-.62)/.3))*.3,N);o=np.where(zone[...,None],N,L);return sr(o.clip(0,1))*255,m
def sauve(n,I,q):
    im=Image.fromarray(I[:,:,::-1].clip(0,255).astype('u1'));im.save(D+n+'.webp',quality=q,method=6);im.resize((im.width//2,im.height//2),Image.LANCZOS).save(D+'lite/'+n+'.webp',quality=q,method=6)
pc=pickle.load(open('pieces.pkl','rb'))
def couvert(n,mask):
    """texels occupés par les pièces de ce masque"""
    A,F,_=pc[n];c=np.zeros((1024,1024),'u1')
    for f in F:
        if (A[f,8].mean()>.5)==mask:cv2.fillPoly(c,[np.round(A[f,6:8]*[1024,1024]).astype(int)],1)
    return cv2.dilate(c,np.ones((9,9),'u1'))>0
for n,f,g in(('uniforme',.36,1),('blouse',.34,.8),('sweat',.3,1),('tee',.3,1),('bas-service',.36,1),('bas-civil',.34,1)):
    C=cv2.imread(f'at-{n}.png').astype('f4');R=relief(C,f,g)
    if n=='sweat':
        pl=couvert('sweat',True)&~couvert('sweat',False);C,BASE[n]=neutre(C,~pl,.36)
    if n=='tee':C,BASE[n]=neutre(C,np.ones((1024,1024),bool),.5)
    if n=='bas-civil':
        z=np.ones((1024,1024),bool);z[684:912,24:366]=0;C,BASE[n]=neutre(C,z,.36)
    sauve(n,C,88);sauve(n+'-n',R,90);cv2.imwrite(f'{OUT}/{n}.png',C);cv2.imwrite(f'{OUT}/{n}-n.png',R)
# teint : peau du visage et du cou de chaque corps, comparée à la peau des mains
import struct
ref={};T_={}
for sx in'mf':
    P=cv2.imread(f'{OUT}/peau-{sx}.png').astype('f4');P_=P;sauve('peau-'+('h' if sx=='m' else 'f'),P_,90);k=P.sum(2)>90;ref[sx]=np.median(lin(P[k]/255.),0)[::-1]
H='/home/user/pink-war/dist/assets/humans/'
for c in('civ_m01','civ_m05','civ_m09','civ_work','civ_f01','civ_f03','civ_f07','civ_med'):
    b=open(H+c+'.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def ac(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);k={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']];t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']];return np.frombuffer(B,t,a['count']*k,o).reshape(-1,k)
    p=next(p for m in j['meshes'] for p in m['primitives'] if j['materials'][p['material']]['name'].endswith('_head'));V=ac(p['attributes']['POSITION']);U=ac(p['attributes']['TEXCOORD_0']).astype(float);im=j['images'][j['textures'][j['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=j['bufferViews'][im['bufferView']];o=v.get('byteOffset',0)
    X=np.array(Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB')).astype(float)/255;y=V[:,1];top=y.max();k=(y<top-.19)&(V[:,2]>np.median(V[:,2]));q=U[k]%1;S=lin(X[(q[:,1]*(X.shape[0]-1)).astype(int),(q[:,0]*(X.shape[1]-1)).astype(int)]);S=S[(S[:,0]>S[:,2]*1.15)&(S.mean(1)>.03)];s='m' if c in('civ_m01','civ_m05','civ_m09','civ_work') else 'f'
    T_[c]=np.median(S,0)/ref[s];print(c,len(S),np.median(S,0).round(3),T_[c].round(2))
json.dump(dict(teint={k:v.round(3).tolist() for k,v in T_.items()},base={k:v[::-1].round(4).tolist() for k,v in BASE.items()}),open('teintes.json','w'));print(open('teintes.json').read())
