// Passages de la citadelle : franchir une salle, c'est dépasser sa sortie, où que l'on marche dans la largeur du passage. Avant, il fallait
// toucher un cercle de 2 m ; à côté, la limite de la salle suivante restait fermée et arrêtait le joueur dans le vide, comme un mur invisible.
import {RAIL_END} from './m19bis-rail-plan.js';
import {FORGE_EXIT} from './m19bis-forge-plan.js';
import {BASIN_OUT} from './m19bis-basin-plan.js';
import {TUNNEL_END} from './m19bis-tunnel-plan.js';
import {LIFT_END,LIFT_HIGH} from './m19bis-lift-plan.js';
import {DATA_END} from './m19bis-data-plan.js';
import {FACTORY_EXIT} from './m19bis-factory-plan.js';
import {THRESHOLD} from './m19bis-threshold-plan.js';
import {SENTINEL_HALL} from './m19bis-sentinel-plan.js';
import {ORDRE_ROOM} from './m19bis-ordre-plan.js';
export const FRANCHI=Object.freeze({
 rail:p=>p.z<=RAIL_END.z,
 forge:p=>p.z<=FORGE_EXIT.z,
 bassin:p=>p.z<=BASIN_OUT.z,
 galeries:p=>p.z<=TUNNEL_END.z+1.6||p.z<=TUNNEL_END.z+5&&p.x>=TUNNEL_END.x,
 ascension:p=>p.x>=LIFT_END.x-1.2&&Math.abs((p.elevation||0)-LIFT_HIGH)<1.2,
 cathedrale:p=>p.x>=DATA_END.x-1.2,
 usine:p=>p.x>=FACTORY_EXIT.x-1.2,
 seuil:p=>p.x>=THRESHOLD.landing.x-1.2,
 hall:p=>p.x>=SENTINEL_HALL.landing.x-1.2
});
// Limites de la partie ouverte. Chacune se trouve derrière une porte fermée, sauf deux seuils sans porte : le message dit alors quoi faire.
export function limitesCitadelle(e,{portailOuvert=false,portailZ=-189}={}){
 return {
  minZ:e.ascentDone?-364.4:e.tunnelDone?-349.2:e.basinDone?-348.6:e.forgeDone?-306.2:e.railDone?-245.2:e.cleared?(portailOuvert?-196:portailZ):null,
  maxX:e.hallDone?ORDRE_ROOM.end-.38:e.thresholdDone?SENTINEL_HALL.end+.6:e.factoryDone?THRESHOLD.end+.6:e.cathedralDone?200.4:e.ascentDone?135:e.tunnelDone?67.4:e.basinDone?42:38
 };
}
export function messageLimite(e,p){
 if(e.ascentDone&&!e.cathedralDone&&p.x>134)return 'Passage vers l’atelier : lire d’abord le nœud de données de la cathédrale.';
 if(e.railDone&&!e.forgeDone&&p.z<-244)return 'Coulée active : la dévier d’abord depuis le pupitre de la passerelle.';
 return '';
}
// Collisions de l'ancien décor dont l'objet n'existe plus dans la citadelle modélisée : une boîte invisible par objet, retirées.
export const SANS_OBJET=/^(rail-sortie|transfert-montant-)/;
