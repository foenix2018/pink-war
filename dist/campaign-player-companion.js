import {createAICompanion} from './ai-companions.js?v=hero-escort-1';

// Campaign gameplay has exactly one personal escort. Scripted actors can
// stand in for it during story sequences; completion never adds a second one.
export function createCampaignPlayerCompanion(T,scene,characterId='ghju'){
 const actor=createAICompanion(T,scene,characterId);
 actor.root.visible=false;
 return {...actor,update(dt,{escort=false,active=false,game,...args}={}){
  const show=!!game?.player&&game.player.hp>0&&!game.nanoEmitterUnavailable&&(escort||active);
  actor.update(dt,{...args,game,active:show,formation:'campaign',
   reloadGun:show?args.reloadGun:null,
   assistance:active&&args.assistance!==false,torchEnabled:active&&args.torchEnabled!==false,
   communicationsEnabled:active&&args.communicationsEnabled!==false});
 },reset(){actor.reset();actor.root.visible=false;},
 snapshot(){const s=actor.snapshot();return {...s,spheres:[{name:s.name,visible:s.visible,position:s.position}]};}};
}
