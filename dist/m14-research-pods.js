import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

export const RESEARCH_POD_ASSET=new URL('./assets/m14/research-pod.pwm.gz',import.meta.url);
export function createM14ResearchPods(T,parent,mats,props,{fetchImpl=globalThis.fetch}={}){
 const positions=props.filter(p=>p.material==='pod'&&p.id.startsWith('lab-'));
 const root=new T.Group();root.name='M14 / interfaces neurales de Recherche';parent.add(root);
 const slate=mats.dark.clone(),steel=mats.steel.clone();
 slate.color.setHex(0x465964);slate.emissive.setHex(0x314654);slate.emissiveIntensity=.33;
 steel.color.setHex(0x899aa1);steel.emissive.setHex(0x465d64);steel.emissiveIntensity=.34;
 const palette={
  slate,steel,
  ivory:new T.MeshStandardMaterial({color:0xbfc6bf,roughness:.62,metalness:.18,emissive:0x96a8a2,emissiveIntensity:.31}),
  copper:new T.MeshStandardMaterial({color:0x996c51,roughness:.49,metalness:.4,emissive:0x705543,emissiveIntensity:.39}),
  lit:new T.MeshBasicMaterial({color:0xffbd82,toneMapped:false}),
  glass:new T.MeshStandardMaterial({color:0x6da2b5,transparent:true,opacity:.18,metalness:.12,roughness:.22,depthWrite:false,forceSinglePass:true}),
 };
 const matrices=positions.map(p=>{const o=new T.Object3D();o.position.set(p.x,p.y,p.z);o.rotation.y=p.x<-100?Math.PI/2:-Math.PI/2;o.updateMatrix();return o.matrix.clone();});
 const shadows=createContactShadows(T,root,positions.length,{name:'M14 / appuis des cuves',opacity:.68});
 shadows.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shadows.update(positions.map(p=>({x:p.x,y:p.y+.021,z:p.z,w:3.03,d:3.06})));});
 let mode='loading',state='waiting',triangles=0,bytes=0,parts=[],disposed=false;
 function attach(primitives){
  parts=primitives.map(p=>{
   const dielectric=p.material==='glass',geo=p.geometry;
   const meshes=dielectric?matrices.map(m=>{
    const mesh=new T.Mesh(geo,palette.glass);mesh.applyMatrix4(m);return mesh;
   }):[new T.InstancedMesh(geo,palette[p.material],matrices.length)];
   for(const mesh of meshes){
    if(mesh.isInstancedMesh){matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();}
    mesh.name='Interface neurale / '+p.material;
    mesh.receiveShadow=!dielectric&&p.material!=='lit';mesh.userData.noWorldShadow=true;root.add(mesh);
   }
   return {geo,meshes};
  });
 }
 function clear(){for(const {geo,meshes} of parts){for(const m of meshes){m.removeFromParent();m.dispose?.();}geo.dispose();}parts=[];}
 const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
 attach([
  {material:'steel',geometry:box(2.6,.38,2.4,0,.19,0)},
  {material:'slate',geometry:box(1.7,2.45,.34,0,1.61,-.87)},
  {material:'ivory',geometry:box(2.37,.33,2.17,0,2.82,0)},
  {material:'glass',geometry:box(2.11,2.16,1.82,0,1.47,.05)},
 ]);
 const ready=(async()=>{
  try{
   const r=await fetchImpl(RESEARCH_POD_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Modèle de cuve indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   if(packed.length>42000)throw Error('Modèle hors budget réseau');
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>3000||model.primitives.length!==6||
       new Set(model.primitives.map(a=>a.material)).size!==6||
       model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Modèle hors budget géométrique');
   }
   clear();attach(model.primitives);mode='blender';bytes=packed.length;triangles=model.triangles;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,setState(done,active){
  state=done?'recorded':active?'scanning':'waiting';
  palette.lit.color.setHex(done?0x9be5bf:active?0x8ddcfa:0xffbd82);
 },stats:()=>({mode,state,triangles,bytes,pods:positions.length,batches:parts.reduce((n,p)=>n+p.meshes.length,0)}),dispose(){
  if(disposed)return;disposed=true;clear();unwatch();shadows.dispose();for(const m of Object.values(palette))m.dispose();root.removeFromParent();
 }};
}
