// M02 / real-world CC0 props. Each model is fetched once, with a local-first
// path for vendoring, and instanced by primitive. Optional: never blocks boot.
export const M02_ASSETS=Object.freeze({
  pipes:{id:37801,triangles:1372},
  camera:{id:37835,triangles:780},
  meters:{id:37800,triangles:1500},
  crate:{id:23863,triangles:1280},
 graffiti:{id:37798,triangles:1296},
 condenser:{id:37842,triangles:2464}
});
const source=id=>'https://cdn.3dassets.dev/assets/'+id+'/v1/model.glb';
export function m02Mounts(low=false){
 const groups={pipes:[],camera:[],meters:[],graffiti:[],condenser:[]};
 for(let i=0;i<7;i++)for(const side of [-1,1]){
  if((i===2&&side===-1)||(i===3&&side===1))continue;
  if(low&&i!==0&&i!==1&&i!==4)continue;
  const idx=i+(side>0?4:0),w=18+(idx%3)*3;
  const x=side*(Math.max(23+(idx%2)*3,13.6+w/2)-w/2-.09);
  const z=65-i*22,yaw=-side*Math.PI/2;
  // Face the street, on the actual outer masonry piers; never in an entrance.
  if(i%2===0)groups.pipes.push({x,y:.08,z:z-7.94,yaw});
  if(i%2===0)groups.camera.push({x,y:3.03,z:z+7.94,yaw});
  if(i%2===1)groups.meters.push({x,y:.26,z:z+7.94,yaw});
  // The same masonry piers, opposite the street openings. Wall art is cosmetic;
  // condensers are above the player and outside door clearances. Compact mode
  // retains one of each. Condensers are unpowered (static) in this sector.
  if(side===1&&(i===0||(!low&&(i===2||i===4))))groups.graffiti.push({x,y:.7,z:z+7.94,yaw});
  if(side===-1&&(i===1||(!low&&(i===3||i===5))))groups.condenser.push({x,y:3.75,z:z-7.94,yaw});
 }
 return groups;
}
async function fetchGLB(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7000);
 try{
  const r=await fetch(url,{signal:controller.signal,cache:'force-cache'});
  if(!r.ok)throw Error('HTTP '+r.status);
  const b=await r.arrayBuffer();
  if(b.byteLength<20||b.byteLength>2*1024*1024||new DataView(b).getUint32(0,true)!==0x46546c67)throw Error('Invalid GLB');
  return b;
 }finally{clearTimeout(timer);}
}
// Keep the fallback draw calls batched while the optional model downloads.
function batchCrateFallback(T,root,crates){
 const meshes=crates.flatMap(p=>p.fallback),groups=new Map();
 if(!meshes.length||meshes.some(m=>!m.isMesh||m.parent!==root||Array.isArray(m.material)))return;
 const stage=new T.Group();stage.name='M02 / crate fallback';
 try{
  for(const m of meshes){
   const key=[m.geometry.uuid,m.material.uuid,m.castShadow,m.receiveShadow].join(':');
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(m);
  }
  for(const group of groups.values()){
   const m=group[0],batch=new T.InstancedMesh(m.geometry,m.material,group.length);
   batch.castShadow=m.castShadow;batch.receiveShadow=m.receiveShadow;
   group.forEach((mesh,i)=>{mesh.updateMatrix();batch.setMatrixAt(i,mesh.matrix);});
   batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();stage.add(batch);
  }
  root.add(stage);meshes.forEach(m=>m.removeFromParent());
  crates.forEach(p=>p.fallback=[stage]);
 }catch(error){stage.removeFromParent();console.warn('M02 fallback batching skipped',error);}
}
export function installM02Assets(T,root,{low=false,crates=[],catalog=M02_ASSETS,placements:customPlacements=null}={}){
 if(!customPlacements)batchCrateFallback(T,root,crates);
 const placements=customPlacements||{...m02Mounts(low),crate:crates};
 const stats={requested:Object.keys(catalog).filter(k=>placements[k]?.length).length,loaded:0,failed:0,instances:0,triangles:0,batches:0,replaced:0};
 const done=(async()=>{
  let loader;
  try{const {GLTFLoader}=await import('./vendor/addons/loaders/GLTFLoader.js');loader=new GLTFLoader();}
  catch(error){stats.failed=stats.requested;console.warn('M02 CC0 loader unavailable',error);return stats;}
  // At most two requests at once. Repeated models share all textures and geometry.
  const keys=Object.keys(catalog);
  async function load(key){
   const spec=catalog[key],places=placements[key]||[];
   if(!places.length)return;
   const staging=new T.Group();staging.name='M02 CC0 / '+key;
   try{
    let b;try{b=await fetchGLB('./assets/m02/3dassets/'+spec.id+'.glb');}catch{b=await fetchGLB(source(spec.id));} // CDN only if local file is unavailable.
    const gltf=await loader.parseAsync(b,'');
    if(!root.parent)return;
    const model=gltf.scene;model.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
    if(![size.x,size.y,size.z].every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid asset bounds');
    const normalization=new T.Matrix4();
    if(key==='crate'||spec.fit){
     // Fit explicit local dimensions while keeping the base on the support surface.
     const fit=spec.fit||[1.26,1.08,1.2];
     normalization.makeScale(fit[0]/size.x,fit[1]/size.y,fit[2]/size.z);
     normalization.multiply(new T.Matrix4().makeTranslation(-center.x,-bounds.min.y,-center.z));
    }
    const transforms=places.map(p=>new T.Matrix4().compose(
      new T.Vector3(p.x,p.y,p.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),p.yaw||0),new T.Vector3(1,1,1)).multiply(normalization));
    let batches=0,triangles=0;
    model.traverse(mesh=>{
     if(!mesh.isMesh||mesh.isSkinnedMesh||!mesh.geometry)return;
     const tri=(mesh.geometry.index?.count||mesh.geometry.attributes.position.count)/3;
     triangles+=tri*places.length;
     const batch=new T.InstancedMesh(mesh.geometry,mesh.material,places.length);
     batch.name='M02 CC0 / '+key+' / '+mesh.name;
     batch.castShadow=false;batch.receiveShadow=true;batch.userData.noWorldShadow=true;
     transforms.forEach((m,i)=>batch.setMatrixAt(i,m.clone().multiply(mesh.matrixWorld)));
     batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();staging.add(batch);batches++;
    });
    if(!batches||triangles>30000)throw Error('Asset exceeds budget or has no mesh');
    root.add(staging);
    // Only discard fallback after every primitive has been built successfully.
    for(const p of places)if(p.fallback?.length){for(const mesh of p.fallback)mesh.removeFromParent();stats.replaced++;}
    stats.loaded++;stats.instances+=places.length;stats.batches+=batches;stats.triangles+=triangles;
   }catch(error){staging.removeFromParent();stats.failed++;console.warn('M02 CC0 '+key+' fallback retained',error);}
  }
  for(let i=0;i<keys.length;i+=2)await Promise.all(keys.slice(i,i+2).map(load));
  return stats;
 })();
 return {stats,done};
}
