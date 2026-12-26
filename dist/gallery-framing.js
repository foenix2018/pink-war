// Camera framing only: bounds are supplied by the actual visible models.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function boxFrame(box){
 if(!box||!box.min||!box.max)throw Error('Volume de cadrage absent');
 const xyz=['x','y','z'],center={},half={};
 for(const k of xyz){
  const lo=box.min[k],hi=box.max[k];
  if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<lo)throw Error('Volume de cadrage invalide');
  center[k]=(lo+hi)*.5;half[k]=Math.max(.01,(hi-lo)*.5);
 }
 return {center,half};
}
const axes=(bearing,elevation)=>{
 const sb=Math.sin(bearing),cb=Math.cos(bearing),se=Math.sin(elevation),ce=Math.cos(elevation);
 return {right:[cb,0,-sb],up:[-sb*se,ce,-cb*se],toward:[sb*ce,se,cb*ce]};
};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vec=(half)=>[half.x,half.y,half.z];
const extent=(axis,h)=>axis.reduce((sum,x,i)=>sum+Math.abs(x)*h[i],0);
const tanFov=fov=>Math.tan(clamp(fov,1,160)*Math.PI/360);
const safeAspect=value=>Math.max(.1,Number(value)||1);
// A vertical cylinder around the AABB fits every azimuth of the continuous orbit.
// Using a constant azimuth-independent distance prevents the camera breathing during rotation.
export function orbitFrame(box,{aspect=1,fov=42,elevation=.16,padding=1.13}={}){
 const {center,half}=boxFrame(box),r=Math.hypot(half.x,half.z),c=Math.abs(Math.cos(elevation)),s=Math.abs(Math.sin(elevation));
 const depth=r*c+half.y*s,height=half.y*c+r*s,tan=tanFov(fov);
 return {center,distance:depth+Math.max(height/tan,r/(tan*safeAspect(aspect)))*padding};
}
// Exact corner fit for a single still perspective camera. Includes the near corner depth.
export function perspectiveFrame(box,{aspect=1,fov=41,bearing=0,elevation=0,padding=1.13}={}){
 const {center,half}=boxFrame(box),h=vec(half),a=axes(bearing,elevation),tan=tanFov(fov),tanH=tan*safeAspect(aspect);
 let distance=0;
 for(const x of [-h[0],h[0]])for(const y of [-h[1],h[1]])for(const z of [-h[2],h[2]]){
  const p=[x,y,z],depth=dot(a.toward,p);
  distance=Math.max(distance,depth+padding*Math.max(Math.abs(dot(a.right,p))/tanH,Math.abs(dot(a.up,p))/tan));
 }
 return {center,distance:Math.max(distance,.05)};
}
export function orthographicFrame(box,{aspect=1,bearing=0,elevation=0,padding=1.13}={}){
 const {center,half}=boxFrame(box),h=vec(half),a=axes(bearing,elevation);
 return {center,span:2*padding*Math.max(extent(a.up,h),extent(a.right,h)/safeAspect(aspect))};
}
