// Pin source version; fetch during deployment so no third-party request is needed in-game.
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../dist/assets/m01/cc0/',import.meta.url));
const source='https://tevy.dev/models/wrecked-sedan/v1/';
function validate(b){
  if(b.length<24||b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(4)!==2||b.readUInt32LE(8)!==b.length||b.readUInt32LE(16)!==0x4e4f534a)throw Error('Invalid GLB v2');
  const end=20+b.readUInt32LE(12);
  if(end>b.length)throw Error('Truncated GLB JSON');
  const j=JSON.parse(b.toString('utf8',20,end).trim());
  if(!j.meshes?.length||!j.scenes?.length)throw Error('GLB lacks meshes or scenes');
  for(const v of [...(j.buffers||[]),...(j.images||[])])if(v.uri&&!v.uri.startsWith('data:'))throw Error('GLB depends on external files');
  if((j.extensionsRequired||[]).includes('KHR_draco_mesh_compression'))throw Error('GLB requires an unconfigured Draco decoder');
}
await mkdir(dir,{recursive:true});
for(const lod of [1,2]){
 try{
  const filename=dir+'wrecked-sedan-v1-lod'+lod+'.glb';
  let b;
  try{b=await readFile(filename);}catch(e){if(e.code!=='ENOENT')throw e;}
  if(!b){
    const res=await fetch(source+'lod'+lod+'.glb',{signal:AbortSignal.timeout(45000)});
    if(!res.ok)throw Error('Asset download failed: '+res.status);
    b=Buffer.from(await res.arrayBuffer());
    if(b.length>8*1024*1024)throw Error('GLB exceeds asset size budget');
    validate(b);
    await writeFile(filename+'.tmp',b);await rename(filename+'.tmp',filename);
  }else validate(b);
  console.log('M01 CC0 car LOD'+lod+': '+b.length+' bytes');
 }catch(error){
  if(process.env.M01_ASSET_STRICT==='1')throw error;
  console.warn('M01: local GLB not available; browser may use pinned CORS source:',error.message);
 }
}
