import {linkEnds,linkPoint,DATA} from './m09-layout.js';

// Visible stair furniture only: leaving the Blender deck and its shared
// collision equation untouched also preserves the reunion camera and route.
const LINKS=new Set(['bridge-meeting','meeting-core']);
export function gardenStairNosings(links=DATA.links){
 return links.filter(l=>LINKS.has(l.id)).map(link=>{
  const [a,b]=linkEnds(link),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
  const n=Math.max(8,Math.ceil(len/.33),Math.ceil(Math.abs(b.y-a.y)/.17)*2);
  const old=[],newPlates=[],outside=link.width/2;
  for(let i=1;i<n;i++){
   const p=linkPoint(link,i/n),prev=linkPoint(link,(i-1)/n);
   if(p.height===prev.height)continue;
   const d=i*len/n;
   old.push({d,y:p.height+.012});
   // Preserve clear deck joins and keep both markers near the stair edges.
   if(d<=link.startRadius+.24||d>=len-link.endRadius-.28)continue;
   for(const side of [-1,1]){
    const edge=side*(outside-1.10),x=p.x-uz*edge,z=p.z+ux*edge;
    newPlates.push({x,y:p.height,z,depth:Math.min(.048,len/n*.20)});
   }
  }
  return {id:link.id,a,ux,uz,yaw:Math.atan2(ux,uz),outside,old,newPlates};
 });
}

export function stripGardenStairNosings(T,geometry,plan=gardenStairNosings()){
 const positions=geometry.getAttribute('position'),src=geometry.getIndex()?.array;
 if(!src)return 0;
 const kept=new src.constructor(src.length),marked=plan.map(({a,ux,uz,outside,old})=>{
  const hits=new Int16Array(positions.count);
  // Positions are authored in metres; the hex rods are 28 mm in radius.
  for(let i=0;i<positions.count;i++){
   const x=positions.getX(i)-a.x,z=positions.getZ(i)-a.z;
   if(Math.abs(z*ux-x*uz)>outside-.195)continue;
   const d=x*ux+z*uz,y=positions.getY(i);
   const item=old.findIndex(o=>Math.abs(d-o.d)<.0295&&Math.abs(y-o.y)<.0295);
   if(item>=0)hits[i]=item+1;
  }
  return hits;
 });
 let used=0;
 for(let i=0;i<src.length;i+=3){
  const [a,b,c]=[src[i],src[i+1],src[i+2]];
  if(marked.some(h=>h[a]&&h[a]===h[b]&&h[a]===h[c]))continue;
  kept[used++]=a;kept[used++]=b;kept[used++]=c;
 }
 if(used!==src.length)geometry.setIndex(new T.BufferAttribute(kept.slice(0,used),1));
 return (src.length-used)/3;
}

export function renderGardenStairNosings(T,parent,plan=gardenStairNosings()){
 const plates=plan.flatMap(p=>p.newPlates.map(row=>({...row,yaw:p.yaw})));
 // Beveled rubber/metal wedge: omit the hidden underside.
 const w=.39,top=.022,base=-.026;
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute([
  -w,base,-.5, w,base,-.5, -w,base,.5, w,base,.5, -w,top,.16, w,top,.16
 ],3));
 shape.setIndex([0,4,1,1,4,5,4,2,5,5,2,3,0,2,4,1,5,3]);
 const facets=shape.toNonIndexed();shape.dispose();facets.computeVertexNormals();
 const grit=new T.MeshStandardMaterial({color:0x626e64,roughness:.92,metalness:.18});
 const mesh=new T.InstancedMesh(facets,grit,plates.length);
 const pose=new T.Object3D();
 plates.forEach(({x,y,z,depth,yaw},i)=>{
  pose.rotation.set(0,yaw,0);
  pose.position.set(x,y+.005,z);pose.scale.set(1,1,depth);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
 });
 mesh.name='Jardins / inserts antidérapants des liaisons de la verrière';
 mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;parent.add(mesh);
 return {count:plates.length,dispose(){mesh.removeFromParent();mesh.dispose();facets.dispose();grit.dispose();}};
}
