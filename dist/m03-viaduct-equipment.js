import {createM03EquipmentPack} from './m03-equipment-pack.js';

// Same footprint as the former solid box on the back of the station slab.
export const M03_SWITCHGEAR=Object.freeze({name:'Switchgear',x:-68.60,y:.12,z:-55.85,yaw:0});
export const M03_SWITCHGEAR_HULL=Object.freeze({kind:'viaduc-coffret',x:M03_SWITCHGEAR.x,y:0,z:M03_SWITCHGEAR.z,hx:.50,hz:.404,height:1.82,surface:'metal'});

export function createM03ViaductEquipment(T,root,M,{low=false,load}={}){
 return createM03EquipmentPack(T,root,{url:new URL('./assets/m03-viaduc-equipement.glb.gz?v=n03-viaduc-1',import.meta.url),load,low,
  name:'M03 / armoire sous le viaduc',kitName:'Poste du viaduc / armoire Blender',fixtures:[M03_SWITCHGEAR],triangleBudget:1450,meshBudget:3,
  near:p=>p.x<=-45&&p.x>=-86&&p.z>=-66&&p.z<=-38,
  decorate(piece){piece(M.steel,[.94,.114,.66],[0,.057,0]);piece(M.trafo,[.872,1.14,.567],[0,.683,-.023]);piece(M.steel,[.947,.074,.637],[0,1.295,-.009]);}
 });
}
