/* Convert vendor-pinned CC0 Tevy ambulance GLB to a Blender-compatible GLB.
   Node.js: node prepare_ambulance.cjs [download-directory]
   See README.md for pinned dependencies and upstream license. */
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const dir=path.resolve(process.argv[2]||__dirname);
const read=(name,expected)=>{
 const bytes=fs.readFileSync(path.join(dir,name));
 if(expected&&crypto.createHash('sha256').update(bytes).digest('hex')!==expected)throw new Error('Invalid pinned file: '+name);
 return bytes;
};
function png(w,h,pix){
 const u=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b;};
 const crc=b=>{let v=0xffffffff;for(const x of b){v^=x;for(let i=0;i<8;i++)v=(v>>>1)^(v&1?0xedb88320:0);}return (v^0xffffffff)>>>0;};
 const chunk=(tag,data)=>{const a=Buffer.concat([Buffer.from(tag),data]);return Buffer.concat([u(data.length),a,u(crc(a))]);};
 const rows=Buffer.alloc((4*w+1)*h),stride=4*w;
 for(let y=0;y<h;y++)Buffer.from(pix.buffer,pix.byteOffset+y*stride,stride).copy(rows,y*(stride+1)+1);
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',Buffer.concat([u(w),u(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',zlib.deflateSync(rows,{level:8})),chunk('IEND',Buffer.alloc(0))]);
}
(async()=>{
 const gb=read('tevy.glb','f9df82b28127c3cd6706b47eba1e6170b88f81075fce713c5224628843f751c0');
 const jl=gb.readUInt32LE(12),d=JSON.parse(gb.subarray(20,20+jl)), bin=gb.subarray(28+jl);
 read('meshopt.mjs','784315b6959c85459eab77f51776158cc381d7e7d77b919ff7c4935f088a7c5c');
 read('basis.cjs','8478b5b6d6b74e7d3082b89f6417321d8d1dc0307f2b30d4484bb11b441696a1');
 const {MeshoptDecoder}=await import(path.join(dir,'meshopt.mjs'));await MeshoptDecoder.ready;
 const Basis=await require(path.join(dir,'basis.cjs'))({wasmBinary:read('basis_transcoder.wasm','6cf17dc889352c42e9acf8897107978d127005fe3386c36a0e3845e27967630a')});
 Basis.initializeBasis();
 const images=new Map(d.images.map(i=>[i.bufferView,i]));
 const chunks=[];let cursor=0;
 for(const [idx,v] of d.bufferViews.entries()){
  let data;
  const ex=v.extensions?.EXT_meshopt_compression;
  if(ex){
   data=Buffer.alloc(ex.count*ex.byteStride);const source=bin.subarray(ex.byteOffset||0,(ex.byteOffset||0)+ex.byteLength);
   MeshoptDecoder.decodeGltfBuffer(data,ex.count,ex.byteStride,source,ex.mode,ex.filter);
   delete v.extensions.EXT_meshopt_compression;if(!Object.keys(v.extensions).length)delete v.extensions;
  }else if(images.has(idx)){
   const image=images.get(idx), from=v.byteOffset||0, f=new Basis.KTX2File(new Uint8Array(bin.subarray(from,from+v.byteLength)));
   if(!f.isValid()||!f.startTranscoding())throw Error('Invalid upstream texture '+image.name);
   const p=new Uint8Array(f.getImageTranscodedSizeInBytes(0,0,0,13));
   if(!f.transcodeImage(p,0,0,0,13,0,-1,-1))throw Error('Could not decode '+image.name);
   data=png(f.getWidth(),f.getHeight(),p);f.close();f.delete();image.mimeType='image/png';
   if(process.env.PREVIEW_ATLAS==='1')fs.writeFileSync(path.join(dir,image.name+'.png'),data);
  }else{const offset=v.byteOffset||0;data=bin.subarray(offset,offset+v.byteLength);}
  v.buffer=0;v.byteOffset=cursor;v.byteLength=data.length;
  const pad=Buffer.alloc((-data.length)&3);chunks.push(data,pad);cursor+=data.length+pad.length;
 }
 for(const tex of d.textures){tex.source=tex.extensions.KHR_texture_basisu.source;delete tex.extensions.KHR_texture_basisu;if(!Object.keys(tex.extensions).length)delete tex.extensions;}
 for(const arr of [d.extensionsUsed,d.extensionsRequired])for(let i=arr.length-1;i>=0;i--)if(['KHR_texture_basisu','EXT_meshopt_compression'].includes(arr[i]))arr.splice(i,1);
 d.buffers=[{byteLength:cursor}];
 let j=Buffer.from(JSON.stringify(d));j=Buffer.concat([j,Buffer.alloc((-j.length)&3,32)]);
 const head=Buffer.alloc(20),bHead=Buffer.alloc(8);head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+j.length+cursor,8);head.writeUInt32LE(j.length,12);head.write('JSON',16);bHead.writeUInt32LE(cursor,0);bHead.write('BIN\0',4,'ascii');
 fs.writeFileSync(path.join(dir,'ambulance-tevy-v1-blender.glb'),Buffer.concat([head,j,bHead,...chunks]));
})().catch(err=>{process.stderr.write(String(err.stack));process.exitCode=1;});
