// Stable tree detail switching and two-dimensional broad phase for instanced vegetation.
export const M07_CANOPY_RADIUS=Object.freeze({sapin:3.58,hetre:5.12});
export function m07CanopyRadius(tree){return (tree.conifer?M07_CANOPY_RADIUS.sapin:M07_CANOPY_RADIUS.hetre)*tree.s;}
export function selectM07TreeLOD(distance2,near,mid,previous,spread=1){
 const n=near*spread,m=mid*spread;
 const upNear=n*1.14,downNear=n*.86,upMid=m*1.14,downMid=m*.86;
 const sq=x=>x*x;
 if(previous===0)return distance2<sq(upNear)?0:distance2<sq(upMid)?1:2;
 if(previous===1)return distance2<sq(downNear)?0:distance2<sq(upMid)?1:2;
 if(previous===2)return distance2<sq(downNear)?0:distance2<sq(downMid)?1:2;
 return distance2<sq(n)?0:distance2<sq(m)?1:2;
}

export function createM07PlantGrid(points,size=10){
 let xMin=Infinity,xMax=-Infinity,zMin=Infinity,zMax=-Infinity;
 for(const {x,z} of points){const a=Math.floor(x/size),b=Math.floor(z/size);xMin=Math.min(xMin,a);xMax=Math.max(xMax,a);zMin=Math.min(zMin,b);zMax=Math.max(zMax,b);}
 const cols=points.length?xMax-xMin+1:0,cells=Array.from({length:points.length?cols*(zMax-zMin+1):0},()=>[]);
 for(let i=0;i<points.length;i++){
  const p=points[i],x=Math.floor(p.x/size)-xMin,z=Math.floor(p.z/size)-zMin;
  cells[z*cols+x].push(i);
 }
 return {scan(x,z,radius,callback){
  const u=Math.max(xMin,Math.floor((x-radius)/size)),U=Math.min(xMax,Math.floor((x+radius)/size)),
        v=Math.max(zMin,Math.floor((z-radius)/size)),V=Math.min(zMax,Math.floor((z+radius)/size));
  const r2=radius*radius;
  let candidates=0;
  for(let b=v;b<=V;b++)for(let a=u;a<=U;a++){
   const cx=Math.max(a*size-x,0,x-(a+1)*size),cz=Math.max(b*size-z,0,z-(b+1)*size);
   if(cx*cx+cz*cz>r2)continue;
   for(const i of cells[(b-zMin)*cols+a-xMin]){
    const p=points[i],dx=p.x-x,dz=p.z-z;const d2=dx*dx+dz*dz;
    candidates++;
    if(d2<=r2)callback(p,i,d2);
   }
  }
  return candidates;
 }};
}
