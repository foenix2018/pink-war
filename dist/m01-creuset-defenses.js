// Surveillance ORDRE du Creuset : chaque BASTION ne tire que si une caméra de son réseau voit le joueur.
// Le Contrôle, l'arène du gardien et la remontée n'en ont pas : ORDRE n'y laisse que ses machines.
import {creusetHeight} from './m01-creuset-plan.js';
const pose=(x,z,versX,versZ)=>({x,y:creusetHeight(x,z),z,yaw:Math.atan2(versX-x,versZ-z)});
const T=(name,...p)=>Object.freeze({id:'turret',name,...pose(...p),halfX:.73,halfZ:.61,height:1.26,hp:3});
const C=(name,...p)=>Object.freeze({id:'camera',name,...pose(...p),halfX:.45,halfZ:.44,height:1.46,hp:2});
const D=(name,...p)=>Object.freeze({id:'dome',name,...pose(...p),halfX:.45,halfZ:.44,height:1.47,hp:2});
const net=(id,stage,...units)=>Object.freeze({id,stage,units:Object.freeze(units)});
// Chaque appareil est adossé à un vrai solide (paroi, pilier, capot, garde-corps), tourné vers l'arrivée, hors du trajet,
// et une caméra au moins couvre la même portion de trajet que la tourelle.
export const CREUSET_DEFENSES=Object.freeze([
 net('securite',1,C('VIGIE-C1A',2.2,64.4,-1.6,59.6),T('BASTION-C1',5.6,74.0,0,66),D('VIGIE-C1B',-6.4,69.4,-1.6,68.4)),
 net('chaine',2,C('VIGIE-C2A',7.2,130.8,-.4,130.2),T('BASTION-C2',6.8,136.4,.8,132),D('VIGIE-C2B',-2.9,135.7,-.6,130)),
 net('coulee',3,C('VIGIE-C3A',10.0,147.6,7.6,155),T('BASTION-C3',14.6,147.7,13,155),D('VIGIE-C3B',20.2,147.5,17.2,153)),
 net('gorge-basse',5,T('BASTION-C4',-27.2,213,-18,213),C('VIGIE-C4A',-19.6,215.7,-14.5,213)),
 net('gorge-haute',5,T('BASTION-C5',27.2,214,19,214),C('VIGIE-C5A',18.9,216.6,14.5,214),D('VIGIE-C5B',25.4,216.6,19,214)),
]);
// Socles pleins jusqu'à la taille : ils arrêtent les pas ; les tirs touchent l'appareil lui-même.
export const creusetDefenseObstacles=()=>CREUSET_DEFENSES.flatMap(n=>n.units.map(p=>({kind:'ordre-defense-base',x:p.x,y:p.y,z:p.z,hx:p.halfX*.75,hz:p.halfZ*.74,height:.70,navPad:.08,ballistic:false,surface:'metal'})));
