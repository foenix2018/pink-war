import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {SHAFT} from './m14-lift-pweis.js?v=1';
// The full original scene is retained until its existing Blender audit completes.
// Identify precisely the one upper slab instance, one skirt and the upper top
// faces, then substitute only those with the new Blender ring mesh.
export async function activatePhysicalShaft(T,root,cabin,station,mats,tile){
 let model=null;
 try{
  ({scene:model}=await new GLTFLoader().loadAsync(new URL('./assets/pweis/n14-lift-shaft.glb',import.meta.url).href));
  const ring=model.getObjectByName('UpperShaftRing'),upperRails=model.getObjectByName('UpperFixedRails'),upperGates=model.getObjectByName('UpperLandingGates'),cabinGates=model.getObjectByName('CabinMovingGates'),sidePanels=model.getObjectByName('CabinSideScreens');
  if(!ring||!upperRails||!upperGates||!cabinGates||!sidePanels||!station)throw Error('Missing shaft model parts '+JSON.stringify([!!ring,!!upperRails,!!upperGates,!!cabinGates,!!sidePanels,!!station]));
  const matrix=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(),near=(x,y,e=.025)=>Math.abs(x-y)<e;
  let slab=null,skirt=null;
  const floorGroup=root.getObjectByName('Calepinage technique / core');
  const originals=new Map();floorGroup?.traverse(o=>{if(o.isMesh&&o.userData.blenderGeometryKey)originals.set(o.userData.blenderGeometryKey,o);});
  const bed=originals.get('5b98f3f756d190cf_s'),panels=originals.get('b884736195977905_s');
  const newBed=model.getObjectByName('CoreFinishBed'),newPanels=model.getObjectByName('CoreFinishPanels');
  root.traverse(o=>{
   if(o.isInstancedMesh&&o.parent===root&&/\|concrete(?:\||$)/.test(o.name)){
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);matrix.decompose(v,q,scale);if(near(v.x,35)&&near(v.y,67.58)&&near(v.z,-125)&&near(scale.x,34)&&near(scale.z,30)&&near(scale.y,.84))slab={o,i,matrix:matrix.clone()};}
   }
   if(o.isMesh&&!o.isInstancedMesh&&o.parent===root&&near(o.position.x,35)&&near(o.position.y,63.9)&&near(o.position.z,-125))skirt=o;
  });
  // Match exact Blender identities, not approximate names or dimensions of
  // unrelated surfaces. If the previous art was not fully activated, retain
  // the original floor/cabin instead of guessing.
  if(!slab||!skirt||!floorGroup||!bed||!panels||!newBed||!newPanels)throw Error('Upper deck source mismatch; original retained '+JSON.stringify({slab:!!slab,skirt:!!skirt,floor:!!floorGroup,bed:!!bed,panels:!!panels,newBed:!!newBed,newPanels:!!newPanels,keys:[...originals.keys()]}));
  for(const [newMesh,original] of [[newBed,bed],[newPanels,panels]]){
   // The original project reverses Blender UV-v when installing residual meshes.
   newMesh.material=original.material;
   for(const k of ['uv','uv1','uv2']){const a=newMesh.geometry.attributes[k];if(a)for(let i=0;i<a.count;i++)a.setY(i,1-a.getY(i));}
  }
  ring.traverse(o=>{if(o.isMesh&&o.name.includes('Concrete'))o.material=mats.concrete;
   else if(o.isMesh&&o.name.includes('Graphite'))o.material=mats.dark;});
  // Mutate only after all matching and GLB loading have succeeded.
  slab.matrix.scale(new T.Vector3(0,0,0));slab.o.setMatrixAt(slab.i,slab.matrix);slab.o.instanceMatrix.needsUpdate=true;slab.o.computeBoundingSphere();
  skirt.visible=false;
  floorGroup.visible=false;
  for(const o of [ring,upperRails,upperGates,cabinGates,sidePanels]){root.add(o);o.position.set(SHAFT.x,SHAFT.high,SHAFT.z);o.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true;m.userData.blenderLiftShaft=true;}});}
  station.position.x=SHAFT.controlX;station.position.z=SHAFT.controlZ;station.rotation.y=0;cabin.updateMatrixWorld(true);station.updateMatrixWorld(true);cabin.attach(station);
  let state={y:44,mode:'lower',moving:false,speed:0,cabinClosed:false,upperClosed:true};
  const api={set(s){state=s;cabin.position.y=s.y;for(const o of [cabinGates,sidePanels])o.position.y=s.y;cabinGates.visible=!!s.cabinClosed;upperGates.visible=!!s.upperClosed;},source:()=>({x:SHAFT.x,y:state.y,z:SHAFT.z,moving:state.moving,speed:state.speed}),stats:()=>({active:true,originalFloorPreserved:true,sourceFloorKeys:[...originals.keys()],cabinY:state.y,cabinClosed:state.cabinClosed,upperClosed:state.upperClosed,blender:true}),dispose(){for(const o of [ring,upperRails,upperGates,cabinGates,sidePanels]){root.remove(o);o.traverse(m=>{m.geometry?.dispose();if(m.material&&![...Object.values(mats),bed.material,panels.material].includes(m.material))m.material.dispose?.();});}}};
  api.set(state);return api;
 }catch(e){console.warn('N14 cabine physique indisponible, reprise du trajet original',e.message);return null;}
}
