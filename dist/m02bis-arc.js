import {arcBusy} from './arc-logic.js';
import {grappleAttached} from './grapple-logic.js';

// The preview reuses the actual fictional ARC system, including damage,
// cadence and collisions. It only supplies the level's readiness and hand state.
export function bindM02bisArc(game,{enabled=()=>false,tether=()=>null}={}){
 const trigger=game.triggerArc.bind(game);
 const sync=()=>{
  const ready=!!enabled()&&game.state==='playing'&&game.player.hp>0;
  if(!ready){game.cancelArc('preview-inactive');game.arcArmedXR=false;}
  game.arcEnabled=ready;return ready;
 };
 game.triggerArc=(aim)=>{
  if(!sync()||grappleAttached(tether()))return false;
  return trigger(aim);
 };
 return {sync,busy:()=>arcBusy(game.arc)};
}
