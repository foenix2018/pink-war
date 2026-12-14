import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {MEDICAL_BAY as B} from './m07-medical-bay-spec.js';

export const M07_CLINIC_APPROACH=Object.freeze({x1:72.0,x2:78.0,z1:-8.00,z2:-3.40});
// The court blend otherwise cuts the bay floor by about half a metre at the doorway.
export function m07ClinicGrade(x,z,natural){
 if(x<=70.6||x>=79.4||z<=-14.64||z>=-3.40)return natural;
 const ease=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u);};
 const mask=ease(70.6,72.05,x)*(1-ease(77.95,79.4,x))*ease(-14.64,-13.6,z);
 const slab=3.8-.6*ease(-7.24,-3.40,z);
 return natural+(slab-natural)*mask;
}
export function m07ClinicPlan(){
 const tiles=[];
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){
  const w=(B.x2-B.x1-.12)/5,d=(B.z2-B.z1-.26)/5;
  tiles.push({x:B.x1+.06+(i+.5)*w,z:B.z1+.07+(j+.5)*d,w:w-.027,d:d-.027,y:2.86,shade:(i*5+j*3)%4});
 }
 return {tiles,fixtures:[{x:73.72,z:-10.44},{x:76.38,z:-10.44}],vent:{x:75.02,z:-12.93},canopy:{
  x:75,z:-7.10,y:3.37,w:6.42,d:1.82,anchors:[71.95,78.05]
 }};
}

function meshBatches(T,parent,tag){
 const lists=new Map();
 function add(m,g){let a=lists.get(m);if(!a){a=[];lists.set(m,a);}a.push(g);}
 function box(m,x,y,z,w,h,d,rx=0){
  const g=new T.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);g.translate(x,y,z);add(m,g);
 }
 function strut(m,a,b,r){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),delta=v.clone().sub(u);
  const g=new T.CylinderGeometry(r,r,delta.length(),6,1);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));
  g.translate(...u.add(v).multiplyScalar(.5).toArray());add(m,g);
 }
 function finish(){
  let triangles=0;
  for(const [m,g] of lists){
   const merged=mergeGeometries(g);for(const q of g)q.dispose();
   if(!merged)continue;
   const o=new T.Mesh(merged,m);o.name=tag+'/'+m.name;o.receiveShadow=true;parent.add(o);triangles+=merged.index.count/3;
  }
  return {draws:lists.size,triangles};
 }
 return {box,strut,finish};
}

export function buildM07ClinicCeiling(T,root,{low}={}){
 const group=new T.Group();group.name='VEILLE · plafond et réseaux de l’annexe';root.add(group);
 const M=(name,color,roughness=.82,metalness=.1)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
 const egg=[0xd5d9cd,0xc0c6b8,0xcbd1c4,0xb7c0b9].map((c,i)=>M('Cassette minérale '+i,c));
 const wall=M('Panneaux sanitaires',0x9ca9a2,.82,.05),enamel=M('Émail technique',0xacb9ac,.73,.11),steel=M('Acier brossé',0x83969a,.41,.69),
  rails=M('Rails et joints',0x4f6265,.65,.38),voidMat=M('Vide technique',0x273333,.92,.05);
 const lit=new T.MeshBasicMaterial({name:'Diffuseur opalin',color:0xbacdc1});
 const {box,strut,finish}=meshBatches(T,group,'Annexe');
 const plan=m07ClinicPlan();
 box(voidMat,75,2.918,-10.84,5.51,.045,5.32);
 for(const t of plan.tiles)box(egg[t.shade],t.x,t.y,t.z,t.w,.071,t.d);
 for(const x of [B.x1+.06,B.x2-.06])box(rails,x,2.816,-10.83,.07,.07,5.25);
 for(const z of [-8.28,-13.45])box(rails,75,2.816,z,5.53,.07,.074);
 for(const f of plan.fixtures){
  box(steel,f.x,2.789,f.z,.46,.095,1.63);
  box(voidMat,f.x,2.734,f.z,.382,.018,1.53);
  box(lit,f.x,2.719,f.z,.305,.018,1.45);
  for(const z of [f.z-.66,f.z+.66])box(rails,f.x,2.711,z,.32,.018,.021);
 }
 const v=plan.vent;
 box(steel,v.x,2.789,v.z,.89,.103,.58);box(voidMat,v.x,2.728,v.z,.80,.028,.48);
 for(let i=0;i<(low?7:10);i++)
  box(steel,v.x,2.705,v.z-.198+i*(low?.065:.044),.77,.029,.043,.47);
 // Oxygen / power line capped at the nearest wall and held by the existing wall, not over the aisle.
 for(const x of [B.x1+.092,B.x2-.092]){
  const side=Math.sign(75-x);
  for(const y of [2.26,2.39]){
   strut(steel,[x,y,B.z1+.10],[x,y,-8.56],.024);
   for(const z of [-12.9,-11.48,-9.96,-8.71])box(rails,x,y,z,.16,.069,.069);
  }
  const d=(B.z2-B.z1-.41)/4;
  for(let i=0;i<4;i++){
   const z=B.z1+.12+(i+.5)*d;
   box(wall,x-.07*side,2.025,z,.054,1.635,d-.016);
   box(steel,x-.046*side,1.189,z,.034,.049,d-.014);
   box(enamel,x-.068*side,.648,z,.046,1.06,d-.021);
   box(steel,x-.050*side,.14,z,.052,.098,d-.021);
  }
  for(const z of [-12.85,-10.38]){
   box(rails,x+.013*side,1.79,z,.077,.25,.42);
   box(steel,x+.059*side,1.79,z,.021,.205,.356);
   if(!low)for(const dz of [-.102,.102])box(voidMat,x+.073*side,1.79,z+dz,.012,.085,.064);
  }
 }
 for(let i=0;i<5;i++){
  const w=(B.x2-B.x1-.12)/5;
  box(i===1||i===3?enamel:wall,B.x1+.06+(i+.5)*w,1.52,B.z1+.047,w-.018,2.55,.058);
 }
 box(steel,75,.22,B.z1+.094,B.x2-B.x1-.13,.113,.053);
 return finish();
}

export function buildM07ClinicCanopy(T,scene,floor,{low=false}={}){
 const group=new T.Group();group.position.y=floor;group.name='Centre · marquise de l’annexe VEILLE';scene.add(group);
 const mat=(name,color,roughness,metalness)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
 const frame=mat('Acier thermolaqué',0x516468,.52,.61),zinc=mat('Zinc patiné',0x9ca7a1,.57,.53),dark=mat('Gouttière',0x333e3e,.79,.43);
 const {box,strut,finish}=meshBatches(T,group,'Marquise');
 const c=m07ClinicPlan().canopy;
 box(zinc,c.x,c.y,c.z,c.w,.094,c.d,.052);
 box(frame,c.x,c.y-.08,c.z+c.d*.51,c.w,.184,.146);
 box(frame,c.x,c.y-.08,B.z2+.065,c.w,.144,.146);
 box(dark,c.x,c.y+.025,c.z+c.d*.52,c.w,.065,.185);
 for(let i=0;i<(low?9:15);i++){
  const x=c.x-c.w*.47+i*c.w*.94/(low?8:14);
  box(frame,x,c.y+.063,c.z,.029,.048,c.d-.13,.052);
 }
 for(const x of c.anchors){
  box(frame,x,c.y-.38,B.z2+.057,.23,.61,.138);
  box(frame,x,c.y-.16,c.z,.115,.115,c.d);
  strut(frame,[x,c.y-.64,B.z2+.131],[x,c.y-.13,c.z+.54],.053);
  for(const y of [c.y-.61,c.y-.18])box(zinc,x,y,B.z2+.138,.078,.073,.035);
  strut(dark,[x,c.y+.02,c.z+c.d*.59],[x,c.y-.13,B.z2+.17],.038);
 }
 return finish();
}

// A wide transfer door on the outside of the finished facade (clear of the clinical fittings).
// The leaves park against the blank masonry either side of the opening; nothing sweeps the aisle.
export const M07_CLINIC_DOOR=Object.freeze({
 x:B.entrance,z:B.z2+.32,h:2.79,bottom:.034,w:(B.x2-B.x1)/2+.035,
 track:3.062,travel:(B.x2-B.x1)/2+.26
});
const sat=x=>Math.min(1,Math.max(0,x));
export function m07ClinicDoorPresence(pos,range=3.35){
 if(!pos||pos.hp<=0)return false;
 const d=M07_CLINIC_DOOR;
 return Math.abs(pos.x-d.x)<d.w+.48&&Math.abs(pos.z-d.z)<range;
}
export function m07ClinicDoorState(ground){
 const d=M07_CLINIC_DOOR;
 let slide=0,hold=0;
 const boxes=[-1,1].map(side=>({kind:'clinic-transfer-door',x:d.x+side*(d.w*.5-.006),z:d.z,
   y:ground+d.bottom,hx:d.w*.50,hz:.107,ry:0,yaw:0,height:d.h,top:ground+d.bottom+d.h,passageDoor:true,surface:'metal',side}));
 return {boxes,get slide(){return slide;},get hold(){return hold;},
  update(dt,player,others=[]){
   if(m07ClinicDoorPresence(player)||others.some(p=>m07ClinicDoorPresence(p,1.25)))hold=1.30;
   else hold=Math.max(0,hold-dt);
   slide=sat(slide+dt*(hold>0?1.90:-.95));
   const u=slide*slide*(3-2*slide);
   for(const box of boxes)box.x=d.x+box.side*(d.w*.5-.006+d.travel*u);
   return {slide,hold};
  }};
}
export function buildM07ClinicDoor(T,parent,floor,{low=false}={}){
 const D=M07_CLINIC_DOOR,state=m07ClinicDoorState(floor),root=new T.Group();
 root.name='VEILLE · porte de transfert coulissante';root.position.y=floor;parent.add(root);
 const M=(name,color,roughness=.66,metalness=.35)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
 const skin=M('Peinture minérale gris bleuté',0x667b83,.55,.31),lower=M('Blindage bas satiné',0x556870,.52,.52),
  steel=M('Inox brossé',0x9ca8a7,.35,.76),rails=M('Guides en acier peint',0x28373d,.64,.53),
  gasket=M('Joints néoprène',0x152125,.91,.05),glass=M('Vitrage dépoli de confidentialité',0x364b51,.29,.43);
 const pilot=new T.MeshBasicMaterial({name:'Voyant état porte',color:0xb78752});
 const fixed=meshBatches(T,root,'Porte fixe');
 fixed.box(rails,D.x,D.track,D.z-.04,2*(D.w+D.travel)+.27,.20,.32);
 fixed.box(rails,D.x,2.886,D.z-.09,D.w*2-.005,.14,.12);
 fixed.box(steel,D.x,D.track-.10,D.z+.106,2*(D.w+D.travel)+.17,.052,.028);
 for(const side of [-1,1]){
  const x=D.x+side*(D.w+.09);
  fixed.box(rails,x,D.track-.13,D.z-.185,.20,.26,.23);
  fixed.box(steel,x,D.track-.13,D.z-.053,.094,.138,.022);
  fixed.box(steel,D.x+side*(D.w+D.travel+.124),D.track,D.z-.038,.12,.19,.32);
  fixed.box(rails,x,D.bottom+.050,D.z,.12,.10,.39);
  fixed.box(gasket,x,1.23,B.z2+.09,.07,2.4,.15);
  fixed.box(rails,x+side*.24,1.32,B.z2+.06,.117,.26,.118);
  fixed.box(pilot,x+side*.24,1.364,B.z2+.132,.031,.067,.027);
 }
 fixed.finish();
 const leaves=[];
 for(const p of state.boxes){
  const g=new T.Group();g.name='VEILLE · vantail '+(p.side<0?'gauche':'droit');g.position.set(p.x,D.bottom,D.z);root.add(g);leaves.push(g);
  const a=meshBatches(T,g,g.name),w=D.w,h=D.h;
  // Real panels frame the inset vision slot instead of putting a square on top of a full plate.
  a.box(lower,0,.26,0,w,.52,.171);
  a.box(skin,0,1.0475,0,w,1.055,.157);
  a.box(skin,0,(h+2.065)*.5,0,w,h-2.065,.157);
  const opening=.83;
  for(const s of [-1,1])a.box(skin,s*(w+opening)/4,1.82,0,(w-opening)/2,.49,.156);
  a.box(rails,0,1.82,0,opening,.49,.12);
  for(const s of [-1,1]){
   a.box(glass,0,1.82,s*.067,.736,.382,.018);
   a.box(steel,0,.528,s*.088,w-.052,.058,.032);
   a.box(rails,0,2.608,s*.088,w-.044,.079,.04);
   a.box(steel,-p.side*(w*.5-.30),1.16,s*.117,.091,.31,.069);
   a.box(gasket,-p.side*(w*.5-.282),1.16,s*.15,.055,.228,.027);
   if(!low)for(const x of [-w*.40,w*.40])for(const y of [.65,2.57])a.box(steel,x,y,s*.093,.041,.046,.017);
  }
  a.box(gasket,-p.side*(w*.5-.013),h*.5,0,.030,h,.188);
  a.box(gasket,0,.022,0,w,.045,.196);
  for(const x of [-.96,.96])a.box(rails,x,h+.078,0,.144,.158,.146);
  a.finish();
 }
 return {root,boxes:state.boxes,stats:()=>({slide:state.slide,hold:state.hold}),
  update(dt,pos,others){
   const s=state.update(dt,pos,others);for(const [i,p] of state.boxes.entries())leaves[i].position.x=p.x;
   pilot.color.setHex(s.slide>.99?0x7cb6a2:s.slide>0?0xd4a15b:0x9d6946);
  }};
}

export function buildM07ClinicFloor(T,root,floor,{low=false}={}){
 const g=new T.Group();g.name='VEILLE · résine grise et encastrements';g.position.y=floor;root.add(g);
 const material=(name,color,roughness,metalness)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
 const resin=[0x829497,0x899a9c,0x879a9d,0x7e9195].map((c,i)=>material('Résine minérale / panneau '+i,c,.69,.08));
 const joint=material('Joints en retrait',0x3e5055,.88,.04),stainless=material('Rail inox brossé',0x9caeb1,.37,.73);
 const {box,finish}=meshBatches(T,g,'Sol clinique');
 const x0=B.x1+.022,x1=B.x2-.022,z0=B.z1+.023,z1=B.z2+.14;
 box(joint,(x0+x1)/2,.014,(z0+z1)/2,x1-x0,.024,z1-z0);
 const zs=[z0,-12.38,-10.93,-9.41,z1];
 for(let i=0;i<4;i++){
  const xs=[x0,73.64+(i%2?.28:0),75.24-(i%2?.42:0),76.58+(i%2?.25:0),x1];
  for(let j=0;j<4;j++)box(resin[(i+j*3)%4],(xs[j]+xs[j+1])*.5,.030,(zs[i]+zs[i+1])*.5,xs[j+1]-xs[j]-.017,.018,zs[i+1]-zs[i]-.017);
 }
 // The sill bridges the resin and the exterior slab so no exposed soil interrupts the opening.
 const apron=material('Dalle de seuil antidérapante',0x6d7f85,.92,.16);
 box(apron,(x0+x1)*.5,.024,-7.577,x1-x0,.047,.618);
 box(stainless,(x0+x1)*.5,.044,-7.691,x1-x0,.012,.101);
 // Flush inspection/drain strips sit against the wall, completely clear of the transfer aisle.
 for(const x of [B.x1+.17,B.x2-.17]){
  box(stainless,x,.042,-10.93,.155,.018,4.76);
  for(let i=0;i<(low?21:34);i++)box(joint,x,.052,-13.21+i*(low?.227:.138),.093,.006,.062);
 }
 return finish();
}
