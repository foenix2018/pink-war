import {AREAS,areaAt,FLOORS} from './m08-layout.js?v=janus-coherence-2';

// Material keys shared by visuals and footsteps. Metric module sizes are in metres.
export const JANUS_FLOORS=Object.freeze(Object.fromEntries([
 ['entree','courtAsphalt','tarmac',0,0],['quai','quayConcrete','concrete',11,14],
 ['ateliers','antiSkid','concrete',6.9,10.8],['centre','coreDeck','metal',5.8,9.3],
 ['securite','resin','concrete',0,8.2],['couloir','resin','concrete',0,6.6],
 ['archives','archiveDeck','metal',5.8,7.65],['galerie','walkConcrete','concrete',5,4],
 ['supervision','controlTile','concrete',0,7.75],['antenne','roofMembrane','tarmac',5,6],
 ['ascenseur','quayConcrete','concrete',5,6]
].map(([id,material,surface,dx,dz])=>[id,Object.freeze({material,surface,dx,dz})])));
export const JANUS_FLOOR_REPORT=Object.freeze(AREAS.map(({id})=>Object.freeze([id,JANUS_FLOORS[id].material])));
export function janusStepSurface({x,z,elevation=0}){
 if(elevation>.15&&FLOORS.some(f=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2))return 'metal';
 return JANUS_FLOORS[areaAt(x,z)]?.surface??'tarmac';
}
export function floorSeams(area,{dx,dz}){
 const edge=.084,half=area.id==='quai'?.011:.008,out=[],{x1,x2,z1,z2}=area;
 // Unequal long joints, with the transverse cut displaced at every pour.
 const stagger=[.81,1.14,.91,1.22,.92];
 if(dx>0){
  const stops=[x1+edge];
  for(let i=0,x=x1+dx*.84;x<x2-.2;x+=dx*stagger[(i++)%stagger.length]){stops.push(x);out.push([x-half,x+half,z1+edge,z2-edge]);}
  stops.push(x2-edge);
  if(dz>0)for(let k=1;k<stops.length;k++){
   let step=0;
   for(let z=z1+dz*(.57+(k%4)*.125);z<z2-.24;z+=dz*stagger[((step++)+k)%stagger.length])
    out.push([stops[k-1]+edge,stops[k]-edge,z-half,z+half]);
  }
 }else if(dz>0)for(let i=0,z=z1+dz*.77;z<z2-.3;z+=dz*stagger[(i++)%stagger.length])out.push([x1+edge,x2-edge,z-half,z+half]);
 return out.filter(([x1,x2,z1,z2])=>x2>x1&&z2>z1);
}

export function rainPoolOutline(samples=18){
 return Array.from({length:samples},(_,i)=>{
  const a=i/samples*Math.PI*2,r=.78+.14*Math.sin(3*a+.24)+.09*Math.cos(5*a+1.2)+.05*Math.sin(7*a);
  return [Math.cos(a)*r,Math.sin(a)*r];
 });
}
