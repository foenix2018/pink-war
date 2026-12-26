import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
const FURN={helix:'EXIT_WORKSTATION',civils:'CIVIL_AID_STRETCHER',controle:'MONITOR_RACK_FALLBACK',barrage:'HYDRAULIC_LECTERN'};
const WALL={helix:'EXIT_WALL',civils:'MEDICAL_WALL',controle:'MONITOR_WALL_FALLBACK',barrage:'HYDRAULIC_WALL'};
export function planN11Fitouts(plan,{includeControl}){
 const rows=[],put=(name,id,x,y,z,yaw)=>rows.push({name,id,x,y,z,yaw});
 const allowed=id=>id!=='controle'||includeControl;
 for(const f of plan.furniture){if(!FURN[f.room]||!allowed(f.room))continue;
  const wall=plan.walls.find(w=>w.id===f.id.replace('-furn','-back'))??plan.walls.find(w=>w.room===f.room&&w.id?.endsWith('-back'));
  if(!wall)throw Error('Missing actual wall '+f.id);
  const back=Math.sign(wall.x-f.x);
  // +Z is back face of the template and its open work face is toward the doorway.
  put(FURN[f.room],f.room,f.x,f.y,f.z,back*Math.PI/2);
 }
 for(const s of plan.shelters){if(!WALL[s.room]||!allowed(s.room))continue;
  const f=plan.furniture.find(f=>f.room===s.room),wall=plan.walls.find(w=>w.id===f.id.replace('-furn','-back'))??plan.walls.find(w=>w.room===s.room&&w.id?.endsWith('-back'));
  if(!wall)throw Error('Missing actual shelter back '+s.room);const back=Math.sign(wall.x-f.x);
  // +Z of wall kit points into room from exact inside wall face.
  put(WALL[s.room],s.room+'-mur',wall.x-back*(wall.w/2),s.y,s.z,-back*Math.PI/2);
 }
 put('DRAINAGE_GRATE','acces',-30.9,25,-38.7,0);
 put('AEGIS_SERVICE_HATCH','aegis',99.1,32.001,-64.53,0);
 return rows;
}
function free(s,{materials=true}={}){const gs=new Set(),ms=new Set(),ts=new Set();s?.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(materials)for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const t of Object.values(m))if(t?.isTexture)ts.add(t);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());s?.removeFromParent();}
export async function attachN11FitoutsBlender(T,root,plan,{low,includeControl,fallbacks}){
 const report={ready:false,active:false,variant:low?'compact':'full',placements:0,trianglesPlaced:0,drawCalls:0,sourceFallback:fallbacks.reduce((n,f)=>n+f.stats().triangles,0)};
 const group=new T.Group();group.name='M11 / équipements et installations Blender';group.visible=false;root.add(group);let source=null,disposed=false,atlas=null,temps=new Map(),retired=false;
 try{
  const rows=planN11Fitouts(plan,{includeControl});const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const url=new URL('./assets/m11/obj/n11-vesper-fitouts'+(low?'-compact':'')+'.glb',import.meta.url),res=await new GLTFLoader().loadAsync(url.href);source=res.scene;source.updateMatrixWorld(true);
  for(const name of new Set(rows.map(r=>r.name))){
   const n=source.getObjectByName(name),meshes=[];n?.traverse(o=>{if(o.isMesh)meshes.push(o)});if(meshes.length!==1)throw Error('Missing Blender model '+name);const o=meshes[0];
   if(atlas&&atlas!==o.material)throw Error('Unexpected non-atlased fitout material');atlas=o.material;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.clearGroups();temps.set(name,g);
  }
  const batches=new Map();
  for(const r of rows){
   const g=temps.get(r.name).clone(),m=new T.Matrix4().compose(new T.Vector3(r.x,r.y,r.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r.yaw),new T.Vector3(1,1,1));g.applyMatrix4(m);
   const id=r.id.replace(/-mur$/,'');if(!batches.has(id))batches.set(id,[]);batches.get(id).push(g);report.placements++;
  }
  for(const [id,parts] of batches){const g=mergeGeometries(parts,false);if(!g)throw Error('FITOUT merge '+id);parts.forEach(p=>p.dispose());g.computeBoundingBox();g.computeBoundingSphere();const mesh=new T.Mesh(g,atlas);mesh.name='M11 Blender fitout / '+id;mesh.receiveShadow=false;mesh.castShadow=false;mesh.userData.noWorldShadow=true;mesh.userData.blenderVesperFitout=true;group.add(mesh);report.drawCalls++;report.trianglesPlaced+=(g.index?.count||g.attributes.position.count)/3;}
  temps.forEach(g=>g.dispose());temps.clear();report.anchors=rows;report.templateCount=new Set(rows.map(r=>r.name)).size;report.ready=true;report.active=true;group.visible=true;
  fallbacks.forEach(f=>f.dispose());retired=true;free(source,{materials:false});source=null;
 }catch(e){if(source)free(source);source=null;temps.forEach(g=>g.dispose());temps.clear();free(group,{materials:false});report.ready=true;report.error=e.message;report.active=false;console.warn('N11 Blender local equipment fallback:',e.message);}
 return {report,dispose(){if(disposed)return;disposed=true;if(source)free(source);free(group);if(!retired)fallbacks.forEach(f=>f.dispose());}};
}
