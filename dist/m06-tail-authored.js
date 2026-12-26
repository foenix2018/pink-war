// Physical residual geometry authored in Blender from exact existing shape anchors.
// The original animated meshes, materials, UV textures, colours and gameplay references remain.
function geoKey(g){let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};q(g.attributes.position.count);q(g.index?.count||0);for(const n of g.attributes.position.array)q(n);if(g.index)for(const n of g.index.array)q(n);return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');}
function eligible(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.userData?.blenderFinish||o.userData?.blenderExterior||o.userData?.blenderTail)return null;
 let ns=[];for(let p=o;p;p=p.parent){ns.push(p.name||'');if(!p.visible)return null;}
 const t=o.geometry.type,m=o.material,standard=!Array.isArray(m)&&m?.isMeshStandardMaterial;
 if(ns.includes('M06 train décoratif')&&standard&&['BoxGeometry','CylinderGeometry'].includes(t))return 'train';
 if(ns.includes('PosteDeMaintenance')){
   if(t==='BoxGeometry'&&Array.isArray(m)&&m.length===6&&m[4]?.map)return 'écran-boîtier';
   if(t==='CylinderGeometry'&&standard)return 'écran-support';
 }
 if(!ns.includes('M06 / Le Cœur d’Acier'))return null;
 if(standard&&t==='BufferGeometry'&&!m.transparent){
  if(ns.some(n=>n.startsWith('N-08 / station d’archive'))&&!ns.includes('ARCHIVE_BASE'))return 'archive-bezel';
  if(ns.some(n=>n==='FPS / m06 / finition des espaces')&&m.map?.isCanvasTexture)return 'plaque-fps';
 }

 if(standard&&t==='PlaneGeometry'&&!m.transparent){
  if(ns.includes('Authored functional service rooms'))return 'plaque-locaux';
  if(ns.some(n=>n.startsWith('Objectif physique / doc-')))return 'écran-document';
  if(ns.some(n=>n.includes('plaque physique')))return 'plaque-signalétique';
  if(o.parent?.name==='M06 / Le Cœur d’Acier'&&m.map?.isCanvasTexture)return 'plaque-signalétique';
 }
 return null;
}
export async function prepareM06Tail(T,root,{low}){
 let source=null;
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const tag=low?'compact':'full',base=new URL('./assets/m06/obj/',import.meta.url);
  const [gltf,resp]=await Promise.all([new GLTFLoader().loadAsync(new URL('n06-tail-'+tag+'.glb',base).href),fetch(new URL('n06-tail-'+tag+'.json',base))]);source=gltf.scene;if(!resp.ok)throw Error('Missing finish plan');const manifest=await resp.json();source.updateMatrixWorld(true);
  const lookup=new Map(),materials=new Set();
  for(const [key,record] of Object.entries(manifest.audit)){const node=source.getObjectByName('FINISH_'+key);if(!node?.isMesh)throw Error('Missing Blender finish '+key);const g=node.geometry;g.applyMatrix4(node.matrixWorld);const uv=g.attributes.uv;if(uv){for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));uv.needsUpdate=true;}g.computeBoundingBox();g.computeBoundingSphere();lookup.set(key,{g,record});materials.add(node.material);}
  let disposed=false;const report={ready:true,active:false,variant:tag,expected:manifest.expectedPlacements,unique:lookup.size,matched:0,unmatched:[],roles:{},sourceTriangles:0,blenderTriangles:0};
  function apply(){if(disposed||report.active)return false;const originals=[],candidates=[];root.traverse(o=>{const role=eligible(o);if(role)candidates.push({o,role,key:geoKey(o.geometry)});});
   for(const {o,role,key} of candidates){const p=lookup.get(key);if(!p){report.unmatched.push({role,key,name:o.name});continue;}const original=o.geometry;originals.push(original);o.geometry=p.g;if(role==='écran-boîtier'){const g=o.geometry,idx=g.index,attr=g.attributes.position;g.clearGroups();const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3();for(let i=0;i<(idx?.count||attr.count);i+=3){a.fromBufferAttribute(attr,idx?idx.getX(i):i);b.fromBufferAttribute(attr,idx?idx.getX(i+1):i+1);c.fromBufferAttribute(attr,idx?idx.getX(i+2):i+2);n.subVectors(b,a).cross(c.sub(a));const values=[Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)],axis=values.indexOf(Math.max(...values));const v=[n.x,n.y,n.z][axis];g.addGroup(i,3,axis*2+(v<0?1:0));}}o.userData.blenderTail=true;o.userData.blenderGeometryKey=key;if(o.isInstancedMesh)o.computeBoundingSphere();report.matched++;report.roles[role]=(report.roles[role]||0)+1;report.sourceTriangles+=p.record.sourceTriangles*(o.count??1);report.blenderTriangles+=p.record.blenderTriangles*(o.count??1);}
   const live=new Set();root.traverse(o=>{if(o.geometry)live.add(o.geometry)});for(const g of new Set(originals))if(!live.has(g))g.dispose();
   report.active=report.matched>0;return report.active;
  }
  function dispose(){if(disposed)return;disposed=true;source.traverse(o=>o.geometry?.dispose());materials.forEach(m=>m.dispose());}
  return {report,apply,dispose};
 }catch(e){if(source)source.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});console.warn('N06 finitions physiques finales Blender / repli',e.message);return null;}
}
