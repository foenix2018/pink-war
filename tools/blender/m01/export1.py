# export1.py : tout le niveau 1 affiché → src/<i>.npz + src/meta.json (nom de matière, chemin, boîte)
import json,urllib.request,base64,numpy as np,os
os.makedirs('src',exist_ok=True)
def ev(js): return json.loads(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(urllib.request.Request('http://localhost:4191/eval',js.encode()),timeout=300).read())
L=ev(open('liste1.js').read());mats=ev('''window.__L.map(o=>{const a=[];let q=o;while(q){a.push(q.name||q.type);q=q.parent;}return {anc:a,ro:o.renderOrder,cast:o.castShadow,ms:(Array.isArray(o.material)?o.material:[o.material]).map(m=>({n:m.name||m.type,t:m.type,c:m.color?.toArray(),r:m.roughness,m:m.metalness,e:m.emissive?.toArray(),ei:m.emissiveIntensity,tr:m.transparent,o:m.opacity,s:m.side,vc:m.vertexColors,map:m.map?.uuid,rep:m.map?[...m.map.repeat.toArray(),...m.map.offset.toArray()]:null,at:m.alphaTest,emap:m.emissiveMap?.uuid,am:m.alphaMap?.uuid}))};})''')
X=open('export1.js').read();D=lambda s,t:None if s is None else np.frombuffer(base64.b64decode(s),t);meta=[]
for k,(l,x) in enumerate(zip(L,mats)):
    r=ev(X.replace('IDX',str(l[0])));p=D(r['p'],'f4').reshape(-1,3);i=D(r['i'],'u4').reshape(-1,3);a=dict(p=p,n=D(r['n'],'f4').reshape(-1,3),i=i,g=np.array(r['g'],'i4').reshape(-1,3))
    if r['u']: a['u']=D(r['u'],'f4').reshape(-1,2)
    if r['c']: a['c']=D(r['c'],'f4').reshape(-1,3)
    np.savez(f'src/{k}.npz',**a);meta.append(dict(i=k,top=l[1],chemin=l[2],vis=l[7],box=[p.min(0).tolist(),p.max(0).tolist()] if len(p) else None,tri=len(i),**x))
json.dump(meta,open('src/meta.json','w'),ensure_ascii=False)
print(len(meta),sum(m['tri'] for m in meta))
