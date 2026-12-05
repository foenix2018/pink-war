// Canonical Blender perimeter coordinates from build-level1-blender.py. The
// fixed three-metre post stations survive the two later extension openings.
export const FENCE_GAPS=Object.freeze([
 Object.freeze({id:'caserne',axis:'z',fixed:-78,from:84,to:88}),
 Object.freeze({id:'archives',axis:'x',fixed:-62,from:4,to:8})
]);
export function m01FenceShotShape(o,original=o){
 const along=o.hx>o.hz,key=along?'x':'z',half=along?'hx':'hz',begin=o[key]-o[half],end=o[key]+o[half];
 const shotParts=[{x:o.x,z:o.z,y:.94,hx:along?o.hx:.07,hz:along?.07:o.hz,height:.08,surface:'metal'}];
 for(let k=Math.trunc(original[key]-original[half]);k<=Math.trunc(original[key]+original[half]);k+=3){
  if(k<begin-.001||k>end+.001)continue;
  shotParts.push({x:along?k:o.x,z:along?o.z:k,y:0,hx:.07,hz:.07,height:1.04,surface:'metal'});
 }
 return {...o,shotParts,shotBounds:{x:o.x,z:o.z,y:0,hx:o.hx+.071,hz:o.hz+.071,height:1.05}};
}
export function splitM01Fence(o){
 for(const g of FENCE_GAPS){
  const key=g.axis,fixed=key==='z'?'x':'z',half=key==='z'?'hz':'hx';
  if(Math.abs(o[fixed]-g.fixed)>.2||o[half]<5)continue;
  const a=o[key]-o[half],b=o[key]+o[half];
  return [[a,g.from],[g.to,b]].filter(([s,e])=>e-s>.05).map(([s,e])=>m01FenceShotShape({...o,[key]:(s+e)/2,[half]:(e-s)/2},o));
 }
 return null;
}
export function stripBakedM01Fence(g,fences){
 const p=g.getAttribute('position'),index=g.index?.array??Uint32Array.from({length:p.count},(_,i)=>i),out=[];
 for(let i=0;i<index.length;i+=3){
  const ids=[index[i],index[i+1],index[i+2]];
  const isFence=fences.some(o=>ids.every(j=>p.getY(j)>=-.003&&p.getY(j)<=1.052&&Math.abs(p.getX(j)-o.x)<=o.hx+.075&&Math.abs(p.getZ(j)-o.z)<=o.hz+.075));
  if(!isFence)out.push(...ids);
 }
 if(out.length!==index.length)g.setIndex(out);
 return (index.length-out.length)/3;
}
