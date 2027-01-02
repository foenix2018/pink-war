// Planque : lire la géométrie au plus près de sa source et ne partager que
// les images réellement compatibles. Aucun changement de modèle ni de rendu.
const magic=a=>a.length>=4&&a[0]===80&&a[1]===87&&a[2]===77&&a[3]===49?'pwm':a.length>=2&&a[0]===31&&a[1]===139?'gzip':null;
const exactBuffer=a=>a.byteOffset===0&&a.byteLength===a.buffer.byteLength?a.buffer:a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength);
const defaultGunzip=async bytes=>{const {gunzipSync}=await import('./vendor/fflate.module.js');return gunzipSync(bytes);};
function streamDecoder(Decoder){try{return typeof Decoder==='function'?new Decoder('gzip'):null;}catch{return null;}}
/** Safari may already have expanded a gzip HTTP response. Detect PWM1 before
 * choosing the gzip stream; count only bytes actually obtained from the body.
 * The chunk queue owns no full compressed copy and is released on completion. */
export async function readRefugePWM(response,{onDownload=()=>{},onMode=()=>{},Decoder=globalThis.DecompressionStream,gunzip=defaultGunzip}={}){
 if(!response?.ok)throw Error('Ressource de la planque indisponible ('+(response?.status??'?')+')');
 const declared=Number(response.headers?.get?.('content-length'))||0;
 let total=0,last=0;
 const report=(n,done=false)=>{total+=n;if(done||total-last>=256*1024){last=total;onDownload(total,declared,done);}};
 let buffer;
 if(response.body?.getReader&&typeof ReadableStream==='function'&&typeof Response==='function'){
  const reader=response.body.getReader(),prefix=[],head=new Uint8Array(4);let received=0,released=false;
  const release=()=>{if(!released){released=true;try{reader.releaseLock();}catch{}}};
  try{
   while(received<4){
    const {value,done}=await reader.read();if(done)break;
    if(!value?.byteLength)continue;prefix.push(value);const n=Math.min(4-received,value.byteLength);
    head.set(value.subarray(0,n),received);received+=n;report(value.byteLength);
   }
   const format=magic(head.subarray(0,received));if(!format)throw Error('Maillage PWM1 ou gzip attendu');
   const decoder=format==='gzip'?streamDecoder(Decoder):null;onMode(format,!!decoder);
   let i=0;
   const body=new ReadableStream({
    async pull(controller){
     if(i<prefix.length){const value=prefix[i];prefix[i++]=null;controller.enqueue(value);return;}
     try{for(;;){const {value,done}=await reader.read();
      if(done){report(0,true);controller.close();release();return;}
      if(value?.byteLength){report(value.byteLength);controller.enqueue(value);return;}}
     }catch(error){controller.error(error);release();}
    },
    async cancel(reason){prefix.length=0;try{await reader.cancel(reason);}finally{release();}}
   });
   // Streaming decoder never creates the full compressed ArrayBuffer or Blob.
   if(format==='gzip'&&decoder)buffer=await new Response(body.pipeThrough(decoder)).arrayBuffer();
   else if(format==='gzip'){
    let compressed=new Uint8Array(await new Response(body).arrayBuffer());
    const raw=await gunzip(compressed);compressed=null;buffer=exactBuffer(raw);
   }else buffer=await new Response(body).arrayBuffer();
  }catch(error){if(!released){try{await reader.cancel(error);}catch{}release();}throw error;}
 }else{
  // Legacy/simple Response-like readers: preserve the prior buffered fallback.
  let compressed=new Uint8Array(await response.arrayBuffer());report(compressed.byteLength,true);
  const format=magic(compressed);if(!format)throw Error('Maillage PWM1 ou gzip attendu');
  const decoder=format==='gzip'?streamDecoder(Decoder):null;onMode(format,!!decoder);
  if(format==='gzip'){
   if(decoder&&typeof Blob==='function'&&typeof Response==='function')buffer=await new Response(new Blob([compressed]).stream().pipeThrough(decoder)).arrayBuffer();
   else buffer=exactBuffer(await gunzip(compressed));
  }else buffer=exactBuffer(compressed);
  compressed=null;
 }
 if(magic(new Uint8Array(buffer,0,Math.min(4,buffer.byteLength)))!=='pwm')throw Error('PWM1 attendu après décompression');
 return {buffer,downloadBytes:total,decodedBytes:buffer.byteLength};
}
/** A texture view has independent UV transforms but shares Three.Texture.Source
 * with other views only when file, decode cap, colour space and wrap agree.
 * Keep loading serial on compact phones, preserving the original 384/768 caps. */
export function createRefugeBootMaps(T,{loader=new T.TextureLoader(),compact=false,low=false,makeCanvas=()=>document.createElement('canvas'),onTexture=()=>{},onSettled=()=>{}}={}){
 const images=new Map(),views=new Map();let queue=Promise.resolve(),loaded=0,failed=0,viewCount=0,sourcePixels=0,residentPixels=0;
 function configure(t,{color=false,scale=1,clamp=false}={}){
  t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
  t.wrapS=t.wrapT=clamp?T.ClampToEdgeWrapping:T.RepeatWrapping;
  t.repeat.set(scale,scale);t.offset.set(0,0);t.anisotropy=low?2:4;return t;
 }
 async function load(name,{space='hideout',color=false,scale=1,clamp=false}={}){
  color=!!color;clamp=!!clamp;const cap=compact?(clamp?768:384):0;
  const sourceKey=JSON.stringify([space,name,cap,color,clamp]),viewKey=JSON.stringify([sourceKey,scale]);
  if(views.has(viewKey))return views.get(viewKey);
  let shared=images.get(sourceKey);
  if(!shared){
   shared={used:false,promise:null};images.set(sourceKey,shared);
   const get=async()=>{
    const t=await loader.loadAsync(new URL('./assets/'+space+'/'+name,import.meta.url).href);
    const im=t.image,w=im?.naturalWidth||im?.width,h=im?.naturalHeight||im?.height;
    if(w&&h)sourcePixels+=w*h;
    if(cap&&w&&h&&Math.max(w,h)>cap){
     const resized=makeCanvas(),factor=cap/Math.max(w,h);
     resized.width=Math.max(1,Math.round(w*factor));resized.height=Math.max(1,Math.round(h*factor));
     const ctx=resized.getContext('2d');if(ctx){ctx.drawImage(im,0,0,resized.width,resized.height);t.image=resized;im.close?.();}
    }
    const sw=t.image?.naturalWidth||t.image?.width,sh=t.image?.naturalHeight||t.image?.height;if(sw&&sh)residentPixels+=sw*sh;
    configure(t,{color,scale:1,clamp});return t;
   };
   const task=compact?queue.then(get):get();
   shared.promise=task.then(t=>{loaded++;onSettled({name,space,ok:true,loaded,failed});return t;},e=>{failed++;onSettled({name,space,ok:false,loaded,failed});throw e;});
   if(compact)queue=shared.promise.catch(()=>null);
  }
  const task=shared.promise.then(base=>{
   // Reuse the initial Texture for the first view; subsequent clones share
   // Source (Three.upload cache) while their repeat/offset stay independent.
   const t=shared.used?base.clone():base;shared.used=true;
   configure(t,{color,scale,clamp});onTexture(t);viewCount++;return t;
  });views.set(viewKey,task);return task;
 }
 return {load,configure,stats:()=>({images:loaded,views:viewCount,failed,requestedImages:images.size,requestedViews:views.size,sourcePixels,residentPixels,sharedViews:Math.max(0,viewCount-loaded),compact})};
}
