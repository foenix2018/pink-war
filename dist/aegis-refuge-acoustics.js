import {FORUM_BRIDGE_DECKS,forumStairAt,forumStairHeight} from './aegis-forum-bridge.js';
import {UPPER_GALLERY_ROOMS,UPPER_GALLERY_FLIGHTS,upperStairContains,upperStairHeight} from './aegis-upper-gallery-layout.js?v=refuge-dortoir-lylu-1';
import {RESISTANCE_ROOMS} from './aegis-resistance-layout.js';
import {APARTMENT_V3_ROOMS,APARTMENT_V3_FLOORS} from './aegis-apartment-v3.js?v=carrelage-1';
import {apartmentFloorType,refugeFloorType} from './aegis-refuge-floors.js?v=refuge-versant-v1-rd3';
import {REFUGE_ROOMS,REFUGE_HEIGHTS,REFUGE_STAIRS,REFUGE_DOORS,stairAt} from './aegis-refuge-layout.js?v=refuge-salle-repos-1-rd3';
import {solDuRefuge} from './refuge-sols.js?v=pas-1';
import {createRecordedZoneAudio} from './recorded-zone-audio.js';
import {createBedroomDoorAudio} from './aegis-bedroom-door-audio.js';
import {rdPoint,rdLabPoint,RD_ORIGIN} from './aegis-rd-layout.js?v=rd6-grand-hall';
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
const domesticV3=[...APARTMENT_V3_FLOORS.filter(f=>f.id.endsWith('-bain')).map(f=>({id:f.id,y:upper,bounds:[f.x1,f.z1,f.x2,f.z2]})),...APARTMENT_V3_ROOMS,
 {id:'archives',y:upper,bounds:[-4.55,-11.5,4.55,-5]},
 {id:'recharge',y:upper,bounds:[-4.55,3.2,4.55,11.45]}
];
const domestic=[
 {id:'dortoir',y:upper,bounds:[-10.75,-11.5,-4.55,-5]},
 {id:'bain',y:upper,bounds:[4.55,-11.5,10.75,-5]},
 {id:'salon',y:upper,bounds:[-2.95,-5,2.95,3.2]},
 {id:'archives',y:upper,bounds:[-4.55,-11.5,4.55,-5]},
 {id:'armurerie',y:upper,bounds:[-10.75,-5,-4.55,3.2]},
 {id:'tenues',y:upper,bounds:[-10.75,3.2,-4.55,11.45]},
 {id:'atelier',y:upper,bounds:[4.55,-5,10.75,3.2]},
 {id:'gym',y:upper,bounds:[4.55,3.2,10.75,11.45]},
 {id:'recharge',y:upper,bounds:[-4.55,3.2,4.55,11.45]}
];
const wings=[
 {id:'aegis-command',y:upper,bounds:[-26.8,-11.35,-11.15,-2.25]},
 {id:'aegis-intel',y:upper,bounds:[-26.8,2.25,-11.15,11.35]},
 {id:'aegis-medical',y:upper,bounds:[11.15,-11.35,26.8,-2.25]},
 {id:'aegis-engineering',y:upper,bounds:[11.15,2.25,26.8,11.35]}
];
export function refugeRoom(p,{apartmentV3=false}={}){
 if(!p)return 'circulation';
 const y=p.elevation??0;
 if(UPPER_GALLERY_FLIGHTS.some(s=>upperStairContains(s,p.x,p.z)&&Math.abs(y-upperStairHeight(s,p.x))<.35))return 'stairs';
 if(forumStairAt(p.x,p.z)&&Math.abs(y-forumStairHeight(p.z))<.35)return 'stairs';
 const insideBar=UPPER_GALLERY_ROOMS.find(q=>q.id==='forum-bar');
 if(Math.abs(y-insideBar.y)<.45&&p.x>=insideBar.bounds[0]&&p.x<=insideBar.bounds[2]&&p.z>=insideBar.bounds[1]&&p.z<=insideBar.bounds[3])return insideBar.id;
 if(Math.abs(y)<.35&&FORUM_BRIDGE_DECKS.some(d=>p.x>=d.x1&&p.x<=d.x2&&p.z>=d.z1&&p.z<=d.z2))return 'forum-bridge';
 const flight=stairAt(p.x,p.z);if(flight&&Math.abs(y-(flight.high+(flight.low-flight.high)*(p.z-flight.z0)/(flight.z1-flight.z0)))<.35)return 'stairs';
 if(Math.abs(y)<.45&&p.z>=12.12&&p.z<=16.75&&Math.abs(p.x)<26.75)return 'district-street';
 const room=[...UPPER_GALLERY_ROOMS,...REFUGE_ROOMS,...wings,...(apartmentV3?domesticV3:domestic)].find(q=>Math.abs(q.y-y)<.65&&p.x>=q.bounds[0]&&p.x<=q.bounds[2]&&p.z>=q.bounds[1]&&p.z<=q.bounds[3]);
 return room?.id||(Math.abs(y)<.65&&p.z<11.4?'apartment':'circulation');
}
export function refugeSurface(p,{apartmentV3=false}={}){
 const room=refugeRoom(p,{apartmentV3}),z=p.z+(apartmentV3?2.5:0);
 // Le refuge affiché (plan V3) suit ses vrais sols ; la suite ne sert plus qu'à l'ancien plan.
 if(apartmentV3){const sol=solDuRefuge(p,room);if(sol)return sol;}
 if(room==='salon'&&Math.abs(p.x)<2.7&&z>=-.95&&z<=2.95)return 'carpet';
 const floor=apartmentFloorType(room)??refugeFloorType(room);if(floor)return floor;
 return UPPER_GALLERY_ROOMS.some(r=>r.id===room)||room==='forum-bridge'||room==='stairs'||room==='circulation'||room==='district-street'||['arsenal','equipement','logistique','depart','stand-access','aegis-intel','aegis-engineering'].includes(room)?'metal':'concrete';
}
export function mixRefuge(p,yaw=0,{obstacles=[],trace=null,apartmentV3=false}={}){
 if(!p)return {shelter:1,sources:[]};
 const room=refugeRoom(p,{apartmentV3}),floor=p.elevation??0,ear=floor+1.55;
 const sources=REFUGE_VENTS.map(s=>{
  const dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz,s.y-ear),different=room!==s.room,crossFloor=Math.abs(s.deck-floor)>1.2;
  if(dist>=s.r||crossFloor)return {...s,level:0};
  const blocked=!!trace&&obstacles.some(o=>{if(o.noCollision||o.walkableSurface||o.height<.3)return false;const hit=trace({x:p.x,y:ear,z:p.z},{x:s.x,y:s.y,z:s.z},o);return hit!==null&&hit>.02&&hit<.94;});
  return {...s,level:s.gain*Math.pow(Math.max(0,1-dist/s.r),1.6)*(blocked?.19:different?.42:1),pan:Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(dx,-dz)+yaw)*.8)),filter:blocked?650:different?1400:6800};
 }).filter(s=>s.level>.001).sort((a,b)=>b.level-a.level).slice(0,2);
 return {shelter:room==='district-street'?.62:room==='cour'?.70:.97,sources};
}
// The existing CC0 generator and motor clips remain recordings, not synthetic
// stand-ins. Generator locations match the machines in the engineering wing.
const treatment=RESISTANCE_ROOMS.find(r=>r.id==='resistance-maintenance');
const [,pumpX,pumpZ]=treatment.props.find(([kind])=>kind==='water');
export const REFUGE_MACHINES=Object.freeze([
 ...[5.1,8].map((z,i)=>({id:'engineering-generator-'+i,kind:'generator',x:25.4,y:1.0,z,deck:upper,room:'aegis-engineering',r:10,gain:.047})),
 {id:'resistance-water-pump',kind:'vent',x:pumpX,y:social+1.95,z:pumpZ,deck:social,room:treatment.id,r:7,gain:.047},
 // Actual rack, electrical cabinet and nano-tank equipment in the second cavern.
 // Reuse the existing licensed recordings, bounded to this deck and room.
 {id:'rd-server-hum',kind:'vent',...rdPoint(-7.3,32.3,1.45),deck:RD_ORIGIN.y,room:'rd-grotte',r:9,gain:.055},
 {id:'rd-electric-distribution',kind:'generator',...rdPoint(-11.6,33.92,1.35),deck:RD_ORIGIN.y,room:'rd-grotte',r:9,gain:.046},
 {id:'rd-nano-circulation',kind:'vent',...rdLabPoint(-5.7,39.4,1.2),deck:RD_ORIGIN.y,room:'rd-labo',r:7,gain:.04}
]);
export const REFUGE_STREET_WIND=Object.freeze([-15,0,15].map((x,i)=>({id:'passerelles-wind-'+i,kind:'wind',x,z:16.5,y:2.2,deck:upper,room:'district-street',r:15,gain:.047})));
export function mixRefugeActivity(p,yaw=0,{obstacles=[],trace=null,doors=[],apartmentV3=false}={}){
 const base=mixRefuge(p,yaw,{obstacles,trace,apartmentV3});if(!p)return base;
 const floor=p.elevation??0,ear=floor+1.55,room=refugeRoom(p,{apartmentV3});
 const sources=[...REFUGE_MACHINES,...(room==='district-street'?REFUGE_STREET_WIND:[]),...doors.filter(d=>d.moving).map(d=>({id:'motor-'+d.id,kind:'servo',x:d.x,z:d.z,y:(d.y||0)+2.5,deck:d.y||0,room:refugeRoom({x:d.x,z:d.z,elevation:d.y||0},{apartmentV3}),r:8,gain:.085}))];
 const activity=sources.map(s=>{
  if(Math.abs(floor-s.deck)>1.2)return {...s,level:0};
  const dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz,s.y-ear),different=room!==s.room;
  const blocked=!!trace&&obstacles.some(o=>{if(o.noCollision||o.walkableSurface||o.height<.3||o.kind==='refuge-staff')return false;const hit=trace({x:p.x,y:ear,z:p.z},{x:s.x,y:s.y,z:s.z},o);return hit!==null&&hit>.025&&hit<.86;});
  return {...s,level:s.gain*Math.max(0,1-dist/s.r)**1.5*(blocked?.22:different?.48:1),pan:Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(dx,-dz)+yaw)*.8)),filter:blocked?650:different?1700:6400};
 }).filter(s=>s.level>.001).sort((a,b)=>b.level-a.level).slice(0,1);
 return {...base,sources:[...base.sources,...activity]};
}
export function createRefugeAcoustics(ctx,{destination=ctx.destination,doors=[],apartmentV3=false}={}){
 const previous=new Map(),sounded=new Set(),doorSounds=createBedroomDoorAudio(ctx,destination),doorById=new Map(doors.map(d=>[d.id,d]));
 const audio=createRecordedZoneAudio(ctx,{destination,mix:mixRefugeActivity,sourceCount:REFUGE_VENTS.length+REFUGE_MACHINES.length+REFUGE_STREET_WIND.length+doors.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3',generator:'./audio/cc0-machinery/generator.ogg',servo:'./audio/cc0-machinery/loop-servo.ogg',wind:'./audio/cc0-nature/amb_wind.ogg'}});
 function update(dt,options={}){
  const moving=[];
  for(const state of options.doors||[]){
   const d=doorById.get(state.id),old=previous.get(state.id);previous.set(state.id,state.open);
   if(!d||old===undefined)continue;
   const travel=state.open-old;
   if(d.bedroom){
    if(travel<-.0001||state.open<.001)sounded.delete(d.id);
    // One audible slide per actual opening, including reversals. If a
    // browser gesture has not unlocked audio yet, retry only while moving.
    if(travel>.0001&&options.active&&!sounded.has(d.id)&&doorSounds.play(d,options))sounded.add(d.id);
   }else if(Math.abs(travel)>.0001)moving.push({...d,moving:true});
  }
  if(!options.active)doorSounds.silence();
  audio.update(dt,{...options,doors:moving,apartmentV3});
 }
 return {...audio,update,stats:()=>({...audio.stats(),bedroomDoors:doorSounds.stats()}),
  mute(){audio.mute();doorSounds.silence();},dispose(){doorSounds.dispose();audio.dispose();}};
}
