// PINK WARS N07 — authentic Blender model kit. Same physical anchors and collisions.
// The original room model remains visible until every GLB root has been validated.
const names=['TRIAGE_STRETCHER','TRANSPORT_CASE_LID','CANISTER_RACK','DRUM_CLAMP','MILL_CONTROL','CENTRE_JUNCTION','AQUEDUCT_FITTING'];
function release(s){const geometries=new Set(),materials=new Set(),textures=new Set();s?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(mat);for(const v of Object.values(mat))if(v?.isTexture)textures.add(v);}});geometries.forEach(x=>x.dispose());materials.forEach(x=>x.dispose());textures.forEach(x=>x.dispose());}
export function attachM07FieldEquipment(T,root,{floor,court,relay,furniture,ground,low,fallback}){
 const report={ready:false,variant:low?'compact':'full',counts:{},trianglesUnique:0,trianglesPlaced:0,drawCalls:0,anchors:[]};let disposed=false,source=null,group=null,old=fallback;
 const ready=(async()=>{
  try{
   const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const file=low?'n07-field-equipment-compact.glb':'n07-field-equipment.glb';
   source=(await new GLTFLoader().loadAsync(new URL('./assets/m07/obj/'+file,import.meta.url).href)).scene;
   if(disposed){release(source);return;}
   source.updateMatrixWorld(true);const parts={},placements={};
   for(const name of names){const node=source.getObjectByName(name);if(!node)throw Error('Missing '+name);const bounds=new T.Box3().setFromObject(node);if(bounds.isEmpty())throw Error('Empty '+name);const inv=node.matrixWorld.clone().invert(),meshes=[];node.traverse(o=>{if(o.isMesh){const triangles=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;report.trianglesUnique+=triangles;meshes.push({geometry:o.geometry,material:o.material,matrix:inv.clone().multiply(o.matrixWorld),triangles,name:o.name});}});parts[name]={bounds,meshes};placements[name]=[];}
   group=new T.Group();group.name='M07 | équipements de terrain Blender Astra';
   const dummy=new T.Object3D();
   function place(id,name,x,y,z,yaw=0){const {bounds}=parts[name];dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(1,1,1);if(name==='TRIAGE_STRETCHER'){dummy.scale.x=.994;dummy.position.y-=bounds.min.y;}if(name==='TRANSPORT_CASE_LID')dummy.position.y=ground(x,z)+1.055-bounds.min.y;dummy.updateMatrix();placements[name].push(dummy.matrix.clone());report.counts[name]=(report.counts[name]||0)+1;report.anchors.push({id,name,x,y:dummy.position.y,z,yaw});}
   for(const f of furniture)place('triage-'+f.id,'TRIAGE_STRETCHER',f.x,f.y,f.z,Math.PI/2);
   for(const [x,z,id,yaw] of [[38,22,'chargement',.16],[70,4,'secours',-.21]])place(id,'TRANSPORT_CASE_LID',x,court-.1,z,yaw);
   for(const [id,name,x,z,yaw] of [['sous-bois','CANISTER_RACK',-38.72,41.1,-.67],['gué','DRUM_CLAMP',-37.96,12.05,.10],['moulin','MILL_CONTROL',9.39,-32.55,0],['centre','CENTRE_JUNCTION',45.12,-19.73,0],['aqueduc','AQUEDUCT_FITTING',65.98,37.10,0]])place(id,name,x,ground(x,z)-(id==='centre'?.46:0),z,yaw);
   for(const name of names){const matrices=placements[name];if(!matrices.length)continue;
    for(const p of parts[name].meshes){const m=new T.InstancedMesh(p.geometry,p.material,matrices.length);m.name=name+' / '+p.name;m.castShadow=false;m.receiveShadow=true;m.userData.noWorldShadow=true;m.userData.blenderAuthored=true;for(let i=0;i<matrices.length;i++)m.setMatrixAt(i,matrices[i].clone().multiply(p.matrix));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();group.add(m);report.drawCalls++;report.trianglesPlaced+=p.triangles*matrices.length;}
   }
   if(disposed){release(source);return;}root.add(group);old?.dispose();old=null;report.ready=true;
  }catch(e){if(group?.parent)group.removeFromParent();release(source);source=null;console.warn('N07 équipements détaillés : repli original',e.message);report.error=e.message;}
 })();
 return {ready,report,get rooms(){return report.ready?report.anchors.map(x=>x.id):old?.rooms??[];},get input(){return report.ready?report.anchors.length:old?.input??0;},get output(){return report.ready?report.drawCalls:old?.output??0;},dispose(){disposed=true;old?.dispose();old=null;group?.removeFromParent();release(source);source=null;}};
}
