import {FACTORY_WELDER_MESH} from './m19bis-factory-welder-mesh.js';

export const WELDER_TIP=Object.freeze([0,2.18,.22]);
export const inspectionTrolleySites=(z,low=false)=>Array.from({length:low?7:12},(_,i)=>({
 x:145.35+i*(low?7.04:4.23),z:z-7.87,rails:[z-9.11,z-7.02],sway:i
}));

export function buildFactoryWelderKit(T){
 return Object.fromEntries(Object.entries(FACTORY_WELDER_MESH).map(([part,entries])=>[part,Object.entries(entries).map(([key,[p,t]])=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(t);g.computeVertexNormals();
  return [key,g];
 })]));
}
export function attachFactoryWelder(T,kit,parts,mats){
 for(const [part,group] of Object.entries(parts))for(const [key,g] of kit[part])
  group.add(new T.Mesh(g,mats[key]));
}

export function detailInspectionTrolleys(sites,y,{box,rod}){
 for(const {x,z,rails} of sites){
  const hz=(rails[1]-rails[0])/2,centre=(rails[0]+rails[1])/2;
  box('safetyPaint',[x,y+10.30,centre],[1.0,.38,hz*2+.24],0,.053);
  box('serviceSteel',[x,y+10.03,z],[.68,.37,.69],0,.044);
  box('dark',[x,y+10.04,z],[.35,.41,.38],0,.026);
  for(const zz of rails){
   box('dark',[x,y+10.50,zz],[.72,.35,.37],0,.048);
   for(const s of [-1,1])rod('serviceSteel',[x+s*.40,y+10.44,zz-.245],[x+s*.40,y+10.44,zz+.245],.103);
   rod('serviceSteel',[x,y+10.14,z],[x,y+10.35,zz],.088);
  }
  rod('copper',[x+.233,y+10.14,z+.37],[x+.233,y+10.49,rails[1]+.115],.031);
 }
}
