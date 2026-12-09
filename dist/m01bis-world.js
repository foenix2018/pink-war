import {CC0_VEHICLES} from './m01bis-rescue-vehicles.js?v=tevy-patine-1';
// Canonical order, new coordinates. These are metre-scale gameplay footprints of the new Blender scene.
export const START=Object.freeze({x:-2.1,z:19.1,yaw:-.06});
export const COLLIDERS=Object.freeze([
  [-18.1,10.1,.19,15.25],[18.1,10.1,.19,15.25],[0,25.9,18.2,.225],
  [-10.9,2.84,9.1,.325],[10.9,2.84,9.1,.325],[-3,2.75,1.55,.43],[3,2.75,1.55,.43],
  [-14.4,-4.95,.18,8.2],[14.4,-4.95,.18,8.2],[-7.99,-13,6.52,.185],[7.99,-13,6.52,.185],
  [-12.95,-29.3,.21,16.3],[12.95,-26.33,.21,13.43],[12.95,-44.60,.21,.80],[0,-45.4,13,.19],
  [-6.9,-37.15,6.1,.21],[9.05,-37.15,3.95,.21],
  [-7,-23.25,2.8,1.57],[5.91,-18.48,.61,.41],[4.86,-18.71,.23,.30],[-3.95,-39.55,.10,.10],[6.51,-39.55,.10,.10],[-8.48,-21.32,.60,.44],[11.14,-25.15,.69,1.34],[-10.45,-19.09,.71,.71],[8.4,-21,1.52,.48],
  [8.02,-34.04,.55,.55], // râtelier de rechange hors du débattement de la porte
  [9.7,-27,.55,.39],[10.1,-28.3,.55,.39],[9.7,-29.4,.55,.39],[-10.4,-32.2,.55,.39],
  [8.5,-42.25,.95,.75],CC0_VEHICLES.apron.footprint,[-8.1,-42.7,1.4,.75],[-9.8,-43.1,.825,.75],
  ...[-1.97,1.97].flatMap(x=>[[x,1.37,.135,1.56],[x,-7.93,.135,4.31],[x,.19,.195,.085],[x,-4.49,.195,.085]]),
  CC0_VEHICLES.yard.footprint, // véhicule de secours, hors de la voie centrale
  ...[-13.68,-12.2,-10.72].map(x=>[x,5.8,.65,.435]),
  ...[10.52,12.0].map(x=>[x,7,.65,.435]),
  ...[-12.15,-7.42,-3.83].flatMap(x=>[[x,-10.65,1.29,.59],[x,-11.77,.24,.28]]),
  ...[4.4,6.04,7.68,9.32,10.96,12.60].map(x=>[x,-12.45,.74,.51]),
  ...[6.2,10.4].map(x=>[x,-8.54,1.685,.285])
]);
export const OPENING=[
 {id:'x-cour',label:'Entre dans la station AEGIS 07.'},
 {id:'main-courante',label:'Lis le journal de bord dans la salle de veille.',at:[-7.42,-9.41],radius:1.55,button:'Lire le journal'},
 {id:'casier',label:'Vérifie le casier de veille dans les vestiaires.',at:[10.96,-11.13],radius:1.2,button:'Ouvrir le casier'},
 {id:'gazole',label:'Au local technique, ouvre l’arrivée de gazole.',at:[-9.16,-19.19],radius:1.04,button:'Ouvrir le gazole',dialogue:'groupe'},
 {id:'demarreur',label:'Démarre le groupe électrogène.',at:[-4.54,-21.40],radius:1.25,button:'Démarrer le groupe'},
 {id:'porte-remise',label:'Commande la porte du hangar depuis son coffret.',at:[5.49,-36.30],radius:1.17,button:'Ouvrir la porte'},
 {id:'sortie-remise',label:'Quand le rideau est levé, franchis le seuil du hangar.'},
 {id:'sortie-cour',label:'Prends le passage de service à droite pour rejoindre le quartier des secours.'},
 {id:'quartier-secours',label:'Écoute les Épars sur le poste radio sous l’arche du centre de secours.',at:[27.65,-47.98],radius:1.55,button:'Écouter le poste radio',dialogue:'quartier'},
 {id:'attente-annexe',label:'Les Épars ont identifié le relais A3. L’annexe médicale n’est pas encore accessible.'}
];
export const SHUTTER_STAGE=6;
const RESCUE_PROPS=Object.freeze([
 CC0_VEHICLES.wreck.footprint, // épave en bord de chaussée
 [24.44,-48.80,.46,.54],[31.42,-48.80,.46,.54],CC0_VEHICLES.ambulance.footprint,[25.2,-44.75,.72,.44],[24.12,-45.42,.72,.44],
 [38.4,-45.73,.72,.44],[48,-37.45,.72,.44],
 ...[21.9,38.2,54.2].map(x=>[x,-34.5,.11,.11]),
]);
function hitsFootprint(x,z,r,[cx,cz,hx,hz]){
 const dx=Math.max(0,Math.abs(x-cx)-hx),dz=Math.max(0,Math.abs(z-cz)-hz);
 return dx*dx+dz*dz<r*r;
}
export function canOccupy(x,z,r=.29,doorOpen=false,rescueOpen=true){
 if(x>12.74-r&&z<-31&&(x>13||z<-37.4)){
  if(!doorOpen||!rescueOpen)return false;
  const neck=x<15.2&&z>=-43.71+r&&z<=-39.87-r;
  const street=x>=14.95&&x<=64.77-r&&z>=-48.75+r&&z<=-34.64-r;
  return (neck||street)&&!RESCUE_PROPS.some(p=>hitsFootprint(x,z,r,p));
 }
 if(x<-17.91+r||x>17.91-r||z>25.675-r||z<-45.21+r||(z<-13&&Math.abs(x)>12.74-r))return false;
 if(!doorOpen&&Math.abs(z+37.15)<.23+r&&x>-.81-r&&x<5.11+r)return false;
 return !COLLIDERS.some(([cx,cz,hx,hz])=>{
   const dx=Math.max(0,Math.abs(x-cx)-hx),dz=Math.max(0,Math.abs(z-cz)-hz);
   return dx*dx+dz*dz<r*r;
 });
}
export function moveStation(p,dx,dz,doorOpen=false,rescueOpen=true){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
 for(let i=0;i<n;i++){
   const x=p.x+dx/n,z=p.z+dz/n;
   if(canOccupy(x,p.z,.29,doorOpen,rescueOpen))p.x=x;
   if(canOccupy(p.x,z,.29,doorOpen,rescueOpen))p.z=z;
 }
 return p;
}
export function stepStation(stage,point,interact=false){
 if(stage===0&&point.z<2.10&&Math.abs(point.x)<1.50)return 1;
 if(stage===SHUTTER_STAGE&&point.z<-39.3&&point.x>-.6&&point.x<5.0)return 7;
 if(stage===7&&point.x>16.2&&point.z>-48.6&&point.z<-34.7)return 8;
 const task=OPENING[stage];
 if(interact&&task?.at&&Math.hypot(task.at[0]-point.x,task.at[1]-point.z)<task.radius)return stage+1;
 return stage;
}
