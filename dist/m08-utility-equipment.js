import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
// Static, non-functional props are replacements of exact existing collider records.
export function planN08UtilityEquipment(obstacles){
 const rows=[],put=(name,id,x,y,z,yaw=0,scale=[1,1,1])=>rows.push({name,id,x,y,z,yaw,scale});
 for(const o of obstacles){
  const w=o.hx*2,d=o.hz*2,h=o.height,x=o.x,z=o.z,y=o.y||0;
  if(o.kind==='crates'||o.kind==='pallets')put('CARGO_STACK','caisses',x,y,z,0,[w,h,d]);
  else if(o.kind==='barrier')put('SECURITY_BARRIER','barrière',x,y,z,0,[w/6,h/1.1,d/.6]);
  else if(o.kind==='container')put('ISO_CONTAINER','conteneur',x,y,z,w>=d?0:Math.PI/2,[(Math.max(w,d)-.24)/11.76,h/2.8,(Math.min(w,d)-.14)/2.66]);
  else if(o.kind==='forklift')put('INDUSTRIAL_FORKLIFT','chariot élévateur',x,y,z,w>=d?0:Math.PI/2,[Math.max(w,d)/4,h/2.2,Math.min(w,d)/2.4]);
  else if(o.kind==='drone-rack'){
   put('DRONE_STORAGE','rack drones',x,y,z,0,[w/2.4,h/3,d/8]);
   for(let k=0;k<3;k++)for(let j=0;j<3;j++)put('STORED_DRONE','drone rangé',x,y+.383+k*h/3,z-d/2+(j+.5)*d/3);
  }
 }
 return rows;
}
function free(group,{textures=true,materials=true}={}){
 const gs=new Set(),ms=new Set(),ts=new Set();group?.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);if(textures)for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());if(materials)ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());group?.removeFromParent();
}
export function attachN08UtilityEquipment(T,root,obstacles,{low}){
 const report={ready:false,active:false,variant:low?'compact':'full',placements:0,drawCalls:0,trianglesPlaced:0,sourceFallback:0};
 const rows=planN08UtilityEquipment(obstacles),group=new T.Group();group.name='M08 · matériel utilitaire JANUS Blender';group.visible=false;root.add(group);
 let disposed=false,source=null,material=null;
 const ready=(async()=>{
  try{
   const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const url=new URL('./assets/m08/obj/n08-utility-equipment'+(low?'-compact':'')+'.glb',import.meta.url),asset=await new GLTFLoader().loadAsync(url.href);source=asset.scene;source.updateMatrixWorld(true);
   if(disposed){free(source);return;}
   const batches=new Map(),templates=new Map();
   const originals=[];root.traverse(o=>{if(o.userData?.n08UtilityFallback)originals.push(o);});if(originals.length!==9)throw Error('Unexpected original utility fallback count '+originals.length);report.sourceFallback=originals.length;
   for(const name of new Set(rows.map(r=>r.name))){
    const node=source.getObjectByName(name);if(!node)throw Error('Missing Blender template '+name);
    const parts=[];node.traverse(o=>{if(!o.isMesh)return;if(material&&material!==o.material)throw Error('Unexpected non-atlased JANUS equipment');material=o.material;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.clearGroups();parts.push(g);});
    if(parts.length!==1)throw Error('Unexpected geometry count '+name);templates.set(name,parts[0]);
   }
   for(const p of rows){
    const g=templates.get(p.name).clone(),m=new T.Matrix4().compose(new T.Vector3(p.x,p.y,p.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),p.yaw),new T.Vector3(...p.scale));g.applyMatrix4(m);
    // Keep batches spatially partitioned rather than putting the whole level in one mesh.
    const key=Math.floor(p.x/32)+':'+Math.floor(p.z/32);if(!batches.has(key))batches.set(key,[]);batches.get(key).push(g);report.placements++;
   }
   for(const [key,parts] of batches){const g=mergeGeometries(parts,false);if(!g)throw Error('Could not merge Blender operator kit');for(const p of parts)p.dispose();g.computeBoundingBox();g.computeBoundingSphere();const mesh=new T.Mesh(g,material);mesh.name='N08 Blender utilitaire · '+key;mesh.receiveShadow=true;mesh.userData.blenderUtilityEquipment=true;group.add(mesh);report.drawCalls++;report.trianglesPlaced+=(g.index?.count||g.attributes.position.count)/3;}
   for(const g of templates.values())g.dispose();report.templateCount=templates.size;report.anchors=rows;report.active=true;report.ready=true;group.visible=true;
   // Old procedural fallback is retired only after the actual model has loaded.
   for(const o of originals)free(o,{textures:false,materials:false});free(source,{textures:false,materials:false});source=null;
  }catch(e){if(source)free(source);source=null;free(group,{textures:false,materials:false});report.error=e.message;report.ready=true;report.active=false;console.warn('N08 Blender utilitaire fallback:',e.message);}
 })();
 return {ready,report,dispose(){disposed=true;if(source)free(source);free(group);}};
}
