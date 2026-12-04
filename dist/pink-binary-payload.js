// Download studio-authored binary assets without parsing a giant JS string.
// Servers may deliver the precompressed file as-is or decode Content-Encoding.
function gzipMagic(bytes){return bytes.length>=3&&bytes[0]===31&&bytes[1]===139&&bytes[2]===8;}

async function decodeGzip(source){
 if(typeof globalThis.DecompressionStream==='function'){
  const stream=new Blob([source]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
 }
 const {gunzipSync}=await import('./vendor/fflate.module.js');
 return gunzipSync(source);
}
export async function fetchPinkBinary(url,{fetchImpl=globalThis.fetch,expectedBytes,valid=()=>true}={}){
 const response=await fetchImpl(url);
 if(!response.ok)throw Error('Asset unavailable ('+response.status+')');
 const downloaded=new Uint8Array(await response.arrayBuffer());
 const decoded=gzipMagic(downloaded)?await decodeGzip(downloaded):downloaded;
 if(decoded.byteLength!==expectedBytes||!valid(decoded))throw Error('Malformed binary asset');
 return decoded;
}
