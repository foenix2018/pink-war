import { SENTINEL_HALL } from './m19bis-sentinel-plan.js';
import { ORDRE_FILM_DURATION,ordreFilmEncounter } from './m19-ordre-cinematic.js';
import { ORDRE_DISPLAY_RISE, ORDRE_DISPLAY_SCALE } from './m19-ordre-chamber.js';

const {y,z}=SENTINEL_HALL;
export const ORDRE_ROOM=Object.freeze({
 y,z,start:353.17,threshold:359.95,end:399.8,
 entrance:{x:356.4,z,radius:2.1},
 relay:{x:373.80,z:z+2.68,radius:2.05},
 journal:{x:389.45,z:z-3.1,radius:2.10},
 checkpoint:{x:388.05,z:z-2.0},
 projection:{x:396.90,y:y+ORDRE_DISPLAY_RISE,z,yaw:-Math.PI/2,scale:ORDRE_DISPLAY_SCALE}
});
export const ORDRE_FLOORS=Object.freeze([
 {id:'passage-à-ordre',x:356.56,z,hx:3.39,hz:4.15},
 {id:'salle-d-ordre',x:379.82,z,hx:19.97,hz:14.40},
]);
export const ORDRE_RIBS=[361.2,367.75,374.58,381.42,388.26,395];
const solid=(id,x,z,hx,hz,y,height)=>({id,x,z,hx,hz,y,height,kind:'salle d’ORDRE',surface:'metal'});
export const ORDRE_STATIC=[
 ...ORDRE_FLOORS.map(p=>({...solid(p.id,p.x,p.z,p.hx,p.hz,y-.55,.55),groundSurface:true,walkableSurface:true})),
 ...[-1,1].flatMap(s=>[
  solid('sas-ordre-'+s,356.55,z+s*4.22,3.54,.34,y,7.28),
  solid('retour-ordre-'+s,359.82,z+s*9.39,.60,5.30,y,21.8),
  solid('nef-ordre-'+s,379.94,z+s*14.37,20.12,.58,y,22.0),
  ...ORDRE_RIBS.map((x,i)=>solid('pile-'+i+'-'+s,x,z+s*12.69,.75,.98,y,6.65)),
 ]),
 solid('fond-ordre',399.48,z,.58,14.54,y,22.0),
 solid('plateforme-projecteur',396.66,z,2.38,4.16,y,1.10),
 solid('relais-ordre',ORDRE_ROOM.relay.x,ORDRE_ROOM.relay.z,.62,.49,y,1.27),
 solid('registre-ordre',ORDRE_ROOM.journal.x,ORDRE_ROOM.journal.z,.58,.49,y,1.34)
];
export function ordreWalk(x,zz){
 for(const f of ORDRE_FLOORS)if(Math.abs(x-f.x)<=f.hx&&Math.abs(zz-f.z)<=f.hz)return {id:f.id,height:y,surface:'metal'};
 return null;
}
export function ordreNear(player,site){
 return Math.abs(player.elevation-y)<.85&&Math.hypot(player.x-site.x,player.z-site.z)<site.radius;
}
// The entrance is the actual room threshold, not the earlier hall/relay.
export function ordreEntryReady(player,{hallDone=false,ordreDone=false,mode='walk',paused=false,active=false}={}){
 return !!player&&hallDone&&!ordreDone&&!paused&&!active&&mode==='walk'&&
  Math.abs(player.elevation-y)<.85&&player.x>=ORDRE_ROOM.threshold+.35&&player.x<ORDRE_ROOM.end-1&&Math.abs(player.z-z)<12.6;
}
export function createOrdreVisit(){
 let time=0,active=false,complete=false,access=0;
 const gate=solid('herse-du-seuil-ordre',354.43,z,.18,4.19,y,7.12);
 function sync(){gate.y=y+8.20*access*access*(3-2*access);}
 const duration=ORDRE_FILM_DURATION;
 return {
  gate,
  reset(done=false,released=false){complete=active=done;time=done?duration:0;access=released?1:0;sync();},
  start(){if(active||complete)return false;active=true;return true;},
  step(dt,released=false){
   const delta=Math.max(0,Number(dt)||0);
   if(released&&access<1){access=Math.min(1,access+delta/2.5);sync();}
   if(active&&!complete)time=Math.min(duration,time+delta);
  },
  // A paused/stalled HTML video must never advance the viewing milestone.
  syncMedia(seconds,mediaDuration){if(!active||complete||!Number.isFinite(seconds)||!(mediaDuration>0))return false;
   time=Math.max(time,Math.min(duration-.001,Math.max(0,seconds)/mediaDuration*duration));return true;},
  finishViewing(){if(!active||complete||time>=duration)return false;time=duration;return true;},
  skip(){if(!active||complete||time>=duration)return false;time=duration;return true;},
  close(){if(!active||time<duration||complete)return false;complete=true;return true;},
  snapshot(reduced=false){
    const cue=ordreFilmEncounter(active?time:-1,reduced,complete);
    return {active,complete,finished:active&&time>=duration,time,access,gateLift:gate.y-y,cue};
  }
 };
}
