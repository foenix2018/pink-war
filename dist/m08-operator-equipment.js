import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
// Original JANUS room equipment anchors and furniture dimensions. No collision/interaction changes.
export function planN08OperatorEquipment(plan){
 const rows=[],put=(name,id,x,y,z,yaw=0,scale=[1,1,1])=>rows.push({name,id,x,y,z,yaw,scale});
 // One full-width guérite desk in place of the two prior overlapping tables.
 put('GUERITE_DESK','mobilier de la guérite',-35.57,.13,77.08,0,[2.38/1.42,.97/1.11,1]);
 put('OPERATOR_WIDE','guérite',-36,1.10,77.06);put('OPERATOR_WIDE','badge',12,1.118,62.12);
 put('OPERATOR_SMALL','surveillance',-82,.912,-29.66);put('ENGINEERING_HANDHELD','anneau',56.08,1.205,-69.43);
  // Set the hub flange flush to the actual rack face (x=-86.6), not intersecting its shelves.
 put('WORKSHOP_PARTS_RACK','rayonnage pièces 01',-88,0,24,Math.PI/2);put('WORKSHOP_PARTS_RACK','rayonnage pièces 02',-88,0,48,Math.PI/2);
 for(const offset of [-3.58,-1.62,1.63,3.54])put('WORKSHOP_HUB','atelier-pièces',-86.61,1.82,24-offset,Math.PI/2);
 for(const offset of [-2.4,-1.5,0,1.5,2.4])put('ARCHIVE_LABEL','archives-principales',-88.84,1.48,-70-offset,Math.PI/2);
 const x=31.7607989340949,z=2.3840319695407346;put('CORE_SWITCH','interconnexion',x,0,z,Math.atan2(x-20,z));
 put('LIFT_PANEL','ascenseur',87,1.45,-1.55);
 for(let i=0;i<4;i++){put('CORRIDOR_GRILLE','couloir',-23+i*.66,.012,-19.77);put('GALLERY_GRILLE','galerie',-.8+i*.72,.015,-54.78);}
 for(const f of plan.furniture){const name=f.kind==='bench'?'ANNEX_BENCH':f.kind==='server'?'ANNEX_SERVER':'ANNEX_ARCHIVE';put(name,f.room+'-annexe',f.x,f.y,f.z,0,[f.w,f.h,f.d]);}
 return rows;
}
function free(group,{textures=true,materials=true}={}){
 const gs=new Set(),ms=new Set(),ts=new Set();group?.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);if(textures)for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());if(materials)ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());group?.removeFromParent();
}
export function attachN08OperatorEquipment(T,root,plan,{low,fallback}){
 const report={ready:false,active:false,variant:low?'compact':'full',placements:0,drawCalls:0,trianglesPlaced:0,sourceFallback:fallback.triangles};
 const old=root.getObjectByName('M08 · équipements des opérateurs JANUS'),rows=planN08OperatorEquipment(plan),group=new T.Group();group.name='M08 · équipement JANUS Blender';group.visible=false;root.add(group);
 let disposed=false,source=null,material=null;
 const ready=(async()=>{
  try{
   const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const url=new URL('./assets/m08/obj/n08-operator-equipment'+(low?'-compact':'')+'.glb',import.meta.url),asset=await new GLTFLoader().loadAsync(url.href);source=asset.scene;source.updateMatrixWorld(true);
   if(disposed){free(source);return;}
   const batches=new Map(),templates=new Map();
   const oldRacks=[];root.traverse(o=>{if(o.name==='PW / rack · géométrie fonctionnelle'&&Math.abs(o.position.x+88)<.01&&[24,48].some(z=>Math.abs(o.position.z-z)<.01))oldRacks.push(o);});if(oldRacks.length!==2)throw Error('Missing original parts rack fallback '+oldRacks.length);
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
   for(const [key,parts] of batches){const g=mergeGeometries(parts,false);if(!g)throw Error('Could not merge Blender operator kit');for(const p of parts)p.dispose();g.computeBoundingBox();g.computeBoundingSphere();const mesh=new T.Mesh(g,material);mesh.name='N08 Blender opérateurs · '+key;mesh.receiveShadow=true;mesh.userData.blenderOperatorEquipment=true;group.add(mesh);report.drawCalls++;report.trianglesPlaced+=(g.index?.count||g.attributes.position.count)/3;}
   for(const g of templates.values())g.dispose();report.templateCount=templates.size;report.anchors=rows;report.active=true;report.ready=true;group.visible=true;
   // Old procedural fallback is retired only after the actual model has loaded.
   if(old)free(old,{textures:false,materials:true});for(const rack of oldRacks)free(rack,{textures:false,materials:false});free(source,{textures:false,materials:false});source=null;
  }catch(e){if(source)free(source);source=null;free(group,{textures:false,materials:false});report.error=e.message;report.ready=true;report.active=false;console.warn('N08 Blender équipement fallback:',e.message);}
 })();
 return {ready,report,dispose(){disposed=true;if(source)free(source);free(group);}};
}
