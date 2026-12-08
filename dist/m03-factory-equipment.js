import {createM03EquipmentPack} from './m03-equipment-pack.js';

export const FACTORY_CONSOLE=Object.freeze({name:'FactoryDesk',x:-27,y:.014,z:-76,yaw:0});
export const FACTORY_CONTROL_FACE=Object.freeze({id:'chaine',x:-27,y:0,z:-74.474,yaw:0,support:'pupitre de reconditionnement',kind:'breaker'});
const url=new URL('./assets/m03-usine-pupitre.glb.gz?v=n03-usine-1',import.meta.url);

export function createM03FactoryEquipment(T,root,M,{low=false,load}={}){
 return createM03EquipmentPack(T,root,{url,load,low,name:'N03 / commande de l’usine de reconditionnement',kitName:'Usine / pupitre Blender',fixtures:[FACTORY_CONSOLE],
  triangleBudget:1650,meshBudget:3,
  near:p=>p.x>=-58&&p.x<=-21&&p.z>=-90&&p.z<=-55,
  decorate(piece){piece(M.steel,[1.39,.13,2.77],[0,.065,-.11]);piece(M.trafo,[1.34,.9,2.72],[0,.54,-.08]);piece(M.dark,[.74,.20,.038],[0,1.002,1.491]);}
 });
}
