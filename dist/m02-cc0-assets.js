// M02 / real-world CC0 props. Each model is fetched once, with a local-first
// path for vendoring, and instanced by primitive. Optional: never blocks boot.
import {Assembly,matrix} from './geo.js';

export const M02_ASSETS=Object.freeze({
  pipes:{id:37801,triangles:1372},
  camera:{id:37835,triangles:780},
  meters:{id:37800,triangles:1500},
  crate:{id:23863,triangles:1280}
});
const source=id=>'https://cdn.3dassets.dev/assets/'+id+'/v1/model.glb';
export function m02Mounts(low=false){
 const groups={pipes:[],camera:[],meters:[]};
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
function buildFacadeHardware(T,root,placements,low){
 const metal=new T.MeshStandardMaterial({color:0x717b7e,roughness:.55,metalness:.64});
 const housing=new T.MeshStandardMaterial({color:0x3b4547,roughness:.76,metalness:.33});
 const glass=new T.MeshStandardMaterial({color:0x304758,roughness:.19,metalness:.54});
 const lamp=new T.MeshBasicMaterial({color:0x89c9a1,toneMapped:false});
 const materials=[metal,housing,glass,lamp];
 const meshGeometry=new T.CylinderGeometry(1,1,1,low?8:14);
 for(const [kind,sites] of Object.entries(placements)){
  if(!sites.length)continue;
  const batch=new Assembly(),group=new T.Group();group.name='M02 / équipement de façade / '+kind;
  for(const site of sites){
   const transform=matrix([site.x,site.y,site.z],[0,site.yaw||0,0]);
   const place=(geo,mat,position,rotation,scale)=>batch.add(geo,mat,transform.clone().multiply(matrix(position,rotation,scale)),false);
   const box=(mat,w,h,d,x,y,z)=>{const geo=new T.BoxGeometry(w,h,d);place(geo,mat,[x,y,z]);geo.dispose();};
   const drum=(mat,r,h,x,y,z,rx=0)=>place(meshGeometry,mat,[x,y,z],[rx,0,0],[r,h,r]);
   if(kind==='pipes'){
    for(const x of [-.105,.105]){
     drum(metal,.042,1.64,x,.82,.12);
     for(const y of [.18,1.31]){
      box(housing,.15,.12,.12,x,y,.05);
      drum(metal,.062,.076,x,y,.12);
     }
    }
    box(housing,.37,.17,.12,0,.60,.05);
    drum(metal,.056,.31,0,.60,.27,Math.PI/2);
    drum(housing,.108,.032,0,.60,.43,Math.PI/2);
    for(const x of [-.065,.065])box(metal,.029,.146,.023,x,.60,.45);
   }else if(kind==='camera'){
    box(housing,.16,.20,.055,0,.1,.031);
    box(metal,.09,.07,.25,0,.08,.15);
    drum(metal,.057,.14,0,.16,.25);
    box(housing,.192,.145,.28,0,.23,.29);
    box(metal,.216,.043,.31,0,.31,.31);
    drum(metal,.064,.040,0,.23,.451,Math.PI/2);
    drum(glass,.048,.017,0,.23,.479,Math.PI/2);
    box(lamp,.022,.024,.011,.073,.18,.436);
   }else if(kind==='meters'){
    box(metal,.36,.55,.16,0,.46,.10);
    box(housing,.325,.49,.06,0,.46,.201);
    box(glass,.21,.11,.016,-.026,.55,.234);
    box(lamp,.025,.025,.012,.11,.57,.235);
    box(metal,.03,.12,.041,.16,.35,.234);
    for(const x of [-.087,.087])drum(housing,.022,.32,x,.04,.14);
    for(const x of [-.14,.14])for(const y of [.25,.67])drum(metal,.015,.018,x,y,.235,Math.PI/2);
   }
  }
  const meshes=batch.build(group,{userData:{visualOnly:true,noWorldShadow:true}});
  for(const part of batch.items)part.geometry.dispose();
  root.add(group);
  sites.forEach(site=>{site.fallback=[group];});
  group.userData.release=()=>meshes.forEach(mesh=>mesh.geometry.dispose());
 }
 meshGeometry.dispose();
 root.addEventListener('removed',()=>materials.forEach(material=>material.dispose()));
}
export function installM02Assets(T,root,{low=false,crates=[],catalog=M02_ASSETS,placements:customPlacements=null}={}){
 const mounts=customPlacements?null:m02Mounts(low);
 if(mounts){batchCrateFallback(T,root,crates);buildFacadeHardware(T,root,mounts,low);}
 const placements=customPlacements||{...mounts,crate:crates};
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
    let b;try{b=await fetchGLB('./assets/m02/3dassets/'+spec.id+'.glb');}catch{b=await fetchGLB(source(spec.id));}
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
    for(const p of places)if(p.fallback?.length){for(const mesh of p.fallback){if(!mesh.parent)continue;mesh.removeFromParent();mesh.userData.release?.();}stats.replaced++;}
    stats.loaded++;stats.instances+=places.length;stats.batches+=batches;stats.triangles+=triangles;
   }catch(error){staging.removeFromParent();stats.failed++;console.warn('M02 CC0 '+key+' fallback retained',error);}
  }
  for(let i=0;i<keys.length;i+=2)await Promise.all(keys.slice(i,i+2).map(load));
  return stats;
 })();
 return {stats,done};
}
