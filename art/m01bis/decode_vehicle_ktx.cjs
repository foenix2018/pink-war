// Offline only: the game does not need a Basis worker for these derivatives.
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const [file,out,basisJS,basisWasm]=process.argv.slice(2);
 fs.mkdirSync(out,{recursive:true});
 fs.copyFileSync(basisJS,path.join(out,'basis.cjs'));
 const basis=await require(path.resolve(out,'basis.cjs'))({wasmBinary:fs.readFileSync(basisWasm)});
 basis.initializeBasis();
 const g=fs.readFileSync(file),n=g.readUInt32LE(12),j=JSON.parse(g.subarray(20,20+n));
 for(const [i,image] of j.images.entries()){
  const v=j.bufferViews[image.bufferView],o=28+n+(v.byteOffset||0);
  const k=new basis.KTX2File(new Uint8Array(g.subarray(o,o+v.byteLength)));
  if(!k.isValid()||!k.startTranscoding())throw Error('KTX incompatible');
  let mip=0;while(mip+1<k.getLevels()&&Math.max(k.getWidth(),k.getHeight())/2**mip>512)mip++;
  const level=k.getImageLevelInfo(mip,0,0),pixels=new Uint8Array(k.getImageTranscodedSizeInBytes(mip,0,0,13));
  if(!k.transcodeImage(pixels,mip,0,0,13,0,-1,-1))throw Error('échec du transcodage');
  fs.writeFileSync(path.join(out,i+'.rgba'),pixels);
  fs.writeFileSync(path.join(out,i+'.json'),JSON.stringify([level.origWidth,level.origHeight]));
  k.close();k.delete();
 }
})().catch(err=>{console.error(err);process.exit(1)});
