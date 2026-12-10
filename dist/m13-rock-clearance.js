// The distorted Icosahedron can extend to 1 + .17 + .09 times its nominal scale.
const RADIUS=1.26;
export function tuckRockBelowWalkways({x,y,z,sx,sy,sz},surfaces){
 const hx=sx*RADIUS,hz=sz*RADIUS;
 let ceiling=Infinity;
 for(const f of surfaces){
  if(x+hx<f.x1||x-hx>f.x2||z+hz<f.z1||z-hz>f.z2)continue;
  const height=f.height??Math.min(f.y0,f.y1);
  if(Number.isFinite(height))ceiling=Math.min(ceiling,height-.70);
 }
 return Math.min(y,ceiling-sy*RADIUS);
}
