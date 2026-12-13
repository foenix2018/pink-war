export class IncompleteM01RouteError extends Error {
 constructor(missing){super('Parcours incomplet : '+missing.join(', '));this.name='IncompleteM01RouteError';this.missing=missing;}
}
export function m01LoadDeadline(task,{ms=25000,label='ressource',disposeLate}={}){
 return new Promise((resolve,reject)=>{
  let expired=false;
  const timer=setTimeout(()=>{expired=true;reject(Error('Délai dépassé : '+label));},ms);
  Promise.resolve().then(task).then(result=>{
   clearTimeout(timer);
   if(expired){try{disposeLate?.(result);}catch{}return;}
   resolve(result);
  },err=>{clearTimeout(timer);if(!expired)reject(err);});
 });
}
export async function preloadM01Route(jobs,{limit=2,onProgress=()=>{}}={}){
 const total=jobs.length;let next=0,settled=0,ready=0;
 const missing=[];
 async function worker(){
  for(;;){
   const j=next++;if(j>=total)return;
   const {label,load,isReady}=jobs[j];
   let ok=false;
   try{await load();ok=isReady();}catch{}
   if(ok)ready++;else missing.push({index:j,label});
   onProgress({settled:++settled,ready,total,label});
  }
 }
 await Promise.all(Array.from({length:Math.min(total,Math.max(1,Math.trunc(limit)||1))},worker));
 if(missing.length)throw new IncompleteM01RouteError(missing.sort((a,b)=>a.index-b.index).map(x=>x.label));
 return {ready,total};
}
// Only adjacent sets are submitted for drawing. Ranges end past the nearest
// physical shell, not when the camera turns, so visible architecture stays put.
export function m01SceneryVisibility(x,z,{ride=0}={}){
 return {
  street:x>6&&x<74&&z>-76&&z<-28,
  annex:Math.abs(x-27.93)<22&&z>-82&&z<-36,
  west:x>13.5&&x<99&&z<-53,
  shop:x>13.5&&x<64&&z>-89&&z<-53,
  viaduct:x>39&&x<117&&z<-67,
  terrace:x>70&&z<-54,
  archives:x>100&&z>-101&&z<-23&&ride===0,
  greenhouse:x>108&&z>-63
 };
}
