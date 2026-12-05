const SITES=Object.freeze([[-1.28,-1.28],[1.28,-1.28],[1.28,1.28],[-1.28,1.28]]);
export function fountainDrop(site,index,count,t,reduced){
 const p=reduced ? (index+.5)/count : ((t*1.20+index/count+site*.133)%1+1)%1;
 return {toward:p*.72,rise:Math.sin(p*Math.PI)*.63,size:Math.sin(p*Math.PI)*.048+.025};
}
export function attachFountainCirculation(T,root,{low}){
 const group=new T.Group();group.name='M10 / fontaine de l’esplanade · buses et circulation';root.add(group);
 const p=new T.Object3D(), collarG=new T.CylinderGeometry(.13,.185,.10,low?8:12),throatG=new T.CylinderGeometry(.075,.075,.026,low?8:12);
 const metal=new T.MeshStandardMaterial({color:0x889ba4,metalness:.69,roughness:.39}),dark=new T.MeshStandardMaterial({color:0x2a4651,metalness:.32,roughness:.70});
 const collars=new T.InstancedMesh(collarG,metal,SITES.length),throats=new T.InstancedMesh(throatG,dark,SITES.length);
 for(const [i,[x,dz]] of SITES.entries())for(const [mesh,y] of [[collars,.754],[throats,.806]]){
  p.position.set(x,y,33+dz);p.updateMatrix();mesh.setMatrixAt(i,p.matrix);
 }
 collars.computeBoundingSphere();throats.computeBoundingSphere();group.add(collars,throats);
 const N=low?8:12,g=new T.IcosahedronGeometry(1,0),m=new T.MeshBasicMaterial({color:0xb9dbeb,transparent:true,opacity:.52,depthWrite:false,toneMapped:false});
 const droplets=new T.InstancedMesh(g,m,N*SITES.length);droplets.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(droplets);
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function update(t,eye){
  droplets.visible=Boolean(eye&&Math.hypot(eye.x,eye.z-33)<38);
  if(!droplets.visible)return;
  for(const [site,[x,dz]] of SITES.entries())for(let i=0;i<N;i++){
   const a=fountainDrop(site,i,N,t,!!motion?.matches);
   p.position.set(x*(1-a.toward),.815+a.rise,33+dz*(1-a.toward));p.scale.set(a.size*.68,a.size*1.32,a.size*.68);
   p.updateMatrix();droplets.setMatrixAt(site*N+i,p.matrix);
  }
  droplets.instanceMatrix.needsUpdate=true;droplets.computeBoundingSphere();
 }
 return {update,stats:()=>({nozzles:SITES.length,drops:SITES.length*N,drawCalls:3,waterTriangles:N*SITES.length*20}),dispose(){root.remove(group);[g,collarG,throatG,metal,dark,m].forEach(o=>o.dispose());}};
}
