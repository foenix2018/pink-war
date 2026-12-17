import {limb,merge} from './geo.js';
import {indexStationGeometry} from './m01bis-index-static.js';

export const SERVICE73=Object.freeze({
 clearZ:Object.freeze([-43.24,-40.32]),
 northWall:-39.86,southWall:-43.723,
 features:Object.freeze(['reprises de béton','joint d’interface','caniveau','parements','lisses de rive',
 'protection de pied de mur','platines','chemin de câbles','boîte de dérivation','balisage latéral'])
});
export const seesService73=(x,z)=>x>-.5&&x<25&&z<-31.9&&z> -50.2;
export function makeM01ServicePassageV73(T,{source,low=false}={}){
 const group=new T.Group();group.name='AEGIS 07 · passage extérieur des secours';
 const mats=[
  new T.MeshStandardMaterial({name:'Béton de reprise · desserte',vertexColors:true,roughness:.89,metalness:.035}),
  new T.MeshStandardMaterial({name:'Peinture sur acier · desserte',vertexColors:true,roughness:.76,metalness:.19}),
  new T.MeshStandardMaterial({name:'Acier galvanisé · desserte',vertexColors:true,roughness:.60,metalness:.45}),
  new T.MeshStandardMaterial({name:'Cabochon de rive · desserte',vertexColors:true,roughness:.58,emissive:0xbe8a51,emissiveIntensity:.31})
 ];
 const bins=[[],[],[],[]],packing=[];
 let seed=73984;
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
 const steel=0x75828a,zinc=0xa7b0b3,shadow=0x3c474e,seal=0x2d3539,amber=0xb99f79;
 // 1. Concrete resurfacing in strips away from the rescue vehicle and
 // just over the threshold between the two existing, level ground meshes.
 for(const [a,b,z0,z1,col] of [
  [9.56,10.43,-42.62,-42.03,0x899397],[10.45,11.50,-42.65,-41.93,0x929b9f],
  [11.53,12.64,-42.68,-41.92,0x89949a],[12.68,13.43,-42.69,-41.93,0x9ca3a6],
  [13.46,14.22,-42.65,-42.04,0x8c989e],[14.25,15.10,-42.60,-41.96,0x929b9e],
  [12.93,13.83,-40.55,-39.99,0x8b989d],[13.86,14.63,-40.58,-39.99,0x9da6a8]
 ])floor(0,col,(a+b)/2,.010,(z0+z1)/2,b-a,z1-z0);
 // 2. Narrow flush compression joint across the two authored aprons.
 box(1,seal,12.761,.010,-41.77,.056,.010,3.54);
 for(const x of [12.716,12.803])box(2,steel,x,.006,-41.77,.017,.007,3.54);
 // 3. Galvanized slot drain, stopped just before the kerb turns.
 box(1,seal,13.837,.011,-43.274,2.51,.012,.178);
 for(let i=0;i<(low?21:28);i++){
  const x=12.649+i*2.365/(low?20:27);
  box(2,steel,x,.020,-43.273,.024,.009,.150);
 }
 // 4. Inset backing panels on the actual north wall, above ground wear.
 for(const [a,b] of [[13.12,13.99],[14.007,14.82],[14.838,15.15]]){
  const g=new T.PlaneGeometry(b-a,1.27).rotateY(Math.PI).translate((a+b)/2,1.03,-39.886);
  add(1,0x818b90,g,.91);
  box(2,steel,(a+b)/2,1.675,-39.917,b-a,.044,.069);
 }
 // 5. Low rub rail on the north side and a shorter opposite section.
 for(const [x,z,w] of [[14.15,-39.955,2.19],[14.02,-43.628,1.94]]){
  box(2,steel,x,.513,z,w,.071,.091);
  for(const d of [-.80,0,.8])box(2,shadow,x+d,.511,z,.099,.149,.112);
 }
 // 6. Worn galvanized plinth and separated edge caps at the outside turn.
 for(const [x,z,w] of [[14.19,-39.919,2.14],[13.79,-43.65,2.09]]){
  box(1,shadow,x,.116,z,w,.162,.09);
  box(2,steel,x,.205,z,w,.036,.108);
 }
 // 7. Plate anchors stay at the wall face and follow the surveyed concrete.
 for(const x of [13.12,13.91,14.87]){
  box(2,shadow,x,1.745,-39.909,.126,.159,.079);
  for(const y of [1.701,1.786])tube(2,zinc,[[x,y,-39.951],[x,y,-39.970]],.015,6);
 }
 // 8. Mounted cable carrier and two distinct pipes to the junction.
 for(const y of [2.615,2.726]) box(2,shadow,14.074,y,-39.996,1.934,.041,.093);
 for(let i=0;i<(low?11:16);i++)box(2,steel,13.163+i*1.82/(low?10:15),2.668,-40.046,.028,.147,.020);
 for(const x of [13.225,14.045,14.875]){
  box(2,steel,x,2.679,-39.906,.090,.238,.082);
  box(2,steel,x,2.597,-39.971,.086,.038,.151);
 }
 for(const [off,c] of [[0,zinc],[.046,shadow]]){
  tube(2,c,[[15.00,2.663+off,-40.012],[14.356,2.663+off,-40.012],[14.27+off,2.576,-40.001],[14.27+off,2.25,-39.98]],.015);
 }
 // 9. Small junction cover, backed by the wall with two glands.
 box(1,steel,14.29,2.047,-39.963,.309,.397,.179);
 box(2,shadow,14.29,2.048,-40.068,.274,.348,.046);
 for(const x of [14.184,14.396])for(const y of [1.926,2.173])tube(2,zinc,[[x,y,-40.093],[x,y,-40.112]],.012,8);
 // 10. Shielded amber marker at the bend. Emissive material only.
 for(const [x,z,sign] of [[13.16,-39.939,-1],[14.82,-43.636,1]]){
  box(2,shadow,x,.318,z,.145,.213,.13);
  box(3,amber,x,.314,z+sign*.076,.076,.106,.017);
  box(2,steel,x,.39,z+sign*.074,.139,.043,.081);
 }
 for(const [i,parts] of bins.entries()){
  const g=merge(parts.map(({g})=>g)),color=new Float32Array(g.attributes.position.count*3);
  let at=0;for(const e of parts){color.set(e.v,at);at+=e.v.length;e.g.dispose();}
  g.setAttribute('color',new T.BufferAttribute(color,3));packing.push(indexStationGeometry(T,g));g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mats[i]);mesh.receiveShadow=i<3;group.add(mesh);
 }
 let maps=false;
 const ready=source?.ready?.then(ok=>{
  const src=source.materials;
  for(let i=0;i<3;i++){
   if(!src[i])continue;
   mats[i].map=src[i].map;mats[i].normalMap=src[i].normalMap;mats[i].normalScale.setScalar(i===0?.73:.51);mats[i].needsUpdate=true;
  }
  return maps=!!ok&&mats.slice(0,3).every(m=>m.map&&m.normalMap);
 })??Promise.resolve(false);
 return {root:group,ready,update:(x,z)=>{group.visible=seesService73(x,z);},stats:()=>({maps,packing,visible:group.visible,draws:group.children.length})};
}
