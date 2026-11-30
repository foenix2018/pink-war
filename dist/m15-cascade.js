import {groundSample} from './m15-layout.js';
// Actual ravine profile: a visible 24m cascade follows the existing rock slope
// instead of the former plane buried below the terrain.
export const M15_WATER=Object.freeze({x:22,z:-64,poolY:-4.4,source:{x:22,y:5,z:-70},startZ:-78,endZ:-64});
export function cascadeRibbon({compact=false,lane=0}={}){
 const positions=[],uv=[],indices=[],n=compact?28:56;let distance=0,last=null;
 for(let i=0;i<=n;i++){
  const t=i/n,z=M15_WATER.startZ+(M15_WATER.endZ-M15_WATER.startZ)*t;
  const x=M15_WATER.x+.23*Math.sin(t*7)+lane*.65,width=(1.15+.45*t)*(1+.12*Math.sin(t*19+lane));
  const y=groundSample(x,z);
  if(last)distance+=Math.hypot(x-last.x,y-last.y,z-last.z);last={x,y,z};
  for(const q of [-1,1]){const xx=x+q*width*.5,yy=groundSample(xx,z)+.08+Math.abs(lane)*.025;positions.push(xx,yy,z);uv.push((q+1)/2,distance/5);}
  if(i){const a=i*2-2,b=a+1,c=a+2,d=a+3;indices.push(a,b,c,b,d,c);}
 }
 return {positions,uv,indices};
}
export function poolOutline(){return Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2,r=1+.09*Math.sin(i*2.7);return [M15_WATER.x+Math.cos(a)*3.45*r,M15_WATER.z+Math.sin(a)*2.65*r];});}
export function createCascadeGeometry(T,options){const p=cascadeRibbon(options),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.uv,2));g.setIndex(p.indices);g.computeVertexNormals();return g;}
