// Réseaux de surveillance ORDRE du chapitre 3 : une tourelle BASTION ne tire que si une de ses caméras voit le joueur.
// Chaque réseau est coupé quand l'objectif de sa zone est rempli. L'annexe médicale, tenue par les soignants, n'en porte aucun.
// Chaque appareil est adossé à un mur ou à un massif, hors du passage du joueur et de l'ambulance.
const T=(name,x,z,yaw,y=0)=>Object.freeze({id:'turret',name,x,y,z,yaw,halfX:.73,halfZ:.61,height:1.26,hp:3});
const C=(name,x,z,yaw,y=0)=>Object.freeze({id:'camera',name,x,y,z,yaw,halfX:.45,halfZ:.44,height:1.46,hp:2});
const D=(name,x,z,yaw,y=0)=>Object.freeze({id:'dome',name,x,y,z,yaw,halfX:.45,halfZ:.44,height:1.47,hp:2});
const net=(id,area,stages,units)=>Object.freeze({id,area,stages:Object.freeze(stages),units:Object.freeze(units)});
const S=.134,Q=.962; // dalles intérieures, dessus des quais
export const M03_DEFENSES=Object.freeze([
 net('atelier','atelier',['atelier','verin'],[C('VIGIE-03A',30.2,-16.2,-1.75,S),T('BASTION-03A',27.4,-22.4,-1.37,S)]),
 net('depot','depot',['depot'],[C('VIGIE-03B',24.6,-29.2,-1.80,S),T('BASTION-03B',38.4,-32.0,-1.79,S)]),
 net('cour','retention',['detenus'],[D('VIGIE-03C',34.2,-14.9,3.10,S),T('BASTION-03C',42.0,-20.4,-1.37,S)]),
 net('viaduc','avenue',['escorte','a3'],[C('VIGIE-03D',-5.8,-63.4,.23),T('BASTION-03D',6.6,-68.8,-.34)]),
 net('poste','poste',['transfo'],[C('VIGIE-03E',-25.8,-68,1.95,S),T('BASTION-03E',-19,-68.7,2.83,S)]),
 net('usine','usine',['usine'],[C('VIGIE-03F',-37.4,-82.8,1.62,S),T('BASTION-03F',-26.2,-82.3,2.76,S)]),
 net('echangeur','echangeur',['echangeur'],[C('VIGIE-03G',-13.8,-131.6,.06),T('BASTION-03G',-9.4,-135.4,0)]),
 net('gare','gare',['gare','arrimage'],[C('VIGIE-03H',9.9,-173,-.93,Q),T('BASTION-03H',-15.6,-173,1.57,Q)]),
]);
// Socles pleins jusqu'à la taille : ils arrêtent les pas, pas la vue des appareils ni les tirs (le modèle reçoit lui-même les impacts).
export const m03DefenseObstacles=()=>M03_DEFENSES.flatMap(n=>n.units.map(p=>({kind:'ordre-defense-base',x:p.x,y:p.y,z:p.z,hx:p.halfX*.75,hz:p.halfZ*.74,height:.70,navPad:.08,ballistic:false,surface:'metal'})));
