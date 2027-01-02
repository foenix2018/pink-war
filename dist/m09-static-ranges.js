// Lossless N09 foreground submission budget. No model, index order, texture,
// visibility flag, transform or collision changes. The single original draw
// is clipped to the contiguous range containing EVERY potentially visible
// chunk. Restore the authored draw range in a finally before simulation.
export function authoredN09StaticMesh(o,root){
 return !!o?.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!!o.geometry&&
  ((o.parent===root&&(/^Blender \/ (?!drone de surveillance)/.test(o.name)||o.name==='Jardins / sous-faces cultivées et tours d’eau'))||
   o.userData?.blenderBotanicalEquipment===true||o.userData?.blenderJanusAnnex===true);
}
export function createN09StaticRanges(T,root,{chunkTriangles=1024,minimumTriangles=8192,padding=.5,eligible=authoredN09StaticMesh}={}){
 const candidates=[],references=new Map(),tmp=new T.Vector3(),projection=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere();
 root.updateWorldMatrix?.(true,true);root.traverse(o=>{if(o.geometry)references.set(o.geometry,(references.get(o.geometry)||0)+1);});
 let totalChunks=0,totalTriangles=0;
 root.traverse(o=>{
  const g=o.geometry,p=g?.attributes?.position,index=g?.index,count=index?.count??p?.count??0;
  // One owner and one material: no range leaking to other actors or material
  // groups. Static sources only; animation/doors/particles/skin/instances excluded.
  if(!eligible(o,root)||references.get(g)!==1||!p||count%3!==0||count<minimumTriangles*3||Array.isArray(o.material)||g.drawRange.start!==0||g.drawRange.count<count||!o.frustumCulled)return;
  if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)return;
  const chunks=[],step=Math.max(1,chunkTriangles|0)*3,ids=index?.array;
  for(let start=0;start<count;start+=step){
   const stop=Math.min(count,start+step),box=new T.Box3();
   for(let i=start;i<stop;i++)box.expandByPoint(tmp.fromBufferAttribute(p,ids?ids[i]:i));
   // Conservative margin covers float quantization and existing small vertex
   // displacements; never omits a triangle intersecting the camera volume.
   box.expandByScalar(padding).applyMatrix4(o.matrixWorld);chunks.push({start,stop,box});
  }
  candidates.push({o,g,count,chunks,matrix:o.matrixWorld.clone(),index,position:p});
  totalChunks+=chunks.length;totalTriangles+=count/3;
 });
 let last={trimmedMeshes:0,avoidedTriangles:0},active=false;
 function restore(changed){for(const [g,start,count] of changed)g.setDrawRange(start,count);active=false;}
 function wrap(renderer,eye,draw,{shadowMayRender=false}={}){
  last={trimmedMeshes:0,avoidedTriangles:0};
  if(active||!renderer?.isWebGLRenderer||renderer.xr?.isPresenting||renderer.getRenderTarget?.()||!eye?.isPerspectiveCamera||eye.isArrayCamera)return draw();
  const changed=[];active=true;
  // Three r180's WebGLShadowMap.render starts with:
  // if (!enabled) return; if (!autoUpdate && !needsUpdate) return.
  // A cached manual map therefore cannot read our ranges on this pass,
  // even when a live quality wrapper toggles shadowMap.enabled.
  const maps=renderer.shadowMap,shadowWillRender=(shadowMayRender||maps?.enabled)&&!(maps?.autoUpdate===false&&maps?.needsUpdate===false);
  try{
   eye.updateMatrixWorld(true);projection.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
   frustum.setFromProjectionMatrix(projection,eye.coordinateSystem);
   for(const c of candidates){
    const {o,g,count,chunks}=c;
    if(!o.visible||o.geometry!==g||g.index!==c.index||g.attributes.position!==c.position||g.drawRange.start!==0||g.drawRange.count<count)continue;
    // Do not truncate a mesh that could cast a shadow in a different camera.
    if(shadowWillRender&&o.castShadow)continue;
    o.updateWorldMatrix(true,false);if(!o.matrixWorld.equals(c.matrix))continue;
    if(!frustum.intersectsSphere(sphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)))continue; // Three rejects it already.
    let start=Infinity,end=-Infinity;
    for(const chunk of chunks)if(frustum.intersectsBox(chunk.box)){start=Math.min(start,chunk.start);end=Math.max(end,chunk.stop);}
    if(end<start){start=0;end=0;}
    const used=end-start;if(used===count)continue;
    changed.push([g,g.drawRange.start,g.drawRange.count]);g.setDrawRange(start,used);
    last.trimmedMeshes++;last.avoidedTriangles+=(count-used)/3;
   }
   const result=draw();
   if(result?.then)return Promise.resolve(result).finally(()=>restore(changed));
   restore(changed);return result;
  }catch(error){restore(changed);throw error;}
 }
 return {wrap,stats:()=>({candidates:candidates.length,chunks:totalChunks,sourceTriangles:totalTriangles,...last})};
}
