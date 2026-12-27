// N02, Les Profondeurs. Existing Blender-authored battery asset from the
// campaign workshop, transformed as a removable energy module; no new mesh.
export const CELL_SOURCE=Object.freeze({x:35.4,z:81.65,radius:1.04});
export const CELL_SEAT=Object.freeze({x:30.86,y:.88,z:87.40});
export const createCellState=()=>({carrying:false,installing:0});
export function cellInteraction(state,stage,nearSource,nearSeat,loaded=true){
 if(stage!==4)return null;
 if(!loaded)return nearSeat?'connect':null;
 if(state.installing>0)return null;
 if(!state.carrying&&nearSource)return 'take';
 if(state.carrying&&nearSeat)return 'install';
 return null;
}
export function stepCell(state,dt){
 if(state.installing<=0)return false;
 state.installing=Math.max(0,state.installing-Math.max(0,dt));
 if(state.installing===0){state.carrying=false;return true;}
 return false;
}
export async function loadCell(T,scene){
 const path=new URL('./assets/m20-workshop/battery.glb.gz',import.meta.url);
 const [res,{GLTFLoader}]=await Promise.all([fetch(path),import('./vendor/s19-gltf-loader.js')]);
 if(!res.ok)throw Error('Cellule énergie N02 : '+res.status);
 const raw=await res.arrayBuffer(),bytes=new Uint8Array(raw);
 const buf=bytes[0]===31&&bytes[1]===139?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():raw;
 const {scene:model}=await new GLTFLoader().parseAsync(buf,new URL('.',path).href);
 const bounds=new T.Box3().setFromObject(model),s=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 const scale=.43/Math.max(s.x,s.y,s.z);model.position.copy(center).multiplyScalar(-scale);model.position.y-=bounds.min.y*scale-center.y*scale;model.scale.setScalar(scale);
 const cell=new T.Group();cell.name='N02 / Cellule amovible Blender';cell.add(model);scene.add(cell);
 cell.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}o.userData.noCeilingCollision=true;});
 const goal=new T.Vector3();return {group:cell,update(p,stage,state,dt){
  cell.visible=stage>=3&&Math.hypot(p.x-32,p.z-85)<12;
  if(stage>=5||state.installing)goal.set(CELL_SEAT.x,CELL_SEAT.y,CELL_SEAT.z);
  else if(state.carrying)goal.set(p.x-Math.sin(p.yaw)*.72,(p.y||0)+1.17,p.z-Math.cos(p.yaw)*.72);
  else goal.set(35.4,1.32,80.75);
  if(!cell.userData.positioned){cell.position.copy(goal);cell.userData.positioned=true;}
  else cell.position.lerp(goal,1-Math.exp(-Math.max(0,dt)*12));
 }};
}
