const Y=-4.6;
export const RESIDENT_DECK=Object.freeze({id:'resident-refuge',y:Y,x1:-12.75,z1:-4.8,x2:-3.45,z2:13});
const room=(id,name,bounds)=>Object.freeze({id,name,y:Y,bounds:Object.freeze(bounds)});
export const RESIDENT_ROOMS=Object.freeze([
 room('resident-dorm','Dortoir collectif',[-12.73,-4.78,-3.47,4.62]),
 room('resident-sanitary','Sanitaires collectifs',[-12.73,4.62,-8.22,10.05]),
 room('resident-hall','Accès aux logements du refuge',[-8.22,4.62,-3.47,13]),
 room('resident-lockers','Casiers du refuge',[-12.73,10.05,-8.22,13])
]);
const door=(id,name,x,z,width,axis='z')=>Object.freeze({id,name,x,z,y:Y,width,axis,retract:'pocket'});
export const RESIDENT_DOORS=Object.freeze([
 door('aegis-resident-entry','Dortoir et sanitaires',-6.22,13,2.50),
 door('aegis-resident-dorm','Dortoir collectif',-6.19,4.62,2.36),
 door('aegis-resident-sanitary','Sanitaires collectifs',-8.22,7.53,1.96,'x')
]);
export function avoidResidentThreshold(x,clearance=.21){
 const d=RESIDENT_DOORS[0],left=d.x-d.width/2,right=d.x+d.width/2;
 return x>left-clearance&&x<right+clearance?(x<d.x?left-.34:right+.34):x;
}
export const RESIDENT_BUNKS=Object.freeze([-11.60,-9.37,-7.08,-4.81].map((x,i)=>Object.freeze({x,z:-2.92,n:i+1,w:1.04,d:2.24,h:2.14})));
export const RESIDENT_FIXTURES=Object.freeze([
 {id:'dortoir-armoires',x:-12.23,z:2.49,w:.66,d:3.04,h:2.15},
 {id:'dortoir-banc',x:-5.05,z:3.71,w:1.96,d:.48,h:.53},
 {id:'sanitaires-vasques',x:-11.94,z:8.60,w:1.12,d:2.13,h:1.16},
 {id:'sanitaires-wc-a',x:-11.85,z:5.34,w:.72,d:.84,h:.86},
 {id:'sanitaires-wc-b',x:-10.37,z:5.34,w:.72,d:.84,h:.86},
 {id:'sanitaires-cloison-wc',x:-11.13,z:5.89,w:.107,d:2.43,h:1.98},
 {id:'sanitaires-douche-a',x:-9.495,z:9.19,w:.098,d:1.48,h:2.12},
 {id:'sanitaires-douche-b',x:-8.81,z:9.80,w:1.34,d:.094,h:2.12},
 {id:'vestiaire-banc',x:-12.29,z:10.75,w:.40,d:1.00,h:.49},
 {id:'vestiaire-casiers',x:-11.53,z:11.86,w:1.70,d:.62,h:2.09}
].map(Object.freeze));
export const RESIDENT_REST=Object.freeze({id:'resident-rest',name:'Dortoir collectif',action:'Se reposer dans le dortoir',x:-8.15,z:-.46,y:Y,elevation:Y,room:'resident-dorm',radius:1.35});
