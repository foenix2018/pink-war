// Pack the original matrices of immutable scenery using conservative per-instance
// bounding spheres. No new geometry, no change of materials/LOD, no extra draws.
// Full source buffer is restored on shadow maps, XR and secondary rendering.
export function createCampaignInstanceViewBudget(T,root,{eligible=o=>o.userData.campaignStaticView===true}={}){
 const batches=[],m4=new T.Matrix4(),sphere=new T.Sphere(),eye=new T.Vector3(),turn=new T.Quaternion(),scale=new T.Vector3(),previous=new T.Vector3(),oldTurn=new T.Quaternion(),pv=new T.Matrix4(),frustum=new T.Frustum(),view=new T.PerspectiveCamera();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  const g=o.geometry,m=o.material,a=o.instanceMatrix;
  if(!eligible(o)||!o.isInstancedMesh||o.children.length||!o.visible||o.count<16||o.count*(g?.index?.count||g?.attributes.position.count||0)/3<9000||
    a.usage!==T.StaticDrawUsage||o.instanceColor||!m?.isMeshStandardMaterial||m.transparent||m.opacity!==1||m.displacementMap||m.isNodeMaterial||
    m.onBeforeCompile!==T.Material.prototype.onBeforeCompile||o.campaignAuthoredLamps||o.campaignOpticalLamps||o.frustumCulled===false)return;
  if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)return;
  const count=o.count,source=a.array.slice(0,count*16),bounds=Array.from({length:count},(_,i)=>g.boundingSphere.clone().applyMatrix4(m4.fromArray(source,i*16)).applyMatrix4(o.matrixWorld));
  a.setUsage(T.DynamicDrawUsage);batches.push({o,a,count,source,bounds,ids:new Uint32Array(count),valid:false,version:a.version});
 });
 let full=true,updates=0,previousAspect=-1,previousFov=-1,previousFar=-1;
 function write(b,count){if(count){b.a.clearUpdateRanges();b.a.addUpdateRange(0,count*16);b.a.needsUpdate=true;b.version=b.a.version;}}
 function restore(){
  if(full)return;for(const b of batches){if(b.a.version!==b.version){b.invalid=true;continue;}b.a.array.set(b.source);b.o.count=b.count;write(b,b.count);b.valid=false;}full=true;
 }
 function update(camera,active=true){
  if(!active||!camera?.isPerspectiveCamera||camera.isArrayCamera){restore();return;}
  camera.updateWorldMatrix(true,false);camera.matrixWorld.decompose(eye,turn,scale);const aspect=camera.aspect,fov=camera.getEffectiveFOV(),far=camera.far;
  if(!full&&previousAspect===aspect&&previousFov===fov&&previousFar===far&&eye.distanceToSquared(previous)<.18*.18&&Math.abs(turn.dot(oldTurn))>.9998)return;
  previousAspect=aspect;previousFov=fov;previousFar=far;previous.copy(eye);oldTurn.copy(turn);full=false;updates++;
  view.fov=Math.min(fov+8,165);view.aspect=aspect*1.10;view.near=.01;view.far=far;view.position.copy(eye);view.quaternion.copy(turn);view.updateProjectionMatrix();view.updateMatrixWorld(true);pv.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);frustum.setFromProjectionMatrix(pv);
  for(const b of batches){if(b.invalid||b.a.version!==b.version){b.invalid=true;continue;}let count=0,dirty=!b.valid;
   for(let i=0;i<b.count;i++){if(!b.bounds[i])continue;sphere.copy(b.bounds[i]);sphere.radius+=.20;if(!frustum.intersectsSphere(sphere))continue;
    if(!b.valid||b.ids[count]!==i){b.ids[count]=i;b.a.array.set(b.source.subarray(i*16,i*16+16),count*16);dirty=true;}count++;}
   b.o.count=count;b.valid=true;if(dirty)write(b,count);
  }
 }
 return {update,restore,stats(){let instances=0,visible=0,triangles=0,visibleTriangles=0;for(const b of batches){const cost=(b.o.geometry.index?.count||b.o.geometry.attributes.position.count)/3;instances+=b.count;visible+=b.o.count;triangles+=b.count*cost;visibleTriangles+=b.o.count*cost;}return {batches:batches.length,instances,visible,triangles,visibleTriangles,updates,full};}};
}
