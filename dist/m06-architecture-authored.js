// Asset-driven N06 static structure. Blender authored profiles/surfaces; original PBR materials reused.
// Source plan is versioned and matched operation by operation, no half-loaded world or duplicate geometry.
function hash(s){let a=2166136261,b=0x9e3779b9;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=Math.imul(b^c,2246822519)>>>0;}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');}
const quantize=x=>Math.round(x*100000);
export async function prepareM06Architecture(T,root,M,{low}){
 let group=null,disposed=false,sources=[];
 const release=()=>{const geos=new Set();for(const n of sources)n.traverse(o=>{if(o.geometry)geos.add(o.geometry)});geos.forEach(g=>g.dispose());group?.removeFromParent();group=null;sources=[];};
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const tag=low?'compact':'full',base=new URL('./assets/m06/obj/',import.meta.url);
  const resp=await fetch(new URL('n06-structure-'+tag+'.json',base));if(!resp.ok)throw Error('Missing Blender plan '+resp.status);
  const manifest=await resp.json();if(manifest.version!==1||manifest.variant!==tag)throw Error('Incompatible plan');
  const urls=Object.entries(manifest.zones);const settled=await Promise.allSettled(urls.map(async ([name,z])=>({name,scene:(await new GLTFLoader().loadAsync(new URL(z.asset,base).href)).scene})));
  sources=settled.filter(x=>x.status==='fulfilled').map(x=>x.value.scene);
  if(sources.length!==urls.length)throw Error('Incomplete Blender zone set');
  group=new T.Group();group.name='M06 · architecture intégralement modélisée sous Blender';
  let meshes=0,triangles=0;
  for(const n of sources){
   n.traverse(o=>{if(!o.isMesh)return;const original=o.material,alias=original?.name?.replace(/^PW_M06_/,'');if(!alias||!M[alias])throw Error('Missing material '+alias);if(Array.isArray(original))throw Error('Invalid multi-material');
    // Blender -> glTF UV V is flipped. Restore the original world UV used by existing Three textures.
    const uv=o.geometry.attributes.uv;if(uv){const tile=alias==='ballast'?2.2/(M[alias].userData.tile||2.2):1;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*tile,(1-uv.getY(i))*tile);uv.needsUpdate=true;}
    o.material=M[alias];original.dispose();o.receiveShadow=true;o.castShadow=false;meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
   });group.add(n);
  }
  if(Math.abs(triangles-manifest.triangles)>4)throw Error('Geometry count mismatch '+triangles+'/'+manifest.triangles);
  const report={ready:true,active:false,variant:tag,meshes,triangles,counts:manifest.counts,zones:manifest.zones,expected:{},matched:{},unmatched:0,replayed:0};
  const aliases=new Map();for(const [k,v] of Object.entries(M))if(!aliases.has(v))aliases.set(v,k);
  let live=null,pending=[],accept=false;
  const begin=()=>{group.removeFromParent();live={};pending=[];report.matched={};report.expected={};report.unmatched=0;report.replayed=0;report.active=false;
   for(const kind of ['quad','piece','brace']){const values=Object.entries(manifest.keys[kind]);live[kind]=new Map(values);report.expected[kind]=values.reduce((n,[k,v])=>n+v,0);report.matched[kind]=0;}accept=true;};
  function intercept(kind,m,values,replay){if(!accept||disposed)return false;const key=aliases.get(m);if(!key)return false;const id=hash(kind+':'+key+':'+values.map(quantize).join(',')),left=live[kind].get(id)||0;if(left<=0)return false;if(left===1)live[kind].delete(id);else live[kind].set(id,left-1);
   pending.push(replay);report.matched[kind]++;return true;}
  function finish(){if(!accept||disposed)return false;accept=false;const missing=Object.values(live).reduce((n,map)=>n+[...map.values()].reduce((a,c)=>a+c,0),0);report.unmatched=missing;
   if(missing){for(const callback of pending)callback();report.replayed=pending.length;pending=[];console.warn('N06 structure Blender: plan différant, repli complet',missing);return false;}
   pending=[];root.add(group);report.active=true;return true;}
  return {report,begin,intercept,finish,dispose(){disposed=true;pending=[];release();}};
 }catch(e){release();console.warn('N06 architecture Blender / repli',e.message);return null;}
}
