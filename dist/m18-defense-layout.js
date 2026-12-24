// Réseaux de surveillance ORDRE du chapitre 18 : une tourelle BASTION ne tire que si une de ses caméras voit le joueur.
// Chaque appareil est adossé à un vrai solide (mur, guérite, garde-corps), tourné vers l'arrivée et hors du passage.
// Chaque réseau est coupé quand l'objectif de sa salle est rempli. La chambre de Kessler reste sans défense : c'est la scène du témoignage.
const T=(name,x,z,yaw)=>Object.freeze({id:'turret',name,x,y:0,z,yaw,halfX:.73,halfZ:.61,height:1.26,hp:3});
const C=(name,x,z,yaw)=>Object.freeze({id:'camera',name,x,y:0,z,yaw,halfX:.45,halfZ:.44,height:1.46,hp:2});
const D=(name,x,z,yaw)=>Object.freeze({id:'dome',name,x,y:0,z,yaw,halfX:.45,halfZ:.44,height:1.47,hp:2});
const net=(id,area,stages,units)=>Object.freeze({id,area,stages:Object.freeze(stages),units:Object.freeze(units)});

export const M18_DEFENSES=Object.freeze([
 net('portail','helix',['s0-0','s0-1','s1-0'],[C('VIGIE-18A',6.00,-11.4,-.77),T('BASTION-18A',-3.45,-13.2,.93),D('VIGIE-18B',-5.55,-6.9,1.21)]),
 net('archives','archives',['s2-0','s2-1'],[C('VIGIE-18C',16.55,-55.7,-1.75),T('BASTION-18B',16.1,-61.6,-1.05)]),
 net('bunker','bunker',['s3-0','s3-1'],[C('VIGIE-18D',5.20,-80.4,1.35),T('BASTION-18C',15.50,-83.45,-.86)]),
 net('puits','puits',['arena','wave-b'],[D('VIGIE-18E',9.2,-152.5,-.35),T('BASTION-18D',6.68,-154.2,0)]),
 net('ancrages','ancrages',['s7-0','truth'],[C('VIGIE-18F',.35,-174.6,1.45),T('BASTION-18E',12.9,-174.5,-1.40)]),
 net('cour','coeur',['s8-0'],[C('VIGIE-18G',14.35,-202.1,-.55),T('BASTION-18F',5.05,-203.4,.85),D('VIGIE-18H',4.75,-207.0,1.02)]),
]);

// Socles pleins jusqu'à la taille : ils arrêtent les pas, pas la vue des appareils ni les tirs (le modèle reçoit lui-même les impacts).
export function m18DefenseBases(){
 return M18_DEFENSES.flatMap(n=>n.units.map(p=>({kind:'ordre-defense-base',x:p.x,y:p.y,z:p.z,hx:p.halfX*.75,hz:p.halfZ*.74,height:.70,navPad:.08,ballistic:false,surface:'metal'})));
}
