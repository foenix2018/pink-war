import {merge,limb,bevelBox} from './geo.js';

export const SAS_FINISH=Object.freeze([
 'semelles et ancrages au béton','flasques et paliers','réducteurs nervurés',
 'freins et sorties de câble','tambours et câbles en mouvement','capots ajourés',
 'alimentation de la commande murale','plaques du seuil et joints',
 'guides et butées hors vantaux','dalles de service raccordées'
]);
export const isM05SasWinch=o=>o.kind==='winch'&&o.x===-84&&(o.z===66||o.z===76);

// Smooth oval basin edge without circular symmetry or the sharp points of the
// general-purpose rubble puddles. A bounded radial slope leaves the rim rounded.
export function m05GalleryPuddleOutline(low=false){
 const n=low?40:64;
 return Array.from({length:n},(_,i)=>{
  const t=i/n*Math.PI*2;
  const r=1+.088*Math.sin(2*t+.45)+.048*Math.sin(3*t-.54)+.023*Math.cos(4*t+.64);
  return [1.01*r*Math.cos(t)+.18*Math.sin(t),1.27*r*Math.sin(t)];
 });
}

export function buildM05SasWinches(T,root,M,props,{low=false}={}){
 const mounts=props.filter(isM05SasWinch);
 const group=new T.Group();group.name='Écluse P9 · treuils jumelés';root.add(group);
 const statParts=new Map(),moving=[];
 const add=(m,g)=>{if(!statParts.has(m))statParts.set(m,[]);statParts.get(m).push(g);};
 const block=(m,[w,h,d],x,y,z,bevel=0)=>add(m,(bevel?bevelBox(w,h,d,bevel,1):new T.BoxGeometry(w,h,d)).translate(x,y,z));
 const line=(m,a,b,r1,r2=r1,n=low?8:14)=>add(m,limb(a,b,r1,r2,n));
 const drumY=1.052,drumZ=-.05;
 // Grounded frame, rubber isolation block and eight separately legible nuts.
 block(M.dark,[2.72,.085,1.71],0,.053,0,.022);
 for(const x of [-.858,.858]){
  block(M.plate,[.46,.22,1.49],x,.196,0,.025);
  block(M.rust,[.36,.74,.46],x,.64,-.05,.045);
  for(const z of [-.60,.60]){
   block(M.steel,[.32,.055,.26],x,.331,z);
   for(const s of [-1,1])line(M.steel,[x+s*.094,.353,z],[x+s*.094,.42,z],.05,.043,6);
  }
  // Bearing collars are visibly concentric with the rotating assembly.
  line(M.dark,[x-.16,drumY,drumZ],[x+.16,drumY,drumZ],.266,.266);
  line(M.plate,[x-.19,drumY,drumZ],[x-.145,drumY,drumZ],.202,.217);
  line(M.steel,[x+.145,drumY,drumZ],[x+.194,drumY,drumZ],.194,.165);
 }
 for(const z of [-.55,.55])block(M.dark,[2.49,.18,.115],0,.193,z,.017);
 // Powered reduction case; motor and brake are separated and fixed to the beam.
 block(M.rust,[.41,.63,.61],1.13,.91,-.045,.045);
 block(M.plate,[.09,.51,.51],1.335,.91,-.045,.017);
 line(M.dark,[-1.40,drumY,drumZ],[-1.01,drumY,drumZ],.25,.25,low?10:18);
 line(M.steel,[-1.38,drumY,drumZ],[-1.329,drumY,drumZ],.263,.255,low?12:18);
 for(let i=0;i<8;i++){
  const t=i/8*2*Math.PI;
  add(M.plate,new T.BoxGeometry(.222,.074,.042).translate(-1.178,.249,0).rotateX(t).translate(0,drumY,drumZ));
 }
 for(const s of [-1,1]){
  line(M.dark,[.98,.431,s*.61],[.98,.767,s*.61],.073,.056);
  line(M.steel,[.98,.768,s*.61],[.98,.92,s*.44],.052,.049);
 }
 // Front protective rail leaves the drum readable without implying a bare hanging cylinder.
 for(const x of [-1.25,1.25])block(M.plate,[.086,1.32,.083],x,.692,.715,.012);
 for(const y of [.57,1.32])line(M.steel,[-1.255,y,.712],[1.255,y,.712],.044,.044,8);
 for(const x of [-1.19,-.99,.99,1.19])block(M.rust,[.092,.65,.063],x,.941,.714,.012);
 // Real winding along the length of the rotor; rounded flanges have useful overlap with the shaft.
 const axial=(r1,r2,h,x,n)=>new T.CylinderGeometry(r2,r1,h,n).rotateZ(-Math.PI/2).translate(x,0,0);
 moving.push(axial(.34,.34,1.36,0,low?18:30),axial(.439,.43,.115,-.71,low?18:30),axial(.43,.439,.115,.71,low?18:30));
 const turns=12,wireCurve=new (class extends T.Curve{
  getPoint(f,out=new T.Vector3()){const a=f*turns*Math.PI*2;return out.set(-.679+1.358*f,.349*Math.cos(a),.349*Math.sin(a));}
 })();
 moving.push(new T.TubeGeometry(wireCurve,low?96:144,.037,low?5:6,false));
 for(const x of [-.777,.777])moving.push(axial(.12,.12,.17,x,low?10:14));
 for(const x of [-.782,.782])moving.push(new T.BoxGeometry(.05,.101,.109).translate(x,.324,.09));

 const template=new T.Matrix4(),where=new T.Vector3(),rotation=new T.Quaternion(),one=new T.Vector3(1,1,1);
 const unitX=new T.Vector3(1,0,0);
 let triangles=0;
 function instances(parts, material, animated=false){
  const g=merge(parts);for(const p of parts)p.dispose();g.computeBoundingSphere();
  const mesh=new T.InstancedMesh(g,material,mounts.length);mesh.name=animated?'Tambours P9 · lot animé':'Treuils P9 · lot statique';
  mesh.receiveShadow=true;mesh.castShadow=false;group.add(mesh);
  if(animated)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mounts.forEach(({x,y=0,z},i)=>mesh.setMatrixAt(i,template.makeTranslation(x,y+(animated?drumY:0),z+(animated?drumZ:0))));
  mesh.computeBoundingSphere();mesh.instanceMatrix.needsUpdate=true;
  triangles+=g.attributes.position.count/3*mounts.length;
  return mesh;
 }
 if(!mounts.length)return {stats:{count:0,lots:0,triangles:0},setProgress:()=>{}};
 for(const [material,parts] of statParts)instances(parts,material);
 const rotor=instances(moving,M.steel,true);
 let last=0;
 return {
  stats:{count:mounts.length,lots:statParts.size+1,triangles},
  setProgress(progress){
   if(progress===last)return false;
   last=progress;
   mounts.forEach(({x,y=0,z},i)=>{
    where.set(x,y+drumY,z+drumZ);rotation.setFromAxisAngle(unitX,progress*Math.PI*10);
    rotor.setMatrixAt(i,template.compose(where,rotation,one));
   });
   rotor.instanceMatrix.needsUpdate=true;
   return true;
  }
 };
}

export function finishM05LockRoom(M,{floorRect,piece}){
 // Removable grey service plates set down around the two existing chassis, no new obstacle.
 for(const z of [66,76])for(const x of [-84.97,-83.04]){
  floorRect(M.floorConcrete,x-.942,x+.942,z-1.11,z+1.11,.019);
  floorRect(M.floorJoint,x-.942,x+.942,z+.75,z+.777,.021);
 }
 // Door throat: wear plate and adjoining brushed steps stop at the edge of the old clear door.
 for(const z of [69.15,71.25,73.30,75.03]){
  floorRect(M.plate,-64.54,-62.035,z-.44,z+.43,.019);
  floorRect(M.floorJoint,-64.12,-64.101,z-.44,z+.43,.021);
 }
 floorRect(M.steel,-62.61,-61.795,68.12,75.88,.024);
 for(const z of [68.32,75.68]){
  floorRect(M.dark,-63.7,-62.61,z-.077,z+.077,.021);
  floorRect(M.steel,-63.7,-62.61,z-.034,z+.034,.023);
 }
 // One existing light is shifted to a real bracket on the north-east jamb.
 piece(M.plate,-62.212,4.35,77.0,.151,.60,.86);
 for(const z of [76.66,77.34])piece(M.dark,-62.343,4.37,z,.36,.15,.133);
 // Bearing stops are mounted on the existing concrete outside the opening and leaf sweep.
 for(const z of [67.58,76.42]){
  piece(M.plate,-62.263,.02,z,.208,.188,.35);
  piece(M.dark,-62.364,.17,z,.192,.362,.206);
  piece(M.steel,-62.467,.23,z,.058,.222,.148);
 }
 // Retain original interaction station. Feed it downward into the wall run and keep the path clear.
 for(const z of [70.83,71.04]){
  piece(M.plate,-89.743,.54,z,.094,.59,.061);
  piece(M.steel,-89.742,1.09,z,.102,.107,.101);
 }
 for(const [y,m] of [[.422,M.dark],[.492,M.plate]])piece(m,-89.77,y,71.05,.118,.074,10.48);
 for(const z of [66.49,68.38,70.54,72.31,74.62,76.03])piece(M.steel,-89.713,.42,z,.059,.175,.094);
 for(const z of [66.03,76.02]){
  piece(M.rust,-89.732,.041,z,.188,.458,.15);
  floorRect(M.dark,-89.81,-85.38,z-.096,z+.096,.019);
  for(const x of [-89.10,-87.77,-86.34])floorRect(M.plate,x-.12,x+.12,z-.094,z+.094,.022);
 }
 return SAS_FINISH.length;
}
