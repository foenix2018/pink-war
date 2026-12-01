import {REFUGE_ROOMS,REFUGE_HEIGHTS,REFUGE_STAIRS,stairAt} from './aegis-refuge-layout.js';
import {createRecordedZoneAudio} from './recorded-zone-audio.js';
const [upper,social,service]=REFUGE_HEIGHTS;
// The same coordinates drive the physical ventilation units and the recorded audio.
export const REFUGE_VENTS=Object.freeze([
 // id, room, x, floor, mount face z, source gain, range
 ['library','bibliotheque',12.6,upper,17,.035,8],
 ['briefing','briefing',-18.5,social,13,.045,12],
 ['canteen','canteen',18.2,social,16.3,.080,10],
 ['lounge','lounge',-23.0,social,28.5,.025,7],
 ['range','stand-access',-23.1,service,32.8,.055,9],
 ['armory','arsenal',-7.45,service,20.8,.045,9],
 ['outfits','equipement',4.15,service,20.8,.035,8],
 ['storage','logistique',14.85,service,20.8,.050,9],
 ['departure','depart',25.5,service,20.8,.045,8],
 ['command','aegis-command',-19,upper,-11.55,.032,9],
 ['intel','aegis-intel',-24,upper,2.25,.052,10],
 ['medical','aegis-medical',19,upper,-11.55,.035,9],
 ['engineering','aegis-engineering',24,upper,2.25,.055,10]
].map(([id,room,x,deck,wallZ,gain,r])=>Object.freeze({id,room,x,z:wallZ+.48,wallZ:wallZ+.15,deck,y:deck+3.35,gain,r,kind:'vent'})));
const wings=[
 {id:'aegis-command',y:upper,bounds:[-26.8,-11.35,-11.15,-2.25]},
 {id:'aegis-intel',y:upper,bounds:[-26.8,2.25,-11.15,11.35]},
 {id:'aegis-medical',y:upper,bounds:[11.15,-11.35,26.8,-2.25]},
 {id:'aegis-engineering',y:upper,bounds:[11.15,2.25,26.8,11.35]}
];
export function refugeRoom(p){
 if(!p)return 'circulation';
 const y=p.elevation??0;
 const flight=stairAt(p.x,p.z);if(flight&&Math.abs(y-(flight.high+(flight.low-flight.high)*(p.z-flight.z0)/(flight.z1-flight.z0)))<.35)return 'stairs';
 const room=[...REFUGE_ROOMS,...wings].find(q=>Math.abs(q.y-y)<.65&&p.x>=q.bounds[0]&&p.x<=q.bounds[2]&&p.z>=q.bounds[1]&&p.z<=q.bounds[3]);
 return room?.id||(Math.abs(y)<.65&&p.z<11.4?'apartment':'circulation');
}
export function refugeSurface(p){
 const room=refugeRoom(p);
 return room==='stairs'||room==='circulation'||['arsenal','equipement','logistique','depart','stand-access','aegis-intel','aegis-engineering'].includes(room)?'metal':'concrete';
}
export function mixRefuge(p,yaw=0,{obstacles=[],trace=null}={}){
 if(!p)return {shelter:1,sources:[]};
 const room=refugeRoom(p),floor=p.elevation??0,ear=floor+1.55;
 const sources=REFUGE_VENTS.map(s=>{
  const dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz,s.y-ear),different=room!==s.room,crossFloor=Math.abs(s.deck-floor)>1.2;
  if(dist>=s.r||crossFloor)return {...s,level:0};
  const blocked=!!trace&&obstacles.some(o=>{if(o.noCollision||o.walkableSurface||o.height<.3)return false;const hit=trace({x:p.x,y:ear,z:p.z},{x:s.x,y:s.y,z:s.z},o);return hit!==null&&hit>.02&&hit<.94;});
  return {...s,level:s.gain*Math.pow(Math.max(0,1-dist/s.r),1.6)*(blocked?.19:different?.42:1),pan:Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(dx,-dz)+yaw)*.8)),filter:blocked?650:different?1400:6800};
 }).filter(s=>s.level>.001).sort((a,b)=>b.level-a.level).slice(0,2);
 return {shelter:room==='cour'?.70:.97,sources};
}
export const createRefugeAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix:mixRefuge,sourceCount:REFUGE_VENTS.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3'}});
