import {clearAperture,projectedPane} from './campaign-aperture-daylight.js';

export const PORTICO_ROOF_LIGHT=Object.freeze({
 x1:-16.18,x2:-11.94,z1:-88.88,z2:-85.28,y:18.28,thickness:.34,
 receiver:Object.freeze({x1:-20,x2:20,z1:-95,z2:-86,y:6.052})
});
const H=PORTICO_ROOF_LIGHT;
const slab=(x1,x2,z1,z2)=>Object.freeze({x:(x1+x2)/2,z:(z1+z2)/2,hx:(x2-x1)/2,hz:(z2-z1)/2,y:H.y,height:H.thickness});
// Partition the original west roof, instead of drawing a beam through it.
export function westContainmentRoofPanels(){
 return [slab(-60,H.x1,-95,-43),slab(H.x2,-9,-95,-43),
         slab(H.x1,H.x2,-95,H.z1),slab(H.x1,H.x2,H.z2,-43)];
}
export const PORTICO_CUBBIES=Object.freeze([-14.7,14.7].map(x=>Object.freeze({x,y:6,z:-94.10,hx:.64,hz:.34,height:1.41,surface:'metal',kind:'portico-service-cabinet'})));
export const PORTICO_LANTERN_TRIMMERS=Object.freeze([
 {x:(H.x1+H.x2)/2,z:H.z1-.071,y:H.y-.12,hx:(H.x2-H.x1)/2+.15,hz:.12,height:.36},
 {x:(H.x1+H.x2)/2,z:H.z2+.071,y:H.y-.12,hx:(H.x2-H.x1)/2+.15,hz:.12,height:.36},
 ...[H.x1-.071,H.x2+.071].map(x=>({x,z:(H.z1+H.z2)/2,y:H.y-.12,hx:.12,hz:(H.z2-H.z1)/2,height:.36}))
].map(o=>Object.freeze({...o,kind:'portico-skylight-trimmer',surface:'metal'})));
const beam=(x,y,z,hx,hz,height)=>({x,y,z,hx,hz,height});
export function porticoLightPlan(sun,obstacles){
 if(!sun.every(Number.isFinite)||sun[1]<=0)return [];
 // Explicitly test the beam against the structural lower trusses as well as
 // the level colliders: the south gantry header and west roof web are opaque.
 const blockers=[...obstacles,
  beam(0,10.60,-87.56,10.72,.25,.59),
  beam(0,10.60,-93.85,10.72,.25,.59),
  beam(-34.45,16.18,-90,25.25,.25,1.96)];
 const y=H.y-.022,z1=H.z1+.38,z2=H.z2-.43;
 const center=(H.x1+H.x2)/2;
 const panes=[[H.x1+.34,center-.083],[center+.083,H.x2-.34]].flatMap(([x1,x2])=>{
  const p=projectedPane([[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],sun,H.receiver.y);
  return p&&clearAperture(p,sun,blockers,H.receiver)?[p]:[];
 });
 return panes.length?[{panes,p:[0,1,2].map(i=>panes.reduce((s,v)=>s+v.footprint.reduce((u,p)=>u+p[i],0),0)/(panes.length*4))}]:[];
}
