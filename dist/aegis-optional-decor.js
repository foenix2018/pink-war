import {fetchPinkBinary} from './pink-binary-payload.js';

// Start optional furniture downloads in parallel, but keep the collision layout
// and original furnishings independent from a slow or incomplete transfer.
export const AEGIS_DECOR_WAIT_MS=Object.freeze({mobile:4500,desktop:6500});

export async function loadOptionalAegisDecor(load,{low=false,timeoutMs=low?AEGIS_DECOR_WAIT_MS.mobile:AEGIS_DECOR_WAIT_MS.desktop,fetchImpl=globalThis.fetch}={}){
 const controller=new AbortController();
 const guardedFetch=(resource)=>fetchImpl(resource,{signal:controller.signal});
 const read=(resource,options)=>fetchPinkBinary(resource,{...options,fetchImpl:guardedFetch});
 let timer,timedOut=false;
 const deadline=new Promise(resolve=>{
  timer=setTimeout(()=>{
   timedOut=true;
   resolve(null);
   controller.abort();
  },timeoutMs);
 });
 const task=Promise.resolve().then(()=>load(read,controller.signal)).then(result=>{
  if(timedOut){result?.dispose?.();return null;}
  return result??null;
 }).catch(()=>null);
 try{return await Promise.race([task,deadline]);}
 finally{clearTimeout(timer);}
}
