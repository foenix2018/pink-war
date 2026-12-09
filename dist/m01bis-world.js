// Canonical order, new coordinates. These are metre-scale gameplay footprints of the new Blender scene.
export const START=Object.freeze({x:-2.1,z:19.1,yaw:-.06});
export const COLLIDERS=Object.freeze([
  [-18.1,10.1,.19,15.25],[18.1,10.1,.19,15.25],[0,25.9,18.2,.225],
  [-10.9,2.84,9.1,.325],[10.9,2.84,9.1,.325],[-3,2.75,1.55,.43],[3,2.75,1.55,.43],
  [-14.4,-4.95,.18,8.2],[14.4,-4.95,.18,8.2],[0,-13,14.5,.185],
  ...[-1.97,1.97].flatMap(x=>[[x,1.37,.135,1.56],[x,-7.93,.135,4.31],[x,.19,.195,.085],[x,-4.49,.195,.085]]),
  [-12.25,12.4,1.15,2.32], // véhicule de secours, hors de la voie centrale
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
 {id:'lot1',label:'Fin de la visite de la station · local technique et hangar à reconstruire.'}
];
export function canOccupy(x,z,r=.29){
 if(x<-17.91+r||x>17.91-r||z>25.675-r||z<-12.815+r)return false;
 return !COLLIDERS.some(([cx,cz,hx,hz])=>{
   const dx=Math.max(0,Math.abs(x-cx)-hx),dz=Math.max(0,Math.abs(z-cz)-hz);
   return dx*dx+dz*dz<r*r;
 });
}
export function moveStation(p,dx,dz){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
 for(let i=0;i<n;i++){
   const x=p.x+dx/n,z=p.z+dz/n;
   if(canOccupy(x,p.z))p.x=x;
   if(canOccupy(p.x,z))p.z=z;
 }
 return p;
}
export function stepStation(stage,point,interact=false){
 if(stage===0&&point.z<2.10&&Math.abs(point.x)<1.50)return 1;
 const task=OPENING[stage];
 if(interact&&task?.at&&Math.hypot(task.at[0]-point.x,task.at[1]-point.z)<task.radius)return stage+1;
 return stage;
}
