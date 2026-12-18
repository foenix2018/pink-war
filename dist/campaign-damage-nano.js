import {attachRelaySparksV2} from './m01bis-relay-sparks.js?v=nano-sparks-campagne';
import {electricFailureAnchor} from './enemy-destruction-fx.js';

const LEVELS=Object.freeze([
 null,
 Object.freeze({interval:1.55,intensity:0,gain:.62,duration:.10}),
 Object.freeze({interval:1.02,intensity:1,gain:.77,duration:.23}),
 Object.freeze({interval:.69,intensity:2,gain:.94,duration:.36}),
 Object.freeze({interval:.46,intensity:3,gain:1.13,duration:.55})
]);
export function nanoDamageBand(hp,maxHp){
 if(!Number.isFinite(hp)||!Number.isFinite(maxHp)||maxHp<=0||hp<=0||hp>=maxHp)return 0;
 const loss=1-hp/maxHp;
 return loss<.04?0:loss<.28?1:loss<.53?2:loss<.76?3:4;
}
export function isHumanNanoEnemy(e,model){
 return Boolean(model?.userData?.human||e?.human||e?.guardId||e?.form==='trooper'||e?.form==='human');
}
function humanGear(model){
 const state=model?.userData?.state;
 const actor=state?.actor;
 return model?.userData?.nanoGear??model?.userData?.gun??actor?.root?.userData?.weapon??actor?.weapon??actor?.weaponMount??actor?.gun??null;
}
export function createCampaignDamageNano(T,scene,{camera=null,low=false}={}){
 let emitter=null,elapsed=0,records=new WeakMap(),counter=0,framePulses=0;
 const scratch=new T.Vector3(),normal={x:0,y:0,z:0};
 function discharge(at,outward,settings){
  if(framePulses>=(low?1:2))return false;
  emitter??=attachRelaySparksV2(T,scene,{low,maxSites:low?4:7});
  const id=emitter.available();if(id<0)return false;
  if(!emitter.trigger(id,[at.x,at.y,at.z],outward,settings))return false;
  counter++;framePulses++;return true;
 }
 function mark(e,model){
  if(!e||model?.visible===false)return;
  const band=nanoDamageBand(e.hp,e.maxHp);
  if(!band){records.delete(e);return;}
  if(camera?.position&&Math.hypot((e.x??model?.position.x??0)-camera.position.x,(e.z??model?.position.z??0)-camera.position.z)>(low?33:51))return;
  let state=records.get(e);
  if(!state){state={next:elapsed+Math.random()*.17,band,slot:0};records.set(e,state);}
  if(band>state.band){state.next=Math.min(state.next,elapsed+.07);state.band=band;}
  if(elapsed<state.next)return;
  const human=isHumanNanoEnemy(e,model);
  const preset=LEVELS[human?Math.min(3,band):band];
  state.next=elapsed+preset.interval*(.86+Math.random()*.28)*(low?1.14:1);
  let at;
  if(human){
   // Never attach an electrical effect to a body, only to the fitted gear.
   const gear=humanGear(model);
   if(!gear?.localToWorld||gear.visible===false)return;
   at=gear.localToWorld(scratch.set(0,.026,.13));
  }else at=electricFailureAnchor(e,state.slot++,model,scratch);
  normal.x=at.x-e.x;normal.z=at.z-e.z;
  if(!Number.isFinite(normal.x)||!Number.isFinite(normal.z))normal.x=normal.z=0;
  const l=Math.hypot(normal.x,normal.z)||1;normal.x/=l;normal.z/=l;
  discharge(at,normal,preset);
 }
 return {
  mark,
  gearHit(gear){
   if(!gear?.localToWorld||gear.visible===false)return false;
   const at=gear.localToWorld(scratch.set(0,.026,.13));
   return discharge(at,{x:0,y:0,z:.6},LEVELS[1]);
  },
  update(dt){elapsed+=Math.min(.1,Math.max(0,dt||0));framePulses=0;emitter?.update(dt);},
  reset(){elapsed=0;records=new WeakMap();counter=framePulses=0;emitter?.reset();},
  dispose(){emitter?.dispose();emitter=null;},
  stats:()=>({pulses:counter,active:emitter?.stats().visible===true,spots:emitter?.stats().spots.length??0})
 };
}
