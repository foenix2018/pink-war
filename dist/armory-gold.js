// Approved fictional Pink Wars concept sheets. Blender visual assets only.
// Single shared asset cache; legacy combat logic, input and HUD state are unchanged.
import * as T from './vendor/three.webgpu.min.js';
const ids=Object.freeze(['vx9','nexus-v9','ares-x9','thorn','nova','eclipse-01','m12','vx9-duo','vortex-ar7','voltis-iem','silex-40']);
export const ARMORY_GOLD_IDS=ids;
const manifest=new Map(),assets=new Map(),limit=3,queue=[];
let pending=0;
function slot(task){
 return new Promise((resolve,reject)=>{queue.push({task,resolve,reject});pump();});
}
function pump(){
 while(pending<limit&&queue.length){const job=queue.shift();pending++;
  Promise.resolve().then(job.task).then(job.resolve,job.reject).finally(()=>{pending--;pump();});
 }
}
const base=new URL('./assets/armory-gold/',import.meta.url),revision='gold-optics-20261228';
const assetURL=name=>new URL(name+'?v='+revision,base);
export function armoryArt(index){return Number.isInteger(index)&&ids[index]?assetURL(ids[index]+'.webp').href:'';}
function manifestEntry(id){
 if(!manifest.has(id))manifest.set(id,fetch(assetURL(id+'.json')).then(r=>{if(!r.ok)throw Error('Planche '+id+' : '+r.status);return r.json();}));
 return manifest.get(id);
}
function prototype(index,{gallery=false,accent='pink'}={}){
 const id=index===5?(gallery?(accent==='blue'?'eclipse-01-blue':'eclipse-01'):(accent==='blue'?'eclipse-01-hilt-blue':'eclipse-01-hilt')):!gallery&&[4,6,8,9].includes(index)?ids[index]+'-runtime':ids[index];if(!id)throw Error('Index armurerie invalide');
 if(!assets.has(id))assets.set(id,slot(async()=>{
  const [{GLTFLoader},meta]=await Promise.all([import('./vendor/addons/loaders/GLTFLoader.js'),manifestEntry(id)]);
  const gltf=await new GLTFLoader().loadAsync(assetURL(id+'.glb').href);
  const scene=gltf.scene;scene.updateMatrixWorld(true);
  if(!meta?.anchors?.grip||!meta?.anchors?.muzzle)throw Error('Repères de planche absents : '+id);
  if(!scene.children.length)throw Error('Modèle Blender vide : '+id);
  return {scene,meta};
 }));
 return assets.get(id);
}
export function armoryFrame(meta,frame,scene){
 const melee=!!frame.melee,grip=new T.Vector3().fromArray(meta.anchors.grip),tip=new T.Vector3().fromArray(meta.anchors.muzzle);
 const rotation=new T.Quaternion().setFromAxisAngle(melee?new T.Vector3(0,0,1):new T.Vector3(0,1,0),Math.PI/2);
 // Scale once in the established in-game visual frame. Use the approved exterior
 // proportions instead of stretching multiple axes. Never edit weapon statistics.
 const bounds=new T.Box3().setFromObject(scene),length=bounds.max.x-bounds.min.x;
 let scale=(melee?frame.muzzle[1]/Math.max(.0001,tip.x-grip.x):frame.length/Math.max(.0001,length));
 if(!Number.isFinite(scale)||scale<=0)throw Error('Échelle modèle invalide');
 const local=p=>new T.Vector3().fromArray(p).sub(grip).multiplyScalar(scale).applyQuaternion(rotation);
 const position=grip.clone().multiplyScalar(-scale).applyQuaternion(rotation);
 if(melee){const transformed=local(meta.anchors.muzzle);position.y+=frame.muzzle[1]-transformed.y;position.x-=transformed.x;position.z-=transformed.z;}
 const anchor=p=>new T.Vector3().fromArray(p).multiplyScalar(scale).applyQuaternion(rotation).add(position);
 const muzzle=anchor(meta.anchors.muzzle).toArray(),optic=meta.anchors.optic?anchor(meta.anchors.optic):null;
 const aperture=Number(meta.optic_aperture_radius);
 const sight=optic?{y:optic.y,z:optic.z,...(Number.isFinite(aperture)&&aperture>0?{radius:aperture*scale}:{})}:null;
 return {rotation,position,scale,muzzle,optic:sight,anchor};
}
const runtimeVisuals=new WeakMap(),runtimeModels=new WeakMap();
const normName=n=>n.toLowerCase().replace(/[_-]/g,' ');
let vortexAtlas=null;
function batchVortex(visual,clone){
 // The Blender asset provides 72 exact authored LED surfaces. Batch their
 // original positions and UVs into one draw, retaining per-cell visual state.
 const nodes=[];clone.traverse(o=>{const m=normName(o.name).match(/^vortex cell (left|right) (\d+)$/);if(m)nodes.push({root:o,index:+m[2]});});
 if(nodes.length!==72)return null;
 visual.updateMatrixWorld(true);
 const inv=visual.matrixWorld.clone().invert(),positions=[],uv=[],colors=[],indices=[],ranges=Array.from({length:36},()=>[]);
 const representatives=Array(36).fill(null),matrix=new T.Matrix4(),v=new T.Vector3(),tile=96,cols=6,edge=2;
 for(const n of nodes)n.root.traverse(o=>{if(o.isMesh&&o.geometry.attributes.uv)representatives[n.index]??=o.material.map?.image;});
 if(!vortexAtlas&&representatives.every(Boolean)){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=cols*tile;const ctx=canvas.getContext('2d');
  for(let i=0;i<36;i++){const x=i%cols*tile+edge,y=Math.floor(i/cols)*tile+edge;ctx.drawImage(representatives[i],x,y,tile-2*edge,tile-2*edge);}
  const map=new T.CanvasTexture(canvas);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
  vortexAtlas=new T.MeshBasicMaterial({map,vertexColors:true,toneMapped:false,side:T.DoubleSide});
 }
 if(!vortexAtlas)return null;
 for(const n of nodes){
  n.root.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.uv)return;
   const g=o.geometry,p=g.attributes.position,q=g.attributes.uv,start=positions.length/3;
   matrix.multiplyMatrices(inv,o.matrixWorld);
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(matrix);positions.push(v.x,v.y,v.z);
    const x=(n.index%cols*tile+edge+q.getX(i)*(tile-2*edge))/(cols*tile),y=(Math.floor(n.index/cols)*tile+edge+q.getY(i)*(tile-2*edge))/(cols*tile);
    uv.push(x,y);colors.push(1,1,1);
   }
   for(let i=0;i<(g.index?.count||p.count);i++)indices.push(start+(g.index?g.index.getX(i):i));
   ranges[n.index].push([start,p.count]);
  });
 }
 if(!positions.length)return null;
 for(const n of nodes)n.root.removeFromParent();
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
 geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const mesh=new T.Mesh(geometry,vortexAtlas);mesh.name='VORTEX Gold / 72 cellules, un lot';visual.add(mesh);
 let last=36;return {mesh,update(count){if(count===last)return;last=count;const a=geometry.attributes.color;
  for(let j=0;j<36;j++){const c=j<count?1:.035;for(const [start,n] of ranges[j])for(let i=start;i<start+n;i++)a.setXYZ(i,c,c,c);}
  a.needsUpdate=true;mesh.userData.cells=count;
 }};
}
function initRuntime(visual,clone,fit,index,options){
 if(options.gallery)return;
 const data={};runtimeVisuals.set(visual,data);
 if(index===8){
  data.vortex=batchVortex(visual,clone);
  if(!data.vortex){const list=[];clone.traverse(o=>{const m=normName(o.name).match(/^vortex cell (left|right) (\d+)$/);if(m)list.push([o,+m[2]]);});data.vortex={update:n=>{for(const [o,k] of list)o.visible=k<n;}};}
 }
 if(index===6){let pump;clone.traverse(o=>{if(normName(o.name)==='m12 pump')pump=o;});if(pump)data.pump={node:pump,base:pump.position.clone(),scale:fit.scale};}
 if(index===9){const mats=new Set();clone.traverse(o=>{if(o.isMesh){const list=[].concat(o.material||[]);for(let i=0;i<list.length;i++)if(/voltis coil light/i.test(list[i]?.name)){list[i]=list[i].clone();mats.add(list[i]);}o.material=Array.isArray(o.material)?list:list[0];}});data.coil=[...mats].map(m=>({material:m,base:m.emissiveIntensity||1}));}
}
export function updateGoldVisual(model,{ammo=0,capacity=36,pumpOffset=0,pulse=0}={}){
 const data=runtimeModels.get(model);if(!data)return;
 const filled=Math.max(0,Math.min(36,Math.ceil(36*ammo/Math.max(1,capacity))));
 data.vortex?.update(filled);
 if(data.pump){const {node,base,scale}=data.pump;node.position.copy(base);node.position.x-=pumpOffset/scale;}
 for(const {material,base} of data.coil||[])material.emissiveIntensity=base*(1+Math.min(1,Math.max(0,pulse))*2.2);
}
export async function makeGoldVisual(index,frame,options={}){
 const {scene,meta}=await prototype(index,options),fit=armoryFrame(meta,frame,scene);
 const visual=new T.Group();visual.name='Armurerie Gold · '+ids[index];
 const clone=scene.clone(true);clone.position.copy(fit.position);clone.quaternion.copy(fit.rotation);clone.scale.setScalar(fit.scale);
 visual.add(clone);
 visual.userData={gold:true,id:ids[index],muzzle:fit.muzzle,optic:fit.optic,opticKind:meta.optic_kind||null,ownReticle:meta.optic_has_reticle===true,meta};
 if(index===4&&meta.anchors.display_left&&meta.anchors.display_right&&meta.anchors.display_size){
  const [w,h]=meta.anchors.display_size.map(n=>n*fit.scale);
  visual.userData.ammoPanels=[meta.anchors.display_left,meta.anchors.display_right].map(p=>{
   const center=fit.anchor(p);center.x+=Math.sign(center.x)*.00045;
   return {center:center.toArray(),width:w*.69,height:h*.76};
  });
 }
 // GLTFLoader names can include extras or sanitized object names.
 clone.traverse(o=>{
  if(o.isMesh){o.castShadow=false;o.receiveShadow=true;
   // The authored glass must stay visually transparent on both WebGL and
   // mobile WebGPU; it must never write an opaque depth mask over its aperture.
   for(const mat of [].concat(o.material||[]))if(mat?.transparent&&mat.opacity<.65){
    mat.depthWrite=false;mat.envMap=null;mat.needsUpdate=true;
   }
  }
  const name=o.name.toLowerCase().replace(/[_-]/g,' ');
  if(name==='reload magazine'||name==='reload magazine mesh')o.name='Reload magazine';
  if(name==='stock optic'||name==='stock optic mesh')o.name='Stock optic';
 });
 initRuntime(visual,clone,fit,index,options);
 return visual;
}
// Every scene uses the same asset; one clinical path for game, workshop and gallery.
export async function replaceGoldModel(model,index,frame,originals=[...model.children],options={}){
 const visual=await makeGoldVisual(index,frame,options);
 if(index===7){
  // The visual is one approved pink pistole replica, used twice by the existing DUO rig.
  const sides=['DUO right','DUO left'].map(n=>model.getObjectByName(n));
  if(sides.some(s=>!s))throw Error('Rig DUO absent');
  for(const [i,side] of sides.entries()){
   for(const old of [...side.children])if(old.userData.goldLegacyVisual){old.visible=false;if(options.gallery)old.removeFromParent();else old.traverse(o=>{if(['Reload magazine','Stock optic','M12 pump'].includes(o.name))o.name='Ancien / '+o.name;});}
   side.add(i===0?visual:visual.clone(true));
  }
 }else{
  for(const old of originals){old.visible=false;if(options.gallery)old.removeFromParent();else old.traverse(o=>{if(['Reload magazine','Stock optic','M12 pump'].includes(o.name))o.name='Ancien / '+o.name;});}
  model.add(visual);
 }
 runtimeModels.set(model,runtimeVisuals.get(visual));
 Object.assign(model.userData,{goldVisual:true,authored:true,integratedEmitter:true,authoredOptic:!!visual.userData.optic,
  muzzle:[...visual.userData.muzzle],goldAsset:ids[index]});
 if(visual.userData.optic){
  model.userData.optic={...model.userData.optic,...visual.userData.optic};
  model.userData.ownReticle=visual.userData.ownReticle;model.userData.goldOpticKind=visual.userData.opticKind;
 }
 return visual;
}
export function installGoldWeapons(models,originals,frames,onLoad,holds=[],environment=null,{isDisposed=()=>false,accent='pink'}={}){
 const progress={loaded:0,total:ids.length,failed:0,revision:'armurerie-gold-optics-20261228',loadedByIndex:ids.map(()=>false),errors:{}};
 const duo=models[7];
 for(const name of ['DUO right','DUO left'])for(const child of duo?.getObjectByName(name)?.children||[])child.userData.goldLegacyVisual=true;
 // In game, the first slot and nearby switch options load ahead of remaining assets.
 const order=[0,7,1,2,3,4,5,6,8,9,10];
 for(const i of order){
  replaceGoldModel(models[i],i,frames[i],originals[i],{accent}).then(visual=>{
   if(isDisposed())return;
   if(environment)visual.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))if(m?.isMeshStandardMaterial&&!(m.transparent&&m.opacity<.65)){m.envMap=environment;m.envMapIntensity=.65;m.needsUpdate=true;}});
   progress.loaded++;progress.loadedByIndex[i]=true;onLoad?.(i,visual);
  }).catch(error=>{progress.failed++;progress.errors[i]=error.message;console.warn('Armurerie Gold : '+ids[i],error.message);});
 }
 return progress;
}
