import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const url=new URL('./assets/m06/models/yard-logistics.glb.gz?v=108',import.meta.url);
export async function loadM06YardLogistics(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(url,{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèle du quai '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([
  new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  import('./vendor/s19-gltf-loader.js')
 ]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const colored=(base,color,roughness,metalness)=>{const m=base.clone();m.color.setHex(color);m.roughness=roughness;m.metalness=metalness;return m;};
 const mapped={
  cabPaint:colored(M.oxidised,0x799dad,.66,.23),bodyPaint:colored(M.oxidised,0xa2b4b1,.70,.24),
  aegisStripe:colored(M.oxidised,0xc57889,.73,.24),truckTimber:colored(M.slab,0x696052,.94,.02),
  truckGlass:new T.MeshStandardMaterial({color:0x9bcedc,roughness:.13,metalness:.2,transparent:true,opacity:.43,side:T.DoubleSide,depthWrite:false,envMapIntensity:.85})
 };
 const paintMap=new T.TextureLoader().load(new URL('./assets/m06/models/yard-painted-metal.webp?v=108',import.meta.url).href);
 paintMap.wrapS=paintMap.wrapT=T.RepeatWrapping;paintMap.colorSpace=T.SRGBColorSpace;
 for(const m of [mapped.cabPaint,mapped.bodyPaint,mapped.aegisStripe]){
  m.map=paintMap;m.normalScale.multiplyScalar(.48);
 }
 const local=new T.Group();local.name='M06 / logistique de la voie de service';
 const batches=new Assembly(),disposable=new Set();let sourceMeshes=0,triangles=0,tires=0;
 const contacts=[];
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,source=o.material,name=source.name;
  const m=mapped[name]||M[name];
  if(!m)throw Error('Matériau du quai absent : '+name);
  if(o.name.startsWith('Pneu')){
   g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
   contacts.push(b.min.y);tires++;
  }
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  batches.add(g,m,o.matrixWorld,!low&&name!=='truckGlass');triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(tires!==6||contacts.some(y=>y<-.01||y>.03)||sourceMeshes<80)throw Error('Emprise ou appuis du quai invalides');
 const meshes=batches.build(local);
 for(const mesh of meshes)mesh.receiveShadow=mesh.material!==mapped.truckGlass;
 for(const i of batches.items)i.geometry.dispose();batches.items.length=0;
 for(const o of disposable)o.dispose();
 // A single, static, transparent contact shade keeps tyre bases legible in
 // the compact mode, where dynamic truck shadows are intentionally disabled.
 const shade=document.createElement('canvas');shade.width=shade.height=64;
 const ctx=shade.getContext('2d');
 const grad=ctx.createRadialGradient(32,32,5,32,32,31);
 grad.addColorStop(0,'rgba(9,8,7,.6)');grad.addColorStop(.58,'rgba(9,8,7,.32)');grad.addColorStop(1,'rgba(9,8,7,0)');
 ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(shade);map.colorSpace=T.SRGBColorSpace;
 const shadow=new T.Mesh(new T.PlaneGeometry(3.55,7.3),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 shadow.name='Contact diffus du camion';shadow.rotation.x=-Math.PI/2;shadow.position.set(-18,.009,84);
 local.add(shadow);
 root.add(local);
 return {loaded:true,sourceMeshes,meshes:meshes.length+1,triangles:triangles+2,tires,contacts};
}
