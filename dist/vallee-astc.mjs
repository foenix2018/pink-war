/** Full-resolution compressed versions of the existing Blender relief and gate material maps.
 *  WebGL2+ASTC only; every failure falls back to the original GLB texture.
 *  No texture resizing, UV/material/geometry changes or reliance on a global cache.
 */
const SPECS={
 relief:[
  ['normalMap','mat-gravier-n','relief-0',1024,1024,false],
  ['map','SOL ALPIN • mousse sèche, terre, gravillons (matières Pink ','relief-1',512,512,true],
  ['roughnessMap','mat-herbe-r-m','relief-2',512,512,false],
  ['metalnessMap','mat-herbe-r-m','relief-2',512,512,false],
  ['map','mat-roche-c-m','relief-3',512,512,true]
 ],
 entree:[
  ['normalMap','mat-coffrage-n','entree-0',512,512,false],
  ['map','mat-coffrage-c','entree-1',512,512,true],
  ['map','mat-beton-c','entree-2',512,512,true],
  ['map','mat-gravier-c-m','entree-3',512,512,true],
  ['map','mat-roche-c-m','entree-4',512,512,true]
 ]
};
export function unpackValleyTexture(bytes,spec){
 const [,,,w,h,srgb]=spec,d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(bytes.length<12||d.getUint32(0,false)!==0x50575431||d.getUint16(4,true)!==w||d.getUint16(6,true)!==h||bytes[8]!==4||bytes[10]!==Number(srgb)||bytes[9]!==1+Math.floor(Math.log2(Math.max(w,h))))throw Error('Carte ASTC vallée incompatible');
 let pos=12;const mipmaps=[];
 for(let i=0;i<bytes[9];i++){const width=Math.max(1,w>>i),height=Math.max(1,h>>i),n=Math.ceil(width/4)*Math.ceil(height/4)*16;if(pos+n>bytes.length)throw Error('Carte ASTC vallée tronquée');mipmaps.push({width,height,data:bytes.subarray(pos,pos+n)});pos+=n;}
 if(pos!==bytes.length)throw Error('Carte ASTC vallée invalide');
 return mipmaps;
}
async function loadValleyTexture(spec){
 const r=await fetch(new URL('./assets/vallee/astc/'+spec[2]+'.pwt.gz?v=1',import.meta.url));
 if(!r.ok)throw Error('Texture ASTC indisponible ('+r.status+')');
 let b=await r.arrayBuffer();
 const magic=new Uint8Array(b,0,Math.min(2,b.byteLength));
 if(magic[0]===31&&magic[1]===139){
  if(typeof DecompressionStream==='function')b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  else{const {gunzipSync}=await import('./vendor/fflate.module.js');return unpackValleyTexture(gunzipSync(new Uint8Array(b)),spec);}
 }
 return unpackValleyTexture(new Uint8Array(b),spec);
}
function replacement(T,s,mipmaps,spec){
 const t=new T.CompressedTexture(mipmaps,spec[3],spec[4],T.RGBA_ASTC_4x4_Format,T.UnsignedByteType);
 // Do not call Texture.copy(): it would overwrite the compressed Texture source and format.
 for(const k of ['name','mapping','channel','wrapS','wrapT','magFilter','minFilter','anisotropy','matrixAutoUpdate','rotation','colorSpace','premultiplyAlpha','unpackAlignment'])if(s[k]!==undefined)t[k]=s[k];
 for(const k of ['offset','repeat','center','matrix'])if(s[k])t[k].copy(s[k]);
 t.flipY=false;t.generateMipmaps=false;t.needsUpdate=true;
 // Retain these small compressed mips so the existing GPU eviction mechanism
 // can unload and reload them across the refuge's double sas.
 return t;
}
export async function compressValleyMaps(T,root,renderer,kind){
 if(!T||!T.CompressedTexture||!renderer?.isWebGLRenderer||!renderer.extensions?.has('WEBGL_compressed_texture_astc')||!SPECS[kind])return root;
 const slots=new Map(),mats=new Set();
 root.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())if(m)mats.add(m);});
 for(const m of mats)for(const spec of SPECS[kind]){
  const [field,name,,width,height,srgb]=spec,t=m[field];
  if(t?.isTexture&&!t.isCompressedTexture&&!t.flipY&&t.name===name&&t.image?.width===width&&t.image?.height===height&&(t.colorSpace===T.SRGBColorSpace)===srgb){
   if(!slots.has(t))slots.set(t,{spec,fields:[]});
   slots.get(t).fields.push([m,field]);
  }
 }
 const downloads=new Map(),done=[];
 await Promise.all([...slots].map(async([old,{spec,fields}])=>{
  try{
   if(!downloads.has(spec[2]))downloads.set(spec[2],loadValleyTexture(spec));
   const mipmaps=await downloads.get(spec[2]),t=replacement(T,old,mipmaps,spec);
   for(const [m,k] of fields){m[k]=t;m.needsUpdate=true;}
   done.push(old);
  }catch(err){console.warn('Vallée / texture source conservée',spec[2],err?.message||err);}
 }));
 // Originals are embedded in the untouched GLB. Keep an original if any material still references it.
 const used=new Set([...mats].flatMap(m=>Object.values(m).filter(t=>t?.isTexture)));
 for(const old of done)if(!used.has(old))old.dispose();
 return root;
}
