import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {FRAME_GRID,frameNode,domeFrameSupports} from './m12-dome-frame-plan.js';
import {RESONANCE_DOME as D} from './m12-refuge-dome.js';

export const DOME_FRAME_MODEL=new URL('./assets/m12/dome-frame.pwm.gz',import.meta.url);
export function createDomeFrame(T,parent,mats,{nearRoute,fetchImpl=fetch}={}){
 const group=new T.Group();group.name='AEGIS / charpente porteuse du dôme';parent.add(group);
 const steel=mats.steel.clone(),zinc=mats.steel.clone();
 steel.color.setHex(0xa6bac2);steel.metalness=.29;steel.roughness=.82;
 steel.emissive.setHex(0x41586a);steel.emissiveIntensity=.20; // broad moon bounce on the underside
 zinc.color.setHex(0xb4c4ca);zinc.metalness=.32;zinc.roughness=.76;
 zinc.emissive.setHex(0x515e66);zinc.emissiveIntensity=.20;
 const opal=new T.MeshStandardMaterial({color:0xc2b793,emissive:0xe1b875,emissiveIntensity:.69,roughness:.36});
 const palette={steel,zinc,dark:mats.dark,opal};
 let closed=false,mode='loading',triangles=0,bytes=0;
 function native(){
  const {segments,rings}=FRAME_GRID,items=[],pose=new T.Object3D(),axis=new T.Vector3(0,1,0);
  const beam=(a,b,w,depth=w)=>{
   const av=new T.Vector3(...a),d=new T.Vector3(...b).sub(av);
   pose.position.copy(av).addScaledVector(d,.5);pose.scale.set(w,d.length(),depth);
   pose.quaternion.setFromUnitVectors(axis,d.normalize());pose.updateMatrix();items.push(pose.matrix.clone());
  };
  for(let i=0;i<segments;i++){
   for(let j=1;j<=rings;j++){
    if(i%3===0)beam(frameNode(i,j-1),frameNode(i,j),.32,.42);
    if(j===1||j===5||j===8)beam(frameNode(i,j),frameNode(i+1,j),.24);
   }
  }
  for(const i of domeFrameSupports(nearRoute)){const [x,y,z]=frameNode(i,rings);beam([x,D.y,z],[x,y,z],.30);}
  const model=new T.InstancedMesh(new T.BoxGeometry(),mats.steel,items.length);
  items.forEach((m,i)=>model.setMatrixAt(i,m));model.computeBoundingSphere();group.add(model);
  mode='native';triangles=items.length*12;
 }
 const ready=(async()=>{
  try{
   const res=await fetchImpl(DOME_FRAME_MODEL);if(!res.ok)throw Error('Modèle du dôme indisponible');
   const packed=new Uint8Array(await res.arrayBuffer());if(closed)return;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>9000||model.primitives.length!==4||model.primitives.some(p=>!palette[p.material])){
    for(const p of model.primitives)p.geometry.dispose();
    throw Error('Modèle du dôme invalide');
   }
   for(const p of model.primitives){
    const o=new T.Mesh(p.geometry,palette[p.material]);o.name=group.name+' / '+p.material;
    o.userData.noWorldShadow=true;o.receiveShadow=true;group.add(o);
   }
   mode='blender';triangles=model.triangles;bytes=packed.byteLength;
  }catch{if(!closed)native();}
 })();
 return{ready,stats:()=>({mode,triangles,bytes,batches:group.children.length}),
  dispose(){if(closed)return;closed=true;for(const o of group.children){o.geometry.dispose();if(o.isInstancedMesh)o.dispose();}
   steel.dispose();zinc.dispose();opal.dispose();group.clear();group.removeFromParent();}};
}
