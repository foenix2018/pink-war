// Réseaux de surveillance ORDRE du chapitre 8 : une tourelle BASTION ne tire que si une de ses caméras voit le joueur.
// Chaque réseau est coupé quand l'objectif de sa zone est rempli. Chaque appareil est adossé à un mur, hors des passages et des rondes.
const vers=(x,z,a,b)=>+Math.atan2(a-x,b-z).toFixed(3);
const T=(name,x,z,a,b,y=0)=>Object.freeze({id:'turret',name,x,y,z,yaw:vers(x,z,a,b),halfX:.73,halfZ:.61,height:1.26,hp:3});
const C=(name,x,z,a,b,y=0)=>Object.freeze({id:'camera',name,x,y,z,yaw:vers(x,z,a,b),halfX:.45,halfZ:.44,height:1.46,hp:2});
const D=(name,x,z,a,b,y=0)=>Object.freeze({id:'dome',name,x,y,z,yaw:vers(x,z,a,b),halfX:.45,halfZ:.44,height:1.47,hp:2});
const net=(id,area,stages,units)=>Object.freeze({id,area,stages:Object.freeze(stages),units:Object.freeze(units)});
export const M08_DEFENSES=Object.freeze([
 net('quai','quai',['quai'],[C('VIGIE-08A',-3.7,70,12,68),T('BASTION-08A',48.4,53.3,12,66)]),
 net('ateliers','ateliers',['ateliers'],[C('VIGIE-08B',-6.3,46,-26,48),T('BASTION-08B',-14,11.6,-22,34)]),
 net('centre','centre',['centre'],[D('VIGIE-08C',-3.7,7,14,4),T('BASTION-08C',43.4,4,16,-4)]),
 net('securite','securite',['securite'],[C('VIGIE-08D',-46.4,-32,-66,-22),T('BASTION-08D',-97,-32.5,-72,-34)]),
 net('archives','archives',['archives'],[C('VIGIE-08E',-36.6,-62,-58,-60),T('BASTION-08E',-36.7,-86,-58,-64)]),
 net('supervision','supervision',['supervision'],[D('VIGIE-08F',10,-31.4,-14,-46),T('BASTION-08F',73.6,-47.5,48,-50)]),
 net('antenne','antenne',['antenne'],[C('VIGIE-08G',76.4,-56,90,-62),T('BASTION-08G',97.2,-58,86,-60)]),
 net('ascenseur','ascenseur',['ascenseur'],[D('VIGIE-08H',77.4,-24,88,-20),T('BASTION-08H',97.3,-14,87,-26)]),
]);
// Socles pleins jusqu'à la taille : ils arrêtent les pas, pas la vue des appareils ni les tirs (le modèle reçoit lui-même les impacts).
export const m08DefenseObstacles=()=>M08_DEFENSES.flatMap(n=>n.units.map(p=>({kind:'ordre-defense-base',x:p.x,y:p.y,z:p.z,hx:p.halfX*.75,hz:p.halfZ*.74,height:.70,navPad:.08,ballistic:false,surface:'metal'})));
