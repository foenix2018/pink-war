// Actual V50 packed Convergence uses ORIGIN(-140,+105), not the legacy m20-layout coordinates.
// Sources are read from the as-built m20-plan-reference and m20-brief-walls-v13 collider centers,
// offset just outside the equipment casing so it does not occlude its own sound.
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
const source=(room,id,x,z,y,r,gain)=>({room,id,x:x-140,z:z+105,y,r,gain,kind:'transformer'});
export const SOURCES=Object.freeze([
 ...[-20,-7,7,20].map((x,i)=>source('hangar','hangar-condensateur-'+i,x,1.75,15,21,.064)),
 ...[-23,-8,8,23].map((x,i)=>source('centrale','centrale-condensateur-'+i,x,-4.25,-.6,22,.087)),
 ...[108.8,144].map((x,i)=>source('distribution','distribution-condensateur-'+i,x,10.35,7.6,20,.075))
]);
export function roomAt(p){
 if(!p)return 'silence';const x=p.x+140,z=p.z-105,y=p.elevation;
 if(x>=-35&&x<=40&&z>=-24&&z<=24&&y>=-5.2&&y<=6.5)return 'centrale';
 if(x>=-34&&x<=36&&z>=-28&&z<=28&&y>=10.8&&y<=16)return 'hangar';
 if(x>=105&&x<=156&&z>=-17&&z<=20&&y>=3.8&&y<=8.3)return 'distribution';
 return 'silence';
}
export const audible20=({active,hidden,valley,film,phase,sound=true})=>!!active&&!hidden&&!valley&&!film&&sound&&['centralDown','centralRoom','centralReturn','gallery','approach','down'].includes(phase);
export function mix(p,yaw,options){
 const room=roomAt(p),sites=SOURCES.filter(s=>s.room===room);
 return zoneMix(p,yaw,options,sites,()=>room,id=>id!=='silence');
}
export const createM20NativeAmbience=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{transformer:'./assets/m08/hf/transformer-thaighaudio.mp3'}});
