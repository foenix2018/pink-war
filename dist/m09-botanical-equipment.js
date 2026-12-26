import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
// Original N09 cultural fittings and room locations; no collision or mission logic changes.
export function planN09BotanicalEquipment(plan,solids){
 const rows=[],put=(name,id,x,y,z,yaw=0,scale=[1,1,1])=>rows.push({name,id,x,y,z,yaw,scale});
 function irrigation(name,o,sample=false){
  const x=o.hx*.77,z=o.hz*.74,h=o.height;
  put('MANIFOLD',name,o.x,o.y+h-.19,o.z+z,0,[x*1.35/1.4661,1,1]);
  for(const u of [-x*.49,0,x*.49])put('VALVE',name,o.x+u,o.y+h-.19+.096,o.z+z);
  if(sample)put('SAMPLE_TRAY',name,o.x+x*.49,o.y+h-.095,o.z+z-.48);
 }
 for(const s of solids.filter(o=>o.kind==='culture hydroponique'))irrigation(s.y===14?'Serres PINK · fertigation':'Pavillon · fertigation',s,true);
 const roseGarden=solids.filter(o=>o.kind==='jardinière'&&o.y===32).sort((a,b)=>Math.hypot(a.x-92,a.z-4)-Math.hypot(b.x-92,b.z-4))[0];if(roseGarden)irrigation('Jardin fleuri',roseGarden,true);
 put('SAP_COLLECTOR','JANUS · prises de sève',-8,44.66,-112.8);
 for(const s of solids.filter(o=>o.kind==='bac intérieur'||o.kind==='bac de culture'))if(s.x<0)irrigation('Verrière de la jonction',s);
 put('SERVICE_PANEL','Sas · boîtier de service',-109.12,11.22,115.9,Math.PI/2);
 put('HATCH_LANDING','Palier suspendu · regard',-113.8,18,8.35);
 put('HATCH_BRIDGE','Pont central · regard',-10.6,26,24.5);
 for(const f of plan.furniture)put(f.kind==='server'?'CONTROL_RACK':f.kind==='bench'?'BOTANICAL_BENCH':'GARDEN_CONTROL','Annexe / '+f.room,f.x,f.y,f.z);
 return rows;
}
function free(group,{textures=true,materials=true}={}){
 const gs=new Set(),ms=new Set(),ts=new Set();group?.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);if(textures)for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());if(materials)ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());group?.removeFromParent();
}
export function attachN09BotanicalEquipment(T,root,plan,solids,{low,fallback}){
 const report={ready:false,active:false,variant:low?'compact':'full',placements:0,drawCalls:0,trianglesPlaced:0,sourceFallback:fallback.triangles};
 const rows=planN09BotanicalEquipment(plan,solids),group=new T.Group();group.name='M09 · équipements de culture Blender';group.visible=false;root.add(group);
 let disposed=false,source=null,material=null,retired=false;
 const ready=(async()=>{
  try{
   const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const url=new URL('./assets/m09/obj/n09-botanical-equipment'+(low?'-compact':'')+'.glb',import.meta.url),asset=await new GLTFLoader().loadAsync(url.href);source=asset.scene;source.updateMatrixWorld(true);
   if(disposed){free(source);return;}
   const batches=new Map(),templates=new Map();
   for(const name of new Set(rows.map(r=>r.name))){
    const node=source.getObjectByName(name);if(!node)throw Error('Missing Blender template '+name);
    const parts=[];node.traverse(o=>{if(!o.isMesh)return;if(material&&material!==o.material)throw Error('Unexpected non-atlased botanical equipment');material=o.material;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.clearGroups();parts.push(g);});
    if(parts.length!==1)throw Error('Unexpected geometry count '+name);templates.set(name,parts[0]);
   }
   for(const p of rows){
    const g=templates.get(p.name).clone(),m=new T.Matrix4().compose(new T.Vector3(p.x,p.y,p.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),p.yaw),new T.Vector3(...p.scale));g.applyMatrix4(m);
    const key=Math.floor(p.x/28)+':'+Math.floor(p.z/28);if(!batches.has(key))batches.set(key,[]);batches.get(key).push(g);report.placements++;
   }
   for(const [key,parts] of batches){const g=mergeGeometries(parts,false);if(!g)throw Error('Could not merge Blender botanical kit');for(const p of parts)p.dispose();g.computeBoundingBox();g.computeBoundingSphere();const mesh=new T.Mesh(g,material);mesh.name='N09 Blender culture · '+key;mesh.receiveShadow=true;mesh.userData.blenderBotanicalEquipment=true;group.add(mesh);report.drawCalls++;report.trianglesPlaced+=(g.index?.count||g.attributes.position.count)/3;}
   for(const g of templates.values())g.dispose();report.templateCount=templates.size;report.anchors=rows;report.active=true;report.ready=true;group.visible=true;
   // Old procedural fallback is retired only after the actual model has loaded completely.
   fallback.dispose();retired=true;free(source,{textures:false,materials:false});source=null;
  }catch(e){if(source)free(source);source=null;free(group,{textures:false,materials:false});report.error=e.message;report.ready=true;report.active=false;console.warn('N09 Blender équipement fallback:',e.message);}
 })();
 return {ready,report,dispose(){disposed=true;if(source)free(source);free(group);if(!retired)fallback.dispose();}};
}
