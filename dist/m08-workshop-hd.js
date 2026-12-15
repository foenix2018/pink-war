// Display-only hardware for the two JANUS conveyor beds. Structural parts
// respect existing bounds; rollers that used to be individual draws share a batch.
export function planWorkshopRollers(o,low=false){
 const out=[],a=o.x-o.hx,b=o.x+o.hx;
 for(let x=a+.35;x<b-.20;x+=low?.48:.32)out.push(x);
 return out;
}
export function attachWorkshopRollers(T,material,o,add,low){
 const points=planWorkshopRollers(o,low);
 // The slight bevel is built into the roller profile (not separate collars).
 const profile=[[0,-.5],[.78,-.5],[1,-.465],[1,.465],[.78,.5],[0,.5]].map(p=>new T.Vector2(...p));
 const geo=new T.LatheGeometry(profile,low?7:10);
 const batch=new T.InstancedMesh(geo,material,points.length),pose=new T.Object3D();
 pose.rotation.x=Math.PI/2;pose.scale.set(.105,2*o.hz-.39,.105);
 for(const [i,x] of points.entries()){
  pose.position.set(x,.94,o.z);pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);
 }
 batch.computeBoundingSphere();batch.instanceMatrix.needsUpdate=true;
 batch.receiveShadow=true;batch.name='JANUS / rouleaux usinés du convoyeur';
 // The surrounding steel bed provides the shadow silhouette at this scale.
 batch.userData.noWorldShadow=true;add(batch);
 return {rollers:points.length,batches:1};
}
export function planWorkshopDoors(o){
 const a=o.x-o.hx,b=o.x+o.hx,doors=[],drives=[];
 for(let x=a+2;x<b-1;x+=8)drives.push(x);
 for(const side of [-1,1])for(let x=a+1.05,i=0;x<b-.95;x+=2.21,i++){
  const w=[1.12,1.42,1.28][i%3];
  if(side<0&&drives.some(d=>Math.abs(x-d)<.76+w*.5))continue;
  doors.push({x,z:o.z+side*(o.hz-.15),side,w,vent:i%3===0,access:i%3===1});
 }
 return {drives,doors};
}
export function renderWorkshopHDBed(o,{M,piece,low}){
 const design=planWorkshopDoors(o);
 for(const p of design.doors){
  const skin=p.access?M.shopHDInset:M.shopHDSheet;
  piece(M.shopHDFrame,p.x,.225,p.z,p.w+.046,.437,.131);
  piece(skin,p.x,.25,p.z+p.side*.073,p.w-.055,.382,.018);
  piece(M.shopHDTrim,p.x,.62,p.z+p.side*.084,p.w-.069,.026,.015);
  if(p.vent){
   piece(M.shopHDInset,p.x,.31,p.z+p.side*.085,p.w*.70,.206,.011);
   for(let j=0;j<(low?4:6);j++)piece(M.shopHDTrim,p.x,.332+j*(low?.039:.027),p.z+p.side*.096,p.w*.62,.010,.008);
  }
  if(p.access){
   piece(M.shopHDInset,p.x,.487,p.z+p.side*.088,.31,.065,.016);
   piece(M.shopHDTrim,p.x,.506,p.z+p.side*.105,.224,.021,.022);
   piece(M.shopHDSignal,p.x+p.w*.36,.566,p.z+p.side*.096,.052,.025,.014);
  }
  for(const a of [-1,1])piece(M.shopHDTrim,p.x+a*(p.w*.5-.064),.270,p.z+p.side*.091,.025,.026,.010);
 }
 // Paired compact tooling fixtures on top of the original clearance.
 let tooling=0;
 for(let x=o.x-o.hx+3;x<o.x+o.hx-2;x+=6){
  const kind=(Math.floor((x-(o.x-o.hx+3))/6)+(o.z>40?1:0))%3;
  piece(M.shopHDFrame,x,1.045,o.z,1.57,.055,1.45);
  piece(M.shopHDSheet,x,1.102,o.z,1.36,.030,1.25);
  for(const side of [-1,1]){
   piece(M.shopHDTrim,x+side*.556,1.122,o.z,.109,.042,1.02);
   piece(M.shopHDInset,x+side*.47,1.137,o.z+side*.35,.257,.048,.193);
   if(kind===1)for(const dz of [-.21,.21])piece(M.shopHDTrim,x+side*.28,1.142,o.z+dz,.219,.041,.092);
  }
  if(kind===0)for(const z of [-.30,.30])piece(M.shopHDInset,x,1.133,o.z+z,.59,.050,.115);
  if(kind===2)for(const z of [-.29,-.10,.10,.29])piece(M.shopHDTrim,x,1.139,o.z+z,.59,.027,.063);
  tooling++;
 }
 for(const x of design.drives){
  const z=o.z-o.hz+.33;
  // Floor-mounted cable gland and low voltage / control line around each drive.
  piece(M.shopHDFrame,x+.55,.052,z,.35,.32,.27);
  piece(M.shopHDTrim,x+.55,.365,z,.38,.038,.297);
  piece(M.shopHDSignal,x+.55,.346,z-.152,.096,.028,.018);
  piece(M.shopHDInset,x+.18,.245,z,.62,.06,.076);
 }
 return {accessPanels:design.doors.length,drives:design.drives.length,tooling};
}

export const WORKSHOP_TASKS=Object.freeze([22,58].flatMap((base,i)=>[-70,-57].map(x=>
 Object.freeze({x,z:base+(i?3.14:3.26),y:5.48,aim:[x,.85,base],angle:.58,color:i?0xd4edff:0xffe6c6,intensity:193,range:16}))));
export function renderWorkshopHDTaskLights(M,piece){
 for(const l of WORKSHOP_TASKS){
  const {x,y,z}=l;
  for(const a of [-1,1]){
   piece(M.shopHDTrim,x+a*.74,y+.23,z,.080,14-y-.24,.106);
   piece(M.shopHDFrame,x+a*.74,13.93,z,.28,.069,.28);
  }
  piece(M.shopHDFrame,x,y+.057,z,2.38,.164,.55);
  piece(M.shopHDTrim,x,y+.017,z,2.39,.058,.57);
  piece(M.coolOpal,x,y+.005,z,2.12,.025,.254);
  for(const a of [-1,1])piece(M.shopHDInset,x+a*1.168,y+.026,z,.123,.064,.56);
 }
 return WORKSHOP_TASKS.length;
}
