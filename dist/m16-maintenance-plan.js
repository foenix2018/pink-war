const freeze=a=>Object.freeze(a.map(Object.freeze));
export const MAINTENANCE_Y=12;
export const SERVICE_BANKS=freeze([
 {id:'electrical',x:25.04,z:-11.60,w:1.04,d:3.64,h:2.55,side:1,kind:'cabinet'},
 {id:'bench',x:25.03,z:-6.61,w:1.05,d:3.62,h:1.86,side:1,kind:'bench'},
 {id:'ventilation',x:35.30,z:-12.25,w:.89,d:4.15,h:2.78,side:-1,kind:'vents'},
 {id:'pumps',x:35.35,z:-6.57,w:1.02,d:2.68,h:2.06,side:-1,kind:'manifold'},
]);
export const SERVICE_LININGS=freeze([
 {id:'a',x:24.41,z:-9.40,w:.36,d:11.0,h:5.86},
 {id:'b',x:35.91,z:-9.40,w:.36,d:11.0,h:5.86},
]);
export const MAINTENANCE_LINK=freeze([
 {id:'link-south',x:-5.40,z:4.48,y:12,w:36.64,d:.55,h:4.51},
 {id:'link-north',x:-5.40,z:-4.48,y:12,w:36.64,d:.55,h:4.51},
 {id:'link-roof',x:-5.4,z:0,y:16.48,w:36.64,d:9.51,h:.37},
 {id:'north-west',x:24.83,z:-32.43,y:12,w:.48,d:34.79,h:4.83},
 {id:'north-east',x:35.17,z:-32.43,y:12,w:.48,d:34.79,h:4.83},
 {id:'north-roof',x:30,z:-32.33,y:16.75,w:10.83,d:36.19,h:.32},
]);
export const SERVICE_PORTALS=Object.freeze([-14.50,-10.65,-6.76,-3.96,3.98,7.86]);
export const SERVICE_LAMPS=Object.freeze([-14.1,-10.18,-6.28,3.93,8.09]);
export const SERVICE_GRATES=freeze(Array.from({length:7},(_,i)=>({x:31.21,z:-14.46+1.81*i,w:2.88,d:1.69})));
export const MAINTENANCE_VIEWS=freeze([
 ['Galerie de maintenance',[29.08,13.69,1.52],[30.97,14.24,-14.5]],
 ['Galerie / poste de travail',[32.69,13.75,-3.48],[24.92,13.35,-8.22]],
 ['Galerie / accès au sas',[30.31,13.72,-9.41],[30.18,13.65,-26.35]],
 ['Liaison Mémoires → Maintenance',[-20.8,13.73,.27],[15.0,13.94,-.05]],
 ['Étage de service',[33.74,16.35,-1.89],[30,15.46,-13.6]],
]);
export const maintenanceColliders=()=>[...SERVICE_BANKS,...SERVICE_LININGS,...MAINTENANCE_LINK].map(({id,x,z,y=MAINTENANCE_Y,w,d,h})=>({id:'m16-maint-'+id,kind:'maintenance-fixed',x,z,y,hx:w*.5,hz:d*.5,height:h,navPad:.08}));
export function maintenanceGrateAt(x,z){return SERVICE_GRATES.some(v=>Math.abs(x-v.x)<v.w/2&&Math.abs(z-v.z)<v.d/2);}
