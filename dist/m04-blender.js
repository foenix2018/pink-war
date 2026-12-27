import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';

// The layout still owns the hit volumes, door motors, prompts and indicators.
// Replacement geometry is exported in metres at the corresponding world anchors.
export const janusObjects=new Set([
 'train','quay-med-trolley','quay-breakers','guard-post','scanner',
 'transformer','tank','coolant-feeder','rack','suspended-survey-drone',
 'ring-liquid-exchanger','coolant','server-aisle','servers','relay-transformer',
 'archive-power','archive-seat','archive-vault','archive-spares'
]);

// Match Assembly's stable material + shadow batching without creating meshes
// for the individual parts during a mission.
export class JanusBatch {
 materials=new Map();
 count=0;
 add(geometry,material,m=null,shadow=true){
  this.materials.set(material.uuid+'|'+shadow,{material,shadow});
  this.count++;
  return this;
 }
}
export async function loadJanusModels({T,batches,low,region,hangarRackGroup,metal,masonry,models}){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const groups=batches.flatMap(({a,group})=>Array.from(a.materials.values(),m=>({...m,group})));
 const zones=['quai','sas','cour','hangar','atelier','relais-est','maintenance','anneau','portique','archive','horizon','face-quai','face-cour'];
 let triangles=0;
 const staticBounds=[];
 // A batch can span an entire hall. Its bounding sphere alone often intersects
 // the camera even with the whole mesh behind it. Keep a conservative box
 // for the mesh and its projected sun shadow, calculated only at load time.
 function indexStatic(part,zone){
  const g=part.geometry,m=part.material;
  if(!g.boundingBox)g.computeBoundingBox();
  const box=g.boundingBox.clone().applyMatrix4(part.matrixWorld);
  const height=box.max.y-box.min.y;
  const emissive=m.isMeshBasicMaterial||m.transparent||m.emissive?.getHex()>0;
  // Only the roof and the building envelope intercept the sun inside
  // enclosed rooms. Preserve highlights and the baked contact shading.
  const inside=['atelier','relais-est','maintenance','archive'].includes(zone);
  const noCast=emissive||zone==='horizon'||height<.10||
   (low&&(inside||height<.38||zone==='face-quai'||zone==='face-cour'));
  if(noCast){part.userData.noWorldShadow=true;part.castShadow=false;}
  else{
   const down=Math.max(0,box.max.y);
   box.max.x+=.63*down;
   box.min.z-=.38*down;
   box.min.y=Math.min(0,box.min.y);
  }
  staticBounds.push({part,box:box.expandByScalar(.20)});
 }
 // One UV per metre on the equipment, one per 2.6 metres on the structures.
 // Reuse the same image storage, adjust only the sampler transforms.
 const metric=t=>{const c=t.clone();c.repeat.setScalar(1);return c;};
 const service={normalMap:metric(metal.normalMap),roughnessMap:metric(metal.roughnessMap)};
 const colored=new Map();
 async function load(zone){
  const shell=zone.startsWith('station-');
  const {scene}=await loader.loadAsync('./assets/m04bis/blender/'+zone+'.glb?v=1');
  const parts=[];
  scene.updateMatrixWorld(true);
  scene.traverse(n=>{if(n.isMesh)parts.push(n);});
  for(const part of parts){
   const mat=part.material;
   triangles+=(part.geometry.index?.count??part.geometry.attributes.position.count)/3;
   if(shell){
    const i=Number(mat.name.slice(1)),target=groups[i];
    if(!/^J\d+$/.test(mat.name)||!target)throw new Error('JANUS · lot inconnu '+mat.name);
    const {group,material,shadow}=target;
    if(!colored.has(material)){
     const m=material.isMeshStandardMaterial?material.clone():material;
     if(m!==material)m.vertexColors=true;
     colored.set(material,m);
    }
    part.material=colored.get(material);
    part.castShadow=shadow&&!material.isMeshBasicMaterial;part.receiveShadow=shadow;
    group.add(part);part.matrix.copy(part.matrixWorld);part.matrixAutoUpdate=false;
    mat.dispose();
   }else{
    if(/^J4[.]metal|^J4S_(Painted|Steel|Shell|Rust|Olive|Ceramic)/.test(mat.name)||mat.name.startsWith('J4.concrete')){
     const source=mat.name.startsWith('J4.concrete')?masonry:mat.name.startsWith('J4S_')?service:metal;
     if(source===masonry){mat.map=source.map;mat.color.multiplyScalar(1.38);}
     mat.normalMap=source.normalMap;mat.normalScale.set(.27,.27);mat.roughnessMap=source.roughnessMap;
    }
    part.receiveShadow=true;part.castShadow=!mat.transparent&&mat.emissive?.getHex()===0;
   }
   if(low)indexStatic(part,zone);
  }
  if(!shell){
   const id=zone==='horizon'?'enceinte':zone.replace(/^face-/,'');
   const parent=id==='hangar'?hangarRackGroup:region(id).group;
   models[zone]=scene;
   parent.add(scene);
  }
  if(shell&&parts.length!==groups.length)throw new Error('JANUS · lots incompatibles '+parts.length+'/'+groups.length);
 }
 // Decode the shell first in parallel with small assets. Limit image decode
 // bursts on phones and avoid uploading the second quality tier.
 const queue=[low?'station-mobile':'station-hd',...zones];
 async function worker(){while(queue.length)await load(queue.shift());}
 await Promise.all(Array.from({length:low?3:6},worker));
 if(low)models.cull=frustum=>{
  for(const entry of staticBounds)entry.part.visible=!frustum||frustum.intersectsBox(entry.box);
 };
 return triangles;
}
