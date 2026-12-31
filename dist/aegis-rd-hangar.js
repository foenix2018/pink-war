import {RD_HANGAR,rdPoint} from './aegis-rd-layout.js?v=rd6-grand-hall';
/**
 * Porte du hangar vue du refuge : toujours close et pleine. Elle s'ouvre toute seule devant l'engin ou la personne dès que
 * la sortie prend la main (sortie-terrain.js) ; aucune commande à actionner ici.
 */
export function createRDHangar(node){
 const d=RD_HANGAR,b=Object.freeze({id:'RD_Hangar_Outer',kind:'rd-hangar-leaf',...rdPoint(d.x,d.z),hx:d.depth/2,hz:d.width/2,height:d.height,mantle:false,traversalFloor:true,passageDoor:true});
 return {snapshot:()=>({open:0,requested:0,outerOpen:0,sas:!!node}),colliders:node?[b]:[]};
}
