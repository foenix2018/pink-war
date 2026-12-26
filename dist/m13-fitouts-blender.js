import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {planM13EverydayObjects} from './m13-room-objects.js';
import {DRESS_PROPS} from './m13-layout.js';

function free(s,{materials=true}={}){const gs=new Set(),ms=new Set(),ts=new Set();s?.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(materials)for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const t of Object.values(m))if(t?.isTexture)ts.add(t);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());s?.removeFromParent();}
const region=s=>s.id.startsWith('s13-')?s.id.replace(/^s13-/,'').replace(/-\d+$/,''):s.id;
export async function attachM13FitoutsBlender(T,root,roomPlan,{compact,fallback}){
 const report={ready:false,active:false,variant:compact?'compact':'full',placements:0,trianglesPlaced:0,uniqueTriangles:0,drawCalls:0,sourceFallback:fallback.triangles};
 const group=new T.Group();group.name='M13 / équipements laboratoire Blender';group.visible=false;root.add(group);let source=null,disposed=false,atlas=null,temps=new Map(),placed=new Map(),retired=false;
 try{
  const rows=planM13EverydayObjects(roomPlan,DRESS_PROPS);const base=new URL('./assets/m13/obj/',import.meta.url),resp=await fetch(new URL('n13-lab-fitouts.json',base));if(!resp.ok)throw Error('Missing Blender manifest');const table=(await resp.json()).models;
  if(Object.keys(table).length!==rows.length)throw Error('Fixture count mismatch');
  for(const s of rows){const a=table[s.id];if(!a||s.type!==a.type||['w','d','h','yaw'].some(k=>Math.abs(s[k]-a[k])>1e-6))throw Error('Unexpected furniture '+s.id);}
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const url=new URL('n13-lab-fitouts'+(compact?'-compact':'')+'.glb.gz',base),response=await fetch(url);if(!response.ok)throw Error('Missing Blender furniture GLB');let bytes=await response.arrayBuffer();
  if(String.fromCharCode(...new Uint8Array(bytes,0,4))!=='glTF'){
   if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   else{const {gunzipSync}=await import('./vendor/fflate.module.js');const raw=gunzipSync(new Uint8Array(bytes));bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);}
  }
  const gltf=await new GLTFLoader().parseAsync(bytes,base.href);source=gltf.scene;source.updateMatrixWorld(true);
  for(const name of new Set(rows.map(s=>table[s.id].name))){
   const n=source.getObjectByName(name),meshes=[];n?.traverse(o=>{if(o.isMesh)meshes.push(o)});if(meshes.length!==1)throw Error('Missing Blender model '+name);const o=meshes[0];
   if(atlas&&atlas!==o.material)throw Error('Unexpected non-atlased material');atlas=o.material;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.clearGroups();temps.set(name,g);
  }
  const batches=new Map(),used=new Set();
  for(const s of rows){
   const name=table[s.id].name,g=temps.get(name),m=new T.Matrix4().compose(new T.Vector3(s.x,s.y,s.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),s.yaw),new T.Vector3(1,1,1));
   const n=(g.index?.count||g.attributes.position.count)/3;report.trianglesPlaced+=n;report.placements++;
   if(s.fixture){const f=roomPlan.furniture.find(x=>x.id===s.fixture);if(f){const a=g.attributes.position,idx=g.index,v=new T.Vector3();let count=0;for(let i=0;i<(idx?.count||a.count);i+=3){const k=[i,i+1,i+2].map(j=>idx?idx.getX(j):j);v.set(k.reduce((p,x)=>p+a.getX(x),0)/3,k.reduce((p,x)=>p+a.getY(x),0)/3,k.reduce((p,x)=>p+a.getZ(x),0)/3).applyMatrix4(m);if(Math.abs(v.x-f.x)<=f.w*.5+.005&&Math.abs(v.z-f.z)<=f.d*.5+.005&&v.y>=f.y-.005&&v.y<=f.y+f.h+.005)count++;}placed.set(f.id,count);}}
   const id=region(s);if(!batches.has(id))batches.set(id,[]);batches.get(id).push({g,m,s});
  }
  if(roomPlan.furniture.some(f=>(placed.get(f.id)||0)<8))throw Error('Missing physical geometry in room envelope');
  for(const [id,parts] of batches){
   let g,mesh;
   if(parts.length===1){const p=parts[0];g=p.g;mesh=new T.Mesh(g,atlas);mesh.applyMatrix4(p.m);}
   else{const gs=parts.map(p=>p.g.clone().applyMatrix4(p.m));g=mergeGeometries(gs,false);gs.forEach(p=>p.dispose());if(!g)throw Error('Fitout merge '+id);mesh=new T.Mesh(g,atlas);}
   g.computeBoundingBox();g.computeBoundingSphere();mesh.name='M13 Blender fitout / '+id;mesh.receiveShadow=false;mesh.castShadow=false;mesh.userData.noWorldShadow=true;mesh.userData.blenderLabFitout=true;group.add(mesh);report.drawCalls++;used.add(g);
  }
  report.uniqueTriangles=[...used].reduce((n,g)=>n+(g.index?.count||g.attributes.position.count)/3,0);
  temps.forEach(g=>{if(!used.has(g))g.dispose()});temps.clear();report.anchors=rows.map(s=>({id:s.id,fixture:s.fixture,type:s.type,name:table[s.id].name,x:s.x,y:s.y,z:s.z,w:s.w,d:s.d,h:s.h,yaw:s.yaw}));report.templateCount=new Set(rows.map(s=>table[s.id].name)).size;report.ready=true;report.active=true;group.visible=true;
  fallback.dispose();retired=true;free(source,{materials:false});source=null;
  return {report,roomObjects:{sites:rows.map(r=>r.id),drawCalls:report.drawCalls,triangles:report.trianglesPlaced,audit:()=>roomPlan.furniture.map(f=>({id:f.id,triangles:placed.get(f.id)||0})),dispose(){if(disposed)return;disposed=true;free(group);}}};
 }catch(e){if(source)free(source);source=null;temps.forEach(g=>g.dispose());temps.clear();free(group,{materials:false});report.ready=true;report.error=e.message;report.active=false;console.warn('N13 Blender local equipment fallback:',e.message);return {report,roomObjects:fallback};}
}
