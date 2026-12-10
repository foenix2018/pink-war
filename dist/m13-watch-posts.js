import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {WATCH_POSTS} from './m13-watch-posts-plan.js';

export const WATCH_POST_MODEL=new URL('./assets/m13/watch-post.pwm.gz',import.meta.url);
export function createM13WatchPosts(T,parent,mats,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / vigies techniques';parent.add(group);
 const palette=Object.fromEntries([
  ['concrete','concrete',0x87919b],['trim','dark',0x667380],['steel','steel',0x8b9aa2]
 ].map(([k,source,c])=>{
  const m=mats[source].clone();m.color.setHex(c);m.roughness=.76;m.metalness=k==='concrete'?.04:.24;
  m.emissive.setHex(c);m.emissiveIntensity=.08;return [k,m];
 }));
 palette.glass=new T.MeshStandardMaterial({color:0x84a8ba,roughness:.31,metalness:.1,transparent:true,opacity:.22,
  depthWrite:false,forceSinglePass:true,side:T.DoubleSide});
 palette.lens=new T.MeshStandardMaterial({color:0xc2a188,emissive:0xffb77d,emissiveIntensity:.3,roughness:.49});
 let mode='loading',triangles=0,bytes=0,disposed=false;
 function add(geometry,material,y=0){
  const o=new T.InstancedMesh(geometry,palette[material],WATCH_POSTS.length),pose=new T.Object3D();
  for(const [i,p] of WATCH_POSTS.entries()){
   pose.position.set(p.x,p.y+y,p.z);pose.rotation.y=p.heading;pose.updateMatrix();o.setMatrixAt(i,pose.matrix);
  }
  o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=material!=='glass';o.userData.noWorldShadow=true;group.add(o);
 }
 function fallback(){
  add(new T.CylinderGeometry(.56,.76,.32,8),'concrete',.16);
  add(new T.CylinderGeometry(.36,.51,5.07,8),'steel',2.83);
  add(new T.BoxGeometry(1.40,.75,1.42),'trim',5.9);
  mode='native';
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(WATCH_POST_MODEL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Vigies indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),p=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(p.triangles<=0||p.triangles>1350||p.primitives.length!==5||p.primitives.some(q=>!palette[q.material])){
    for(const q of p.primitives)q.geometry.dispose();throw Error('Vigies hors budget');
   }
   for(const {geometry,material} of p.primitives)add(geometry,material);
   mode='blender';triangles=p.triangles*WATCH_POSTS.length;bytes=packed.byteLength;return true;
  }catch{if(!disposed)fallback();return false;}
 })();
 return {ready,stats:()=>({mode,triangles,bytes,batches:group.children.length,posts:WATCH_POSTS.length}),dispose(){
  if(disposed)return;disposed=true;for(const o of group.children){o.geometry.dispose();o.dispose?.();}
  for(const m of Object.values(palette))m.dispose();group.clear();group.removeFromParent();
 }};
}
