export function arenaPylonParts(o){
 const {x,z}=o,parts=[
  {kind:'cyl',color:'black',at:[x,.08,z],size:[.86,.9,.16,16]},
  {kind:'cyl',color:'paint',at:[x,2.6,z],size:[.55,.68,4.9,12]},
  ...[.38,4.7].map(y=>({kind:'ring',color:'steel',at:[x,y,z]})),
  {kind:'box',color:'steel',at:[x,5.31,z],size:[1.8,.18,1.8]}
 ];
 for(const s of [-1,1]){
  parts.push({kind:'rod',color:'steel',a:[x+s*.8,.2,z],b:[x+s*.8,5.4,z],r:.07});
  if(s===-Math.sign(x))parts.push({kind:'box',color:'pink',at:[x+s*.73,3.8,z+.25],size:[.08,1.6,.06]});
 }
 return parts;
}
const block=([x,y,z],[w,h,d])=>({x,y:y-h/2,z,hx:w/2,hz:d/2,height:h,surface:'metal'});
export function arenaPylonShots(o){
 const shotParts=arenaPylonParts(o).flatMap(p=>{
  const [x,y,z]=p.at??[];
  if(p.kind==='box')return [block(p.at,p.size)];
  if(p.kind==='rod')return [{a:p.a,b:p.b,r:p.r,surface:'metal'}];
  if(p.kind==='cyl'){
   const [top,bottom,h]=p.size,n=top===bottom?1:6;
   return Array.from({length:n},(_,i)=>({a:[x,y-h/2+h*i/n,z],b:[x,y-h/2+h*(i+1)/n,z],r:bottom+(top-bottom)*i/n,surface:'metal'}));
  }
  const position=i=>[x+Math.cos(i*Math.PI/8)*.69,y,z+Math.sin(i*Math.PI/8)*.69];
  return Array.from({length:16},(_,i)=>({a:position(i),b:position(i+1),r:.045,surface:'metal'}));
 });
 return {...o,shotParts,shotBounds:{...o,hx:.904,hz:.904,height:5.41}};
}
export function arenaEquipmentShots(o,local){
 if(!local.length)return o;
 let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity,lo=Infinity,hi=-Infinity;
 const shotParts=local.map(p=>{
  const q={...p,x:p.x+o.x,z:p.z+o.z};
  a=Math.min(a,q.x-q.hx);b=Math.max(b,q.x+q.hx);c=Math.min(c,q.z-q.hz);d=Math.max(d,q.z+q.hz);
  lo=Math.min(lo,q.y);hi=Math.max(hi,q.y+q.height);return q;
 });
 return {...o,shotParts,shotBounds:{x:(a+b)/2,y:lo,z:(c+d)/2,hx:(b-a)/2+.001,hz:(d-c)/2+.001,height:hi-lo}};
}
