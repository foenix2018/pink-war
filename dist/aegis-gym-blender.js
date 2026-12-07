import {merge} from './geo.js';
import {finishMaterial} from './aegis-material-finishes.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {GYM_SERVICE_FURNITURE} from './aegis-gym-art.js';

const url=new URL('./assets/aegis-blender/gym.glb.gz',import.meta.url);
export const GYM_BYTES=316624;
export const GYM_PLACEMENTS=Object.freeze([
 {id:'gym-bench',x:GYM_SERVICE_FURNITURE[0].x,z:GYM_SERVICE_FURNITURE[0].z},
 {id:'gym-storage',x:GYM_SERVICE_FURNITURE[1].x,z:GYM_SERVICE_FURNITURE[1].z},
 {id:'gym-rower',x:7.30,z:10.14},
].map(Object.freeze));

const oldRowerFinishes=new Set(['Acier patiné','Cadres anthracite','Métal brossé','Cuir et joints','Tissu rose','Néon rose','Néon bleu']);
export function retireLegacyRower(primitives){
 let retired=0;
 for(const {material,geometry:g} of primitives){
  if(!oldRowerFinishes.has(material)||!g.index)continue;
  const keep=[],p=g.attributes.position,index=g.index;
  const local=i=>p.getX(i)>6.26&&p.getX(i)<8.51&&p.getY(i)>.021&&p.getY(i)<1.132&&Math.abs(p.getZ(i)-10.14)<.331;
  for(let j=0;j<index.count;j+=3){
   const a=index.getX(j),b=index.getX(j+1),c=index.getX(j+2);
   if(local(a)&&local(b)&&local(c))retired++;
   else keep.push(a,b,c);
  }
  if(keep.length!==index.count)g.setIndex(keep);
 }
 return retired;
}

export function fetchBlenderGym(read=fetchPinkBinary){
 return read(url,{expectedBytes:GYM_BYTES,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70});
}
export async function makeBlenderGym(T,materials,{finishes,low=false,read=fetchPinkBinary,bytesTask}={}){
 const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),bytesTask??fetchBlenderGym(read)]);
 if(!bytes)throw Error('Missing gym binary');
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
 const geometries=new Set(),mats=new Set();
 scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);mats.add(o.material);}});
 const make=(color,roughness=.85)=>new T.MeshStandardMaterial({color,roughness});
 const walnut=finishMaterial(make(0xa99886),finishes,'walnut'),ocean=make(0x466a70,.91),amber=make(0xb17e4b);
 ocean.map=materials.get('Cuir et joints')?.map??null;
 const owned=[walnut,ocean,amber],lookup={Walnut:walnut,Graphite:materials.get('Cadres anthracite'),
  Steel:materials.get('Métal brossé'),Mattress:ocean,Blanket:materials.get('Tissu bleu'),
  Binding:amber,Linen:materials.get('Papier ivoire')};
 const root=new T.Group(),batches=new Map(),placed=[];
 root.name='AEGIS / gym · mobilier et châssis Blender';
 let triangles=0;
 scene.updateMatrixWorld(true);
 try{
  for(const f of GYM_PLACEMENTS){
   const node=scene.getObjectByName(f.id);
   if(!node)throw Error('Missing gym assembly: '+f.id);
   let count=0;
   node.traverse(o=>{
    if(!o.isMesh)return;
    const m=lookup[o.material.name];
    if(!m)throw Error('Unknown gym finish: '+o.material.name);
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    g.applyMatrix4(o.matrixWorld).translate(f.x,0,f.z);
    if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g);count++;
   });
   if(!count)throw Error('Empty gym assembly: '+f.id);
  }
  for(const [m,source] of batches){
   const g=merge(source);g.computeBoundingSphere();placed.push(g);triangles+=g.attributes.position.count/3;
   const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=!low;root.add(o);
  }
 }catch(error){for(const m of owned)m.dispose();for(const g of placed)g.dispose();throw error;}
 finally{for(const g of geometries)g.dispose();for(const m of mats)m.dispose();for(const ps of batches.values())for(const g of ps)g.dispose();}
 return {root,stats:()=>({assemblies:GYM_PLACEMENTS.length,triangles,batches:root.children.length}),dispose(){root.removeFromParent();for(const g of placed)g.dispose();for(const m of owned)m.dispose();}};
}
