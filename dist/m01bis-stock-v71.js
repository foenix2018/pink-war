import {limb,merge} from './geo.js';
import {indexStationGeometry} from './m01bis-index-static.js';

// The north end of this wall section stops before a pier at z=-34.8.
// Surveyed against aegis07-initial.glb. No door, rack or collider is moved.
export const STOCK71=Object.freeze({
 floor:Object.freeze([-12.44,-10.71,-34.24,-32.12]),
 wall:Object.freeze([-12.741,-34.31,-31.85]),
 features:Object.freeze(['béton réparé','protection de pied de mur','tôles de soubassement',
 'chemin de câbles','boîte de dérivation','conduit fixé','rayonnages et platines',
 'nez de tablettes','coins de mallettes','raccords des tuyaux'])
});
export const seesStock71=(x,z)=>x<-.65&&x> -16&&z< -17.9&&z> -46.6;
export function makeM01StockV71(T,{source,low=false}={}){
 const group=new T.Group();group.name='AEGIS 07 · réserve de matériel';
 const mats=[
  new T.MeshStandardMaterial({name:'Béton de reprise · réserve',vertexColors:true,roughness:.86,metalness:.03}),
  new T.MeshStandardMaterial({name:'Tôle coupe-feu · réserve',vertexColors:true,roughness:.73,metalness:.16}),
  new T.MeshStandardMaterial({name:'Acier galvanisé · réserve',vertexColors:true,roughness:.55,metalness:.46})
 ];
 const bins=[[],[],[]],packing=[];
 let state=71791;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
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
 const box=(k,c,x,y,z,w,h,d)=>add(k,c,new T.BoxGeometry(w,h,d).translate(x,y,z),Math.max(w,h,d,.31)*.78);
 function face(k,c,x,y,z,w,h,floor){
  const g=new T.PlaneGeometry(w,h);floor?g.rotateX(-Math.PI/2):g.rotateY(Math.PI/2);
  add(k,c,g.translate(x,y,z),Math.max(w,h)*.79);
 }
 const pipe=(c,p,r,n=10)=>{for(let i=1;i<p.length;i++)add(2,c,limb(p[i-1],p[i],r,r,low?Math.min(n,8):n));};
 const dark=0x48515a,zinc=0xadb9bd,grey=0x748089,paint=0x78838a;
 // 1. Three repair strips with interruptions where the existing joints cross.
 for(const [x0,x1,z0,z1,col] of [
  [-12.44,-11.34,-34.19,-33.16,0x93989b],[-11.326,-10.72,-34.19,-33.16,0x858d92],
  [-12.44,-11.72,-33.14,-32.12,0x8e969c],[-11.706,-10.72,-33.14,-32.12,0x9ca1a5]
 ])face(0,col,(x0+x1)/2,.013,(z0+z1)/2,x1-x0,z1-z0,true);
 // 2. Scuffed steel rubbing strip on top of existing plinth.
 box(2,dark,-12.646,.477,-33.05,.045,.105,2.28);
 for(const z of [-34.08,-33.59,-32.68,-32.01])pipe(zinc,[[-12.621,.482,z],[-12.606,.482,z]],.013,6);
 // 3. Replaceable metal cladding, below the original brick wall and unaltered pier.
 for(const [a,b] of [[-34.25,-33.52],[-33.505,-32.82],[-32.805,-31.89]]){
  face(1,paint,-12.702,1.01,(a+b)/2,b-a,1.018,false);
  box(2,grey,-12.674,1.532,(a+b)/2,.063,.029,b-a);
  for(const z of [a+.044,b-.044])for(const y of [.574,1.423])pipe(zinc,[[-12.699,y,z],[-12.687,y,z]],.010,6);
 }
 // 4. Cable basket mounted on the brick; repeated clamps kept as one mesh.
 for(const y of [2.609,2.742])box(2,dark,-12.624,y,-33.07,.126,.040,2.403);
 for(let i=0;i<(low?13:18);i++)
  box(2,zinc,-12.549,2.675,-34.213+i*2.280/(low?12:17),.025,.146,.028);
 for(const z of [-33.99,-33.08,-32.14]){
  box(2,grey,-12.709,2.681,z,.065,.253,.057);
  box(2,grey,-12.623,2.584,z,.17,.047,.061);
 }
 // 5. Conduit terminates in a mechanically attached junction box.
 box(1,0x8d979a,-12.642,2.105,-32.45,.177,.452,.362);
 box(2,dark,-12.544,2.105,-32.45,.041,.396,.314);
 box(1,0xa0a8ab,-12.512,2.105,-32.45,.026,.363,.280);
 for(const z of [-32.557,-32.34])for(const y of [1.961,2.246])
  pipe(zinc,[[-12.495,y,z],[-12.482,y,z]],.013,6);
 // 6. Clamped supply from basket to box; second run follows the plinth.
 for(const [off,c] of [[0,zinc],[.09,0x617078]]){
  pipe(c,[[-12.635,2.329,-32.49+off],[-12.635,2.53,-32.49+off],[-12.614,2.63,-32.53+off],[-12.605,2.667,-33.76]],.018);
  pipe(grey,[[-12.631,1.87,-32.5+off],[-12.631,1.657,-32.5+off],[-12.578,1.573,-32.57+off],[-12.561,1.574,-34.24]],.016);
 }
 for(const z of [-32.82,-33.51,-34.17])
  box(2,zinc,-12.573,1.572,z,.077,.054,.041);
 // 7–10 are baked into the original rack material batches in m01bis-lived-in.
 for(const [i,parts] of bins.entries()){
  const g=merge(parts.map(({g})=>g)),color=new Float32Array(g.attributes.position.count*3);
  let at=0;for(const e of parts){color.set(e.v,at);at+=e.v.length;e.g.dispose();}
  g.setAttribute('color',new T.BufferAttribute(color,3));packing.push(indexStationGeometry(T,g));g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mats[i]);mesh.receiveShadow=true;group.add(mesh);
 }
 let maps=false;
 const ready=source?.ready?.then(ok=>{
  const src=source.materials;
  for(let i=0;i<mats.length;i++){
   if(!src[i])continue;
   mats[i].map=src[i].map;mats[i].normalMap=src[i].normalMap;
   mats[i].normalScale.setScalar(i===0?.73:.51);mats[i].needsUpdate=true;
  }
  return maps=!!ok&&mats.every(m=>m.map&&m.normalMap);
 })??Promise.resolve(false);
 return {root:group,ready,update:(x,z)=>{group.visible=seesStock71(x,z);},stats:()=>({maps,packing,visible:group.visible,draws:group.children.length})};
}
