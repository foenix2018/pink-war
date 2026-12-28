// A mobile level should not serialize the round trips for each Blender shard.
// Prefetch compressed bytes in a small bounded window; decode one at a time.
export async function orderedShardDownload(names,download,consume,{width=3}={}){
 const windowSize=Math.max(1,Math.min(3,Number(width)||1)),pending=new Map();
 let next=0;
 function fill(){
  while(next<names.length&&pending.size<windowSize){
   const i=next++;
   pending.set(i,Promise.resolve().then(()=>download(names[i])).then(value=>({ok:true,value}),error=>({ok:false,error})));
  }
 }
 fill();
 for(let i=0;i<names.length;i++){
  const result=await pending.get(i);pending.delete(i);
  if(!result.ok)throw result.error;
  fill();await consume(names[i],result.value,i+1,names.length);
 }
}
export async function fetchN16Asset(url,{fetchFile=globalThis.fetch,timeout=14000,signal,read=response=>response.arrayBuffer()}={}){
 const controller=new AbortController();
 const cancel=()=>controller.abort();
 if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});
 const timer=setTimeout(cancel,timeout);
 try{
  const response=await fetchFile(url,{signal:controller.signal});
  if(!response.ok)throw Error('Asset absent : '+url);
  return await read(response);
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
}
export function n16MobileGeometry(profile,{inspection=false}={}){
 return !!profile?.phone&&!profile?.headset&&!inspection;
}
