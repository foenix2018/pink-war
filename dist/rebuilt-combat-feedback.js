import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {createEnemyDestructionFX,robotFallGround} from './enemy-destruction-fx.js';
import {createRobotShutdownAudio} from './enemy-shutdown-audio.js';
import {createGrenadeExplosionV4} from './grenade-explosion-v4.js';

// Chapter encounters own live meshes; effects own destroyed meshes until they land.
// Non-lethal removals (e.g. checkpoints or an optional patrol leaving) do not explode.
export function removeRebuiltRobot(scene,model,game,id,feedback){
 const death=feedback&&game.events?.find(e=>e.type==='kill'&&e.id===id);
 if(!death){scene.remove(model);return false;}
 feedback.kill(model,{...death,groundY:robotFallGround(game,model.position.x,model.position.y,model.position.z)});
 return true;
}

export function createRebuiltCombatFeedback(T,scene,camera,hero,{low=false,getContext,getListener,getYaw}={}){
 const effects=createCampaignCombatEffects(T,scene,hero,{low});
 const audio=createRobotShutdownAudio({getContext,getListener,getYaw,maxVoices:low?4:7});
 let robots=null,grenades=null;
 const robotFX=()=>robots??=createEnemyDestructionFX(T,scene,{camera,low,maxDeaths:low?4:7,onSound:audio.play});
 return {
  mark(enemy,model,dt){if(robots||enemy.hp<enemy.maxHp)robotFX().mark(enemy,model,dt);},
  kill(model,event){robotFX().kill(model,event);},
  event(e,game,viewmodelMuzzle){
   const o=e.origin,m=viewmodelMuzzle;
   // Visual only: leave muzzle guards, camera aim, collision and the simulated bullet untouched.
   const muzzle=e.type==='shot'&&!e.hostile&&!e.companion&&o&&m&&
    Math.hypot(m.x-o.x,m.y-o.y,m.z-o.z)<1.1?{x:m.x,y:m.y,z:m.z}:null;
   effects.event(muzzle?{...e,visualOrigin:muzzle}:e);
   if(e.type==='charge-blast'&&[e.x,e.y,e.z].every(Number.isFinite)){
    grenades??=createGrenadeExplosionV4(T,scene,{camera,maxBlasts:low?2:4,quality:low?'low':'normal'});
    grenades.spawn({...e,groundY:robotFallGround(game,e.x,e.y,e.z)});
    audio.play('blast',{...e,form:'grenade'});
   }
  },
  update(game,dt){audio.sync();if(game)effects.update(game,dt,camera);robots?.update(dt);grenades?.update(dt);},
  resetTrails(){effects.reset();audio.stop();},
  stats(){return {...effects.stats(),robots:robots?.stats(),grenades:grenades?.stats()};}
 };
}
