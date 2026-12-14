// Blender exporter versions may vary padding; check the real glTF length
// after gzip decoding rather than writing one exporter byte count in JS.
export async function fetchM18BisFixture(url,fetcher=globalThis.fetch){
 const r=await fetcher(url);
 if(!r.ok)throw Error('Modèle Blender indisponible : '+r.status);
 let b=new Uint8Array(await r.arrayBuffer());
 if(b[0]===31&&b[1]===139&&b[2]===8){
  if(typeof globalThis.DecompressionStream==='function'){
   const stream=new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'));
   b=new Uint8Array(await new Response(stream).arrayBuffer());
  }else{
   const {gunzipSync}=await import('./vendor/fflate.module.js');b=gunzipSync(b);
  }
 }
 if(b.byteLength<20||String.fromCharCode(...b.slice(0,4))!=='glTF')throw Error('Entête Blender GLB invalide');
 const h=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if(h.getUint32(4,true)!==2||h.getUint32(8,true)!==b.byteLength||h.getUint32(12,true)>b.byteLength-20)throw Error('Longueur Blender GLB incohérente');
 return b;
}
