import {VEILLE_DOCK} from './m07-control-power.js?v=1';
// Coordinates relative to the gallery's local longitudinal axis and centreline.
export const CONTROL_ROOM=Object.freeze({entry:24.40,wideAt:26.15,end:33.85,half:4.32,raisedRoof:.42});
export const CONTROL_MAP_TABLE=Object.freeze({dx:29.83,dz:0,radius:1.75,top:1.15,mapRadius:1.49});
export const CONTROL_DISPLAYS=Object.freeze([
 {id:'est-nord',dx:33.45,dz:-1.84,yaw:-Math.PI/2,w:3.34,h:2.08},
 {id:'est-sud',dx:33.45,dz:1.84,yaw:-Math.PI/2,w:3.34,h:2.08},
 {id:'nord-entree',dx:27.55,dz:-4.09,yaw:0,w:2.78,h:1.96},
 {id:'nord-fond',dx:30.80,dz:-4.09,yaw:0,w:3.28,h:2.09},
 {id:'sud-entree',dx:27.55,dz:4.09,yaw:Math.PI,w:2.78,h:1.96},
 {id:'sud-fond',dx:30.80,dz:4.09,yaw:Math.PI,w:3.28,h:2.09},
 {id:'retour-nord',dx:26.13,dz:-3.22,yaw:Math.PI/2-.16,w:1.36,h:1.84},
 {id:'retour-sud',dx:26.13,dz:3.22,yaw:Math.PI/2+.16,w:1.36,h:1.84},
].map(Object.freeze));
export function m07ControlRoomProps(ch,centreZ,floor){
 const table=CONTROL_MAP_TABLE;
 // A real disc rather than an oversized square: the corners remain walkable.
 const result=[{id:'table-ronde-hologramme',x:ch.x+table.dx,z:centreZ+table.dz,y:floor,
   hx:table.radius,hz:table.radius,height:table.top,shape:'disc',kind:'mobilier controle VEILLE',surface:'metal',navPad:.08}];
 const d=VEILLE_DOCK;
 result.push({id:'socle-veille-compagnon',x:ch.x+d.dx,z:centreZ+d.dz,y:floor,
   hx:d.radius,hz:d.radius,height:d.height,shape:'disc',kind:'socle controle VEILLE',surface:'metal',navPad:.07});
 return result;
}
