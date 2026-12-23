// Réseaux de surveillance ORDRE du chapitre 2 : une tourelle BASTION ne tire que si une de ses caméras voit le joueur.
// Chaque réseau est coupé quand sa zone est sécurisée. Le dispensaire, le couloir et le local radio sont le refuge des Épars :
// ORDRE ignore encore ces pièces, aucun appareil n'y est posé.
const T=(name,x,z,yaw)=>Object.freeze({id:'turret',name,x,y:0,z,yaw,halfX:.73,halfZ:.61,height:1.26,hp:3});
const C=(name,x,z,yaw)=>Object.freeze({id:'camera',name,x,y:0,z,yaw,halfX:.45,halfZ:.44,height:1.46,hp:2});
const D=(name,x,z,yaw)=>Object.freeze({id:'dome',name,x,y:0,z,yaw,halfX:.45,halfZ:.44,height:1.47,hp:2});
const net=(id,stage,units)=>Object.freeze({id,stage,units:Object.freeze(units)});
export const M02_DEFENSES=Object.freeze([
 net('rue',11,[C('VIGIE-02A',-6.4,31.2,.30),T('BASTION-02A',-6.2,2.2,.38),D('VIGIE-02B',4.3,-12.4,-.35)]),
 net('parvis',13,[C('VIGIE-02C',.4,-59.6,-.59),T('BASTION-02B',6.4,-58.6,-.92),D('VIGIE-02D',11.6,-46.6,-1.45)]),
 net('tour',15,[C('VIGIE-02E',-10,-92.4,.70),T('BASTION-02C',8.7,-92.6,-.68),D('VIGIE-02F',5,-83.75,-2.4)]),
 net('quai',19,[C('VIGIE-02G',29.8,-94.8,-1.20),T('BASTION-02D',37.6,-93.8,-1.35),D('VIGIE-02H',43.6,-93.4,-1.30)])
]);
// Socles pleins jusqu'à la taille : ils arrêtent les pas, pas la vue des appareils ni les tirs (le modèle reçoit lui-même les impacts).
export const M02_DEFENSE_BASES=Object.freeze(M02_DEFENSES.flatMap(n=>n.units.map(p=>Object.freeze([p.x,p.z,p.halfX*.75,p.halfZ*.74]))));
export const m02DefenseObstacles=()=>M02_DEFENSE_BASES.map(([x,z,hx,hz])=>({kind:'ordre-defense-base',x,y:0,z,hx,hz,height:.70,navPad:.08,ballistic:false,surface:'metal'}));
