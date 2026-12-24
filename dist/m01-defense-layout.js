// Réseaux de surveillance ORDRE du chapitre 1 : une tourelle BASTION ne tire que si une de ses caméras voit le joueur.
// Chaque réseau est coupé quand sa zone est sécurisée. La caserne, l'annexe médicale et les Archives des Épars n'en ont pas :
// ORDRE surveille ses accès, pas les refuges qu'il ignore encore.
const T=(name,x,z,yaw)=>Object.freeze({id:'turret',name,x,y:0,z,yaw,halfX:.73,halfZ:.61,height:1.26,hp:3});
const C=(name,x,z,yaw)=>Object.freeze({id:'camera',name,x,y:0,z,yaw,halfX:.45,halfZ:.44,height:1.46,hp:2});
const D=(name,x,z,yaw)=>Object.freeze({id:'dome',name,x,y:0,z,yaw,halfX:.45,halfZ:.44,height:1.47,hp:2});
const net=(id,stage,units)=>Object.freeze({id,stage,units:Object.freeze(units)});
// Chaque appareil est adossé à un vrai solide (façade, épave, pile, muret), face à l'arrivée du joueur, hors du passage.
export const M01_DEFENSES=Object.freeze([
 net('avenue',8,[C('VIGIE-01A',25.4,-38.4,-3.0),T('BASTION-01A',30.0,-44.9,-1.30),D('VIGIE-01B',32.6,-48.0,-1.1)]),
 net('ilot',12,[C('VIGIE-01C',26.0,-74.5,1.23),T('BASTION-01B',32.0,-80.95,-.30),D('VIGIE-01D',51.7,-82.9,-1.78)]),
 net('viaduc',15,[C('VIGIE-01E',62.7,-90.95,-.39),T('BASTION-01C',69.7,-84.9,-1.77),D('VIGIE-01F',84.1,-96.7,-1.26)]),
 net('serre',25,[C('VIGIE-01G',115.45,-29.15,1.84),T('BASTION-01D',122.1,-23.6,-2.81)]),
]);
// Socles pleins jusqu'à la taille : ils arrêtent les pas, pas la vue des appareils ni les tirs (le modèle reçoit lui-même les impacts).
export const M01_DEFENSE_BASES=Object.freeze(M01_DEFENSES.flatMap(n=>n.units.map(p=>Object.freeze([p.x,p.z,p.halfX*.75,p.halfZ*.74]))));
export const m01DefenseObstacles=()=>M01_DEFENSE_BASES.map(([x,z,hx,hz])=>({kind:'ordre-defense-base',x,y:0,z,hx,hz,height:.70,navPad:.08,ballistic:false,surface:'metal'}));
