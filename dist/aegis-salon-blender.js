import {merge} from './geo.js';
import {finishMaterial} from './aegis-material-finishes.js';
import {fetchPinkBinary} from './pink-binary-payload.js';

const url=new URL('./assets/aegis-blender/salon.glb.gz',import.meta.url);
export const SALON_BYTES=177152;
export const SALON_PLACEMENTS=Object.freeze([
 {id:'salon-sofa',x:-2.28,y:.022,z:-1.50,angle:Math.PI/2,accent:'Tissu rose'},
 {id:'salon-sofa',x:2.28,y:.022,z:-1.50,angle:-Math.PI/2,accent:'Tissu bleu'},
 {id:'salon-table',x:0,y:0,z:-1.50,angle:0,accent:null},
].map(Object.freeze));

const sofaMaterial=new Set(['Acier patiné','Tissu neutre','Tissu rose','Tissu bleu','Cuir et joints','Métal brossé']);
const tableMaterial=new Set(['Cadres anthracite','Métal brossé','Écran sombre','Cuivre et outils','Néon bleu']);
export function retireLegacySalonFurniture(primitives){
 const removed={assises:0,table:0};
 for(const {material,geometry:g} of primitives){
  const sofa=sofaMaterial.has(material),table=tableMaterial.has(material),p=g.attributes.position,index=g.index;
  if((!sofa&&!table)||!index)continue;
  const keep=[];
  function within(i,which){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   // Original coordinates, before the V3 room relocation; never touch the rug,
   // television, wall face, or the props later installed on the table.
   if(which!==2&&material==='Tissu rose'&&y<.09)return false;
   if(which===0)return sofa&&x>-2.79&&x< -1.77&&y>-.01&&y<.932&&z>-.582&&z<2.584;
   if(which===1)return sofa&&x>1.77&&x<2.79&&y>-.01&&y<.932&&z>-.582&&z<2.584;
   return table&&Math.abs(x)<.499&&y>.031&&y<.637&&z>.205&&z<1.799;
  }
  for(let j=0;j<index.count;j+=3){
   const a=index.getX(j),b=index.getX(j+1),c=index.getX(j+2);
   if((within(a,0)&&within(b,0)&&within(c,0))||(within(a,1)&&within(b,1)&&within(c,1)))removed.assises++;
   else if(within(a,2)&&within(b,2)&&within(c,2))removed.table++;
   else keep.push(a,b,c);
  }
  if(keep.length!==index.count)g.setIndex(keep);
 }
 return removed;
}

export function fetchBlenderSalon(read=fetchPinkBinary){
 return read(url,{expectedBytes:SALON_BYTES,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70});
}
export async function makeBlenderSalon(T,materials,{finishes,low=false,read=fetchPinkBinary,bytesTask}={}){
 const [{GLTFLoader},bytes]=await Promise.all([
  import('./vendor/s19-gltf-loader.js'),
  bytesTask??fetchBlenderSalon(read)
 ]);
 if(!bytes)throw Error('Missing salon binary');
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
 const geometries=new Set(),mats=new Set();
 scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);mats.add(o.material);}});
 const disposeSource=()=>{for(const g of geometries)g.dispose();for(const m of mats)m.dispose();};
 const create=(color,r=.85)=>new T.MeshStandardMaterial({color,roughness:r,metalness:0});
 const walnut=finishMaterial(create(0xbbae96),finishes,'walnut'),darkWalnut=finishMaterial(create(0x9b8272),finishes,'walnut');
 const upholstery=materials.get('Tissu neutre')?.clone()??create(0x7d777c);
 upholstery.color.setHex(0x8c8787);upholstery.roughness=.92;
 const owned=[walnut,darkWalnut,upholstery],batches=new Map(),placed=[];
 const root=new T.Group();root.name='Salon / mobilier Blender, Vesper';
 scene.updateMatrixWorld(true);
 let triangles=0;
 try{
  for(const f of SALON_PLACEMENTS){
   const lookup={Walnut:walnut,DarkWalnut:darkWalnut,Graphite:materials.get('Cadres anthracite'),
    Steel:materials.get('Métal brossé'),Mattress:upholstery,Blanket:materials.get(f.accent),
    Binding:materials.get('Tissu neutre'),Linen:materials.get('Papier ivoire')};
   const node=scene.getObjectByName(f.id);
   if(!node)throw Error('Missing Blender salon assembly: '+f.id);
   let count=0;
   node.traverse(o=>{
    if(!o.isMesh)return;
    const m=lookup[o.material.name];
    if(!m)throw Error('Unknown salon finish: '+o.material.name);
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    g.applyMatrix4(o.matrixWorld).rotateY(f.angle).translate(f.x,f.y,f.z);
    if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g);count++;
   });
   if(!count)throw Error('Empty Blender salon assembly');
  }
  for(const [m,source] of batches){
   const g=merge(source);g.computeBoundingSphere();placed.push(g);triangles+=g.attributes.position.count/3;
   const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=!low;root.add(o);
  }
 }catch(error){for(const m of owned)m.dispose();for(const g of placed)g.dispose();throw error;}
 finally{disposeSource();for(const ps of batches.values())for(const g of ps)g.dispose();}
 return {root,stats:()=>({assemblies:SALON_PLACEMENTS.length,triangles,batches:root.children.length}),dispose(){root.removeFromParent();for(const g of placed)g.dispose();for(const m of owned)m.dispose();}};
}
