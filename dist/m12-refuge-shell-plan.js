import {m12CampFurnitureShots} from './m12-shelter-furniture.js';
import {civilBuildingColliders} from './rigid-civil-buildings.js';

export const SOUTH_PORTAL=Object.freeze({
 x:-103,y:4,z:72,yaw:0,depth:2.18,
 outside:[[-9.62,0],[-9.62,4.0],[-8.26,6.65],[-5.65,8.85],[5.65,8.85],[8.26,6.65],[9.62,4.0],[9.62,0]],
 inside:[[-5.91,0],[-5.91,3.8],[-5.30,5.08],[-3.90,6.72],[3.90,6.72],[5.30,5.08],[5.91,3.8],[5.91,0]],
});
const galleryYaw=Math.atan2(-20,-7);
export const REFUGE_GALLERY=Object.freeze([[96.6,42.56],[102.32,44.56],[108.05,46.56],[113.76,48.56]].map(([x,z],i)=>Object.freeze({
 x,y:4,z,yaw:galleryYaw,depth:i===0?1.8:1.26,
 outside:[[-5.04,0],[-5.04,3.15],[-4.36,4.62],[-2.9,5.7],[2.9,5.7],[4.36,4.62],[5.04,3.15],[5.04,0]],
 inside:[[-3.97,0],[-3.97,2.88],[-3.56,3.92],[-2.58,4.6],[2.58,4.6],[3.56,3.92],[3.97,2.88],[3.97,0]],
})));
// The first lateral building was a solid block with a fake raised doorway.
export const ENTRY_CONTROL_ROOM=Object.freeze({
 id:'m12-access-post',x:-112,y:4,z:53,w:5,d:14,title:'POSTE D’ACCÈS',sub:'AEGIS / FILTRAGE',
 profile:'stores',heading:0,clearWidth:2.35,through:true,ceiling:3.20
});
export const ENTRY_CONTROL_SUPERSTRUCTURE=Object.freeze({
 x:ENTRY_CONTROL_ROOM.x,z:ENTRY_CONTROL_ROOM.z,y:7.39,
 w:4.70,d:13.74,h:4.61
});
export const REFUGE_CAMP=Object.freeze([
 {id:'m12-triage',x:-87,y:4,z:36.8,w:5.54,d:5.24,title:'INFIRMERIE',sub:'AEGIS / TRIAGE',profile:'medical',heading:0,clearWidth:2.18},
 {id:'m12-rest',x:-78,y:4,z:31,w:5.00,d:4.62,title:'REPOS / ACCUEIL',sub:'AEGIS / HÉBERGEMENT',profile:'sleep',heading:0},
 {id:'m12-care',x:-57,y:4,z:21.25,w:5.02,d:5.05,title:'MATÉRIEL DE SOINS',sub:'AEGIS / RÉSERVE',profile:'logistics',ceiling:3.05,heading:1},
].map(Object.freeze));
export const REFUGE_SPURS=Object.freeze([[-143,35,-1,28,100],[-125,-72,9,45,48],[-65,-100,15,62,38],[2,-115,22,65,36],[84,-99,12,49,45],[142,-42,1,32,75],[151,42,0,30,65]].map(Object.freeze));
export function m12ShellPoint(p,u,h,v=0){
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw);
 return [p.x+u*c+v*s,p.y+h,p.z-u*s+v*c];
}
export function refugeShellColliders(){
 const out=[];
 for(const p of [SOUTH_PORTAL,...REFUGE_GALLERY]){
  for(const s of [-1,1]){
   const inner=p.inside.at(-1)[0],outer=p.outside.at(-1)[0];
   const [x,y,z]=m12ShellPoint(p,s*(outer+inner)/2,0);
   out.push({kind:'montant du refuge',x,y,z,hx:(outer-inner)/2,hz:p.depth/2,height:p.inside[1][1],
    collisionYaw:p.yaw,navPad:.105,surface:'concrete'});
  }
  const [x,y,z]=m12ShellPoint(p,0,p.inside[3][1]);
  out.push({kind:'linteau du refuge',x,y,z,hx:p.inside[3][0]*-1,hz:p.depth/2,
   height:p.outside[3][1]-p.inside[3][1],collisionYaw:p.yaw,navPad:0,surface:'concrete'});
 }
 const p=ENTRY_CONTROL_SUPERSTRUCTURE;
 out.push({kind:'volume technique supérieur',x:p.x,z:p.z,y:p.y,hx:p.w/2,hz:p.d/2,height:p.h,surface:'concrete'});
 return out.concat(civilBuildingColliders([ENTRY_CONTROL_ROOM]),m12CampFurnitureShots(REFUGE_CAMP,civilBuildingColliders(REFUGE_CAMP)));
}
