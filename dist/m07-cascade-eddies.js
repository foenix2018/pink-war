// Short, broken foam streaks where the waterfall's outflow joins the basin.
// The existing waterfall already emits airborne spray; this is surface-only.
export function cascadeEddyPose(index,count,time,reduced,x,z){
 const p=reduced ? (index+.5)/count : ((time*.24+index/count)%1+1)%1;
 const lane=index%2 ? 1 : -1;
 return {x:x+lane*(1.55+p*1.6)+.34*Math.sin(index*2.9),z:z+1.5+p*6,scale:.32+.96*Math.sin(Math.PI*p)};
}
export function attachCascadeEddies(T,root,{x,z,y,low}){
 const count=low?8:16,geometry=new T.RingGeometry(.939,1,7,1,.20,1.08);
 geometry.rotateX(-Math.PI/2);
 const material=new T.MeshBasicMaterial({color:0xc2ded4,transparent:true,opacity:.36,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
 const mesh=new T.InstancedMesh(geometry,material,count),dummy=new T.Object3D();
 mesh.name='M07 / langues d’écume de la Cascade';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh);
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function update(t,eye){
  mesh.visible=Boolean(eye&&Math.hypot(eye.x-x,eye.z-z)<48);
  if(!mesh.visible)return;
  for(let i=0;i<count;i++){
   const p=cascadeEddyPose(i,count,t,!!motion?.matches,x,z);
   dummy.position.set(p.x,y+.025,p.z);dummy.scale.set(1.38*p.scale,1,.71*p.scale);
   dummy.rotation.y=.81+i*.31;dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
 }
 return {update,stats:()=>({source:'déversoir de la Cascade',strands:count,drawCalls:1,triangles:count*14}),dispose(){root.remove(mesh);geometry.dispose();material.dispose();}};
}
