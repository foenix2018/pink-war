import {fetchPinkBinary} from './pink-binary-payload.js';
import {M12_CIVIL_VANS} from './m12-civil-vans-plan.js';

export const CIVIL_VANS_MODEL=new URL('./assets/m12/civil-vans.glb.gz',import.meta.url);
export function createM12CivilVans(T,parent,{fetchImpl=globalThis.fetch,compact=false}={}){
 const group=new T.Group();group.name='AEGIS / Fourgons de secours';parent.add(group);
 const geometries=new Set(),materials=new Set(),textures=new Set();
 let disposed=false,loaded=false,batches=0,triangles=0;
 function release(){
  group.clear();for(const t of textures)t.dispose();
  for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
  geometries.clear();materials.clear();textures.clear();
 }
 const ready=(async()=>{
  try{
   const [{GLTFLoader},bytes]=await Promise.all([
    import('./vendor/s19-gltf-loader.js'),
    fetchPinkBinary(CIVIL_VANS_MODEL,{expectedBytes:566756,
     fetchImpl:url=>fetchImpl(url,{signal:globalThis.AbortSignal?.timeout?.(6000)}),
     valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})
   ]);
   if(disposed)return false;
   const {scene}=await new GLTFLoader().parseAsync(bytes.buffer);
   const parts=[];
   scene.traverse(o=>{
    if(!o.isMesh)return;
    parts.push(o);geometries.add(o.geometry);materials.add(o.material);
    for(const v of Object.values(o.material))if(v?.isTexture)textures.add(v);
   });
   if(disposed){release();return false;}
   const count=parts.reduce((sum,o)=>sum+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0);
   if(parts.length!==6||!Number.isInteger(count)||count<=0||count>7500)throw Error('Budget du fourgon dépassé');
   const pose=new T.Object3D();
   for(const part of parts){
    // Front windshield, driver-side and rear clear panes reveal the original
    // cabin; keep the frosted patient privacy glass distinct.
    const clear=part.material.name==='glass';
    if(clear){
     part.material.color.setHex(0x7394a6);part.material.transparent=true;
     part.material.opacity=.29;part.material.depthWrite=false;part.material.forceSinglePass=true;
     part.material.side=T.FrontSide;part.material.roughness=.29;part.material.metalness=.10;
    }
    const row=new T.InstancedMesh(part.geometry,part.material,M12_CIVIL_VANS.length);
    for(const [i,p] of M12_CIVIL_VANS.entries()){
     pose.position.set(p.x,p.y-.002,p.z);pose.rotation.y=p.yaw;pose.scale.setScalar(p.scale);
     pose.updateMatrix();row.setMatrixAt(i,pose.matrix);
    }
    row.instanceMatrix.needsUpdate=true;row.computeBoundingSphere();
    row.receiveShadow=!clear;row.castShadow=!compact&&!clear;row.userData.noWorldShadow=compact||clear;group.add(row);
   }
   // Ground contact remains readable with real-time shadow maps disabled.
   const pixels=new Uint8Array(32*64*4);
   for(let j=0;j<64;j++)for(let i=0;i<32;i++){
    const u=(i+.5)/16-1,v=(j+.5)/32-1;
    const edge=Math.hypot(u,Math.sign(v)*Math.max(0,Math.abs(v)-.57)/.43);
    pixels[(i+j*32)*4+3]=Math.round(115*Math.max(0,1-edge)**.85);
   }
   const shade=new T.DataTexture(pixels,32,64);shade.magFilter=T.LinearFilter;
   shade.minFilter=T.LinearFilter;shade.needsUpdate=true;textures.add(shade);
   const plane=new T.PlaneGeometry(3.2,7.9);plane.rotateX(-Math.PI/2);geometries.add(plane);
   const ink=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
   materials.add(ink);
   const contacts=new T.InstancedMesh(plane,ink,M12_CIVIL_VANS.length);
   for(const [i,p] of M12_CIVIL_VANS.entries()){
    pose.position.set(p.x,p.y+.006,p.z);pose.rotation.y=p.yaw;pose.scale.setScalar(p.scale);
    pose.updateMatrix();contacts.setMatrixAt(i,pose.matrix);
   }
   contacts.instanceMatrix.needsUpdate=true;contacts.computeBoundingSphere();contacts.userData.noWorldShadow=true;group.add(contacts);
   batches=parts.length;triangles=count*M12_CIVIL_VANS.length;loaded=true;
   return true;
  }catch(error){release();if(!disposed)console.warn('M12 / Fourgons de secours indisponibles',error);return false;}
 })();
 return {ready,isLoaded:()=>loaded,stats:()=>({loaded,batches,triangles}),
  dispose(){if(disposed)return;disposed=true;loaded=false;release();group.removeFromParent();}};
}
