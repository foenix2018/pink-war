// The original 5.50 × 1.44 m bench is preserved, including tools, arm and
// supports. Its rear edge is flush to the wall opposite NOX's bench.
export const OLD_WORKSHOP_BENCH=Object.freeze({x:7.35,z:-1.10});
export const WORKSHOP_BENCH=Object.freeze({x:7.50,z:4.22,angle:0});
export const WORKSHOP_CHAIR=Object.freeze({x:7.54,z:5.09,y:.022,yaw:0,hx:.32,hz:.32,height:.88,kind:'siège d’atelier',shape:'disc'});
export const WORKSHOP_APPROACH=Object.freeze({x:6.50,z:5.49});
export function workshopBenchPoint(p){
 return {...p,x:p.x+WORKSHOP_BENCH.x-OLD_WORKSHOP_BENCH.x,z:p.z+WORKSHOP_BENCH.z-OLD_WORKSHOP_BENCH.z};
}
export function attachWorkshopBench(group){
 group.rotation.y=WORKSHOP_BENCH.angle;
 const {x,z}=workshopBenchPoint({x:0,z:0});group.position.set(x,0,z);
 return group;
}
export function legacyWorkshopChairPoint(x,y,z){
 return x>=7.195&&x<=8.205&&z>=.695&&z<=1.715&&y>=-.015&&y<=.84;
}
export function legacyWorkshopBenchPoint(x,y,z){
 return x>=4.58&&x<=10.35&&z>=-1.848&&z<=-.365+.041&&y>=-.014&&y<=2.93;
}
export function isMainWorkshopBenchCollider(c){
 return c.kind==='Atelier nanométrique'&&Math.abs(c.z-OLD_WORKSHOP_BENCH.z)<.04;
}

export const WORKSHOP_ROBOT_APPROACH=Object.freeze({x:9.04,z:5.89});
export const WORKSHOP_WALL_SHIFT=7.83;
export const legacyWorkshopWallPoint=(x,y,z)=>x>=4.99&&x<=10.61&&z>=-4.631&&z<=-4.173&&y>=.114&&y<=3.282;
export const isWorkshopWallCollider=c=>c.kind==='Atelier nanométrique'&&Math.abs(c.z+4.50)<.024;
