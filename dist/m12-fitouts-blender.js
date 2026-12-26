import {fetchPinkBinary} from './pink-binary-payload.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {REFUGE_CAMP} from './m12-refuge-shell-plan.js';
import {civilBuildingParts,civilLocalToWorld} from './rigid-civil-buildings.js';
import {CORE_RACKS} from './m12-layout.js';

export function planN12Fitouts(roomPlan){
 const rows=[],put=(name,id,xyz,yaw=0,scale=[1,1,1])=>rows.push({name,id,x:xyz[0],y:xyz[1],z:xyz[2],yaw,scale});
 for(const f of roomPlan.furniture){
  const name=f.kind==='medical'?'ANNEX_COT':f.kind==='bench'?'REPAIR_BENCH':f.room==='assaut'?'DEFENCE_TERMINAL':'EVAC_TABLE';
  // Movement and shot pieces use the exact legacy local coordinate system.
  // Never rotate these independently of their collision layout.
  put(name,f.room,[f.x,f.y,f.z]);
 }
 for(const s of REFUGE_CAMP){
  const parts=civilBuildingParts(s).parts,yaw=(s.heading??0)*Math.PI/2;
  if(s.id!=='m12-triage')for(const f of parts.filter(p=>p.id.startsWith('cot-base-')))put(s.profile==='medical'?'MEDICAL_CAMP_COT':'REST_CAMP_COT',s.id+'-'+f.id,civilLocalToWorld(s,f.u,0,f.v),yaw,[1,1,f.d/2]);
  const rack=parts.find(p=>p.id==='rack-body');
  if(rack)put('CAMP_RACK_FRAME',s.id+'-rack',civilLocalToWorld(s,rack.u,0,rack.v-.22),yaw,[rack.w,1,1]);
  for(const [i,f] of parts.filter(p=>p.id==='supply-case').entries())put(i%2?'CAMP_CASE_IVORY':'CAMP_CASE_GREEN',s.id+'-case-'+i,civilLocalToWorld(s,f.u,f.y-.146,f.v),yaw);
 }
 put('FIRE_BOX','entree',[-109.4,4,50.93],Math.PI/2);
 put('BREACH_REPAIR_CASE','breche',[-97,11.115,-31]);
 put('EVAC_SUPPLY_CASE','evacuation',[123,5.115,55]);
 for(const [i,r] of CORE_RACKS.entries())put(i===0?'CORE_DIAGNOSTIC':i%3===2?'CORE_RACK_EMPTY':'CORE_RACK','noyau',[r.x,r.y,r.z]);
 return rows;
}
function free(s,{materials=true}={}){const gs=new Set(),ms=new Set(),ts=new Set();s?.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(materials)for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const t of Object.values(m))if(t?.isTexture)ts.add(t);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());s?.removeFromParent();}
export async function attachN12FitoutsBlender(T,root,roomPlan,{compact,fallbacks}){
 const report={ready:false,active:false,variant:compact?'compact':'full',placements:0,trianglesPlaced:0,drawCalls:0,sourceFallback:fallbacks.reduce((n,f)=>n+f.triangles,0)};
 const group=new T.Group();group.name='M12 / équipements AEGIS Blender';group.visible=false;root.add(group);let source=null,disposed=false,atlas=null,temps=new Map(),retired=false;
 try{
  const rows=planN12Fitouts(roomPlan);const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const url=new URL('./assets/m12/obj/n12-aegis-fitouts'+(compact?'-compact':'')+'.glb.gz',import.meta.url),bytes=await fetchPinkBinary(url,{expectedBytes:compact?2093412:4708452,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70}),res=await new GLTFLoader().parseAsync(bytes.buffer,url.href.slice(0,url.href.lastIndexOf('/')+1));source=res.scene;source.updateMatrixWorld(true);
  for(const name of new Set(rows.map(r=>r.name))){
   const n=source.getObjectByName(name),meshes=[];n?.traverse(o=>{if(o.isMesh)meshes.push(o)});if(meshes.length!==1)throw Error('Missing Blender model '+name);const o=meshes[0];
   if(atlas&&atlas!==o.material)throw Error('Unexpected non-atlased fitout material');atlas=o.material;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.clearGroups();temps.set(name,g);
  }
  const batches=new Map(),rackInstances=new Map();report.uniqueTriangles=0;
  for(const r of rows){
   const m=new T.Matrix4().compose(new T.Vector3(r.x,r.y,r.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r.yaw),new T.Vector3(...r.scale));
   if(r.name.startsWith('CORE_')){if(!rackInstances.has(r.name))rackInstances.set(r.name,[]);rackInstances.get(r.name).push(m);report.placements++;continue;}
   const g=temps.get(r.name).clone().applyMatrix4(m),id=r.id.startsWith('m12-')?r.id.split('-').slice(0,2).join('-'):r.id;if(!batches.has(id))batches.set(id,[]);batches.get(id).push(g);report.placements++;
  }
  for(const [id,parts] of batches){const g=mergeGeometries(parts,false);if(!g)throw Error('FITOUT merge '+id);parts.forEach(p=>p.dispose());g.computeBoundingBox();g.computeBoundingSphere();const mesh=new T.Mesh(g,atlas);mesh.name='M12 Blender fitout / '+id;mesh.receiveShadow=false;mesh.castShadow=false;mesh.userData.noWorldShadow=true;mesh.userData.blenderAegisFitout=true;group.add(mesh);report.drawCalls++;const n=(g.index?.count||g.attributes.position.count)/3;report.trianglesPlaced+=n;report.uniqueTriangles+=n;}
  for(const [name,matrices] of rackInstances){const g=temps.get(name).clone(),mesh=new T.InstancedMesh(g,atlas,matrices.length);mesh.name='M12 Blender fitout / noyau '+name;mesh.receiveShadow=false;mesh.castShadow=false;mesh.userData.noWorldShadow=true;mesh.userData.blenderAegisFitout=true;matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.computeBoundingBox();group.add(mesh);const n=(g.index?.count||g.attributes.position.count)/3;report.drawCalls++;report.trianglesPlaced+=n*matrices.length;report.uniqueTriangles+=n;}
  temps.forEach(g=>g.dispose());temps.clear();report.anchors=rows;report.templateCount=new Set(rows.map(r=>r.name)).size;report.ready=true;report.active=true;group.visible=true;
  fallbacks.forEach(f=>f.dispose());retired=true;free(source,{materials:false});source=null;
 }catch(e){if(source)free(source);source=null;temps.forEach(g=>g.dispose());temps.clear();free(group,{materials:false});report.ready=true;report.error=e.message;report.active=false;console.warn('N12 Blender local equipment fallback:',e.message);}
 return {report,dispose(){if(disposed)return;disposed=true;if(source)free(source);free(group);if(!retired)fallbacks.forEach(f=>f.dispose());}};
}
