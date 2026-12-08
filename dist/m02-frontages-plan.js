const frontage=(side,index,z,model,label)=>Object.freeze({side,index,z,model,label});
export const M02_FRONTAGES=Object.freeze([
  frontage(-1,1,43,'Pharmacy','PHARMACIE'),
  frontage(1,6,21,'Workshop','ATELIER'),
  frontage(-1,5,-45,'Depot','DÉPÔT'),
]);
export const M02_FRONTAGE_Z=3.825;
export const M02_FRONTAGE_WIDTH=2.28;
export const M02_FRONTAGE_PROJECTION=.29;
export function m02FrontageMount(spec,front){
 return {x:front-spec.side*.09,z:spec.z+M02_FRONTAGE_Z,yaw:spec.side*Math.PI/2};
}
