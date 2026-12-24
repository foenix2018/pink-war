// Display meshes do not participate in navigation, equipment, or saved
// progress. A missing or slow display asset must not block opening AEGIS.
export function deferredRefugeShowcase(root,load,{onError=()=>{}}={}){
 let state='pending',installed=null,task=null,disposed=false,bench=null;
 const suits=new Map();
 function start(){
  if(disposed)return Promise.resolve(false);
  return task??=(async()=>{
   try{
    const pack=await load();
    if(disposed){pack.dispose();return false;}
    installed=pack;root.add(pack.root);
    if(bench!==null)pack.setBenchWeaponVisible(bench);
    for(const [hero,stage] of suits)void pack.setArmorLevel(hero,stage)?.catch(onError);
    state='ready';return true;
   }catch(error){state='unavailable';onError(error);return false;}
  })();
 }
 return {
  root,start,
  snapshot:()=>installed?.snapshot()??{state,outfits:[],weapons:[],companions:[],batches:0,triangles:0,downloadBytes:0,static:true},
  setArmorLevel(hero,stage){suits.set(hero,stage);return installed?.setArmorLevel(hero,stage)??Promise.resolve();},
  setBenchWeaponVisible(visible){bench=visible;installed?.setBenchWeaponVisible(visible);},
  liftCompanions:(offsets,options)=>installed?.liftCompanions(offsets,options),
  saySphere:(...a)=>installed?.saySphere?.(...a),stopSpheres:()=>installed?.stopSpheres?.(),sphereStatus:()=>installed?.sphereStatus?.()??{ready:false,spheres:[]},
  applyDisplayDistance:(camera,maxDistance)=>installed?.applyDisplayDistance(camera,maxDistance),
  dispose(){disposed=true;installed?.dispose();root.removeFromParent();}
 };
}
