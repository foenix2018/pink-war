# scène du moteur → src/meta.json + src/<i>.npz + src/t<k>.png
import json,base64,urllib.request,numpy as np
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def ev(js): 
    r=op.open('http://localhost:4190/eval',js.encode()).read().decode()
    if r.startswith('ERR'): raise SystemExit(r)
    return json.loads(r)
ev("""(()=>{window.E=[];window.X=[];S.updateMatrixWorld(true);S.traverse(o=>{if(o.isMesh)E.push(o)});
window.tx=t=>{if(!t||!t.image)return -1;let i=X.indexOf(t);if(i<0){i=X.length;X.push(t);}return i;};return E.length})()""")
meta=ev("""E.map((o,i)=>{const m=Array.isArray(o.material)?o.material[0]:o.material,g=o.geometry,anc=[];for(let p=o;p;p=p.parent)anc.push(p.name||p.type);
return {i,name:o.name,anc,visible:o.visible,multi:Array.isArray(o.material),inst:o.count||0,mat:{id:m.uuid,name:m.name,type:m.type,c:m.color?.toArray(),r:m.roughness,m:m.metalness,t:m.transparent,o:m.opacity,side:m.side,at:m.alphaTest,e:m.emissive?.toArray(),ei:m.emissiveIntensity,blend:m.blending,map:tx(m.map),alpha:tx(m.alphaMap),nm:tx(m.normalMap),tm:m.toneMapped,dw:m.depthWrite},
n:g.attributes.position.count,idx:!!g.index,cast:o.castShadow,ro:o.renderOrder,mx:o.matrixWorld.elements.slice(),rep:m.map?[...m.map.repeat.toArray(),...m.map.offset.toArray()]:null}})""")
nt=ev("X.length")
for k in range(nt):
    d=ev("(()=>{const im=X[%d].image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');if(im.data){const D=x.createImageData(im.width,im.height);D.data.set(im.data);x.putImageData(D,0,0)}else x.drawImage(im,0,0);return c.toDataURL('image/png')})()"%k)
    open(f'src/t{k}.png','wb').write(base64.b64decode(d.split(',')[1]))
tot=0
for q in meta:
    a=ev("""(()=>{const o=E[%d],g=o.geometry,b=a=>{if(!a)return null;const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let k=0;k<a.itemSize;k++)f[i*a.itemSize+k]=a.getComponent(i,k);const u=new Uint8Array(f.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
    const ix=g.index?b({count:g.index.count,itemSize:1,getComponent:i=>g.index.getX(i)}):null;let im=null;if(o.isInstancedMesh)im=b({count:o.count,itemSize:16,getComponent:(i,k)=>o.instanceMatrix.array[i*16+k]});
    return {p:b(g.attributes.position),n:b(g.attributes.normal),u:b(g.attributes.uv),ix,im}})()"""%q['i'])
    f=lambda s,k:np.frombuffer(base64.b64decode(s),'f4').reshape(-1,k) if s else np.zeros((0,k),'f4')
    P,N,U,I=f(a['p'],3),f(a['n'],3),f(a['u'],2),f(a['ix'],1)[:,0].astype(int)
    if not len(I): I=np.arange(len(P))
    Ms=f(a['im'],16) if a['im'] else np.eye(4,dtype='f4').reshape(1,16);W=np.array(q['mx']).reshape(4,4).T;p=[];n=[];ii=[]
    for j,m in enumerate(Ms):
        M=W@m.reshape(4,4).T;p.append(P@M[:3,:3].T+M[:3,3]);n.append(N@np.linalg.inv(M[:3,:3]));ii.append(I+j*len(P))
    P=np.concatenate(p);N=np.concatenate(n);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);U=np.tile(U,(len(Ms),1)) if len(U) else np.zeros((len(P),2),'f4')
    I=np.concatenate(ii).reshape(-1,3);tot+=len(I);q['tri']=len(I);q['box']=[P.min(0).round(2).tolist(),P.max(0).round(2).tolist()];np.savez(f"src/{q['i']}.npz",p=P.astype('f4'),n=N.astype('f4'),u=U,i=I.astype('i4'))
json.dump(meta,open('src/meta.json','w'))
print(len(meta),'maillages',tot,'triangles',nt,'textures')
for q in meta:
    if q['mat']['type']!='MeshStandardMaterial' or q['mat']['map']>=0 or q['multi'] or q['mat']['t']: print(q['i'],q['name'],q['anc'][1:3],q['mat']['type'][4:-8],'map',q['mat']['map'],'t',q['mat']['t'],q['mat']['o'],'bl',q['mat']['blend'],q['tri'],q['box'],q['visible'],[round(x,2) for x in (q['mat']['c'] or [])])
