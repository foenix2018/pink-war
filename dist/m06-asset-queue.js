// Bound the number of authored N06 kit preparations in flight. A kit retains
// its exact loader, cache, source asset, material, transform and fallback.
// No frame-time or rendering changes. Finite queues yield between completions.
export function createM06AssetQueue({maxActive=Infinity,total=34,onProgress=()=>{},yieldTask=fn=>setTimeout(fn,0)}={}){
 const width=Number.isFinite(maxActive)?Math.max(1,Math.floor(maxActive)):Infinity;
 const waiting=[];let active=0,peak=0,started=0,finished=0,failed=0,cancelled=0,stopped=null,scheduled=false;
 const stats=()=>({active,peak,started,finished,failed,cancelled,queued:waiting.length,total,limit:width});
 const notify=()=>{try{onProgress(stats());}catch{}};
 function cancel(reason=new Error('Chargement du décor interrompu')){
  if(stopped)return;stopped=reason;
  for(const entry of waiting.splice(0)){cancelled++;entry.reject(reason);}
  notify();
 }
 function schedule(){
  if(stopped||!waiting.length||scheduled)return;
  if(width===Infinity){pump();return;}
  scheduled=true;yieldTask(()=>{scheduled=false;pump();});
 }
 function complete(entry,value,error,ok){
  active--;finished++;
  if(!ok){const reason=error??Error('Préparation Blender interrompue : '+entry.label);failed++;entry.reject(reason);cancel(reason);}
  else entry.resolve(value);
  notify();schedule();
 }
 function pump(){
  while(!stopped&&active<width&&waiting.length){
   const entry=waiting.shift();active++;started++;peak=Math.max(peak,active);notify();
   try{Promise.resolve(entry.task()).then(value=>complete(entry,value,null,true),error=>complete(entry,null,error,false));}
   catch(error){complete(entry,null,error,false);}
  }
 }
 function run(label,task){
  if(stopped){cancelled++;notify();return Promise.reject(stopped);}
  return new Promise((resolve,reject)=>{waiting.push({label,task,resolve,reject});pump();});
 }
 return {run,cancel,stats};
}
