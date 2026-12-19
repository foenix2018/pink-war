export function m03Wait(promise,ms,message,{onTimeout,onLate}={}){
 let timer,timedOut=false;
 const task=Promise.resolve(promise);
 task.then(value=>{if(timedOut)onLate?.(value);},()=>{});
 return Promise.race([task,new Promise((_,reject)=>{
  timer=setTimeout(()=>{timedOut=true;onTimeout?.();reject(new Error(message));},ms);
 })]).finally(()=>clearTimeout(timer));
}
export async function m03ReadAsset(address,read,{fetchFile=globalThis.fetch,signal,ms=24000}={}){
 const label=address.pathname.split('/').at(-1);let last;
 for(let attempt=0;attempt<2;attempt++){
  if(signal?.aborted)throw signal.reason??new Error('Chargement annulé');
  const controller=new AbortController(),cancel=()=>controller.abort(signal?.reason);
  signal?.addEventListener('abort',cancel,{once:true});
  try{
   return await m03Wait((async()=>{
    const response=await fetchFile(address,{signal:controller.signal});
    if(!response.ok){const e=new Error(label+' indisponible (HTTP '+response.status+')');e.httpStatus=response.status;throw e;}
    return read(response);
   })(),ms,'Délai dépassé : '+label,{onTimeout:cancel});
  }catch(error){last=error;if(signal?.aborted||error.httpStatus>=400&&error.httpStatus<500&&error.httpStatus!==408&&error.httpStatus!==429)throw error;}
  finally{signal?.removeEventListener('abort',cancel);}
 }
 throw last;
}
