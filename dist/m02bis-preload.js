import {m01LoadDeadline,preloadM01Route} from './m01bis-preload.js';

export const M02_SCENERY=Object.freeze({
 arrival:['Arrivée et dispensaire','arrivee-bas-niveaux.glb?v=sas-hd-1'],
 radio:['Poste radio','poste-radio.glb?v=poste-hd-1'],
 market:['Marché couvert','marche-couvert.glb?v=etals-hd-1'],
 street:['Rue et poste de soins','rue-et-poste-de-soins.glb?v=soins-hd-1-helix-hd-1'],
 transit:['Passerelles','passerelles-et-transit.glb?v=tour-1-pied-hd-1-tablier-hd-1-sas-lateral-1'],
 tower:['Tour du Transit','tour-du-transit.glb?v=quai-1-parvis-hd-1'],
 vault:['Coffre de données','coffre-de-donnees.glb?v=coffre-1-coffre-hd-1'],
 dock:['Quai du Directoire','quai-du-directoire.glb?v=quai-1-quai-hd-1']
});
export function m02Scene(loader,id,options={}){
 const [label,file]=M02_SCENERY[id];
 return m01LoadDeadline(()=>loader.loadAsync('./assets/m02bis/'+file),{
  label,ms:options.ms??42000,disposeLate:result=>{
   result?.scene?.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m?.dispose();}});
  }
 });
}
export async function warmM02Scenery(loaders,{limit=2,onProgress=()=>{}}={}){
 const ids=Object.keys(M02_SCENERY);
 const jobs=ids.slice(1).map(id=>({
  label:M02_SCENERY[id][0],load:loaders[id].load,isReady:loaders[id].isReady
 }));
 onProgress({settled:1,ready:1,total:ids.length,label:M02_SCENERY.arrival[0]});
 const result=await preloadM01Route(jobs,{limit,onProgress:p=>onProgress({...p,settled:p.settled+1,ready:p.ready+1,total:p.total+1})});
 return {ready:result.ready+1,total:result.total+1};
}
// An optional map which misses the starting window must not pop into place later.
export async function settleM02Surfaces(attach,{ms=5500}={}){
 let active=true,usedFallback=false,timer;
 const deadline=new Promise(resolve=>{
  timer=setTimeout(()=>{usedFallback=true;resolve();},ms);
 });
 try{
  await Promise.race([Promise.resolve().then(()=>attach(()=>active)),deadline]);
 }finally{active=false;clearTimeout(timer);}
 return {usedFallback};
}

export const m02RouteEdges=stage=>({
 transit:stage>=12,tower:stage>=14,dock:stage>=19
});
