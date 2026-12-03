import {AREAS,areaAt,FLOORS} from './m08-layout.js?v=m08-sols-v1';

// Material keys shared by visuals and footsteps. Metric module sizes are in metres.
export const JANUS_FLOORS=Object.freeze(Object.fromEntries([
 ['entree','courtAsphalt','tarmac',0,0],['quai','quayConcrete','concrete',8,10],
 ['ateliers','antiSkid','concrete',4,6],['centre','panel','metal',2.5,3],
 ['securite','resin','concrete',5,5],['couloir','resin','concrete',4,4],
 ['archives','archiveDeck','metal',3,3],['galerie','walkConcrete','concrete',5,4],
 ['supervision','controlTile','concrete',3,3],['antenne','roofMembrane','tarmac',5,6],
 ['ascenseur','quayConcrete','concrete',5,6]
].map(([id,material,surface,dx,dz])=>[id,Object.freeze({material,surface,dx,dz})])));
export const JANUS_FLOOR_REPORT=Object.freeze(AREAS.map(({id})=>Object.freeze([id,JANUS_FLOORS[id].material])));
export function janusStepSurface({x,z,elevation=0}){
 if(elevation>.15&&FLOORS.some(f=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2))return 'metal';
 return JANUS_FLOORS[areaAt(x,z)]?.surface??'tarmac';
}
export function floorSeams(area,{dx,dz}){
 const a=.065,b=.055,half=.022,out=[]; // borders are not laid on neighbouring surfaces
 if(dx>0)for(let x=area.x1+dx;x<area.x2-a;x+=dx)out.push([x-half,x+half,area.z1+b,area.z2-b]);
 if(dz>0)for(let z=area.z1+dz;z<area.z2-b;z+=dz){
  for(let x=area.x1;x<area.x2;x+=dx||area.x2-area.x1)
   out.push([x+a,Math.min(x+(dx||area.x2-area.x1),area.x2)-a,z-half,z+half]);
 }
 return out.filter(([x1,x2,z1,z2])=>x2>x1&&z2>z1);
}
export function rainPoolOutline(samples=18){
 return Array.from({length:samples},(_,i)=>{
  const a=i/samples*Math.PI*2,r=.78+.14*Math.sin(3*a+.24)+.09*Math.cos(5*a+1.2)+.05*Math.sin(7*a);
  return [Math.cos(a)*r,Math.sin(a)*r];
 });
}
