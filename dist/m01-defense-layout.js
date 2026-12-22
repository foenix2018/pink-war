// Réseaux de surveillance ORDRE du chapitre 1 : une tourelle BASTION ne tire que si une de ses caméras voit le joueur.
// Chaque réseau est coupé quand sa zone est sécurisée. La caserne, l'annexe médicale et les Archives des Épars n'en ont pas :
// ORDRE surveille ses accès, pas les refuges qu'il ignore encore.
const T=(name,x,z,yaw)=>Object.freeze({id:'turret',name,x,y:0,z,yaw,halfX:.73,halfZ:.61,height:1.26,hp:3});
const C=(name,x,z,yaw)=>Object.freeze({id:'camera',name,x,y:0,z,yaw,halfX:.45,halfZ:.44,height:1.46,hp:2});
const D=(name,x,z,yaw)=>Object.freeze({id:'dome',name,x,y:0,z,yaw,halfX:.45,halfZ:.44,height:1.47,hp:2});
const net=(id,stage,units)=>Object.freeze({id,stage,units:Object.freeze(units)});
export const M01_DEFENSES=Object.freeze([
 net('avenue',8,[C('VIGIE-01A',25.7,-39.0,-2.30),T('BASTION-01A',29.6,-42.6,-1.95),D('VIGIE-01B',38.9,-47.55,-1.19)]),
 net('ilot',12,[C('VIGIE-01C',25.9,-83.9,.30),T('BASTION-01B',33.4,-82.3,-.75),D('VIGIE-01D',44.4,-83.4,-1.35)]),
 net('viaduc',15,[C('VIGIE-01E',63.4,-83.0,-2.9),T('BASTION-01C',68.6,-84.6,-1.57),D('VIGIE-01F',81.6,-88.6,-1.70)]),
 net('serre',25,[C('VIGIE-01G',112.0,-20.6,2.48),T('BASTION-01D',122.0,-21.4,2.95)]),
]);
// Socles pleins jusqu'à la taille : ils arrêtent les pas, pas la vue des appareils ni les tirs (le modèle reçoit lui-même les impacts).
export const M01_DEFENSE_BASES=Object.freeze(M01_DEFENSES.flatMap(n=>n.units.map(p=>Object.freeze([p.x,p.z,p.halfX*.75,p.halfZ*.74]))));
export const m01DefenseObstacles=()=>M01_DEFENSE_BASES.map(([x,z,hx,hz])=>({kind:'ordre-defense-base',x,y:0,z,hx,hz,height:.70,navPad:.08,ballistic:false,surface:'metal'}));
