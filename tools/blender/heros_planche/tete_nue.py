# tête sans corps (casque retiré, épilogue) extraite du GLB civil : python tete_nue.py civil.glb sortie.glb coupe_m
import sys,json,os,numpy as np,cv2
sys.path.insert(0,'.');from glb import Glb,CT,N as NC
src,out,coupe=sys.argv[1],sys.argv[2],float(sys.argv[3]);g=Glb(src);j=g.j
def lit(i):
    a=j['accessors'][i];d=g.lit(i) if 'bufferView' in a else np.zeros((a['count'],NC[a['type']]),'f');sp=a.get('sparse')
    if sp:
        v=j['bufferViews'][sp['indices']['bufferView']];k=np.frombuffer(g.b,CT[sp['indices']['componentType']],sp['count'],v['byteOffset']);v=j['bufferViews'][sp['values']['bufferView']];d[k]=np.frombuffer(g.b,np.float32,sp['count']*3,v['byteOffset']).reshape(-1,3)
    return d
sk=j['skins'][0];h=[j['nodes'][i]['name'] for i in sk['joints']].index('Head');ibm=lit(sk['inverseBindMatrices'])[h].reshape(4,4).T;O=np.linalg.inv(ibm)[:3,3];print('os tête',O.round(3))
VOIX=['jawOpen','mouthPucker','mouthStretch','mouthSmile','eyeBlinkLeft','eyeBlinkRight','eyeWideLeft','eyeWideRight','browDownLeft','browDownRight','browInnerUp'];tn=j['meshes'][0]['extras']['targetNames']
L=[]
for m in j['meshes']:
    for p in m['primitives']:
        n=j['materials'][p['material']]['name']
        if n not in('Skin','Hair','Eyes','Eyelashes','Teeth','Tongue','Mouth'):continue
        v=lit(p['attributes']['POSITION']);t=lit(p['indices']).reshape(-1,3).astype(int);k=((v[t][:,:,1].min(1)>O[1]-coupe)&(np.abs(v[t][:,:,0]).max(1)<.2)) if n=='Skin' else np.ones(len(t),bool)
        u,i=np.unique(t[k],return_inverse=True)
        if n=='Skin' and len(sys.argv)>4:   # bas du cou resserré : il reste sous le col des tenues (argv[4] = retrait)
            y_=O[1]-v[:,1];bas=np.clip((y_-.045)/.05,0,1);bas=bas*bas*(3-2*bas)*float(sys.argv[4])*(np.abs(v[:,0])<.09);q_=(y_>.05)&(y_<.11);cz=(v[q_,2].min()+v[q_,2].max())/2+.012;v=v.copy();v[:,0]*=1-bas*.6;v[:,2]+=(cz-v[:,2])*bas
        L.append((p['material'],n,v[u]-O,lit(p['attributes']['NORMAL'])[u],lit(p['attributes']['TEXCOORD_0'])[u],i.reshape(-1,3),[lit(p['targets'][tn.index(c)]['POSITION'])[u] for c in VOIX] if p.get('targets') else None))
im=[(i['name'],bytes(g.b[j['bufferViews'][i['bufferView']]['byteOffset']:][:j['bufferViews'][i['bufferView']]['byteLength']])) for i in j['images']];mats=[json.loads(json.dumps(j['materials'][l[0]])) for l in L]
j['accessors']=[];j['bufferViews']=[];g.b=bytearray();j.pop('skins');j.pop('animations');j['images']=[];T0=j['textures'];j['textures']=[];re={}
def tex(t):
    i=T0[t['index']]['source']
    if i not in re:
        a=cv2.imdecode(np.frombuffer(im[i][1],np.uint8),1);c=1024 if a.shape[0]>=1024 and 'relief' not in im[i][0] else min(a.shape[0],1024);a=cv2.resize(a,(c,c),interpolation=cv2.INTER_AREA);d=cv2.imencode('.jpg',a,[1,90])[1].tobytes()
        while len(g.b)%4:g.b.append(0)
        j['bufferViews'].append({'buffer':0,'byteOffset':len(g.b),'byteLength':len(d)});g.b+=d;j['images'].append({'name':im[i][0],'mimeType':'image/jpeg','bufferView':len(j['bufferViews'])-1});j['textures'].append({'sampler':0,'source':len(j['images'])-1});re[i]=len(j['textures'])-1
    return {'index':re[i]}
for m in mats:
    p=m['pbrMetallicRoughness']
    for q,k in((p,'baseColorTexture'),(p,'metallicRoughnessTexture'),(m,'normalTexture'),(m,'emissiveTexture')):
        if k in q:q[k]=tex(q[k])
j['materials']=mats;cre=[]
def creuse(d):
    d=d.astype('f');k=np.where(np.abs(d).max(1)>2e-5)[0];k=k if len(k) else np.array([0]);a={'componentType':5126,'count':len(d),'type':'VEC3','min':np.minimum(d.min(0),0).tolist(),'max':np.maximum(d.max(0),0).tolist()}
    g.ajoute(k[:,None],'SCALAR',5123);g.ajoute(d[k],'VEC3',5126);v1=j['accessors'].pop()['bufferView'];v0=j['accessors'].pop()['bufferView'];a['sparse']={'count':len(k),'indices':{'bufferView':v0,'componentType':5123},'values':{'bufferView':v1}};cre.append(a['sparse']);j['accessors'].append(a);return len(j['accessors'])-1
P=[[],[]]
for q,(mi,n,v,no,uv,t,M) in enumerate(L):
    p={'attributes':{'POSITION':g.ajoute(v,'VEC3',5126,34962,mm=True),'NORMAL':g.ajoute(no,'VEC3',5126,34962),'TEXCOORD_0':g.ajoute(uv,'VEC2',5126,34962)},'indices':g.ajoute(t.reshape(-1,1),'SCALAR',5123,34963),'material':q}
    if M:p['targets']=[{'POSITION':creuse(d)} for d in M]
    P[0 if M else 1].append(p)
j['meshes']=[{'name':'visage','primitives':P[0],'extras':{'targetNames':VOIX},'weights':[0]*len(VOIX)},{'name':'cheveux','primitives':P[1]}];j['nodes']=[{'name':'visage','mesh':0},{'name':'cheveux','mesh':1}];j['scenes']=[{'nodes':[0,1]}];j['scene']=0
# compactage : les vues creuses ne sont pas connues de Glb.ecrit -> écriture directe
import struct
while len(g.b)%4:g.b.append(0)
j['buffers']=[{'byteLength':len(g.b)}];J=json.dumps(j,ensure_ascii=False,separators=(',',':')).encode();J+=b' '*(-len(J)%4);open(out,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(J)+8+len(g.b))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(g.b),b'BIN\0')+g.b)
print({l[1]:len(l[5]) for l in L},'triangles',sum(len(l[5]) for l in L),round(os.path.getsize(out)/1e6,2),'Mo')
