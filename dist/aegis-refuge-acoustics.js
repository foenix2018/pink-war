import {REFUGE_ROOMS,REFUGE_HEIGHTS,REFUGE_STAIRS,stairAt} from './aegis-refuge-layout.js';
import {createRecordedZoneAudio} from './recorded-zone-audio.js';
const [upper,social,service]=REFUGE_HEIGHTS;
// The same coordinates drive the physical ventilation units and the recorded audio.
export const REFUGE_VENTS=Object.freeze([
 ['library','bibliotheque',18.6,upper,23.6,.035,8],
 ['briefing','briefing',-18.5,social,15.7,.045,12],
 ['canteen','canteen',18.2,social,17.0,.080,10],
 ['lounge','lounge',-18.5,social,35.8,.025,7],
 ['range','stand-access',-20,service,29.0,.055,9],
 ['armory','arsenal',-7.45,service,21.4,.045,9],
 ['outfits','equipement',4.15,service,21.4,.035,8],
 ['storage','logistique',14.85,service,21.4,.050,9],
 ['departure','depart',23.55,service,31.9,.045,8]
].map(([id,room,x,deck,z,gain,r])=>Object.freeze({id,room,x,z,deck,y:deck+3.35,gain,r,kind:'vent'})));
export function refugeRoom(p){
 const y=p?.elevation??0;
 const room=REFUGE_ROOMS.find(q=>Math.abs(q.y-y)<.65&&p.x>=q.bounds[0]&&p.x<=q.bounds[2]&&p.z>=q.bounds[1]&&p.z<=q.bounds[3]);
 return room?.id||(stairAt(p.x,p.z)?'stairs':Math.abs(y)<.65&&p.z<11.4?'apartment':'circulation');
}
export function refugeSurface(p){
 const room=refugeRoom(p);
 return room==='stairs'||room==='circulation'||['arsenal','equipement','logistique','depart','stand-access'].includes(room)?'metal':'concrete';
}
export function mixRefuge(p,yaw=0,{obstacles=[],trace=null}={}){
 if(!p)return {shelter:1,sources:[]};
 const room=refugeRoom(p),floor=p.elevation??0,ear=floor+1.55;
 const sources=REFUGE_VENTS.map(s=>{
  const dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz,s.y-ear),different=room!==s.room,crossFloor=Math.abs(s.deck-floor)>1.2;
  if(dist>=s.r||crossFloor)return {...s,level:0};
  const blocked=!!trace&&obstacles.some(o=>{if(o.noCollision||o.walkableSurface||o.height<.3)return false;const hit=trace({x:p.x,y:ear,z:p.z},{x:s.x,y:s.y,z:s.z},o);return hit!==null&&hit>.02&&hit<.94;});
  return {...s,level:s.gain*Math.pow(Math.max(0,1-dist/s.r),1.6)*(blocked?.19:different?.42:1),pan:Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(dx,-dz)-yaw)*.8)),filter:blocked?650:different?1400:6800};
 }).filter(s=>s.level>.001).sort((a,b)=>b.level-a.level).slice(0,2);
 return {shelter:room==='cour'?.70:.97,sources};
}
export const createRefugeAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix:mixRefuge,sourceCount:REFUGE_VENTS.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3'}});
