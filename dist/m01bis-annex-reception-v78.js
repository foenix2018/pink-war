import {limb,merge} from './geo.js';
import {indexStationGeometry} from './m01bis-index-static.js';

export const RECEPTION78=Object.freeze({
 clearX:25.85,
 features:Object.freeze(['reprises de sol','socle inox','pare-chocs de façade','raidisseurs et vis',
 'jonction du comptoir','goulotte sous le rebord','passe-câble de bureau','bac à fiches','lisses de rayonnage','étiquettes de stock'])
});
export const seesReception78=(x,z)=>x>21.2&&x<34.3&&z<-50.65&&z>-61.0;
export function makeM01AnnexReceptionV78(T,{source,low=false}={}){
 const group=new T.Group();group.name='Annexe 05 · accueil et comptoir';
 const mats=[
  new T.MeshStandardMaterial({name:'PVC mat · accueil',vertexColors:true,roughness:.82,metalness:.035}),
  new T.MeshStandardMaterial({name:'Émail et polymère · accueil',vertexColors:true,roughness:.74,metalness:.10}),
  new T.MeshStandardMaterial({name:'Inox brossé et satin · accueil',vertexColors:true,roughness:.49,metalness:.48})
 ];
 const bins=[[],[],[]],packing=[];
 let seed=78143;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(k,c,g,s=1){
  if(g.index){const a=g;g=a.toNonIndexed();a.dispose();}
  const rgb=new T.Color(c).multiplyScalar(.92+rand()*.16),a=g.attributes.position,uv=g.attributes.uv,v=new Float32Array(a.count*3),u0=rand(),v0=rand();
  for(let i=0;i<a.count;i++){
   const l=.94+.043*Math.sin(a.getX(i)*8.6+a.getZ(i)*13.2)+.026*Math.cos(a.getY(i)*5.5-a.getZ(i)*9.1);
   v.set([rgb.r*l,rgb.g*l,rgb.b*l],3*i);
   uv.setXY(i,u0+uv.getX(i)*s,v0+uv.getY(i)*s);
  }
  bins[k].push({g,v});
 }
 const box=(k,c,x,y,z,w,h,d)=>add(k,c,new T.BoxGeometry(w,h,d).translate(x,y,z),Math.max(w,h,d,.31)*.84);
 const floor=(k,c,x,y,z,w,d)=>add(k,c,new T.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(x,y,z),Math.max(w,d)*.78);
 const tube=(k,c,p,r,n=10)=>{for(let i=1;i<p.length;i++)add(k,c,limb(p[i-1],p[i],r,r,low?Math.min(n,8):n));};
 const steel=0x85969c,zinc=0xb0bec2,dark=0x48555d,seal=0x3c474f,oldTeal=0x698488;
 // 1. Narrow welded PVC repairs along the patient side, leaving main aisle clear.
 for(const [a,b,z0,z1,col] of [
  [22.96,24.14,-54.889,-54.245,0x82959f],[24.16,25.61,-54.889,-54.284,0x879da8],
  [25.64,26.44,-55.47,-54.29,0x79909c],[25.64,26.44,-55.91,-55.489,0x8397a1]
 ])floor(0,col,(a+b)/2,.035,(z0+z1)/2,b-a,z1-z0);
 // 2. Kick plate mechanically joined to the original front's base.
 box(2,steel,24.307,.137,-54.983,2.526,.142,.062);
 for(const x of [23.104,23.91,24.72,25.497])
  tube(2,zinc,[[x,.143,-54.95],[x,.143,-54.935]],.012,8);
 // 3. Continuous protective bumper with broken-off factory seams.
 for(const [a,b] of [[23.031,23.88],[23.904,24.73],[24.761,25.609]])
  box(1,oldTeal,(a+b)/2,.824,-54.926,b-a,.090,.061);
 // 4. Narrow uprights screwed against the mulberry front; do not replace its finish.
 for(const x of [23.125,24.303,25.512]){
  box(2,dark,x,.479,-54.935,.046,.621,.043);
  for(const y of [.205,.739])tube(2,zinc,[[x,y,-54.91],[x,y,-54.893]],.014,8);
 }
 // 5. End profiles at the actual countertop edge and a closed seam.
 for(const x of [22.973,25.638])box(2,steel,x,1.020,-54.859,.083,.061,.031);
 box(2,steel,25.559,1.059,-55.489,.022,.010,.704);
 // 6. A shallow cable channel below the front; no hanging rope in the aisle.
 box(2,dark,23.903,.927,-54.953,1.849,.059,.096);
 for(const x of [23.119,23.911,24.702])box(2,zinc,x,.938,-54.904,.065,.044,.023);
 // 7. Benchtop grommet at a free surveyed patch, away from log sheets and existing monitor.
 tube(2,dark,[[24.512,1.053,-55.677],[24.512,1.073,-55.677]],.039,12);
 tube(1,seal,[[24.512,1.065,-55.677],[24.512,1.076,-55.677]],.022,10);
 // 8. Lean worksheet tray and depopulated inbox, grounded on the wooden slab.
 box(1,dark,24.425,1.064,-55.745,.276,.025,.165);
 for(const x of [24.300,24.550])box(2,steel,x,1.100,-55.748,.025,.055,.166);
 box(2,steel,24.425,1.105,-55.819,.273,.056,.028);
 box(1,0xc9cbc5,24.405,1.081,-55.729,.201,.008,.103);
 for(let i=0;i<4;i++)box(1,0x7d8b8b,24.382+(i%2)*.034,1.086,-55.694-i*.019,.104,.0015,.005);
 // 9. Shelf fronts and small dividers are tied to the existing painted rack.
 for(const [y,x0,x1] of [[.528,22.43,25.66],[.999,22.43,25.66],[1.474,22.43,25.66]]){
  box(2,steel,(x0+x1)/2,y,-56.385,x1-x0,.026,.031);
  for(const x of [22.68,23.52,24.32,25.11,25.41])box(1,oldTeal,x,y+.002,-56.361,.115,.016,.009);
 }
 // 10. Pharmacy labels surveyed at fixed stock faces; abstract marks, no extra signs.
 const tags=[
  [23.035,1.167,-56.413,.103],[23.86,1.151,-56.413,.095],[24.295,1.166,-56.416,.11],[25.440,1.157,-56.413,.104],
  [23.045,1.653,-56.414,.102],[23.39,1.649,-56.416,.100],[24.31,1.65,-56.418,.102],[24.67,1.65,-56.416,.101],[25.46,1.65,-56.416,.10]
 ];
 for(const [i,[x,y,z,w]] of tags.entries()){
  box(1,i%3===0?0xc2cec9:0xc2c8bc,x,y,z+.009,w,.053,.006);
  box(1,i%2?oldTeal:dark,x-w*.29,y+.004,z+.013,w*.18,.032,.002);
  for(let j=0;j<2;j++)box(1,dark,x+w*.12,y+(j-.5)*.010,z+.013,w*.34,.004,.002);
 }
 for(const [i,parts] of bins.entries()){
  const g=merge(parts.map(({g})=>g)),color=new Float32Array(g.attributes.position.count*3);
  let at=0;for(const e of parts){color.set(e.v,at);at+=e.v.length;e.g.dispose();}
  g.setAttribute('color',new T.BufferAttribute(color,3));packing.push(indexStationGeometry(T,g));g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mats[i]);mesh.receiveShadow=true;group.add(mesh);
 }
 let maps=false;
 const ready=source?.ready?.then(ok=>{
  for(let i=0;i<3;i++){
   const a=source.materials?.[i];if(!a)continue;
   mats[i].map=a.map;mats[i].normalMap=a.normalMap;mats[i].normalScale.setScalar(i===0?.34:.45);mats[i].needsUpdate=true;
  }
  return maps=!!ok&&mats.every(m=>m.map&&m.normalMap);
 })??Promise.resolve(false);
 return {root:group,ready,update:(x,z)=>{group.visible=seesReception78(x,z);},stats:()=>({maps,packing,visible:group.visible,draws:group.children.length})};
}
