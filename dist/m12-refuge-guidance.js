import {FLOORS,ROUTE,routeEdge,walkSurfaces} from './m12-layout.js?v=refuge-shell-1';

// Positions are sampled from the deck or road surface, never hovering above it.
export function refugeRouteBeacons(){
 const dome=FLOORS.find(f=>f.id==='resonance'),out=[];
 let covered=0;
 for(let i=0;i<ROUTE.length-1;i++){
  const a=ROUTE[i],b=ROUTE[i+1],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),ea=routeEdge(i),eb=routeEdge(i+1);
  // One continuous spacing schedule, so segment ends do not make double markers.
  let mark=Math.ceil((covered-.7)/3.3)*3.3+.7;
  for(;mark<covered+len-.04;mark+=3.3){
   const t=(mark-covered)/len,x=a[0]+dx*t,z=a[2]+dz*t,y=a[1]+(b[1]-a[1])*t;
   for(const side of [-1,1]){
    const xx=x+(ea[0]+(eb[0]-ea[0])*t)*side*.77,zz=z+(ea[1]+(eb[1]-ea[1])*t)*side*.77;
    const support=walkSurfaces(xx,zz).filter(s=>Math.abs(s.height-y)<.7).reduce((h,s)=>Math.max(h,s.height),-Infinity);
    if(!Number.isFinite(support))continue;
    const resonance=xx>dome.x1&&xx<dome.x2&&zz>dome.z1&&zz<dome.z2&&Math.abs(support-dome.height)<.3;
    out.push({x:xx,y:support+.024,z:zz,yaw:Math.atan2(dx,dz),material:resonance?'pink':'warm',index:i});
   }
  }
  covered+=len;
 }
 return out;
}
