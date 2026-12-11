import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

export const ARCHIVE_ASSETS=[
 new URL('./assets/m14/archive-rack.pwm.gz',import.meta.url),
 new URL('./assets/m14/archive-rack-bridge.pwm.gz',import.meta.url),
];
const labels=['01 · Index humain','02 · Conservation','03 · Profils IA','04 · Transitions'];
export function planM14ArchiveRacks(props){
 const racks=props.filter(p=>p.material==='rack'&&p.id.startsWith('data-prop-'))
  .sort((a,b)=>a.x-b.x||a.z-b.z).map((p,i)=>({...p,yaw:i%2?Math.PI:0,label:labels[i]}));
 const routes=[];
 for(const a of racks.filter(p=>p.yaw===0)){
  const b=racks.find(p=>p.x===a.x&&p.y===a.y&&Math.abs(p.z-a.z-20.52)<.02);
  if(b)routes.push({x:a.x,y:a.y,z:(a.z+b.z)/2,yaw:0,a:a.id,b:b.id});
 }
 return {racks,routes};
}
export function createM14ArchiveRacks(T,parent,{racks,routes},oldLoom,{fetchImpl=globalThis.fetch,canvasFactory=()=>globalThis.document?.createElement('canvas'),compact=false}={}){
 const root=new T.Group();root.name='M14 / quatre baies serveurs des Archives';parent.add(root);
 const make=(color,roughness,metalness,emissive,emissiveIntensity)=>
  new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity});
 const palette={
  dark:make(0x263542,.70,.32,0x293d53,.36),steel:make(0x8c9ea8,.45,.58,0x697f90,.37),
  cable:make(0x131e29,.75,.22,0x243b51,.34),
  amber:new T.MeshBasicMaterial({color:0xe6b77c,toneMapped:false}),
  lit:new T.MeshBasicMaterial({color:0x84b9d1,toneMapped:false}),
 };
 const shadows=createContactShadows(T,root,racks.length,{name:'M14 / baies : ombres',rectangular:true,opacity:.72});
 shadows.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shadows.update(racks.map(p=>({x:p.x,z:p.z,y:p.y+.021,w:p.w+.42,d:p.d+.42})));});
 const tags=[];
 function addTag(p){
  const c=canvasFactory();if(!c)return;
  c.width=compact?256:512;c.height=compact?32:64;
  const ctx=c.getContext('2d');if(!ctx)return;
  ctx.setTransform(c.width/512,0,0,c.height/64,0,0);
  ctx.fillStyle='#101d27';ctx.fillRect(0,0,512,64);
  ctx.fillStyle='#628698';ctx.fillRect(12,14,9,36);
  ctx.font='600 25px monospace';ctx.fillStyle='#bfd4db';ctx.fillText(p.label.toUpperCase(),38,41,448);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  const g=new T.PlaneGeometry(1.02,.133);
  const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});
  const mesh=new T.Mesh(g,m);mesh.name=p.label;mesh.rotation.y=p.yaw;
  mesh.position.set(p.x+Math.cos(p.yaw)*-.966,p.y+2.788,p.z+Math.cos(p.yaw)*1.319);root.add(mesh);tags.push(mesh);
 }
 let parts=[],disposed=false,mode='loading',bytes=0,triangles=0;
 const pose=new T.Object3D();
 function attach(primitives,positions,title){
  for(const p of primitives){
   const m=new T.InstancedMesh(p.geometry,palette[p.material],positions.length);
   for(const [i,s] of positions.entries()){
    pose.position.set(s.x,s.y,s.z);pose.rotation.y=s.yaw;pose.updateMatrix();m.setMatrixAt(i,pose.matrix);
   }
   m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.name=title+' / '+p.material;
   m.receiveShadow=p.material!=='lit'&&p.material!=='amber';m.userData.noWorldShadow=true;
   root.add(m);parts.push(m);
  }
 }
 const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
 // Lightweight safe fallback with the same footprint and overhead source route.
 attach([{material:'dark',geometry:box(3.43,2.77,2.33,0,1.52,0)},
  {material:'steel',geometry:box(3.73,.19,2.78,0,.105,0)},
  {material:'steel',geometry:box(3.73,.13,2.74,0,3.015,0)},
  {material:'dark',geometry:box(1.15,.22,.85,0,3.19,0)},
  {material:'lit',geometry:box(2.84,.041,.039,0,2.63,1.181)}],racks,'Baie de secours');
 function clear(){
  for(const m of parts){m.geometry.dispose();m.dispose();m.removeFromParent();}
  parts=[];
 }
 const ready=(async()=>{
  try{
   const responses=await Promise.all(ARCHIVE_ASSETS.map(url=>fetchImpl(url,{signal:globalThis.AbortSignal?.timeout?.(6000)})));
   if(responses.some(r=>!r.ok))throw Error('Modèle de baie indisponible');
   const packed=await Promise.all(responses.map(async r=>new Uint8Array(await r.arrayBuffer())));
   if(disposed)return false;
   if(packed[0].length>68000||packed[1].length>48000)throw Error('Archivage hors budget réseau');
   const models=packed.map(data=>{const b=gunzipSync(data);return parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));});
   if(models.some((m,i)=>m.triangles<=0||m.triangles>[5100,2500][i]||m.primitives.length!==(i===0?5:4)
        ||new Set(m.primitives.map(a=>a.material)).size!==m.primitives.length
        ||m.primitives.some(p=>!Object.hasOwn(palette,p.material)))){
    for(const m of models)for(const p of m.primitives)p.geometry.dispose();
    throw Error('Archivage hors budget géométrique');
   }
   clear();attach(models[0].primitives,racks,'Baies');attach(models[1].primitives,routes,'Chemins de câbles');
   for(const p of racks)addTag(p);
   for(const m of oldLoom?.children??[])if(m.name.startsWith('convergence-donnees / '))m.visible=false;
   mode='blender';bytes=packed.reduce((n,p)=>n+p.length,0);triangles=models[0].triangles*racks.length+models[1].triangles*routes.length;
   return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,stats:()=>({mode,bytes,triangles,racks:racks.length,routes:routes.length,batches:parts.length,tags:tags.length}),dispose(){
  if(disposed)return;disposed=true;clear();unwatch();shadows.dispose();
  for(const m of tags){m.geometry.dispose();m.material.map.dispose();m.material.dispose();}
  for(const m of Object.values(palette))m.dispose();root.removeFromParent();
 }};
}
