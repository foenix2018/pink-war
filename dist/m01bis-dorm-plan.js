// AEGIS 07: four bunks in the surveyed empty space off the west side hall.
const shape=(id,x,z,w,d)=>Object.freeze({id,x,z,w,d});
export const DORM_FRAME=Object.freeze({
 x1:-14.17,x2:-8.51,z1:-3.81,z2:.21,head:3.37,doorZ1:-2.57,doorZ2:-.89,doorH:2.13
});
const F=DORM_FRAME;
export const DORM_WALLS=Object.freeze([
 shape('north',(F.x1+F.x2)/2,F.z1,F.x2-F.x1,.134),
 shape('south',(F.x1+F.x2)/2,F.z2,F.x2-F.x1,.134),
 shape('east-north',F.x2,(F.z1+F.doorZ1)/2,.134,F.doorZ1-F.z1),
 shape('east-south',F.x2,(F.doorZ2+F.z2)/2,.134,F.z2-F.doorZ2)
]);
export const DORM_BUNKS=Object.freeze([
 shape('bunk-north',-12.89,-2.97,2.18,1.02),shape('bunk-south',-12.89,-.68,2.18,1.02)
]);
export const DORM_STORAGE=Object.freeze([
 shape('lockers',-9.83,-3.47,1.96,.52),
 shape('bench',-9.99,-.112,1.81,.50),
 shape('bedside',-11.14,-2.97,.45,.48)
]);
export const DORM_COLLIDERS=Object.freeze([...DORM_WALLS,...DORM_BUNKS,...DORM_STORAGE].map(({x,z,w,d})=>Object.freeze([x,z,w/2,d/2])));

