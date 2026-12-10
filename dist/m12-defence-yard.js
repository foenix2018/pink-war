import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {renderMidChapter} from './mid-chapter-spaces.js';
export const YARD_MODEL=new URL('./assets/m12/defence-yard.pwm.gz',import.meta.url);
export const yardCover=(x,z)=>[[35,-32],[48,-48],[54,-32]].some(([u,v])=>x===u&&z===v);
const filter=(plan,keep)=>Object.fromEntries(Object.entries(plan).map(([k,arr])=>
 [k,Array.isArray(arr)?arr.filter(o=>keep(o.room==='assaut'||o.id==='s12-assaut-0')):arr]));
export const withoutDefencePost=plan=>filter(plan,isPost=>!isPost);
export function createDefenceYard(T,parent,plan,mats,{low=false,fetchImpl=fetch}={}){
 const group=new T.Group();group.name='AEGIS / poste et couvertures de défense';parent.add(group);
 const make=(color,map,metalness,ambient)=>new T.MeshStandardMaterial({color,map:map?.map??null,metalness,roughness:.80,emissive:ambient,emissiveIntensity:.33});
 const materials={shell:make(0x9ca5a0,mats.concrete,.12,0x41494a),frame:make(0x667993,mats.steel,.38,0x3e4c59),
  metal:make(0xa6b6bb,mats.steel,.44,0x495c68),dark:make(0x323d49,null,.16,0x283642),
  amber:new T.MeshStandardMaterial({color:0xc9a272,emissive:0xd9a05f,emissiveIntensity:.64,roughness:.57})};
 let mode='loading',triangles=0,bytes=0,closed=false;
 function native(){
  renderMidChapter(T,group,{...filter(plan,i=>i),furniture:[]},{low});
  const profile=new T.Shape();
  [[-.322,0],[-.322,.18],[-.209,.64],[-.149,1.10],[.149,1.10],[.209,.64],[.322,.18],[.322,0]]
   .forEach(([z,y],i)=>i?profile.lineTo(-z,y):profile.moveTo(-z,y));profile.closePath();
  const g=new T.ExtrudeGeometry(profile,{depth:2.39,bevelEnabled:false});g.rotateY(Math.PI/2);
  for(const [x,z] of [[35,-32],[48,-48],[54,-32]]){
   const o=new T.Mesh(g,materials.shell);o.position.set(x-1.195,16,z);group.add(o);
  }
  mode='native';
 }
 const ready=(async()=>{
  try{
   const res=await fetchImpl(YARD_MODEL);if(!res.ok)throw Error('Modèle du poste indisponible');
   const packed=new Uint8Array(await res.arrayBuffer());if(closed)return;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(!model.triangles||model.triangles>4200||model.primitives.length!==5||model.primitives.some(p=>!materials[p.material])){
    for(const p of model.primitives)p.geometry.dispose();
    throw Error('Modèle du poste non valide');
   }
   for(const p of model.primitives){const o=new T.Mesh(p.geometry,materials[p.material]);o.name=group.name+' / '+p.material;o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);}
   mode='blender';triangles=model.triangles;bytes=packed.byteLength;
  }catch{if(!closed)native();}
 })();
 return{group,ready,stats:()=>({mode,triangles,bytes,batches:group.children.length}),
  dispose(){if(closed)return;closed=true;const owned=new Set(Object.values(materials)),geometries=new Set();group.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);if(o.material){owned.add(o.material);if(o.material.map?.isCanvasTexture)o.material.map.dispose();}if(o.isInstancedMesh)o.dispose();}});
   for(const g of geometries)g.dispose();for(const m of owned)m.dispose();group.clear();group.removeFromParent();}
 };
}
