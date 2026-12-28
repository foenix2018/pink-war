import {footprintContains,solidCollider,colliderBaseAt} from './world-collision.js';
// Lightweight geometry-derived acoustics. No new geometry, convolution or assets.
// A single ceiling query per listener movement interval; two bounded, feedback-free taps.
export const ROOM_ACOUSTICS=Object.freeze({
 outdoor:Object.freeze({delay:[.05,.105],wet:[.032,.016],cutoff:2300}),
 compact:Object.freeze({delay:[.025,.054],wet:[.10,.055],cutoff:2650}),
 corridor:Object.freeze({delay:[.045,.105],wet:[.12,.068],cutoff:2150}),
 hall:Object.freeze({delay:[.085,.172],wet:[.13,.072],cutoff:1750})
});
export function acousticRoomAt(game,eye){
 if(!game||!eye||![eye.x,eye.y,eye.z].every(Number.isFinite))return 'outdoor';
 const authored=game.acousticRoomAt?.(eye);if(Object.hasOwn(ROOM_ACOUSTICS,authored))return authored;
 const obstacles=game.combatObstacleCandidates?.(eye,eye,0)||game.obstacles||[];
 let roof=null,nearest=Infinity;
 for(const b of obstacles){
   if(!b||!solidCollider(b)||!Number.isFinite(b?.hx)||!Number.isFinite(b?.hz)||b.hx<1.6||b.hz<1.6||!Number.isFinite(b.y))continue;
   const gap=colliderBaseAt(b,eye.x,eye.z)-eye.y;
   if(gap<.15||gap>23||gap>=nearest||!footprintContains(b,eye.x,eye.z,1e-6))continue;
   // Structural floors above the listener are acoustic roofs too. Reject thick walls and decor.
   if(!/roof|ceiling|plafond|toiture|floor|dalle|slab|deck/i.test(b.kind||'')&&!(b.walkableSurface&&b.height<1.25))continue;
   roof=b;nearest=gap;
 }
 if(!roof)return 'outdoor';
 const narrow=Math.min(roof.hx,roof.hz),wide=Math.max(roof.hx,roof.hz);
 if(nearest>=5.5||narrow>=9)return 'hall';
 if(wide/narrow>=2.4)return 'corridor';
 return 'compact';
}
export function setAcousticTaps(taps,profile,at){
 const {delay,wet,cutoff}=ROOM_ACOUSTICS[profile]||ROOM_ACOUSTICS.outdoor;
 taps.filter.frequency.setTargetAtTime(cutoff,at,.09);
 taps.lines.forEach(({line,level},i)=>{line.delayTime.setTargetAtTime(delay[i],at,.12);level.gain.setTargetAtTime(wet[i],at,.09);});
}
