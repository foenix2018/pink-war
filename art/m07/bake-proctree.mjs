// Offline only: PROCTREE_DIR points at github.com/SamG-Coder/ProcThreeTree
// commit 621cec1bae31a1019d4b7c4ce9482cd0019d2f0e (MIT). Requires Three.js and sharp.
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {deflateRawSync} from 'node:zlib';
const sharp=createRequire(import.meta.url)('sharp');
const {createTree,createMeshLOD}=await import(pathToFileURL(resolve(process.env.PROCTREE_DIR,'src/index.js')));
const out=resolve('dist/assets/m07-proctree');
await mkdir(out,{recursive:true});
const catalog={};
for(const [id,species,seed,height] of [['sapin','European Silver Fir',7012,10.7],['hetre','European Beech',7313,8.55]]){
 const full=createTree({species,seed,resolution:256,barkResolution:256,leafOpacity:1});
 const inv=height/(full.bounds.max.y-full.bounds.min.y);
 const encode=a=>deflateRawSync(Buffer.from(a.buffer,a.byteOffset,a.byteLength),{level:9}).toString('base64');
 catalog[id]={};
 for(const [lod,factor] of [['near',.009],['mid',.00045]]){
  const reduced=createMeshLOD(full,factor);
  const position=[],color=[],normal=[],uv=[],indices=[],groups=[];
  for(const [material,child] of reduced.children.entries()){
   const g=child.geometry,a=g.attributes,offset=position.length/3,start=indices.length;
   for(let i=0;i<a.position.count;i++){
    position.push(Math.round(a.position.getX(i)*inv*2048),Math.round((a.position.getY(i)*inv-.16)*2048),Math.round(a.position.getZ(i)*inv*2048));
    for(let k=0;k<3;k++){
     normal.push(Math.round(Math.min(1,Math.max(-1,a.normal.array[3*i+k]))*127));
     color.push(Math.round(Math.min(1,Math.max(0,a.color.array[3*i+k]))*255));
    }
    const u=a.uv.getX(i),v=a.uv.getY(i);
    uv.push(u,v);
   }
   for(const i of g.index.array)indices.push(i+offset);
   groups.push([start,indices.length-start,material]);
  }
  if(Math.max(...indices)>65535||position.some(x=>Math.abs(x)>32767))throw Error('Mesh outside packed limits');
  catalog[id][lod]={groups,position:encode(Int16Array.from(position)),normal:encode(Int8Array.from(normal)),color:encode(Uint8Array.from(color)),uv:encode(Float32Array.from(uv)),index:encode(Uint16Array.from(indices))};
  console.log(id,lod,reduced.stats.triangles);
 }
 for(const [label,map] of [['bark',full.maps.bark.albedo],['normal',full.maps.bark.normal],['leaf',full.maps.leaf.albedo]]){
  const {data,width,height}=map.image;
  await sharp(data,{raw:{width,height,channels:4}}).webp({quality:label==='normal'?79:87,alphaQuality:96,effort:5}).toFile(resolve(out,`${id}-${label}.webp`));
 }
}
await writeFile(resolve('dist/m07-proctree-data.js'),'// ProcThreeTree (MIT), offline baked meshes. See assets/m07-proctree/LICENSE.\nexport const M07_PROC_MESHES = '+JSON.stringify(catalog)+';\n');
