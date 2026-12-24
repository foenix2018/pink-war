import {createCampaignOrdreDefenses} from './campaign-ordre-defenses.js?v=m18-1';
import {M01_DEFENSES} from './m01-defense-layout.js';

// Les réseaux du chapitre 1 : construits à l'approche, dessinés seulement près du joueur, coupés quand leur zone est sécurisée.
// Ils veillent et se détruisent dès qu'on les voit : ni bouton, ni note, ni combat à déclencher avant.
export function createM01Defenses(T,scene,{notice=()=>{},nets=M01_DEFENSES}={}){
 const list=nets.map(net=>({net,rig:null})),lies=new WeakSet();
 const distance=(net,p)=>Math.min(...net.units.map(u=>Math.hypot(u.x-p.x,u.z-p.z)));
 const api={
  // Le combat d'une zone est un moteur à part : ses balles doivent aussi rencontrer les appareils.
  lier(game){
   if(!game||lies.has(game))return;lies.add(game);
   const cible=game.campaignPropTarget,impact=game.onCampaignPropImpact;
   game.campaignPropTarget=(a,b,max,bullet)=>{const avant=cible?.call(game,a,b,max,bullet)??null;return bullet?.hostile||bullet?.partner||bullet?.companion?avant:api.findHit(a,b,avant?.t??max)??avant;};
   game.onCampaignPropImpact=(target,hit)=>target?.net?api.impact(target,game):impact?.call(game,target,hit);
  },
  update(game,{secured}){
   for(const e of list){
    if(!e.rig){if(distance(e.net,game.player)>30)continue;e.rig=createCampaignOrdreDefenses(T,scene,e.net.units,{notice,radius:34});}
    e.rig.setPhase({active:true,neutralized:secured(e.net.stage)});e.rig.update(game);
   }
  },
  findHit(start,end,near=1){let best=null;for(const e of list){const hit=e.rig?.findHit(start,end,best?.t??near);if(hit)best={...hit,net:e.net.id};}return best;},
  impact(target,game){return !!target?.net&&!!list.find(e=>e.net.id===target.net)?.rig?.impact(target,game);},
  reset(stage){for(const e of list)if(stage==null||e.net.stage===stage)e.rig?.reset();},
  snapshot:()=>Object.fromEntries(list.map(e=>[e.net.id,e.rig?.snapshot()??null])),
  dispose(){for(const e of list)e.rig?.dispose();}
 };
 return api;
}
