// Adapt only the actual packed campaign entry, after its existing loader
// patches. Do not edit the embedded modules, map, models or mission logic.
const ENTRY='v32-campaign-entry.mjs',MARK='/* PW_M20_GAMEFEEL_V81 */';
export function patchM20GameFeel(files){
 const original=files?.[ENTRY];if(typeof original!=='string')throw Error('Convergence game feel : entrée introuvable');
 if(original.includes(MARK))return files;
 let code=original;
 const once=(from,to)=>{if(code.split(from).length!==2)throw Error('Convergence game feel : ancre inattendue '+from.slice(0,64));code=code.replace(from,to);};
 once("import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from 'pw/touch-orbit.js';",MARK+"\nimport {campaignGoldLook,campaignGoldPointer,campaignGoldMove} from 'pw/campaign-gold-look.js';");
 once('yaw-=((ctrl.lookX||0)+(t.lookX||0))*1.8*dt+(t.lookDX||0)*TOUCH_LOOK_YAW+(touch?.step(dt)||0)*TOUCH_LOOK_HOLD;','const goldLook=campaignGoldLook(yaw,pitch,{controls:ctrl,touch:t,orbit:touch?.step(dt)||0,dt,sensitivity:1});yaw=goldLook.yaw;');
 once('pitch=T.MathUtils.clamp(pitch-((ctrl.lookY||0)+(t.lookY||0))*1.35*dt-(t.lookDY||0)*TOUCH_LOOK_PITCH,-1.15,1.15);','pitch=goldLook.pitch;');
 once('t.lookDX=t.lookDY=0;const finalWait=!!mission?.farewellWaiting;const x=finalWait?0:(ctrl.moveX||0)+(t.x||0),z=finalWait?0:(ctrl.moveZ||0)+(t.z||0);','const finalWait=!!mission?.farewellWaiting;const goldMove=campaignGoldMove(ctrl,t),x=finalWait?0:goldMove.x,z=finalWait?0:goldMove.z;');
 once('yaw-=(e.clientX-mouse[0])*.0036;pitch=T.MathUtils.clamp(pitch-(e.clientY-mouse[1])*.0032,-1.15,1.15);mouse=[e.clientX,e.clientY];','const goldPointer=campaignGoldPointer(yaw,pitch,e.clientX-mouse[0],e.clientY-mouse[1],1);yaw=goldPointer.yaw;pitch=goldPointer.pitch;mouse=[e.clientX,e.clientY];');
 return {...files,[ENTRY]:code};
}
