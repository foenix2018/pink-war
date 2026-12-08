import {merge} from './geo.js';
import {fetchPinkBinary} from './pink-binary-payload.js';

const url=new URL('./assets/aegis-blender/atelier.glb.gz',import.meta.url);
export const ATELIER_BYTES=163220;
export const ATELIER_PARTS=Object.freeze(['atelier-cuve','atelier-support','atelier-cadre','atelier-berceau']);

export function loadAegisWorkshopKit(read=fetchPinkBinary){
 return loadAegisAssemblyKit({url,size:ATELIER_BYTES,names:ATELIER_PARTS,finishes:['Graphite','Steel','Blanket','Accent']},read);
}
export async function loadAegisAssemblyKit({url,size,names,finishes},read=fetchPinkBinary){
 const [{GLTFLoader},bytes]=await Promise.all([
  import('./vendor/s19-gltf-loader.js'),
  read(url,{expectedBytes:size,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})
 ]);
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
 const geometries=new Set(),mats=new Set(),parts=new Map();
 scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);mats.add(o.material);}});
 scene.updateMatrixWorld(true);
 let triangles=0;
 try{
  for(const name of names){
   const o=scene.getObjectByName(name),batches=new Map();if(!o)throw Error('Missing '+name);
   parts.set(name,batches);
   o.traverse(child=>{
    if(!child.isMesh)return;
    const finish=child.material.name;
    if(!finishes.includes(finish))throw Error('Unknown assembly finish: '+finish);
    const g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();
    g.applyMatrix4(child.matrixWorld);g.computeBoundingSphere();
    if(batches.has(finish)){g.dispose();throw Error('Unbatched assembly mesh: '+finish);}
    batches.set(finish,g);
   });
   if(!batches.size)throw Error('Empty '+name);
   triangles+=[...batches.values()].reduce((v,g)=>v+g.attributes.position.count/3,0);
  }
 }catch(error){for(const b of parts.values())for(const g of b.values())g.dispose();throw error;}
 finally{for(const g of geometries)g.dispose();for(const m of mats)m.dispose();}
 return {
  // Instances are merged per existing material across the bench. These objects
  // are static; document surfaces, transparent fluid and points remain live.
  mount(T,root,placements,materials,{low=false}={}){
   const items=new Map(),output=[],meshes=[];
   root.updateMatrixWorld(true);
   const fromWorld=root.matrixWorld.clone().invert();
   try{
    for(const [name,node] of placements){
     if(!parts.has(name))throw Error('Unrecognized assembly placement '+name);
     const transform=fromWorld.clone().multiply(node.matrixWorld);
     for(const [finish,g] of parts.get(name)){
      const mat=materials[finish];if(!mat)throw Error('Unmapped assembly finish '+finish);
      if(!items.has(mat))items.set(mat,[]);
      items.get(mat).push(g.clone().applyMatrix4(transform));
     }
    }
    for(const [m,source] of items){
     const g=merge(source);g.computeBoundingSphere();output.push(g);
     const mesh=new T.Mesh(g,m);mesh.name='AEGIS / Blender';mesh.receiveShadow=true;mesh.castShadow=!low;meshes.push(mesh);
    }
    root.add(...meshes);
    return {assemblies:placements.length,batches:output.length,triangles:output.reduce((v,g)=>v+g.attributes.position.count/3,0),geometries:output};
   }catch(error){for(const g of output)g.dispose();throw error;}
   finally{for(const list of items.values())for(const g of list)g.dispose();}
  },
  stats:()=>({models:parts.size,triangles}),
  dispose(){for(const b of parts.values())for(const g of b.values())g.dispose();parts.clear();}
 };
}
