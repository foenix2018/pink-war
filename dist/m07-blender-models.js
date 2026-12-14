import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';

export const M07_MODELS=Object.freeze({
 wheel:'moulin-roue',
 tank:'centre-cuve',
 floodlight:'cour-projecteur',
 relay:'grotte-relais'
});

export function m07ModelAnchors(MILL,CENTRE,COURT,height){
 return {
  wheel:[[MILL.x-7.4,height(MILL.x-7,MILL.z)+2,MILL.z+1,0]],
  tank:[[40,CENTRE.y+8.29,-36,0],[45,CENTRE.y+8.29,-36,0]],
  floodlight:[[31.5,COURT.y,30.5,Math.PI],[78.5,COURT.y,30.5,Math.PI],[78.5,COURT.y,-4.5,0]]
 };
}

// The already mounted compact mesh remains visible if the GLB is unavailable.
// Success swaps each whole family together; a failed/slow load cannot block play.
export function replaceM07Model(T,parent,original,name,placements,{timeout=6800,loader=new GLTFLoader()}={}){
 const root=new T.Group();root.name='N07-modèle-'+name;parent.add(root);
 const refined=new T.Group();refined.name='Blender';refined.visible=false;
 original.name='Original';root.add(original,refined);
 let timer;
 const asset=new URL('./assets/m07-blender/'+name+'.glb',import.meta.url).href;
 const result=Promise.race([
  Promise.resolve().then(()=>loader.loadAsync(asset)),
  new Promise(resolve=>{timer=setTimeout(()=>resolve(null),timeout);})
 ]).then(model=>{
  if(!model?.scene||!root.parent)return false;
  model.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  for(const [x,y,z,heading] of placements){
   const copy=model.scene.clone(true);copy.position.set(x,y,z);copy.rotation.y=heading;refined.add(copy);
  }
  original.visible=false;refined.visible=true;return true;
 }).catch(()=>false).finally(()=>clearTimeout(timer));
 return {root,ready:result};
}
