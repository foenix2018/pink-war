// N-07 presentation on the two native Rocketbox / Mixamo-retargeted actors.
// The existing HumanActor applies these channels after its mixer, then restores
// exact bone quaternions on the next frame. No duplicate skeleton or mixer.
import {RD_ORIGIN,rdLocal} from './aegis-rd-layout.js';
import {RD_WORK_EXCHANGES,RD_WORK_POSTS,rdJawForCue} from './aegis-rd-staff-performance.js?v=1';
const IDS=['rd-research-nano','rd-research-armor'];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const pulse=(u,a,b,c,d)=>ease(a,b,u)*(1-ease(c,d,u));
const channels=['torso','torsoRoll','headPitch','headRoll','upperL','foreL','upperR','foreR','jaw','clavicleL','clavicleR','thighL','thighR','calfL','calfR','ankleL','ankleR','digitL','digitR','contactL','contactR'];
// Actual GLB mesh NANO_ServiceConsole: shell ledge x=21.90..22.10,
// h=1.021..1.121; two separate spans around z42.0 and z50.8.
// The upright display starts at x=22.025, h=1.125..1.335, so the wrist
// remains OUTSIDE the shelf and the fingers approach only its front lip.
export const NANO_CONSOLE_SURFACES=Object.freeze(IDS.map((id,i)=>Object.freeze({
 id,x:21.90,y:1.121,z:i?50.8:42,span:i?[50.425,51.175]:[41.625,42.375],screenX:22.025,screenY:1.266
})));
function setPoint(out,x,z,y){out.x=RD_ORIGIN.x+z;out.z=RD_ORIGIN.z-x;out.y=RD_ORIGIN.y+y;out.elevation=out.y;return out;}
function newCache(){return {activity:{...Object.fromEntries(channels.map(k=>[k,0])),standingContact:false,nanoContact:false,nanoGaze:false,tableL:{x:0,y:0,z:0},tableR:{x:0,y:0,z:0}},look:{x:0,y:0,z:0},speech:null};}
function settledExchange(person,process){
 const peers=process?.occupants??[];
 const other=peers.find(p=>p.id!==person.id&&IDS.includes(p.id)&&p.nanoDuty==='exchange'&&p.role==='staff-'+p.id&&Math.hypot(p.vx??0,p.vz??0)<.025);
 return !!other&&Math.hypot(person.x-other.x,person.z-other.z)<4.0;
}
function dialogue(person,t,player,reduced,process,peerReady){
 if(reduced||!peerReady||person.nanoDuty!=='exchange'||!settledExchange(person,process))return null;
 const stamp=process?.routine?.settledAt??person.nanoExchange?.start;
 if(stamp==null)return null;
 const since=Number(stamp);
 if(!Number.isFinite(since)||since>t)return null;
 const u=t-since,turn=Math.max(0,Number(process?.routine?.cycle??person.nanoExchange?.session)||0);
 const lines=RD_WORK_EXCHANGES[turn%RD_WORK_EXCHANGES.length],line=lines.find(q=>q.start<=u&&u<q.end);
 if(!line)return null;
 // Each line remains spatially attached to the actual talking resident.
 const speaker=line.who===person.id?person:process.occupants.find(p=>p.id===line.who);
 if(!speaker||player&&Math.hypot(player.x-speaker.x,player.z-speaker.z)>8.5)return null;
 return {...line,key:'n07-'+since+'|'+line.who,label:RD_WORK_POSTS[line.who].label,elapsed:u-line.start,duration:line.end-line.start,remaining:line.end-u};
}
/** A reusable cue provider; create one per refuge instance if possible. It
 * caches surface/hand/look target objects, leaves locomotion untouched, and
 * never requests contact when off post/moving/reduced or absent. */
export function createNanoWorkAnimator(){
 const cache=IDS.map(()=>newCache());
 function cue(person,t,player,reduced=false,process=null,peerReady=true){
  const i=IDS.indexOf(person?.id);if(i<0||person.role!=='staff-'+person.id||Math.hypot(person.vx??0,person.vz??0)>.035)return null;
  const local=rdLocal(person.x,person.z);if(local.x<18.15||local.x>31.4||local.z<34.9||local.z>58.1)return null;
  const target=NANO_CONSOLE_SURFACES[i],out=cache[i],a=out.activity;
  for(const k of channels)a[k]=0;a.standingContact=false;a.nanoContact=false;a.nanoGaze=false;out.speech=null;
  const duty=person.nanoDuty??'console',tt=Math.max(0,Number.isFinite(t)?t:0),u=((tt+i*5.7)%14.4),wave=reduced?0:Math.sin(tt*.75+i),speech=dialogue(person,tt,player,reduced,process,peerReady);
  const talk=speech?.who===person.id,listen=!!speech&&!talk;
  a.torso=-.035; a.headRoll=.014*wave; a.torsoRoll=.015*wave;
  // Weight transfers vary with the two operators, but no foot or root moves.
  a.thighL=.007*wave;a.thighR=-.007*wave;a.calfL=-.010*wave;a.calfR=.010*wave;
  if(person.nanoLook){Object.assign(out.look,person.nanoLook);}
  else setPoint(out.look,target.screenX,target.z,target.screenY);
  if(duty==='console'&&Math.abs(local.x-21.38)<.17&&Math.abs(local.z-target.z)<.18){
   const monitoring=process?.active&&((i===0&&process.mode==='recycle')||(i===1&&process.mode==='print'));
   const typing=reduced?0:pulse(u,.25,1.3,5.25,6.35)*(monitoring?1:.76),check=reduced?0:pulse(u,6.5,7.25,10.5,12.0);
   const tapR=typing*Math.pow(Math.max(0,Math.sin(tt*10.0+i)),6),tapL=typing*Math.pow(Math.max(0,Math.sin(tt*8.15+i+1.6)),7);
   a.torso=-.07-.065*typing;a.headPitch=-.045-.05*typing+.025*check;
   a.upperL=.05+.035*typing;a.foreL=.10+.055*typing;
   a.upperR=.045+.045*typing;a.foreR=.11+.06*typing;
   a.clavicleL=.010*typing;a.clavicleR=.012*typing;
   // Rest both wrists close to the control ledge. During reading, free the
   // dominant hand; only taps of millimetric amplitude approach the surface.
   a.standingContact=true;a.nanoContact=true;a.nanoGaze=true;a.contactL=reduced?.88:.90+.10*typing;a.contactR=reduced?.86:.88+.12*typing-.64*check;
   a.digitR=.58*tapR;a.digitL=.45*tapL;
   setPoint(a.tableL,21.80,target.z-.155+.018*typing*Math.sin(tt*2.7),1.211+.009*tapL);
   setPoint(a.tableR,21.80,target.z+.155+.023*typing*Math.sin(tt*3.1+i),1.211+.010*tapR);
   setPoint(out.look,target.screenX,target.z+.12*check*Math.sin(tt*.8),target.screenY-.08*typing);
  }else if(duty==='reject-inspection'||duty==='substrate-inspection'){
   a.nanoGaze=true;
   const inspect=reduced?0:pulse(u,0,1.2,6.0,7.4),small=reduced?0:pulse(u,8.0,8.8,11.3,12.4);
   a.torso=-.045-.12*inspect;a.headPitch=-.06-.10*inspect;a.torsoRoll=.045*small*(i?1:-1);
   // Inspection from a safe standing position: checking readouts/contents,
   // one small illustrative hand gesture, never claiming invisible contact.
   a.upperR=.08+.21*small;a.foreR=.14+.26*small;a.clavicleR=.015*small;
   a.upperL=.07+.04*inspect;a.foreL=.12+.08*inspect;a.headRoll=.035*small;
  }else if(duty==='exchange'){
   a.nanoGaze=true;
   const peer=process?.occupants?.find(q=>q.id!==person.id&&IDS.includes(q.id)&&q.nanoDuty==='exchange'&&q.role==='staff-'+q.id);
   if(peer){out.look.x=peer.x;out.look.y=peer.y+1.62;out.look.z=peer.z;}else out.look.y=person.y+1.62;
   const nod=listen?Math.pow(Math.max(0,Math.sin(speech.elapsed*2.8)),5):0;
   const beat=talk?Math.sin(speech.elapsed*3.0)*.5+.5:0;
   a.torso=-.015;a.headPitch=-.07*nod;a.headRoll=.024*wave;
   a.upperR=talk?.18+.10*beat:.05;a.foreR=talk?.30+.10*beat:.10;a.clavicleR=.018*beat;
   a.upperL=talk?.07+.035*beat:.04;a.foreL=talk?.12+.06*beat:.08;
   a.jaw=talk?rdJawForCue(speech):0;out.speech=talk?speech:null;
  }else { a.upperL=.045;a.foreL=.08;a.upperR=.045;a.foreR=.08; }
  // Existing reduced-motion option keeps a stable stance and no visual talk.
  if(reduced){a.thighL=a.thighR=a.calfL=a.calfR=a.headRoll=a.torsoRoll=0;}
  return out;
 }
 return {cue};
}
const singleton=createNanoWorkAnimator();
export const nanoWorkCue=(...args)=>singleton.cue(...args);
