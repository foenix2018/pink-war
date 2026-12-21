export const DECOR_PARTS=6;
export async function loadDecor(loader){
 const chunks=await Promise.all(Array.from({length:DECOR_PARTS},async(_,i)=>{
 const res=await fetch(new URL('./decor/part-'+i+'.bin',import.meta.url));
 if(!res.ok)throw Error('décor de la vallée introuvable ('+res.status+')');
 return res.arrayBuffer();
 }));
 const encoded=new Blob(chunks).stream().pipeThrough(new DecompressionStream('gzip'));
 return loader.parseAsync(await new Response(encoded).arrayBuffer(),'');
}
