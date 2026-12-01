import {ROOMS,roomAt} from './m02-extension-layout.js';
import {createNatureAudio} from './nature-audio.js';
const source=(room,gain,r,power)=>{const a=ROOMS.find(x=>x.id===room);return {id:room,x:(a.x1+a.x2)/2,z:(a.z1+a.z2)/2,y:a.ceiling-.3,gain,r,power};};
export const M02_VENTS=Object.freeze([source('marche',.048,19,'enclave'),source('dispensaire',.075,14,'enclave'),source('radio',.066,13,'enclave'),source('tour',.076,20,'directoire'),source('coffre',.095,24,'directoire'),source('quai',.065,23,'directoire')]);
export function m02AcousticMix(p,yaw=0,{enclave=false,obstacles=[],trace=null}={}){
 if(!p)return {shelter:0,gain:0,pan:0,id:null};
 const room=roomAt(p.x,p.z),r=ROOMS.find(a=>a.id===room),ear=(p.elevation||0)+1.55;
 const covered=obstacles.some(b=>b.y>ear+.4&&b.y<ear+10&&b.height<1.6&&Math.abs(p.x-b.x)<b.hx&&Math.abs(p.z-b.z)<b.hz);
 const shelter=r?.ceiling>0?.94:covered?.84:0;
 const ranked=M02_VENTS.filter(s=>s.power!=='enclave'||enclave).map(s=>{
 const dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz,s.y-ear),different=room!==s.id;
 const blocked=!!trace&&obstacles.some(o=>{if(o.walkableSurface||o.height<.3)return false;const hit=trace({x:p.x,y:ear,z:p.z},{x:s.x,y:s.y,z:s.z},o);return hit!==null&&hit>.015&&hit<.96;});
 return {id:s.id,gain:s.gain*Math.max(0,1-dist/s.r)**1.65*(blocked?.22:different?.48:1),pan:Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(dx,-dz)-yaw)*.8))};
 }).sort((a,b)=>b.gain-a.gain);
 return {shelter,...(ranked[0]?.gain>.001?ranked[0]:{id:null,gain:0,pan:0})};
}
export function createM02Acoustics(ctx){
 const master=ctx.createGain();master.gain.value=.78;master.connect(ctx.destination);
 const nature=createNatureAudio(ctx,{ventilation:true});let scan=0,last=null;
 return {update(dt,{active,player,yaw,enclave,obstacles,trace}={}){
 if(!active||ctx.state!=='running'){nature.mute();scan=0;return;}
 scan-=Math.max(0,dt||0);if(scan>0)return;scan=.15;
 last=m02AcousticMix(player,yaw,{enclave,obstacles,trace});
 nature.update({destination:master,enabled:true,ventGain:last.gain,ventPan:last.pan,windGain:0,position:player,yaw,shelter:last.shelter});
 },mute(){nature.mute();scan=0;},dispose(){nature.dispose();master.disconnect();},stats(){return {...nature.stats(),nearest:last?.id||null,gain:last?.gain||0};}};
}
