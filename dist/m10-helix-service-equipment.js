import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
// Exact existing roomCraft placements, including replacement flags for genuine preexisting Blender refits.
export function planN10ServiceEquipment(plan,{replaceCart=false,replaceArchiveTransfer=false}={}){
 const rows=[],put=(name,id,x,y,z,yaw=0,scale=[1,1,1])=>rows.push({name,id,x,y,z,yaw,scale});
 for(const f of plan.furniture)put(f.room==='archives'?'ARCHIVE_RACK':f.room==='laboratoires'?'HELIX_BENCH':'AEGIS_CONTROL','Annexe / '+f.room,f.x,f.y,f.z);
 if(!replaceCart)put('LAB_TROLLEY','Laboratoires · instrumentation de détail',-25.57,12,-69.3,Math.PI/2);
 if(!replaceArchiveTransfer)put('ARCHIVE_TRANSFER','Archives · casiers de transfert',24.81,13.58,-73.25,-Math.PI/2);
 put('FILTER_GRATE','Esplanade · filtration',1.45,.740,31.25);
 put('IRRIGATION_MODULE','Terrasse est · entretien des bacs',35,3.94,40.5);
 put('IRRIGATION_MODULE','Parvis · arrosage de bordure',-12,6.94,-4.04);
 put('DIAGNOSTIC_TABLET','Couronne · accessoires de diagnostic',-23,13.48,-44);
 put('RAIL_FIXTURE','Liaison · fixation rail',42.78,12.41,-51.14);
 put('DOCK_HATCH','Quai · regard de service',51.3,12.016,-77.91);
 return rows;
}
function free(group,{textures=true,materials=true}={}){
 const gs=new Set(),ms=new Set(),ts=new Set();group?.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);if(textures)for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());if(materials)ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());group?.removeFromParent();
}
export function attachN10ServiceEquipment(T,root,plan,{low,fallback,replaceCart,replaceArchiveTransfer}){
 const report={ready:false,active:false,variant:low?'compact':'full',placements:0,drawCalls:0,trianglesPlaced:0,sourceFallback:fallback.triangles};
 const rows=planN10ServiceEquipment(plan,{replaceCart,replaceArchiveTransfer}),group=new T.Group();group.name='M10 · équipements de service HELIX Blender';group.visible=false;root.add(group);
 let disposed=false,source=null,material=null,retired=false;
 const ready=(async()=>{
  try{
   const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const url=new URL('./assets/m10/obj/n10-helix-service'+(low?'-compact':'')+'.glb',import.meta.url),asset=await new GLTFLoader().loadAsync(url.href);source=asset.scene;source.updateMatrixWorld(true);
   if(disposed){free(source);return;}
   const batches=new Map(),templates=new Map();
   for(const name of new Set(rows.map(r=>r.name))){
    const node=source.getObjectByName(name);if(!node)throw Error('Missing Blender template '+name);
    const parts=[];node.traverse(o=>{if(!o.isMesh)return;if(material&&material!==o.material)throw Error('Unexpected non-atlased HELIX service equipment');material=o.material;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.clearGroups();parts.push(g);});
    if(parts.length!==1)throw Error('Unexpected geometry count '+name);templates.set(name,parts[0]);
   }
   for(const p of rows){
    const g=templates.get(p.name).clone(),m=new T.Matrix4().compose(new T.Vector3(p.x,p.y,p.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),p.yaw),new T.Vector3(...p.scale));g.applyMatrix4(m);
    const key=Math.floor(p.x/28)+':'+Math.floor(p.z/28);if(!batches.has(key))batches.set(key,[]);batches.get(key).push(g);report.placements++;
   }
   for(const [key,parts] of batches){const g=mergeGeometries(parts,false);if(!g)throw Error('Could not merge Blender HELIX service kit');for(const p of parts)p.dispose();g.computeBoundingBox();g.computeBoundingSphere();const mesh=new T.Mesh(g,material);mesh.name='N10 Blender service · '+key;mesh.receiveShadow=true;mesh.userData.blenderHelixService=true;group.add(mesh);report.drawCalls++;report.trianglesPlaced+=(g.index?.count||g.attributes.position.count)/3;}
   for(const g of templates.values())g.dispose();report.templateCount=templates.size;report.anchors=rows;report.active=true;report.ready=true;group.visible=true;
   // The genuine existing laboratory cart and transfer cassettes are unaffected if loaded.
   fallback.dispose();retired=true;free(source,{textures:false,materials:false});source=null;
  }catch(e){if(source)free(source);source=null;free(group,{textures:false,materials:false});report.error=e.message;report.ready=true;report.active=false;console.warn('N10 Blender équipement fallback:',e.message);}
 })();
 return {ready,report,dispose(){disposed=true;if(source)free(source);free(group);if(!retired)fallback.dispose();}};
}
