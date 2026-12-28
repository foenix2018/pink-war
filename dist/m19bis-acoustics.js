// Ambient machinery only. Positions follow the authored Blender room plan.
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
import {TURBINES} from './m19bis-basin-plan.js';
import {FAN_SITES} from './m19bis-tunnel-plan.js';
import {DATA_RACKS,DATA_Y,DATA_Z} from './m19bis-data-plan.js';
import {citadelleZoneAt} from './m19bis-room-location.js';
import {ORDRE_ROOM} from './m19bis-ordre-plan.js';
import {HALL_FLOORS} from './m19bis-sentinel-plan.js';
const turbine=TURBINES.map((p,i)=>({id:'m19-turbine-'+i,room:'bassin',kind:'turbine',x:p.x,z:p.z,y:p.y,r:26,gain:.115}));
const fan=FAN_SITES.map((p,i)=>({...p,id:'entrailles-vent-'+i,room:'galeries',kind:'vent',y:4.83,r:16,gain:.14}));
const racks=DATA_RACKS.map(r=>({id:'m19-rack-'+r.id,room:'cathedrale',kind:'server',x:r.x,z:r.z-Math.sign(r.z-DATA_Z)*1.6,y:DATA_Y+1.6,r:18,gain:.043}));
// Same coordinates as the existing moving arms, m19-citadelle-decor MOB.forge/usine.
const forge=[-204.4,-213.35,-222.3,-231.25].map((z,i)=>({id:'m19-forge-arm-'+i,room:'forge',kind:'machine',x:27.6686,z:z+.7101,y:-5.5807,r:24,gain:.075}));
const factory=[[151.4,-353.1801],[160.7,-336.5699],[177.4,-336.4099],[173.2,-352.9801]].map(([x,z],i)=>({id:'m19-welder-'+i,room:'usine',kind:'machine',x,z,y:49.9183,r:20,gain:.065}));
export const SOURCES=Object.freeze([...forge,...turbine,...fan,...racks,...factory]);
export const locate=(x,z)=>z>=-186.75&&x<37.4?'outside':citadelleZoneAt(x,z);
const ROOM_PROFILE=Object.freeze({forge:'hall',bassin:'hall',galeries:'corridor',ascension:'hall',cathedrale:'hall',usine:'hall',seuil:'outdoor',hall:'hall',ordre:'hall'});
export function n19ReflectionRoom(eye){
 const room=locate(eye.x,eye.z);
 if(room==='ordre'&&eye.x<ORDRE_ROOM.threshold)return 'corridor';
 if(room==='hall'){
  const vestibules=[HALL_FLOORS[0],HALL_FLOORS.at(-1)];
  if(vestibules.some(f=>Math.abs(eye.x-f.x)<=f.hx&&Math.abs(eye.z-f.z)<=f.hz))return 'corridor';
 }
 return ROOM_PROFILE[room]??null;
}
export function mix(p,yaw,options){
 const room=p&&locate(p.x,p.z);
 // Restrict to actual nearby room (no sound from distant shafts before entering).
 const available=SOURCES.filter(s=>s.room===room);
 return zoneMix(p,yaw,options,available,locate,id=>id!=='outside'&&id!=='seuil');
}
export const FILES=Object.freeze({vent:'./audio/cc0-machinery/air-vent.mp3',turbine:'./assets/m07/hf/turbine-kaplan.mp3',machine:'./assets/m06/hf/machine-iccleste.mp3',server:'./assets/m10/hf/server-rack-loop.mp3'});
export const createN19Acoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:FILES});
