import {fitFieldPlates} from './hero-field-plates.js';
import * as T from './vendor/three.webgpu.min.js';
import {parsePWM} from './blender-models.js';
import {batchHeroArmor} from './hero-armor-batches.js';
import {suitStage} from './armor-progression.js';

// Tenue 6 « Ultimate Carbon » (tools/blender/ultimate_carbon.py) : plaques de carbone segmentées projetées sur l'armure
// réelle en pose de liaison, épaulières à l'insigne Shadow Unit, harnais et poches. Une pièce par os porteur ; une fois
// chargées, elles sont fusionnées par matière en maillages skinnés rigides (même méthode que l'armure Shadow), donc
// quelques appels de dessin seulement, et elles suivent exactement les os animés.
export const ULTIMATE_STAGE=6;
export const ULTIMATE_PIECES=Object.freeze([
 ['uc_chest','Spine2'],['uc_abdomen','Spine1'],['uc_arm_R','RightArm'],['uc_arm_L','LeftArm'],['uc_forearm_R','RightForeArm'],['uc_forearm_L','LeftForeArm'],
 ['uc_thigh_R','RightUpLeg'],['uc_thigh_L','LeftUpLeg'],['uc_shin_R','RightLeg'],['uc_shin_L','LeftLeg']
].map(Object.freeze));
const BASE=new URL('./assets/heroes/',import.meta.url).href;
export const ULTIMATE_TILE=.24;
const files=new Map(),textures=new Map();
const fileOf=name=>{if(!files.has(name))files.set(name,fetch(BASE+name+'.pwm').then(r=>{if(!r.ok)throw Error(name+' '+r.status);return r.arrayBuffer();}));return files.get(name);};
function textureOf(name,srgb=true){
 if(!textures.has(name))textures.set(name,new Promise((resolve,reject)=>new T.TextureLoader().load(BASE+name,t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;resolve(t);},undefined,reject)));
 return textures.get(name);
}
async function defaultLoad(loadHeroTexture){
 const texture=loadHeroTexture?(name,srgb=true)=>loadHeroTexture(BASE+name,{srgb}):textureOf;
 const pieces=await Promise.all(ULTIMATE_PIECES.map(([name])=>fileOf(name).then(b=>parsePWM(T,b))));
 const [map,normalMap,roughnessMap]=await Promise.all([texture('uc_carbon_diff.jpg'),texture('uc_carbon_nor.jpg',false),texture('uc_carbon_rough.jpg',false)]);
 return {pieces,maps:{map,normalMap,roughnessMap}};
}
// Metric box projection: the weave keeps its real 24 cm tile on every plate.
export function carbonUV(geometry,tile=ULTIMATE_TILE){
 const p=geometry.attributes.position,n=geometry.attributes.normal,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));const [u,v]=ax>=ay&&ax>=az?[p.getZ(i),p.getY(i)]:ay>=az?[p.getX(i),p.getZ(i)]:[p.getX(i),p.getY(i)];uv[i*2]=u/tile;uv[i*2+1]=v/tile;}
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
}
export function ultimateMaterials(profile){
 const blue=!!profile?.masculine||profile?.id==='lylu',accent=blue?0x3fa8ff:0xff1f8f;
 return {
  // The key art: charcoal carbon plates, wet and scuffed (the map carries the weave, scratches and wet patches).
  uc_carbon:new T.MeshStandardMaterial({name:'Ultimate Carbon / plaques',color:blue?0xc2c6ce:0xcab8c4,metalness:.55,roughness:1}),
  uc_edge:new T.MeshStandardMaterial({name:'Ultimate Carbon / arêtes',color:0x0c0e12,metalness:.62,roughness:.42}),
  uc_glow:new T.MeshBasicMaterial({name:'Ultimate Carbon / liserés',color:accent,toneMapped:false}),
  uc_emblem:new T.MeshStandardMaterial({name:'Ultimate Carbon / insigne',color:accent,emissive:accent,emissiveIntensity:.3,metalness:.25,roughness:.62}),
  uc_strap:new T.MeshStandardMaterial({name:'Ultimate Carbon / sangles',color:0x141519,metalness:.05,roughness:.9}),
  uc_pouch:new T.MeshStandardMaterial({name:'Ultimate Carbon / poches',color:blue?0x1c1e23:0x221c21,metalness:.05,roughness:.86}),
  uc_metal:new T.MeshStandardMaterial({name:'Ultimate Carbon / boucles',color:0x5b616a,metalness:.85,roughness:.34})
 };
}

export function attachUltimateCarbon(model,profile,{load=defaultLoad,loadHeroTexture,onReady=()=>{}}={}){
 const M=ultimateMaterials(profile),groups=[],geometries=[];
 let batches=[],stage=suitStage(model.equipmentLevel),loaded=false,disposed=false,triangles=0;
 const api={
  get loaded(){return loaded;},get visible(){return loaded&&stage>=ULTIMATE_STAGE;},get batches(){return batches;},get triangles(){return triangles;},materials:M,
  // Downloaded on demand: chapters and heroes below outfit 6 never fetch the carbon pieces.
  get ready(){return pending||Promise.resolve(false);},preload:()=>start(),
  sync(level=model.equipmentLevel){stage=suitStage(level);if(stage>=ULTIMATE_STAGE)start();for(const b of batches)b.visible=api.visible;},
  snapshot(){return{loaded,visible:api.visible,batches:batches.length,drawn:batches.filter(b=>b.visible).length,triangles,pieces:groups.length};},
  dispose(){disposed=true;for(const b of batches){b.removeFromParent();b.geometry.dispose();}for(const g of groups)g.removeFromParent();for(const g of geometries)g.dispose();for(const m of Object.values(M))m.dispose();}
 };
 let pending=null;
 const start=()=>pending??=load(loadHeroTexture).then(({pieces,maps})=>{
  if(disposed)return false;
  Object.assign(M.uc_carbon,maps);M.uc_carbon.normalScale.set(.4,.4);M.uc_carbon.color.setHex(0xfafaff);M.uc_carbon.metalness=.22;M.uc_carbon.emissive.setHex(0x161821);M.uc_carbon.needsUpdate=true;
  // Author in the rig's bind pose, batch, then give the animator its pose back.
  const bones=model.actor.bones,data=model.actor.data.bones,pose=bones.map(b=>({p:b.position.clone(),q:b.quaternion.clone()}));
  for(let i=0;i<bones.length;i++){bones[i].position.fromArray(data[i].p);bones[i].quaternion.fromArray(data[i].q);}
  model.root.updateMatrixWorld(true);
  try{
   ULTIMATE_PIECES.forEach(([name,boneName],k)=>{
    const bone=model.actor.bone(boneName),index=bones.indexOf(bone),g=new T.Group();g.name='Ultimate Carbon / '+name;
    new T.Matrix4().fromArray(data[index].inverse).decompose(g.position,g.quaternion,g.scale);bone.add(g);groups.push(g);
    for(const prim of pieces[k].primitives){carbonUV(prim.geometry);geometries.push(prim.geometry);const mesh=new T.Mesh(prim.geometry,M[prim.material]||M.uc_carbon);mesh.name=g.name+' / '+prim.material;g.add(mesh);triangles+=prim.triangles;}
    triangles+=fitFieldPlates(g,name.slice(3),6,profile,M,geometries);
   });
   model.root.updateMatrixWorld(true);
   const rendered=batchHeroArmor(model,groups);batches=rendered.batches;
   // Same render layers as the hero (the nano-forge cylinders preview each hero on its own layer).
   for(const b of batches){b.name=b.name.replace('Shadow VII','Ultimate Carbon');b.userData.ultimateCarbon=true;b.castShadow=!b.material.isMeshBasicMaterial;b.layers.mask=model.root.layers.mask;}
  }finally{
   for(let i=0;i<bones.length;i++){bones[i].position.copy(pose[i].p);bones[i].quaternion.copy(pose[i].q);}
   model.root.updateMatrixWorld(true);
  }
  loaded=true;api.sync(stage);onReady(api);return true;
 }).catch(error=>{if(typeof window!=='undefined')console.warn('Ultimate Carbon indisponible',error);return false;});
 if(stage>=ULTIMATE_STAGE)start();
 return api;
}
