import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
// AEGIS / Atelier nano: physical dispatch bench, using the original phase-sphere models.
import {Assembly,matrix} from './geo.js';
import {createCompanionModel} from './companion-model.js';

import {ROBOT_WORKSHOP_LOCATION,ROBOT_WORKSHOP_FACE,robotKeySide} from './robot-workshop-placement.js';
export {ROBOT_WORKSHOP_LOCATION};
export const ROBOT_WORKSHOP_UNITS=Object.freeze([
 Object.freeze({id:'gab-1',name:'GAB-1',color:0xff65b1,display:'#ff9fd0',side:-1}),
 Object.freeze({id:'car-14',name:'CAR-14',color:0x57baff,display:'#99d9ff',side:1})
]);
const phaseLabels={standby:'EN VEILLE',arriving:'APPROCHE',docked:'EN DIAGNOSTIC',returning:'RETOUR AU SOCLE'};
const clamp=(x,low,high)=>Math.max(low,Math.min(high,x));

export function createHideoutRobotWorkshop(T,{scene,low=false,deferRigs=false,onStatus=()=>{},location=ROBOT_WORKSHOP_LOCATION}){
 const root=new T.Group();root.name='AEGIS / atelier des compagnons';root.userData.robotWorkshopTerminal=true;root.position.copy(location);
 const frame=new Assembly(),materials=[],panelTextures=[],keyMarks=[],units=[],tau=Math.PI*2;
 const std=(color,metalness=.52,roughness=.42)=>{
  const m=new T.MeshStandardMaterial({color,metalness,roughness});materials.push(m);return m;
 };
 const lamp=color=>{const m=new T.MeshBasicMaterial({color,toneMapped:false});materials.push(m);return m;};
 const graphite=std(0x26373e),gasket=std(0x121c22,.22,.73),aluminum=std(0x8c9793,.65,.38),
       yellow=std(0xdeb064,.45,.5),green=lamp(0x64e2a4);
 const box=(m,size,p,rot=[0,0,0],r=.009)=>frame.box(m,size,p,rot,r,false);
 const cyl=(m,r1,r2,h,p,rot=[0,0,0])=>frame.add(new T.CylinderGeometry(r1,r2,h,low?12:20),m,matrix(p,rot),false);
 const tor=(m,r,t,p,span=tau,roll=0)=>frame.add(new T.TorusGeometry(r,t,5,low?14:22,span),m,matrix(p,[-Math.PI/2,0,roll]),false);
 // A bolted instrument rail holds two separate inductive seats and the service socket.
 // It sits completely on the existing bench, leaving the hand tools and aisle untouched.
 box(gasket,[1.70,.037,.27],[0,.02,-.40]);
 box(aluminum,[1.72,.057,.27],[0,.062,-.40]);
 box(graphite,[1.72,.063,.17],[0,.087,-.37]);
 for(const x of [-.79,.79]){
  cyl(graphite,.035,.038,.018,[x,.098,-.31]);
  for(let i=0;i<3;i++)box(yellow,[.029,.006,.057],[x-.03+i*.028,.108,-.375],[0,-.52,0],.003);
 }
 // Recessed display in a sloped cast enclosure, with membrane keys and an inspection handle.
 box(graphite,[.55,.29,.125],[0,.274,-.365],[-.26,0,0],.022);
 box(gasket,[.53,.031,.20],[0,.123,-.34]);
 box(aluminum,[.52,.234,.035],[0,.281,-.298],[-.26,0,0],.015);
 for(let i=0;i<5;i++)box(i===4?green:gasket,[.036,.016,.028],[-.157+i*.079,.164,-.292],[-.26,0,0],.004);
 for(const x of [-.27,.27])frame.limb(aluminum,[x,.178,-.322],[x,.373,-.355],.018,.018,false);
 box(gasket,[.47,.05,.22],[.06,.025,.225]);
 cyl(graphite,.208,.228,.045,[.06,.071,.225]);
 cyl(aluminum,.192,.209,.029,[.06,.108,.225]);
 cyl(gasket,.169,.173,.018,[.06,.129,.225]);
 for(let i=0;i<3;i++)tor(green,.184,.007,[.06,.142,.225],1.34,i*tau/3);
 for(let i=0;i<3;i++){
  const a=i*tau/3;
  box(aluminum,[.052,.025,.04],[.06+Math.cos(a)*.200,.146,.225+Math.sin(a)*.200],[0,-a,0],.005);
 }
 frame.limb(graphite,[.06,.028,.05],[.06,.045,-.30],.018,.018,false);

 // Hero prop: cast mounting flange, service arms, harness and isolated bench pads.
 // The arms stay outside the phase spheres' flight envelope and the central screen's sightline.
 const linkage=(m,a,b,r)=>frame.limb(m,a,b,r,r,false);
 box(graphite,[1.34,.037,.39],[.065,.024,.094],[0,0,0],.014);
 for(const side of [-1,1]){
  const bx=side*.838;
  cyl(gasket,.089,.092,.043,[bx,.121,-.434]);
  cyl(aluminum,.077,.085,.047,[bx,.160,-.434]);
  const shoulder=[bx,.27,-.434],elbow=[bx+side*.051,.454,-.542],tip=[bx-side*.023,.625,-.520];
  linkage(graphite,[bx,.177,-.434],shoulder,.049);
  linkage(aluminum,shoulder,elbow,.039);
  linkage(graphite,elbow,tip,.037);
  linkage(yellow,[elbow[0]-side*.017,elbow[1]-.02,elbow[2]+.025],[tip[0]-side*.014,tip[1]-.035,tip[2]+.024],.010);
  for(const [x,y,z] of [shoulder,elbow,tip]){
   cyl(gasket,.043,.043,.059,[x,y,z+.016],[Math.PI/2,0,0]);
   cyl(aluminum,.026,.026,.024,[x,y,z+.055],[Math.PI/2,0,0]);
  }
  box(aluminum,[.14,.089,.116],[tip[0]-side*.037,tip[1]-.024,tip[2]],[0,0,side*.09],.023);
  cyl(gasket,.032,.034,.034,[tip[0]-side*.067,tip[1]-.029,tip[2]+.025],[Math.PI/2,0,0]);
  cyl(green,.021,.022,.016,[tip[0]-side*.067,tip[1]-.029,tip[2]+.048],[Math.PI/2,0,0]);
  for(let j=0;j<4;j++)box(yellow,[.029,.008,.072],[side*.61+j*.034-.054,.514*.10,.214],[0,.32,0],.003);
  const sx=side*.59;
  box(gasket,[.24,.088,.106],[sx,.10,.011]);
  box(aluminum,[.226,.020,.10],[sx,.145,.013],[0,0,0],.004);
  for(let j=0;j<5;j++)box(graphite,[.026,.018,.009],[sx-.080+j*.039,.109,.070],[0,0,0],.003);
  linkage(gasket,[sx,.094,-.046],[sx,.095,-.309],.016);
 }
 // The new hand controls fasten to the operator edge of the existing bench.
 // The back screen and cradle remain unobstructed; no floor prop is added.
 const keyX=.193,keyZ=ROBOT_WORKSHOP_FACE.dz,keyY=ROBOT_WORKSHOP_FACE.dy;
 box(graphite,[.72,.083,.234],[0,.051,keyZ-.015],[0,0,0],.024);
 box(aluminum,[.705,.028,.218],[0,.092,keyZ-.012],[-.16,0,0],.015);
 box(gasket,[.033,.026,.153],[0,.113,keyZ-.009],[-.16,0,0],.006);
 for(const side of [-1,1]){
  const x=side*keyX;
  box(gasket,[.252,.024,.141],[x,.112,keyZ-.008],[-.16,0,0],.020);
  cyl(graphite,.052,.059,.030,[x,keyY+.012,keyZ+.012],[-.16,0,0]);
  const bezel=lamp(side<0?0xff65b1:0x57baff);tor(bezel,.053,.007,[x,keyY+.022,keyZ+.012]);
  // One lit insert per key; changing its colour does not rebuild the geometry.
  const led=lamp(side<0?0x67304c:0x224a6b);
  cyl(led,.022,.025,.010,[x,keyY+.027,keyZ+.012],[-.16,0,0]);
  keyMarks.push({side,led});
  const route=[[x,.064,keyZ-.11],[x,.035,keyZ-.18],[side*.305,.033,.42],[side*.305,.036,-.23],[side*.247,.065,-.335]];
  for(let j=1;j<route.length;j++)frame.limb(gasket,route[j-1],route[j],.014,.014,false);
  for(const z of [-.24,.39])box(aluminum,[.055,.019,.060],[side*.305,.041,z],[0,0,0],.007);
 }
 function updateKeys(){
  for(const {side,led} of keyMarks){
   const u=units.find(v=>v.side===side);
   if(u)led.color.setHex(u.phase==='returning'?0xffba57:u.phase==='standby'?(side<0?0x67304c:0x224a6b):u.color);
  }
 }
 function controlPoint(id){
  const side=robotKeySide(id),world=root.localToWorld(new T.Vector3(side*keyX,keyY+.029,keyZ+.012));
  return {x:world.x,y:world.y,z:world.z,absoluteAudioY:true};
 }
 function drawDisplay(){
  if(!panelTextures.length)return;
  const {texture,ctx}=panelTextures[0];
  ctx.fillStyle='#061419';ctx.fillRect(0,0,384,146);
  ctx.strokeStyle='#356964';ctx.lineWidth=2;ctx.strokeRect(4,4,376,138);
  ctx.fillStyle='#7ed6b3';ctx.font='bold 14px '+DOTO_CANVAS;ctx.fillText('AEGIS  /  LIAISON COMPAGNONS',17,24);
  ctx.fillStyle='#265857';ctx.fillRect(16,34,350,2);
  for(const [i,u]of units.entries()){
   const y=65+i*47;ctx.fillStyle=u.display;ctx.font='bold 27px '+DOTO_CANVAS;ctx.fillText(u.name,17,y);
   ctx.font='bold 16px '+DOTO_CANVAS;ctx.fillText(phaseLabels[u.phase],152,y);
   for(let j=0;j<9;j++){ctx.fillStyle=j<(u.phase==='docked'?9:u.phase==='standby'?3:6)?u.display:'#233d40';ctx.fillRect(152+j*22,y+8,17,4);}
  }
  texture.needsUpdate=true;
 }
 if(globalThis.document){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=146;
  const ctx=canvas.getContext('2d');
  if(ctx){
   const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
   const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});materials.push(m);panelTextures.push({texture,ctx});
   const screen=new T.Mesh(new T.PlaneGeometry(.475,.184),m);
   screen.rotation.x=-.26;screen.position.set(0,.29,-.275);screen.name='AEGIS / écran de liaison';root.add(screen);
  }
 }
 for(const def of ROBOT_WORKSHOP_UNITS){
  const x=def.side*.60,z=-.41, tint=lamp(def.color);
  cyl(gasket,.162,.183,.068,[x,.128,z]);
  cyl(aluminum,.145,.158,.029,[x,.174,z]);
  for(let i=0;i<3;i++)tor(tint,.137,.007,[x,.195,z],1.44,i*tau/3);
  const pivot=new T.Group();pivot.name=def.name+' / trajectoire';
  root.add(pivot);
  units.push({...def,phase:'standby',travel:0,pivot,model:null});
 }
 frame.build(root);
 for(const item of frame.items)item.geometry.dispose();
 scene.add(root);
 let disposed=false,time=0;
 function ensureModel(u){
  if(u.model)return;
  const unitSphere=new T.Group();
  // Build detached at local identity for the skeleton's bind matrices.
  u.model=createCompanionModel(T,unitSphere,u.side<0);
  u.pivot.add(unitSphere);
 }
 if(!deferRigs)for(const u of units)ensureModel(u);
 const find=id=>units.find(u=>u.id===id);
 const data=({id,name,phase})=>({id,name,phase});
 function status(id){const u=find(id);return id===undefined?units.map(data):u?data(u):null;}
 function setPhase(u,phase){u.phase=phase;updateKeys();drawDisplay();onStatus(data(u));}
 function request(id){
  const u=find(id);if(disposed||!u||units.some(unit=>unit.phase!=='standby'))return false;
  ensureModel(u);u.model.react();setPhase(u,'arriving');return true;
 }
 function recall(id){
  const u=find(id);if(disposed||!u||!['arriving','docked'].includes(u.phase))return false;
  setPhase(u,'returning');return true;
 }
 function place(u){
  const t=u.travel*u.travel*(3-2*u.travel);
  const hover=(u.phase==='standby'?.007:.014)*Math.sin(time*2.7+u.side);
  // Begin by lifting forward, then cross to the terminal. The route clears the display behind it.
  const slide=clamp((t-.20)/.80,0,1),p=slide*slide*(3-2*slide);
  u.pivot.position.set(u.side*.60*(1-p)+.06*p,.377-.053*t+.28*Math.sin(t*Math.PI)+hover,-.41+.635*t);
  u.pivot.rotation.set(.05*Math.sin(time*2+u.side)+.11*(1-t),u.side*.19*(1-t)+.13*Math.sin(time*1.6),.065*Math.sin(t*tau)*u.side);
 }
 for(const u of units)place(u);
 drawDisplay();
 refreshDoto(()=>{if(!disposed)drawDisplay();});
 // Outside first-person range, the display and all gameplay state remain
 // present. Allow wide inspection views to see both full-resolution models.
 function update(dt,{player,wideView=false}={}){
  if(disposed||!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(.10,dt);time+=dt;
  const near=!deferRigs||wideView||!!player&&(player.elevation??0)>-2.6
   &&Math.hypot(player.x-location.x,player.z-location.z)<11;
  for(const u of units){
   if(near)ensureModel(u);
   const active=u.phase!=='standby';
   u.pivot.visible=near||active;
   if(!u.pivot.visible)continue;
   let settled=null;
   if(u.phase==='arriving'){u.travel=clamp(u.travel+dt/1.48,0,1);if(u.travel===1)settled='docked';}
   if(u.phase==='returning'){u.travel=clamp(u.travel-dt/1.32,0,1);if(u.travel===0)settled='standby';}
   place(u);
   if(settled){if(settled==='docked')u.model.react();setPhase(u,settled);}
   u.model.update(dt,{pulse:u.phase==='docked'?.33:u.phase==='standby'?0:.55});
  }
 }
 function dispose(){
  if(disposed)return;disposed=true;root.removeFromParent();
  for(const u of units)u.model?.dispose();
  for(const mesh of frame.meshes)mesh.geometry.dispose();
  for(const child of root.children)if(child.name==='AEGIS / écran de liaison')child.geometry.dispose();
  for(const m of materials)m.dispose();
  for(const {texture}of panelTextures)texture.dispose();
 }
 return{root,update,request,recall,status,controlPoint,hardware:()=>({revision:'atelier-nano-v3',inspectionArms:2,operatorKeys:keyMarks.length,draws:frame.meshes.length}),dispose};
}
