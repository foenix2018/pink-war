// Surveillance ORDRE du Creuset : chaque BASTION ne tire que si une caméra de son réseau voit le joueur.
// Le Contrôle, l'arène du gardien et la remontée n'en ont pas : ORDRE n'y laisse que ses machines.
import {creusetHeight} from './m01-creuset-plan.js';
const pose=(x,z,versX,versZ)=>({x,y:creusetHeight(x,z),z,yaw:Math.atan2(versX-x,versZ-z)});
const T=(name,...p)=>Object.freeze({id:'turret',name,...pose(...p),halfX:.73,halfZ:.61,height:1.26,hp:3});
const C=(name,...p)=>Object.freeze({id:'camera',name,...pose(...p),halfX:.45,halfZ:.44,height:1.46,hp:2});
const D=(name,...p)=>Object.freeze({id:'dome',name,...pose(...p),halfX:.45,halfZ:.44,height:1.47,hp:2});
const net=(id,stage,...units)=>Object.freeze({id,stage,units:Object.freeze(units)});
export const CREUSET_DEFENSES=Object.freeze([
 net('securite',1,C('VIGIE-C1A',-6,63.2,0,55),T('BASTION-C1',5.6,73.3,0,64),D('VIGIE-C1B',-9.9,73.5,-3,66)),
 net('chaine',2,C('VIGIE-C2A',-7.6,140.6,0,132),T('BASTION-C2',8.6,140.6,1,131),D('VIGIE-C2B',-5.4,131.2,-1,122)),
 net('coulee',3,C('VIGIE-C3A',-12.9,160.6,-4,152),T('BASTION-C3',12.5,158.6,4,151),D('VIGIE-C3B',14.6,155.4,19,150)),
 net('gorge-basse',5,T('BASTION-C4',-24.6,211.2,-14,214),C('VIGIE-C4A',-19.2,211.2,-10,215)),
 net('gorge-haute',5,T('BASTION-C5',19.5,250.2,22.6,240),C('VIGIE-C5A',19.4,215.4,8,214),D('VIGIE-C5B',24.6,250.2,23,240)),
]);
// Socles pleins jusqu'à la taille : ils arrêtent les pas ; les tirs touchent l'appareil lui-même.
export const creusetDefenseObstacles=()=>CREUSET_DEFENSES.flatMap(n=>n.units.map(p=>({kind:'ordre-defense-base',x:p.x,y:p.y,z:p.z,hx:p.halfX*.75,hz:p.halfZ*.74,height:.70,navPad:.08,ballistic:false,surface:'metal'})));
