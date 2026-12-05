// Local, soft condensation from actual mechanical extraction; no light or gameplay changes.
export function exhaustPuff(index,count,time,reduced,site){
 const u=reduced?(index+.48)/count:((time*.46+index/count+site*.29)%1+1)%1;
 const fade=Math.sin(Math.PI*u)**.80;
 return {offset:u,spread:.13+fade*.40,rise:u*2.3,wobble:Math.sin(index*2.7+u*2.0)*u*.42};
}
export function attachExhaust(T,root,sites,{low}){
 const group=new T.Group();group.name='Cité / condensation des extracteurs de toiture';root.add(group);
 const N=low?3:6,g=new T.PlaneGeometry(1,1);
 const side=32,rgba=new Uint8Array(side*side*4);
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  const u=(x+.5)/side*2-1,v=(y+.5)/side*2-1,d=(u*u+v*v);
  const a=Math.max(0,1-d)**2.4*(.76+.18*Math.cos(u*6+v*5)*Math.sin(v*7-u*3));
  rgba.set([255,255,255,Math.round(a*255)],(x+y*side)*4);
 }
 const map=new T.DataTexture(rgba,side,side);map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
 const material=new T.MeshBasicMaterial({color:0xb7bdcd,map,transparent:true,opacity:.38,depthWrite:false,toneMapped:false});
 const p=new T.Object3D(),mesh=new T.InstancedMesh(g,material,N*sites.length);
 group.add(mesh);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.visible=false;
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),powered=new Set();
 const quaternion=new T.Quaternion(),rotate=new T.Quaternion(),axis=new T.Vector3(0,0,1);
 function update(t,camera){
  if(!camera?.position){mesh.visible=false;return;}
  camera.getWorldQuaternion(quaternion);
  let count=0;
  for(const [k,s] of sites.entries()){
   if((s.id&&!powered.has(s.id))||camera.position.distanceTo(s.point)>38)continue;
   for(let j=0;j<N;j++){
    const a=exhaustPuff(j,N,t,!!motion?.matches,k);
    p.position.copy(s.point);p.position.x+=a.wobble+s.dx*a.offset;p.position.y+=a.rise;p.position.z+=s.dz*a.offset;
    p.quaternion.copy(quaternion).multiply(rotate.setFromAxisAngle(axis,j*.88+k*.61));
    p.scale.set(a.spread*2.85,a.spread*2.85*.68,1);p.updateMatrix();mesh.setMatrixAt(count++,p.matrix);
   }
  }
  mesh.count=count;mesh.visible=count>0;
  if(count){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();}
 }
 return {update,setPowered(id,val){if(val)powered.add(id);else powered.delete(id);},stats:()=>({outlets:sites.length,puffs:mesh.count,maxPuffs:N*sites.length,drawCalls:1}),dispose(){root.remove(group);map.dispose();g.dispose();material.dispose();}};
}
