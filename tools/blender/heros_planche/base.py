# tête d'origine (v5/v10) extraite du GLB : peau, yeux, cils, dents, langue + morphs -> base-<h>.npz
import sys,numpy as np;sys.path.insert(0,'.');from glb import Glb
from glb import CT,N as NC
def lit(g,i):
    a=g.j['accessors'][i];sp=a.get('sparse')
    d=g.lit(i) if 'bufferView' in a else np.zeros((a['count'],NC[a['type']]),CT[a['componentType']])
    if sp:
        def rd(s,ct,n):
            v=g.j['bufferViews'][s['bufferView']];return np.frombuffer(g.b,CT[ct],sp['count']*n,v.get('byteOffset',0)+s.get('byteOffset',0)).reshape(-1,n)
        d=d.copy();d[rd(sp['indices'],sp['indices']['componentType'],1)[:,0]]=rd(sp['values'],a['componentType'],NC[a['type']])
    return d
def go(f,out,mats):
    g=Glb('../../../dist/assets/heroes/'+f+'.glb');j=g.j;P=j['meshes'][0]['primitives'];O={}
    names=j['meshes'][0].get('extras',{}).get('targetNames');O['noms']=np.array(names)
    A={k:g.lit(P[0]['attributes'][k]) for k in('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0')};J=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']];O['os']=np.array(J)
    T=[lit(g,t['POSITION']) for t in P[0]['targets']]
    for p in P:
        n=j['materials'][p['material']]['name']
        if n not in mats:continue
        t=g.lit(p['indices']).reshape(-1,3);u,i=np.unique(t,return_inverse=True)
        O[n+'|t']=i.reshape(-1,3);O[n+'|v']=A['POSITION'][u];O[n+'|n']=A['NORMAL'][u];O[n+'|uv']=A['TEXCOORD_0'][u];O[n+'|j']=A['JOINTS_0'][u];O[n+'|w']=A['WEIGHTS_0'][u];O[n+'|m']=np.stack([x[u] for x in T])
        v=A['POSITION'][u];print(f,n,len(u),len(t),v.min(0).round(3),v.max(0).round(3),'uv',A['TEXCOORD_0'][u].min(0).round(2),A['TEXCOORD_0'][u].max(0).round(2))
    np.savez(out,**O);return O
nom=sys.argv[1] if len(sys.argv)>1 else 'ghju';O=go({'ghju':'ghju-civil-v5','lylu':'lylu-civil-v10'}[nom],'base-%s.npz'%nom,('Skin','Eyes','Eyelashes','Teeth','Tongue','Mouth','Skin details'));print(list(O['noms']))
v,t=O['Skin|v'],O['Skin|t'];k,inv=np.unique(v.round(5),axis=0,return_inverse=True);T=inv[t]
par=np.arange(len(k))
def f(a):
    while par[a]!=a:par[a]=par[par[a]];a=par[a]
    return a
for q in T:
    a=f(q[0]);par[f(q[1])]=a;par[f(q[2])]=a
g=np.array([f(i) for i in range(len(k))])
for i in np.unique(g):
    m=g==i;fm=g[T[:,0]]==i;print('îlot',m.sum(),fm.sum(),k[m].min(0).round(3),k[m].max(0).round(3))
