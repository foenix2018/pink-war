// The Blender command tower is a vertical prism. Re-profile its original
// shell, cladding, aerials and mounted JANUS lettering in one pass so these
// layers still meet. The closed base and walkable terrace stay untouched.
const skin=new Set(['facade','dark','steel','rose','ivory','glass-blue']);
export function gardenTowerPoint(x,y,z){
 // Isolate only the upper tower. Air treatment on the neighbouring roof
 // tops out below 66.7 m; the solid gameplay envelope ends at 64 m.
 if(x<72.88||x>95.12||z< -93.14||z> -76.68||y<=67.1||y>96.7)return null;
 const a=Math.min(1,(y-67.1)/16.9),run=y<84?1/16.9:0;
 const sx=1-.30*a, sz=1-.16*a;
 const leaning=-4.15*a,back=-2.24*a;
 return {x:84+(x-84)*sx+leaning,z:-85+(z+85)*sz+back,sx,sz,
  dx:run*(-.3*(x-84)-4.15),dz:run*(-.16*(z+85)-2.24)};
}
export function shapeGardenControlTower(g,material){
 if(!skin.has(material))return 0;
 const p=g.attributes.position,n=g.attributes.normal;let count=0;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),f=gardenTowerPoint(p.getX(i),y,p.getZ(i));if(!f)continue;
  p.setXYZ(i,f.x,y,f.z);count++;
  // Inverse transpose of the local stretch/shear. Avoid rebuilding
  // normals for unrelated meshes sharing this large material buffer.
  if(n){
   const nx=n.getX(i)/f.sx,nz=n.getZ(i)/f.sz,ny=n.getY(i)-nx*f.dx-nz*f.dz;
   const d=Math.hypot(nx,ny,nz)||1;n.setXYZ(i,nx/d,ny/d,nz/d);
  }
 }
 if(count){p.needsUpdate=true;if(n)n.needsUpdate=true;g.boundingSphere=null;g.boundingBox=null;}
 return count;
}
