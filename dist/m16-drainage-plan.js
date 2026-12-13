export const N16_DRAINAGE=Object.freeze({x:0,z:108,y:-18,rx:11.5,rz:14.25});
const p=N16_DRAINAGE;
export function drainageRadius(x,z){
 const dx=(x-p.x)/p.rx,dz=(z-p.z)/p.rz,theta=Math.atan2(dz,dx);
 return Math.hypot(dx,dz)/(1+.055*Math.sin(theta*3+.4)+.034*Math.cos(theta*5-.38));
}
// Only the existing drainage hollow, below the campaign platforms, is shaped.
// Terrain and gameplay grounding use the same heightfield source.
export function drainageBank(x,z,base){
 if(Math.abs(x-p.x)>p.rx*1.93||Math.abs(z-p.z)>p.rz*1.93)return base;
 const r=drainageRadius(x,z);if(r<.60||r>1.82)return base;
 // The 2 m terrain triangulation must keep both vertices of a crossing
 // triangle above the pool, otherwise the water plane ends on a straight edge.
 const t=Math.max(0,Math.min(1,1-(Math.abs(r-1.01)-.122)/.38)),blend=t*t*(3-2*t);
 const crest=p.y+2.36+.55*Math.sin(x*.49+z*.32);
 const raised=base+(crest-base)*blend;
 // The downstream rim is the shoulder of a continuous slope, not a
 // narrow berm balanced on the valley. Keep the uphill natural rock intact.
 const skirt=Math.max(0,Math.min(1,(1.82-r)/.79));
 const apron=p.y-13.8+skirt*skirt*(3-2*skirt)*15.9+1.12*Math.sin(x*.31-z*.21);
 const merge=skirt>0&&r>1.04?Math.min(1,skirt*2.7)*Math.min(1,(r-1.04)/.125):0;
 return Math.max(base,raised,base+(apron-base)*merge);
}
export function drainageOutline(segments=42){
 return Array.from({length:segments},(_,i)=>{
  const t=i*2*Math.PI/segments,r=1.025*(1+.055*Math.sin(t*3+.4)+.034*Math.cos(t*5-.38));
  return [p.x+Math.cos(t)*p.rx*r,p.z+Math.sin(t)*p.rz*r];
 });
}
