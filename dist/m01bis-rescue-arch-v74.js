import {limb,merge} from './geo.js';
import {indexStationGeometry} from './m01bis-index-static.js';

export const ARCH74=Object.freeze({
 clearX:Object.freeze([25.24,30.60]),
 features:Object.freeze(['béton granuleux','joints de reprise','grille de collecte','protection de pied',
 'panneaux de jambage','platines','chemin de câbles','boîte de dérivation','balisage latéral','renfort de seuil'])
});
export const seesArch74=(x,z)=>x>17.1&&x<40.5&&z<-37.7&&z>-60.1;
export function makeM01RescueArchV74(T,{source,low=false}={}){
 const group=new T.Group();group.name='Centre des secours · accès sous arche';
 const mats=[
  new T.MeshStandardMaterial({name:'Béton de trottoir · secours',vertexColors:true,roughness:.89,metalness:.035}),
  new T.MeshStandardMaterial({name:'Protection peinte · secours',vertexColors:true,roughness:.76,metalness:.19}),
  new T.MeshStandardMaterial({name:'Galvanisé vieilli · secours',vertexColors:true,roughness:.58,metalness:.45}),
  new T.MeshStandardMaterial({name:'Cabochon à l’abri · secours',vertexColors:true,roughness:.57,emissive:0xbe9a73,emissiveIntensity:.31})
 ];
 const bins=[[],[],[],[]],packing=[];
 let seed=7461;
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
 const steel=0x758189,zinc=0xa7b0b3,shadow=0x41494e,seal=0x333a3f,amber=0xa9997b;
 // 1. Cool aggregate over the existing pavement (surveyed y=.059).
 for(const [a,b,z0,z1,col] of [
  [25.14,26.36,-47.27,-46.58,0x939c9e],[26.382,27.92,-47.27,-46.64,0xa0a7a9],[27.943,29.52,-47.27,-46.66,0x90999e],[29.54,30.69,-47.27,-46.52,0xa0a6a8],
  [25.14,26.91,-48.02,-47.29,0x929c9e],[26.932,28.28,-48.42,-47.29,0xa4a8aa],[28.302,29.69,-48.05,-47.29,0x8c9798],[29.713,30.69,-48.07,-47.29,0x9ca5a8],
  [25.15,26.38,-49.06,-48.09,0x969da0],[26.403,28.78,-49.06,-48.44,0x8f969a],[28.80,30.66,-49.06,-48.11,0x9ca5a8]
 ])floor(0,col,(a+b)/2,.067,(z0+z1)/2,b-a,z1-z0);
 // 2. Joint blades at the repair breaks, above the old marks but level.
 box(1,seal,27.92,.066,-47.281,5.55,.006,.020);
 box(1,seal,28.27,.065,-48.431,1.31,.006,.021);
 // 3. Drain grate outside the doors’ travel, just inside the porch.
 box(1,seal,27.92,.070,-48.985,5.05,.011,.13);
 for(let i=0;i<(low?30:42);i++)
  box(2,steel,25.486+i*4.86/(low?29:41),.076,-48.985,.025,.009,.104);
 for(const x of [25.414,27.921,30.428])box(2,zinc,x,.077,-48.985,.042,.008,.135);
 // 4–6. Jamb guards use flank faces from the exact mesh scan, not the
 // central radio position or the moving panels at z≈−49.85.
 for(const [x,side] of [[24.885,1],[30.975,-1]]){
  box(2,shadow,x+side*.02,.232,-48.989,.141,.184,.593);
  box(2,steel,x+side*.047,.329,-48.989,.037,.057,.57);
  const plate=new T.PlaneGeometry(.61,1.15).rotateY(side*Math.PI/2).translate(x+side*.034,1.036,-49.00);
  add(1,0x89949a,plate,.91);
  for(const z of [-49.258,-48.747]){
   box(2,shadow,x+side*.049,1.566,z,.055,.153,.080);
   for(const y of [.634,1.551])tube(2,zinc,[[x+side*.064,y,z],[x+side*.082,y,z]],.014,8);
  }
 }
 // 7–8. Spur above the side recess, held by brackets and ending at a box.
 box(2,shadow,24.971,2.218,-48.933,.122,.109,.701);
 for(let i=0;i<(low?7:10);i++)
  box(2,steel,25.026,2.219,-49.22+i*.578/(low?6:9),.019,.145,.030);
 for(const z of [-49.221,-48.663])box(2,steel,24.934,2.168,z,.169,.069,.073);
 for(const [offset,c] of [[0,zinc],[.055,shadow]])tube(2,c,[[25.013,2.23,-48.62-offset],[25.013,2.23,-48.97-offset],[25.012,2.165,-49.05-offset],[25.006,1.898,-49.05-offset]],.016);
 box(1,steel,24.952,1.733,-49.07,.166,.329,.285);
 box(2,shadow,25.048,1.734,-49.07,.045,.295,.252);
 for(const z of [-49.158,-48.982])for(const y of [1.624,1.846])
  tube(2,zinc,[[25.073,y,z],[25.084,y,z]],.011,8);
 // 9. Two compact apron markers bolted on opposite sides, no scene light.
 for(const [x,side] of [[24.897,1],[30.96,-1]]){
  box(2,shadow,x,.61,-48.832,.174,.216,.122);
  box(3,amber,x+side*.095,.61,-48.832,.012,.104,.062);
  box(2,steel,x+side*.092,.693,-48.832,.055,.036,.13);
 }
 // 10. Repair plates along the foot of the original portal.
 for(const [a,b] of [[25.65,26.84],[26.864,28.91],[28.935,30.20]]){
  box(2,steel,(a+b)/2,.071,-49.341,b-a,.013,.105);
  for(const x of [a+.058,b-.058])tube(2,zinc,[[x,.079,-49.34],[x,.083,-49.34]],.013,6);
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
 return {root:group,ready,update:(x,z)=>{group.visible=seesArch74(x,z);},stats:()=>({maps,packing,visible:group.visible,draws:group.children.length})};
}
