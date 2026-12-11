import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';

export const FORGE_TRACK=Object.freeze({
 x:[22.45,27.15], halfGauge:1.52, north:-199.72,south:-243.0,
 railY:2.02+.148, movingY:2.16,wheelRadius:.28,axleZ:1.02,
});
export function carrierPose(z0,t){
 const distance=.87*t+(-201-z0),wrap=(distance%40+40)%40;
 return {z:-201-wrap,spin:wrap/FORGE_TRACK.wheelRadius};
}

export function carrierRailCheck(){
 const P=FORGE_TRACK;
 return {contactError:Math.abs(P.movingY-(P.railY-.008)),clearance:P.x[0]-18.6,
  trackCoversPath:-201+P.axleZ<=P.north&&-241-P.axleZ>=P.south};
}

function carrierChassis(T,mats,cold,low){
 const a=new Assembly(),sz=cold?2.56:2.9;
 const b=(key,p,s,edge=.04)=>{
  const g=Math.min(...s)<.12||(low&&edge<.060)?new T.BoxGeometry(...s):bevelBox(...s,edge,1),m=matrix(p);
  if(key==='skin'||key==='coal'){const u=metricUvs(g,m,1.65);a.add(u,mats[key],null,false);u.dispose();}
  else a.add(g,mats[key],m,false);
  g.dispose();
 };
 const r=(key,p,q,radius)=>{
  const g=limb(p,q,radius,radius,low?5:7);a.add(g,mats[key],null,false);g.dispose();
 };
 b('coal',[0,.555,0],[2.87,.24,sz],.084);
 b('skin',[0,.725,0],[2.98,.17,sz-.10],.059);
 for(const s of [-1,1]){
  b('gold',[s*1.44,.57,0],[.125,.13,sz-.10],.025);
  b('coal',[s*1.21,.31,0],[.35,.21,sz*.78],.050);
  r('iron',[s*.89,.27,-.99],[s*.89,.27,.99],.075);
  for(const z of [-.98,.98]){
   b('skin',[s*1.27,.38,z],[.38,.22,.39],.053);
   b('iron',[s*1.43,.44,z],[.044,.061,.26],.010);
  }
  b(cold?'blue':'hotCore',[s*1.507,.69,sz*.25],[.036,.070,.32],.012);
  if(cold){
    for(const z of [-.61,.58]){
     b('gold',[s*1.03,.895,z],[.15,.24,.153],.04);
     r('iron',[s*.86,1.01,z],[s*.96,.77,z],.041);
    }
  }else{
    r('gold',[s*1.08,.84,-.83],[s*.96,1.16,-.68],.071);
    r('gold',[s*1.08,.84,.83],[s*.96,1.16,.68],.071);
    b('skin',[s*.88,1.05,0],[.18,.45,sz*.65],.073);
  }
 }
 for(const z of [-sz/2,+sz/2]){
  b('skin',[0,.60,z],[1.95,.22,.17],.049);
  b('iron',[0,.52,z*1.055],[.49,.158,.18],.033);
  for(const s of [-1,1])b('gold',[s*.74,.60,z*1.035],[.124,.12,.041],.016);
 }
 if(cold){
  b('coal',[0,.89,0],[1.64,.14,1.89],.035);
  for(const j of [-2,-1,0,1,2])b('iron',[0,1.00,j*.36],[1.64,.08,.078],.017);
 }else{
  b('skin',[0,.94,0],[1.57,.31,1.92],.082);
  b('coal',[0,1.117,0],[1.12,.083,1.53],.037);
  for(const z of [-.66,.66])b('gold',[0,.965,z],[1.64,.067,.14],.020);
 }
 const root=new T.Group();a.build(root);for(const i of a.items)i.geometry.dispose();a.items.length=0;
 return root;
}

function makeWheelGeometry(T,low){
 const P=FORGE_TRACK,r=P.wheelRadius;
 // Turned rim and recessed hub in a single low-poly shape.
 const outline=[[0,-.14],[.105,-.14],[.105,-.128],[r*.86,-.128],[r,-.098],[r,.081],[r*.91,.115],[.095,.115],[.095,.144],[0,.144]];
 const pts=low?outline.filter((_,i)=>![2,3,6].includes(i)):outline;
 return new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),low?8:12).rotateZ(-Math.PI/2);
}

export function buildForgeCarriers(T,root,mats,floorY,{low=false}={}){
 const P=FORGE_TRACK;
 // Keep the original eight trajectories and reuse one chassis per service lane.
 const templates=[carrierChassis(T,mats,false,low),carrierChassis(T,mats,true,low)];
 const limits=new T.Box3(new T.Vector3(19.8,floorY+2,-243),new T.Vector3(30.3,floorY+3.5,-199.4));
 const bounds=limits.getBoundingSphere(new T.Sphere());
 const lanes=templates.map((template,i)=>template.children.map(g=>{
  const instances=new T.InstancedMesh(g.geometry,g.material,4);
  instances.name=i?'04 / chariots à pièces':'04 / chariots à moules';
  instances.boundingSphere=bounds.clone();root.add(instances);return instances;
 }));
 const movers=Array.from({length:8},(_,i)=>({x:P.x[i%2],z:-203-i*4.62,lane:i%2,slot:Math.floor(i/2)}));
 const wheels=new T.InstancedMesh(makeWheelGeometry(T,low),mats.iron,movers.length*4);
 wheels.name='04 / roues de manutention';wheels.boundingSphere=bounds.clone();root.add(wheels);
 const marker=new T.InstancedMesh(new T.BoxGeometry(.032,.055,.101),mats.gold,movers.length*4);
 marker.name='04 / repères tournants des moyeux';marker.boundingSphere=bounds.clone();root.add(marker);
 const dummy=new T.Object3D();
 function update(t){
  let i=0;
  for(const v of movers){
   const p=carrierPose(v.z,t);
   dummy.position.set(v.x,floorY+P.movingY,p.z);dummy.rotation.x=0;dummy.updateMatrix();
   for(const mesh of lanes[v.lane])mesh.setMatrixAt(v.slot,dummy.matrix);
   for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=v.x+sx*P.halfGauge,z=p.z+sz*P.axleZ,y=floorY+P.movingY+P.wheelRadius;
    dummy.position.set(x,y,z);dummy.rotation.x=p.spin;dummy.updateMatrix();wheels.setMatrixAt(i,dummy.matrix);
    dummy.position.set(x+sx*.145,y+.12*Math.cos(p.spin),z+.12*Math.sin(p.spin));dummy.updateMatrix();
    marker.setMatrixAt(i++,dummy.matrix);
   }
  }
  for(const lane of lanes)for(const mesh of lane)mesh.instanceMatrix.needsUpdate=true;
  wheels.instanceMatrix.needsUpdate=marker.instanceMatrix.needsUpdate=true;
 }
 update(0);
 return {update,count:movers.length,wheels:movers.length*4};
}

export function detailForgeCarrierTrack(floorY,box,rod){
 const P=FORGE_TRACK;
 for(const x of P.x){
  for(const off of [-P.halfGauge,P.halfGauge]){
   rod('skin',[x+off,floorY+2.02,P.north],[x+off,floorY+2.02,P.south],.148);
   for(let j=0;j<9;j++){
    const z=P.north-.42-j*4.85;
    box('iron',[x+off,floorY+1.89,z],[.41,.14,.27],0,.041);
   }
  }
  for(const z of [P.north-.14,P.south+.22]){
   box('coal',[x,floorY+2.23,z],[2.28,.44,.27],0,.065);
   for(const s of [-1,1])box('gold',[x+s*.83,floorY+2.49,z],[.38,.11,.24],0,.034);
  }
  // Lower access panels visually terminate the raised line at its anchored base.
  for(const side of [-1,1])for(const z of [-206,-219.2,-232.4]){
   box('skin',[x+side*1.89,floorY+1.02,z],[.112,.65,1.19],0,.062);
   for(const zz of [-.34,.29])box('gold',[x+side*1.95,floorY+1.12,z+zz],[.028,.069,.10],0,.014);
  }
 }
}
