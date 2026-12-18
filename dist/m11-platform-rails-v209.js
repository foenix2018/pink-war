import {m11OpenRailCollision,drawM11OpenRail} from './m11-open-rails.js';
const E=(area,y,x1,z1,x2,z2)=>Object.freeze({area,a:[x1,y,z1],b:[x2,y,z2]});
export const M11_PLATFORM_RAILS=Object.freeze([
 E('helix',2,-79.30,35.20,-65.20,35.20),
 E('helix',2,-65.20,35.20,-65.20,43.00),
 E('civils',8,-93.80,-.30,-93.80,26.50),
 E('civils',8,-93.80,31.72,-93.80,34.30),
 E('civils',8,-50.20,-.30,-50.20,3.83),
 E('civils',8,-50.20,12.17,-50.20,14.32),
 E('civils',8,-50.20,25.61,-50.20,34.30),
 E('civils',8,-93.80,-.30,-86.62,-.30),
 E('civils',8,-75.37,-.30,-50.20,-.30),
 E('civils',8,-93.80,34.30,-72.15,34.30),
 E('civils',8,-65.10,34.30,-50.20,34.30),
 E('controle',12,-74.80,-26.30,-74.80,2.30),
 E('controle',12,-37.20,-26.30,-37.20,-21.10),
 E('controle',12,-37.20,-13.40,-37.20,2.30),
 E('controle',12,-74.80,-26.30,-49.20,-26.30),
 E('controle',12,-40.32,-26.30,-37.20,-26.30),
 E('controle',12,-74.80,2.30,-63.17,2.30),
 E('controle',12,-55.65,2.30,-37.20,2.30),
 E('acces',25,-35.17,-29.17,-32.80,-29.17),
 E('barrage',25,104.80,-56,104.80,-43.57),
 E('barrage',25,104.80,-37.43,104.80,-34),
]);
export function m11PlatformRailCollisions(){
 return M11_PLATFORM_RAILS.map(({area,a,b})=>({...m11OpenRailCollision(a,b,'crest'),guardPlatform209:area}));
}
export function buildM11PlatformRails(kit){
 let area='';
 for(const r of M11_PLATFORM_RAILS){
  if(r.area!==area){area=r.area;kit.sector('Garde-corps / '+area);}
  drawM11OpenRail(kit,r.a,r.b,'crest');
 }
 return M11_PLATFORM_RAILS.length;
}
