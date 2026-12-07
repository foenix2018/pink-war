import {NodeIO} from '@gltf-transform/core';
import {prune,dedup,weld,quantize,textureCompress,simplifyPrimitive} from '@gltf-transform/functions';
import {KHRMeshQuantization} from '@gltf-transform/extensions';
import {MeshoptSimplifier} from 'meshoptimizer';
import sharp from 'sharp';
import {retouchVoss} from './voss-retouches.mjs';
import {writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
const io=new NodeIO().registerExtensions([KHRMeshQuantization]);
for(const id of ['mara-voss','technicien-aegis']){
 const d=await io.read('models/'+id+'.glb');
 if(id==='mara-voss')await retouchVoss(d);
 for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())if(['Teeth','Tongue'].includes(p.getMaterial()?.getName())){m.removePrimitive(p);p.dispose();}
 await d.transform(prune({keepAttributes:false}),dedup(),weld());
 if(id==='mara-voss'){
  await MeshoptSimplifier.ready;
  for(const p of d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()))if(p.getMaterial()?.getName()==='Hair')simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:.55,error:.008,lockBorder:true});
 }
 await d.transform(quantize({quantizePosition:15}),textureCompress({encoder:sharp,targetFormat:'jpeg',slots:/baseColorTexture|metallicRoughnessTexture|normalTexture/,resize:[512,512],quality:84}),dedup(),prune());
 for(const tex of d.getRoot().listTextures()){
  if(tex.getMimeType()!=='image/png')continue;
  const bytes=tex.getImage(), hi=/hair|look_/.test(tex.getName()), max=hi?512:256;
  tex.setImage(await sharp(bytes).resize({width:max,height:max,fit:'inside',withoutEnlargement:true}).png({palette:true,quality:90,effort:9}).toBuffer());
 }
 if(d.getRoot().listSkins().length!==1||!d.getRoot().listAnimations().length)throw new Error('model lacks rig or idle');
 const bin=await io.writeBinary(d), gz=gzipSync(bin,{level:9});
 await writeFile('models/'+id+'.mobile.glb.gz',gz);
 console.log(id,bin.byteLength,gz.length,d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((a,p)=>a+p.getIndices().getCount()/3,0));
}
