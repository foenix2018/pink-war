import {createLaserFX} from './laser-fx.js';
import {createCombatFX} from './combat-fx.js';
import {readMeleeBodyImpact} from './melee-body-contact.js';

// All combatants share the same bounded buffers and pulse-light pool.
export function createCampaignCombatEffects(T,scene,characterId='ghju',{low=false}={}){
  const tint=characterId==='lylu'?0x66baff:0xff70b9;
  const laser=createLaserFX(T,scene,{rose:tint,low,surfaceFeedback:true}),impacts=createCombatFX(T,scene,{rose:tint});
  return {
    event(e){
      if(['shot','companion-shot','partner-shot','enemy-shot','turret-shot'].includes(e.type))laser.shot(e);
      if(e.type==='impact'){impacts.impact(e);laser.impact(e);}
      else{const visual=readMeleeBodyImpact(e);if(visual){impacts.impact(visual);laser.impact(visual);}}
    },
    update(game,dt,camera){laser.update(game.bullets,dt,game);impacts.update(dt,camera);},
    reset(){laser.reset();impacts.reset();},
    stats(){const shared=laser.stats();return {laser:shared,player:{trails:shared.trails-shared.hostileTrails},enemy:{trails:shared.hostileTrails},impacts:impacts.stats()};},
    dispose(){laser.dispose();impacts.dispose();}
  };
}
