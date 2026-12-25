import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
// AEGIS / Atelier nano: physical dispatch bench, using the original phase-sphere models.
import {Assembly,matrix} from './geo.js';
import {createRefugeSphereDispatch} from './refuge-sphere-dispatch.js?v=hall-2';

export const ROBOT_WORKSHOP_LOCATION=Object.freeze({x:8.93,y:.95,z:-1.24});
export const ROBOT_WORKSHOP_UNITS=Object.freeze([
 Object.freeze({id:'gab-1',name:'GAB-1',color:0xff65b1,display:'#ff9fd0',side:-1}),
 Object.freeze({id:'car-14',name:'CAR-14',color:0x57baff,display:'#99d9ff',side:1})
]);
const phaseLabels={standby:'DANS LE HALL',arriving:'APPROCHE',docked:'EN DIAGNOSTIC',returning:'RETOUR AU SOCLE'};
const clamp=(x,low,high)=>Math.max(low,Math.min(high,x));

export function createHideoutRobotWorkshop(T,{scene,low=false,deferRigs=false,idleDistance=11,onStatus=()=>{},location=ROBOT_WORKSHOP_LOCATION,layout,doorStates,doorBodies,openDoor}){
 const root=new T.Group();root.name='AEGIS / atelier des compagnons';root.position.copy(location);
 const frame=new Assembly(),materials=[],panelTextures=[],units=[],tau=Math.PI*2;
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
  units.push({...def,phase:'standby'});
 }
 frame.build(root);
 for(const item of frame.items)item.geometry.dispose();
 scene.add(root);
 let disposed=false;
 const find=id=>units.find(u=>u.id===id);
 const data=({id,name,phase})=>({id,name,phase});
 function status(id){const u=find(id);return id===undefined?units.map(data):u?data(u):null;}
 const dispatch=layout?createRefugeSphereDispatch({layout,doorStates,doorBodies,openDoor,onStatus:(id,phase)=>{
  const u=find(id==='gaby'?'gab-1':'car-14');if(!u)return;u.phase=phase;drawDisplay();onStatus(data(u));
 }}):null;
 function request(id){return !disposed&&!!dispatch?.request(id);}
 function recall(id){return !disposed&&!!dispatch?.recall(id);}
 function recallAll(){return disposed?0:dispatch?.recallAll()??0;}
 drawDisplay();refreshDoto(()=>{if(!disposed)drawDisplay();});
 function update(dt,options={}){if(!disposed)dispatch?.update(dt,options);}
 function dispose(){
  if(disposed)return;disposed=true;root.removeFromParent();
  for(const mesh of frame.meshes)mesh.geometry.dispose();
  for(const child of root.children)if(child.name==='AEGIS / écran de liaison')child.geometry.dispose();
  for(const m of materials)m.dispose();
  for(const {texture}of panelTextures)texture.dispose();
 }
 return{root,update,request,recall,recallAll,status,spheres:()=>dispatch?.snapshot()??{},hardware:()=>({revision:'atelier-nano-v2',inspectionArms:2,draws:frame.meshes.length}),dispose};
}
