// Physical residual geometry authored in Blender from exact existing shape anchors.
// The original animated meshes, materials, UV textures, colours and gameplay references remain.
function geoKey(g){let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};q(g.attributes.position.count);q(g.index?.count||0);for(const n of g.attributes.position.array)q(n);if(g.index)for(const n of g.index.array)q(n);return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');}
function eligible(o){if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position)return null;
 let categories=[];for(let p=o;p;p=p.parent){const n=p.name||'';if(n.startsWith('Calepinage technique /'))categories.push('technical-floor');if(n==='Faisceaux électriques / serveurs')categories.push('power-loom');if(n.startsWith('Architecture / weathered'))categories.push('wall-finish');if(n==='Sol · raccord circulaire')categories.push('floor-raccord');if(n.startsWith('M06 objectif / ')&&/commande|disj/.test(n))categories.push('switches');if(n.includes('plaque physique')||n.startsWith('PINK WARS /')&&n.includes('hazard'))categories.push('signs');}
 const type=categories[0];if(!type||o.isInstancedMesh&&type!=='wall-finish')return null;const m=o.material;if(Array.isArray(m)||m?.map?.isCanvasTexture)return null;
 if(type==='signs'&&(m?.transparent||m?.isMeshBasicMaterial))return null;if(type==='switches'&&(m?.transparent||o.geometry.type==='RingGeometry'||o.geometry.type==='PlaneGeometry'||m?.isMeshBasicMaterial))return null;
 return type;}
export async function prepareM06Finish(T,root,{low}){
 let source=null;
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const tag=low?'compact':'full',base=new URL('./assets/m06/obj/',import.meta.url);
  const [gltf,resp]=await Promise.all([new GLTFLoader().loadAsync(new URL('n06-finish-'+tag+'.glb',base).href),fetch(new URL('n06-finish-'+tag+'.json',base))]);source=gltf.scene;if(!resp.ok)throw Error('Missing finish plan');const manifest=await resp.json();source.updateMatrixWorld(true);
  const lookup=new Map(),materials=new Set();
  for(const [key,record] of Object.entries(manifest.audit)){const node=source.getObjectByName('FINISH_'+key);if(!node?.isMesh)throw Error('Missing Blender finish '+key);const g=node.geometry;g.applyMatrix4(node.matrixWorld);const uv=g.attributes.uv;if(uv){for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));uv.needsUpdate=true;}g.computeBoundingBox();g.computeBoundingSphere();lookup.set(key,{g,record});materials.add(node.material);}
  let disposed=false;const report={ready:true,active:false,variant:tag,expected:manifest.expectedPlacements,unique:lookup.size,matched:0,unmatched:[],roles:{},sourceTriangles:0,blenderTriangles:0};
  function apply(){if(disposed||report.active)return false;const originals=[],candidates=[];root.traverse(o=>{const role=eligible(o);if(role)candidates.push({o,role,key:geoKey(o.geometry)});});
   for(const {o,role,key} of candidates){const p=lookup.get(key);if(!p){report.unmatched.push({role,key,name:o.name});continue;}const original=o.geometry;originals.push(original);o.geometry=p.g;o.userData.blenderFinish=true;o.userData.blenderGeometryKey=key;if(o.isInstancedMesh)o.computeBoundingSphere();report.matched++;report.roles[role]=(report.roles[role]||0)+1;report.sourceTriangles+=p.record.sourceTriangles*(o.count??1);report.blenderTriangles+=p.record.blenderTriangles*(o.count??1);}
   const live=new Set();root.traverse(o=>{if(o.geometry)live.add(o.geometry)});for(const g of new Set(originals))if(!live.has(g))g.dispose();
   report.active=report.matched>0;return report.active;
  }
  function dispose(){if(disposed)return;disposed=true;source.traverse(o=>o.geometry?.dispose());materials.forEach(m=>m.dispose());}
  return {report,apply,dispose};
 }catch(e){if(source)source.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});console.warn('N06 finitions Blender / repli',e.message);return null;}
}
