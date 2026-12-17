import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const url=new URL('./assets/m06/models/yard-freight.glb.gz?v=109',import.meta.url);
const paintURL=new URL('./assets/m06/models/yard-painted-metal.webp?v=108',import.meta.url);
export async function loadM06YardFreight(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const r=await fetchImpl(url,{signal:AbortSignal.timeout?.(10000)});
 if(!r.ok||!r.body)throw Error('Modèle du fret '+r.status);
 const [bytes,{GLTFLoader}]=await Promise.all([
  new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  import('./vendor/s19-gltf-loader.js')
 ]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 let sourceMeshes=0,triangles=0,axles=0,wheels=0;
 const assembled=new Assembly(),disposable=new Set(),mapped={};
 const liveries={freightGrey:0x9ca4a7,freightBlue:0x52788f,freightOxide:0x825c52,freightGreen:0x67807c};
 const paintMap=new T.TextureLoader().load(paintURL.href);
 paintMap.wrapS=paintMap.wrapT=T.RepeatWrapping;paintMap.colorSpace=T.SRGBColorSpace;
 for(const [name,color] of Object.entries(liveries)){
  const m=M.oxidised.clone();m.color.setHex(color);m.roughness=.76;m.metalness=.32;m.normalScale.multiplyScalar(.47);
  m.map=paintMap;m.userData.tile=2.9;mapped[name]=m;
 }
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,source=o.material,name=source.name,m=mapped[name]||M[name];
  if(!m)throw Error('Matériau de fret absent : '+name);
  if(o.name.startsWith('Essieu'))axles++;
  if(o.name.startsWith('Roue')){
   g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
   if(Math.min(Math.abs((b.min.z+b.max.z)/2-97),Math.abs((b.min.z+b.max.z)/2-98.4))>.04||b.min.y<.133||b.min.y>.147)
    throw Error('Roue hors du rail');
   wheels++;
  }
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  assembled.add(g,m,o.matrixWorld,!low);triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(axles!==16||wheels!==32||!sourceMeshes)throw Error('Rame incomplète');
 const lot=new T.Group();lot.name='M06 / voie de fret et conteneur est';
 const meshes=assembled.build(lot);
 for(const m of meshes)m.receiveShadow=true;
 for(const i of assembled.items)i.geometry.dispose();assembled.items.length=0;
 for(const i of disposable)i.dispose();
 root.add(lot);
 return {loaded:true,sourceMeshes,meshes:meshes.length,triangles,axles,wheels};
}
