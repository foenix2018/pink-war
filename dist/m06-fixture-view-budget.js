import * as shadowReach from './shadow-reach.js';
// N06: compact fixed, opaque Blender hardware and authored forest instances. The original
// emitter arrays, colour indices, optical registrations and geometry are never
// modified. The complete buffer is used for XR, shadows and other cameras.
export function createM06FixtureViewBudget(T,root){
 const batches=[],m4=new T.Matrix4(),pv=new T.Matrix4(),frustum=new T.Frustum();
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 root.updateWorldMatrix(true,true);
 root.traverse(o=>{
  const housing=/^Luminaire \/ (highbay|sodium) \/ carter Blender$/.test(o.name)&&
     o.parent?.parent===root&&o.parent.isInstancedMesh&&o.parent.instanceMatrix===o.instanceMatrix;
  const bracket=/^Néon \/ (colliers|supports|douilles)$/.test(o.name)&&o.parent?.parent===root&&o.parent.name==='Luminaires / tubes néon';
  const g=o.geometry,m=o.material,a=o.instanceMatrix;
  const equipment=o.parent?.parent===root&&/^Blender \/ (transformer|rack)$/.test(o.parent.name)&&
     /^Blender \/ (transformer|drone_rack) \/ /.test(o.name)&&g?.userData.webgpuShape==='blender';
  const forest=o.parent?.name==='M06 / conifères irréguliers Blender'&&o.parent?.parent?.name==='M06 / horizon'&&/^(Proche|Loin) [0-2] \/ /.test(o.name);
  const color=o.instanceColor;
  const fixed=o.userData.m06FixedBatch===true||forest;
  if(!(housing||bracket||equipment||fixed)||!o.isInstancedMesh||!o.visible||o.children.length||o.count<(equipment||fixed?2:12)||(!forest&&color)||(forest&&(!color?.isInstancedBufferAttribute||color.meshPerAttribute!==1||color.itemSize!==3||color.count!==o.count||color.usage!==T.StaticDrawUsage||o.morphTexture||Object.keys(g?.morphAttributes||{}).length||a?.meshPerAttribute!==1))||(!equipment&&!fixed&&o.castShadow)||
   (!equipment&&!fixed&&!o.userData.noWorldShadow)||a.usage!==T.StaticDrawUsage||!m?.isMeshStandardMaterial||m.transparent||m.opacity!==1||m.displacementMap||
   m.isNodeMaterial||(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile&&!shadowReach.hasOnlyStandardGLShadowCallback?.(m))||o.frustumCulled===false)return;
  if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)return;
  const count=o.count,source=a.array,geometry=g,sourceVersion=a.version;
  const triangles=(g.index?.count||g.attributes.position.count)/3;
  if(triangles*count<(fixed?1200:4000))return;
  // Own GPU buffer; never pack the parent lamp's shared emitter matrix.
  const packed=a.clone().setUsage(T.DynamicDrawUsage),packedColor=forest?color.clone().setUsage(T.DynamicDrawUsage):null;
  const bounds=Array.from({length:count},(_,i)=>g.boundingSphere.clone().applyMatrix4(m4.fromArray(source,i*16)).applyMatrix4(o.matrixWorld));
  batches.push({o,a,packed,fixed,forest,color,packedColor,colorVersion:color?.version,sourceVersion,geometry,material:m,compile:m.onBeforeCompile,count,bounds,triangles,world:o.matrixWorld.elements.slice(),ids:new Int32Array(count).fill(-1),visible:count,valid:false});
 });
 let full=true,updates=0,previous=null;
 // Added architecture batches are renderer-only. Restore original matrices
 // before the next simulation/ceiling probe; previous frustum results stay cached.
 function restoreBatch(b){if(b.o.instanceMatrix===b.packed){b.o.instanceMatrix=b.a;b.o.count=b.count;}if(b.packedColor&&b.o.instanceColor===b.packedColor)b.o.instanceColor=b.color;}
 function restoreFixed(){for(const b of batches)if(b.fixed)restoreBatch(b);}
 function restore(){
  for(const b of batches){restoreBatch(b);b.visible=b.count;}full=true;previous=null;
 }
 function update(camera,active=true){
  if(!active||!camera?.isPerspectiveCamera||camera.isArrayCamera){restore();return;}
  camera.updateWorldMatrix(true,false);pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const elements=pv.elements,changed=full||!previous||!same(elements,previous);if(changed){previous=elements.slice();frustum.setFromProjectionMatrix(pv);updates++;}
  full=false;
  for(const b of batches){
   b.o.updateWorldMatrix(true,false);
   // No stale bounds or compaction after an unexpected source or parent change.
   if((b.forest&&(b.o.morphTexture||Object.keys(b.geometry.morphAttributes||{}).length||b.color.version!==b.colorVersion||(b.o.instanceColor!==b.color&&b.o.instanceColor!==b.packedColor)))||b.a.version!==b.sourceVersion||b.o.geometry!==b.geometry||b.o.material!==b.material||b.o.material.onBeforeCompile!==b.compile||b.o.material.displacementMap||b.o.material.transparent||b.o.material.opacity!==1||!same(b.o.matrixWorld.elements,b.world)||
      (b.o.instanceMatrix!==b.a&&b.o.instanceMatrix!==b.packed)||
      (b.o.instanceMatrix===b.a&&b.o.count!==b.count)){
    restoreBatch(b);
    b.visible=b.o.count;b.invalid=true;continue;
   }
   if(b.invalid)continue;
   if(changed||!b.valid){
    let n=0,dirty=!b.valid;
    for(let i=0;i<b.count;i++){
     if(!frustum.intersectsSphere(b.bounds[i]))continue;
     if(b.ids[n]!==i){b.ids[n]=i;b.packed.array.set(b.a.array.subarray(i*16,i*16+16),n*16);if(b.packedColor)b.packedColor.array.set(b.color.array.subarray(i*3,i*3+3),n*3);dirty=true;}n++;
    }
    if(dirty&&n){b.packed.clearUpdateRanges();b.packed.addUpdateRange(0,n*16);b.packed.needsUpdate=true;if(b.packedColor){b.packedColor.clearUpdateRanges();b.packedColor.addUpdateRange(0,n*3);b.packedColor.needsUpdate=true;}}
    b.visible=n;b.valid=true;
   }
   b.o.instanceMatrix=b.packed;if(b.packedColor)b.o.instanceColor=b.packedColor;b.o.count=b.visible;
  }
 }
 return {update,restore,restoreFixed,stats(){return {batches:batches.length,instances:batches.reduce((n,b)=>n+b.count,0),visible:batches.reduce((n,b)=>n+b.visible,0),triangles:batches.reduce((n,b)=>n+b.count*b.triangles,0),visibleTriangles:batches.reduce((n,b)=>n+b.visible*b.triangles,0),forestBatches:batches.filter(b=>b.forest).length,forestTriangles:batches.filter(b=>b.forest).reduce((n,b)=>n+b.count*b.triangles,0),forestVisibleTriangles:batches.filter(b=>b.forest).reduce((n,b)=>n+b.visible*b.triangles,0),updates,full};}};
}
