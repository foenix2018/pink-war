import {Assembly} from './geo.js';
import {geometryServiceDeck} from './m07-service-annex.js?v=2';
import {bankSurfaceSampler} from './m07-cascade-bank.js';

// The 8 m gap is the original entry from the western trail. Both static
// leaves stay parked on their tracks beside it, not in the play lane.
export const WEST_COURT_GATE=Object.freeze({
 x:30,z1:-1,z2:7,
 posts:[-1.351,7.351],
 leaves:[[-5.29,-1.34],[7.34,11.29]],
 approach:{x1:26.87,x2:30.76,z1:-.79,z2:6.79},
});
const G=WEST_COURT_GATE;
export function westGateBodies(terrain){
 const make=(id,x,z,hx,hz,h,surface)=>{
  const y=terrain(x,z)-.028;return {id,kind:'portail ouest',x,z,hx,hz,y,height:h+.028,top:y+h+.028,ry:0,yaw:0,surface,navPad:.11,shadowTerrain:true};
 };
 return [...G.posts.map((z,i)=>make('m07-ouest-pilier-'+i,30.05,z,.46,.35,2.77,'concrete')),
  ...G.leaves.map(([a,b],i)=>make('m07-ouest-vantail-'+i,30.475,(a+b)*.5,.121,(b-a)*.5,2.40,'metal'))];
}
function vergePath(x){
 const t=Math.max(0,Math.min(1,(x-23.3)/3.567));
 return {mid:3.09+Math.sin((1-t)*1.3)*.51,half:1.04+2.42*t};
}
export function westCourtPaved(x,z){
 if(x>29.92&&x<31.05&&G.leaves.some(([a,b])=>z>a-.48&&z<b+.48))return true;
 if(x>23.55&&x<G.approach.x1){
  const v=vergePath(x);return Math.abs(z-v.mid)<v.half*.80;
 }
 return x>G.approach.x1-.12&&x<G.approach.x2+.10&&z>G.approach.z1-.11&&z<G.approach.z2+.11;
}
export function westCourtPaverPlan(){
 const b=G.approach, x=[b.x1,28.28,29.52,b.x2],j=.013;
 return [
  {x1:x[0],x2:x[1]-j,z1:b.z1,z2:2.08-j},
  {x1:x[0],x2:x[1]-j,z1:2.08+j,z2:b.z2},
  {x1:x[1]+j,x2:x[2]-j,z1:b.z1,z2:4.43-j},
  {x1:x[1]+j,x2:x[2]-j,z1:4.43+j,z2:b.z2},
  {x1:x[2]+j,x2:x[3],z1:b.z1,z2:2.81-j},
  {x1:x[2]+j,x2:x[3],z1:2.81+j,z2:b.z2},
 ];
}
export function buildM07WestCourtGate(T,{parts,materials,terrain,low=false}){
 const at=bankSurfaceSampler(terrain),A=new Assembly();
 const make=(name,color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({name,color,metalness,roughness});
 const powder=make('VEILLE · portail thermolaqué graphite',0x353e3c,.45,.61);
 const zinc=make('VEILLE · galva brossé et galets',0x7d8b8b,.76,.44);
 const mineral=make('VEILLE · supports de grille en béton',0x7e827a,0,.91);
 const insert=make('VEILLE · réservations du portail',0x2a3330,.30,.85);
 const amber=make('VEILLE · réflecteurs passifs',0x8e6733,.36,.48);
 const damp=make('VEILLE · tôles de soubassement patinées',0x525b56,.56,.67);
 const add=(g,m)=>{A.add(g,m,null,false);g.dispose();};
 const box=(m,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),m);
 const disc=(m,x,y,z,r,d)=>add(new T.CylinderGeometry(r,r,d,low?8:12).rotateZ(Math.PI*.5).translate(x,y,z),m);
 const pave=(m,r,d)=>add(geometryServiceDeck(T,terrain,r,d),m);
 pave(insert,G.approach,.017);
 for(const p of westCourtPaverPlan())pave(materials.courtFloor,p,.032);
 // Two thin guide channels, sunk into the existing crossing. The top
 // stays flush relative to the concrete surface and no bar spans the gap.
 for(const x of [30.40,30.56]){
  pave(insert,{x1:x-.036,x2:x+.036,z1:-5.41,z2:11.42},.039);
  pave(zinc,{x1:x-.015,x2:x+.015,z1:-5.41,z2:11.42},.046);
 }
 for(const [i,z] of G.posts.entries()){
  const y=at(30.05,z);
  box(mineral,30.05,y+.155,z,.92,.35,.70);
  box(mineral,30.05,y+1.23,z,.84,2.30,.692);
  box(zinc,30.05,y+2.408,z,.89,.118,.722);
  box(powder,30.05,y+2.55,z,.38,.20,.35);
  box(amber,29.845,y+2.552,z,.042,.110,.226);
  box(insert,30.428,y+1.38,z,.073,1.56,.211);
  for(const yy of [.42,1.39,2.22])box(zinc,30.467,y+yy,z,.156,.099,.28);
  for(const dz of [-.22,.22])for(const yy of [.20,2.018])disc(zinc,29.622,y+yy,z+dz,.032,.018);
  // A low guide roller stays close to the heel of each leaf.
  const a=G.leaves[i][i?1:0];
  const y2=at(30.49,a);
  box(mineral,30.49,y2+.069,a,.40,.15,.393);
  box(zinc,30.49,y2+.17,a,.245,.097,.139);
 }
 for(const [i,[z1,z2]] of G.leaves.entries()){
  const mid=(z1+z2)*.5, y=at(30.478,mid),len=z2-z1;
  box(damp,30.478,y+.49,mid,.073,.705,len-.118);
  for(const hh of [.16,.844,2.222])box(powder,30.478,y+hh,mid,.168,.132,len);
  for(const z of [z1+.066,z2-.066])box(powder,30.478,y+1.217,z,.174,2.244,.143);
  const N=low?14:18;
  for(let k=1;k<N;k++){
   const z=z1+(k/N)*len;
   box(zinc,30.478,y+1.51,z,.059,1.275,.038);
  }
  for(const z of [z1+.118,z2-.118]){
   box(zinc,30.478,y+2.289,z,.192,.032,.179);
   box(damp,30.478,y+.693,z,.104,.158,.146);
  }
  for(const z of [z1+.34,z2-.34]){
   box(powder,30.482,y+.179,z,.24,.182,.264);
   disc(zinc,30.482,y+.109,z,.096,.134);
   disc(insert,30.401,y+.109,z,.039,.034);
  }
  // Slim strut braces each leaf, without confusing it for crossed bars
  // across the opening.
  const from=[30.56,y+.899,i?z1+.115:z2-.115],to=[30.56,y+2.155,i?z2-.115:z1+.115];
  const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a);
  add(new T.BoxGeometry(.046,.063,d.length()).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d.normalize())).translate(...a.add(b).multiplyScalar(.5).toArray()),powder);
 }
 // The short approach tapers into the grass. Alpha is per vertex,
 // and the height is sampled from the actual ground triangles.
 const gravel=new T.MeshStandardMaterial({name:'VEILLE · grave compactée du seuil',map:materials.courtFloor.map,vertexColors:true,
  transparent:true,alphaTest:.02,depthWrite:false,roughness:.98});
 const v=[],uv=[],col=[],idx=[],nx=14,nz=13;
 const aClr=new T.Color(0x74776b),bClr=new T.Color(0x817e69),tint=new T.Color();
 function push(x,z,f,d){
  v.push(x,at(x,z)+.034,z);uv.push(x*.39,z*.39);
  tint.copy(aClr).lerp(bClr,.5+.5*Math.sin(5.1*x+1.39*z));
  col.push(tint.r,tint.g,tint.b,Math.min(1,.04+f*3.4)*Math.pow(Math.max(0,1-Math.pow(Math.abs(d),5)),1.12));
 }
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const f=i/(nx-1),d=2*j/(nz-1)-1,x=23.30+3.625*f,p=vergePath(x);
  const z=p.mid+d*(p.half+(1-f)*.12*Math.sin(i*3.7+j*2.7));
  push(x,z,f,d);
  if(i&&j){const k=i*nz+j;idx.push(k-nz-1,k-nz,k-1,k-1,k-nz,k);}
 }
 const gg=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',v,3],['uv',uv,2],['color',col,4]])gg.setAttribute(name,new T.Float32BufferAttribute(arr,size));
 gg.setIndex(idx);gg.computeVertexNormals();
 const path=new T.Mesh(gg,gravel);path.name='VEILLE · amorce de la piste ouest';path.receiveShadow=true;
 // Load via the very same atlas already used on the extraction court.
 // Material tex stays independent because this surface has vertex alpha.
 const root=new T.Group();A.build(root,{name:'Cour VEILLE · portail ouest et seuil de roulement'});
 for(const k of A.items)k.geometry.dispose();root.updateMatrixWorld(true);
 let triangles=0;
 for(const m of root.children){m.receiveShadow=true;m.castShadow=!low&&m.material!==materials.courtFloor;m.geometry.computeBoundingSphere();triangles+=m.geometry.attributes.position.count/3;parts.push(m);}
 parts.push(path);
 return {leaves:2,slabs:westCourtPaverPlan().length,batches:root.children.length+1,triangles:triangles+idx.length/3,gravel};
}
