// The two horizon InstancedMeshes span the valley. Testing the whole batch
// submits all of its trees even when most are behind the camera. Keep the two
// original draws and pack only instances that can be seen, with a guard band.
export const m07UseIPhoneHorizon=({ios,phone,headset},userAgent='')=>
 !!(ios&&phone&&!headset&&/\b(?:iPhone|iPod)\b/i.test(userAgent));

export function createM07IPhoneHorizon(T,meshes){
 const view=new T.PerspectiveCamera(),eye=new T.Vector3(),turn=new T.Quaternion(),scale=new T.Vector3();
 const previous=new T.Vector3(),oldTurn=new T.Quaternion(),pv=new T.Matrix4(),frustum=new T.Frustum();
 const model=new T.Matrix4(),bound=new T.Sphere();
 const batches=meshes.map(mesh=>{
  const count=mesh.count;
  const matrix=mesh.instanceMatrix,color=mesh.instanceColor;
  // Retain packed copies, unaffected by dynamic compaction.
  const source=matrix.array.slice(0,count*16),tints=color?.array.slice(0,count*3);
  const spheres=Array.from({length:count},(_,i)=>
   mesh.geometry.boundingSphere.clone().applyMatrix4(model.fromArray(source,i*16)));
  matrix.setUsage(T.DynamicDrawUsage);color?.setUsage(T.DynamicDrawUsage);
  return {mesh,matrix,color,source,tints,count,spheres,valid:false,ids:new Uint16Array(count)};
 });
 let updates=0,full=true,prevAspect=-1,prevFov=-1,prevFar=0;
 const write=(attribute,end)=>{
  if(!attribute||!end)return;
  attribute.clearUpdateRanges();attribute.addUpdateRange(0,end);attribute.needsUpdate=true;
 };
 function restore(){
  if(full)return;
  for(const b of batches){
   b.matrix.array.set(b.source);if(b.tints)b.color.array.set(b.tints);
   b.mesh.count=b.count;write(b.matrix,b.count*16);write(b.color,b.count*3);b.valid=false;
  }
  full=true;prevAspect=-1;
 }
 return {
  update(camera){
   // Immersive/multiview or unknown cameras take the full conservative path.
   if(!camera?.isPerspectiveCamera||camera.isArrayCamera){restore();return;}
   camera.updateWorldMatrix(true,false);camera.matrixWorld.decompose(eye,turn,scale);
   const aspect=camera.aspect,fov=camera.getEffectiveFOV(),far=camera.far;
   // Reuse the list at rest. The extra angular margin covers a normal turn;
   // fast camera rotations, focus changes, large moves and resume are instant.
   if(!full&&prevAspect===aspect&&prevFov===fov&&prevFar===far&&
       eye.distanceToSquared(previous)<.18*.18&&Math.abs(turn.dot(oldTurn))>.9998)return;
   prevAspect=aspect;prevFov=fov;prevFar=far;previous.copy(eye);oldTurn.copy(turn);full=false;updates++;
   view.fov=Math.min(fov+8,165);view.aspect=aspect*1.10;view.near=.01;view.far=far;
   view.position.copy(eye);view.quaternion.copy(turn);view.updateProjectionMatrix();view.updateMatrixWorld(true);
   pv.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);frustum.setFromProjectionMatrix(pv);
   for(const b of batches){
    let n=0,dirty=!b.valid;
    for(let i=0;i<b.count;i++){
     bound.copy(b.spheres[i]).applyMatrix4(b.mesh.matrixWorld);bound.radius+=.20;
     if(!frustum.intersectsSphere(bound))continue;
     if(!b.valid||b.ids[n]!==i){
      b.ids[n]=i;b.matrix.array.set(b.source.subarray(i*16,i*16+16),n*16);
      if(b.tints)b.color.array.set(b.tints.subarray(i*3,i*3+3),n*3);
      dirty=true;
     }
     n++;
    }
    b.mesh.count=n;b.valid=true;
    if(dirty){write(b.matrix,n*16);write(b.color,n*3);}
   }
  },
  restore,
  stats(){
   let total=0,visible=0,triangles=0,visibleTriangles=0;
   for(const b of batches){const cost=b.mesh.geometry.index.count/3;total+=b.count;visible+=b.mesh.count;triangles+=b.count*cost;visibleTriangles+=b.mesh.count*cost;}
   return {updates,total,visible,triangles,visibleTriangles};
  },
 };
}
