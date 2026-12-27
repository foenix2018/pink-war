// Rebuild Blender's reference collection directly from the playable floor plan.
import fs from 'node:fs';
import * as T from '../../../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../../../dist/vendor/addons/loaders/GLTFLoader.js';
import {createM04BisArt} from '../../../dist/m04bis-art.js';
import {buildCollisions} from '../../../dist/m04bis-layout.js';
T.TextureLoader.prototype.load=function(){return new T.Texture()};
GLTFLoader.prototype.loadAsync=async()=>({scene:new T.Group()});
const folder=process.argv[2],compact=process.argv[3]==='mobile';
fs.mkdirSync(folder,{recursive:true});
const groups=[];
let fixtures;
const art=createM04BisArt(T,new T.Scene(),{compact,bake(group,mesh,lights){
 const g=mesh.geometry,attrs=g.attributes;
 fixtures=lights;
 const data=['position','normal','uv'].map(k=>Buffer.from(attrs[k].array.buffer,attrs[k].array.byteOffset,attrs[k].array.byteLength));
 fs.writeFileSync(folder+'/'+groups.length+'.bin',Buffer.concat(data));
 groups.push({name:group.name,count:attrs.position.count,lit:!!mesh.material.isMeshStandardMaterial,base:mesh.material.color?.getHex()});
}});
art.build(buildCollisions());
fs.writeFileSync(folder+'/plan.json',JSON.stringify({groups,fixtures,compact,obstacles:buildCollisions()}));
console.log(art.stats(),groups.length);
