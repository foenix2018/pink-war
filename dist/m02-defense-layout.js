// Réseaux de surveillance ORDRE du chapitre 2 : une tourelle BASTION ne tire que si une de ses caméras voit le joueur.
// Chaque réseau est coupé quand sa zone est sécurisée. Le dispensaire, le couloir et le local radio sont le refuge des Épars :
// ORDRE ignore encore ces pièces, aucun appareil n'y est posé.
const T=(name,x,z,yaw)=>Object.freeze({id:'turret',name,x,y:0,z,yaw,halfX:.73,halfZ:.61,height:1.26,hp:3});
const C=(name,x,z,yaw)=>Object.freeze({id:'camera',name,x,y:0,z,yaw,halfX:.45,halfZ:.44,height:1.46,hp:2});
const D=(name,x,z,yaw)=>Object.freeze({id:'dome',name,x,y:0,z,yaw,halfX:.45,halfZ:.44,height:1.47,hp:2});
const net=(id,stage,units)=>Object.freeze({id,stage,units:Object.freeze(units)});
// Chaque appareil est adossé à un vrai solide (façade, pile de l'escalier, fourgon, mur), face à l'arrivée du joueur, hors du passage.
export const M02_DEFENSES=Object.freeze([
 net('rue',11,[C('VIGIE-02A',-12.4,37.2,1.01),T('BASTION-02A',-7.0,7.1,.44),D('VIGIE-02B',6.2,-10.2,-.35)]),
 net('parvis',13,[C('VIGIE-02C',-.3,-60.0,-.46),T('BASTION-02B',4.9,-59.6,-.72),D('VIGIE-02D',7.6,-53.6,-1.75)]),
 net('tour',15,[C('VIGIE-02E',-9.8,-93.0,.80),T('BASTION-02C',9.8,-92.6,-.80),D('VIGIE-02F',5,-83.75,-2.4)]),
 net('quai',19,[C('VIGIE-02G',29.8,-95.1,-1.20),T('BASTION-02D',37.6,-94.6,-1.35),D('VIGIE-02H',44.5,-95.0,-1.10)])
]);
// Socles pleins jusqu'à la taille : ils arrêtent les pas, pas la vue des appareils ni les tirs (le modèle reçoit lui-même les impacts).
export const M02_DEFENSE_BASES=Object.freeze(M02_DEFENSES.flatMap(n=>n.units.map(p=>Object.freeze([p.x,p.z,p.halfX*.75,p.halfZ*.74]))));
export const m02DefenseObstacles=()=>M02_DEFENSE_BASES.map(([x,z,hx,hz])=>({kind:'ordre-defense-base',x,y:0,z,hx,hz,height:.70,navPad:.08,ballistic:false,surface:'metal'}));
