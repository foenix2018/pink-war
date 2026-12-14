import {fetchPinkBinary} from './pink-binary-payload.js';

export const JANUS_WORKSHOP_BYTES=Object.freeze({convoyeur:96500,mesure:106624});
export function planJanusWorkshop(obstacles){
 const rows=obstacles.filter(o=>o.kind==='assembly'),out={convoyeur:[],mesure:[]};
 for(const a of obstacles.filter(o=>o.kind==='robot-arm')){
  const row=rows.find(o=>Math.abs(o.z-a.z)===4&&Math.abs(o.x-a.x)<o.hx-.72);
  (row?out.convoyeur:out.mesure).push({
   x:a.x,y:a.y||0,z:a.z,footScale:row?1:.81,yaw:row?(row.z>a.z?Math.PI:0):(a.z<40?-Math.PI*.33:Math.PI*.33),bounds:a
  });
 }
 return out;
}
export function attachJanusWorkshop(T,root,obstacles,{low=false,fallback,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='Ateliers JANUS / bras de convoyage et de métrologie';root.add(group);
 const placements=planJanusWorkshop(obstacles),owned=new Set(),instances=[];
 let gone=false;const facts={convoyeur:96500,mesure:106624,draws:0,triangles:0,failed:[]};
 const ready=Promise.all(Object.entries(placements).map(async([key,poses])=>{
  try{
   const url=new URL('./assets/m08/models/workshop/'+key+'.glb.gz?v=1',import.meta.url);
   const [{GLTFLoader},raw]=await Promise.all([import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(url,{
    fetchImpl,expectedBytes:JANUS_WORKSHOP_BYTES[key],valid:b=>String.fromCharCode(...b.slice(0,4))==='glTF'
   })]);
   if(gone)return;
   const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),new URL('.',url).href);
   scene.updateMatrixWorld(true);
   const pose=new T.Object3D(),m=new T.Matrix4();
   scene.traverse(n=>{
    if(!n.isMesh)return;
    if(gone){n.geometry.dispose();n.material.dispose();return;}
    owned.add(n.geometry);owned.add(n.material);
    const arr=new T.InstancedMesh(n.geometry,n.material,poses.length);
    arr.name='Blender / Ateliers JANUS / '+key+' / '+n.material.name;
    poses.forEach((p,i)=>{
     pose.position.set(p.x,p.y,p.z);pose.rotation.y=p.yaw;pose.scale.set(p.footScale,1,p.footScale);pose.updateMatrix();
     arr.setMatrixAt(i,m.multiplyMatrices(pose.matrix,n.matrixWorld));
    });
    arr.instanceMatrix.needsUpdate=true;arr.computeBoundingSphere();arr.receiveShadow=true;arr.castShadow=!low;
    instances.push(arr);group.add(arr);facts.draws++;
    facts.triangles+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3*poses.length;
   });
   if(!gone)facts[key]=poses.length;
  }catch(e){if(!gone){facts.failed.push(key);console.warn('JANUS / bras '+key+' : repli',e);fallback?.(poses.map(p=>p.bounds));}}
 }));
 return {ready,stats:()=>({...facts,failed:[...facts.failed]}),dispose(){
  if(gone)return;gone=true;group.removeFromParent();instances.forEach(i=>i.dispose());owned.forEach(x=>x.dispose());
 }};
}
