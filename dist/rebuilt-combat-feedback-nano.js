import {trackArmorTarget} from './armor-contact.js';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {createEnemyDestructionFX,robotFallGround} from './enemy-destruction-nano.js?v=campagne-nano-1';
import {createRobotShutdownAudio} from './enemy-shutdown-audio.js';
import {createActivityExplosions} from './activity-explosions.js';

// Chapter encounters own live meshes; effects own destroyed meshes until they land.
// Non-lethal removals (e.g. checkpoints or an optional patrol leaving) do not explode.
export function removeRebuiltRobot(scene,model,game,id,feedback,scriptedForm=null){
 const death=feedback&&game.events?.find(e=>e.type==='kill'&&e.id===id);
 if(!death){scene.remove(model);return false;}
 const groundY=robotFallGround(game,model.position.x,model.position.y,model.position.z);
 if(scriptedForm){
  // The encounter owns and reuses this rig. Do not animate or dispose its bones.
  scene.remove(model);
  feedback.burstAt({...death,form:scriptedForm,scale:model.scale},groundY);
 }else feedback.kill(model,{...death,groundY});
 return true;
}

export function createRebuiltCombatFeedback(T,scene,camera,hero,{low=false,getContext,getListener,getYaw}={}){
 const effects=createCampaignCombatEffects(T,scene,hero,{low});
 const audio=createRobotShutdownAudio({getContext,getListener,getYaw,maxVoices:low?4:7});
 let robots=null;
 const grenades=createActivityExplosions(T,scene,{camera,low,audio});
 const robotFX=()=>robots??=createEnemyDestructionFX(T,scene,{camera,low,maxDeaths:low?4:7,onSound:audio.play});
 return {
  mark(enemy,model,dt){trackArmorTarget(scene,enemy,model);if(robots||enemy.hp<enemy.maxHp)robotFX().mark(enemy,model,dt);},
  kill(model,event){robotFX().kill(model,event);},
  burstAt(event,groundY){robotFX().burstAt(event,groundY);},
  event(e,game,viewmodelMuzzle){
   const o=e.origin,m=viewmodelMuzzle;
   // Visual only: leave muzzle guards, camera aim, collision and the simulated bullet untouched.
   const muzzle=e.type==='shot'&&!e.hostile&&!e.companion&&o&&m&&
    Math.hypot(m.x-o.x,m.y-o.y,m.z-o.z)<1.1?{x:m.x,y:m.y,z:m.z}:null;
   effects.event(muzzle?{...e,visualOrigin:muzzle}:e);
   grenades.handle(e,game);
  },
  update(game,dt){if(game)effects.update(game,dt,camera);robots?.update(dt);grenades.update(dt);},
  resetTrails(){effects.reset();},
  dispose(){robots?.dispose();effects.dispose();grenades.dispose();audio.dispose();},
  stats(){return {...effects.stats(),robots:robots?.stats(),grenades:grenades?.stats()};}
 };
}
