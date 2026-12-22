import {createCampaignOrdreDefenses} from './campaign-ordre-defenses.js?v=m18-1';
import {M18_DEFENSES} from './m18-defense-layout.js';

// Les réseaux du chapitre 18 : construits à l'approche, dessinés seulement près du joueur, coupés par l'objectif de leur salle.
export function createM18Defenses(T,scene,{notice=()=>{},nets=M18_DEFENSES}={}){
 const list=nets.map(net=>({net,rig:null}));
 const distance=(net,p)=>Math.min(...net.units.map(u=>Math.hypot(u.x-p.x,u.z-p.z)));
 function build(entry){
  entry.rig=createCampaignOrdreDefenses(T,scene,entry.net.units,{notice,radius:34});
 }
 return {
  update(game,mission){
   for(const entry of list){
    const {net}=entry;
    if(!entry.rig){if(distance(net,game.player)>30)continue;build(entry);}
    entry.rig.setPhase({active:net.stages.includes(mission.stageId),neutralized:mission.done.includes(net.stages.at(-1))});
    entry.rig.update(game);
   }
  },
  findHit(start,end,near=1){
   let best=null;
   for(const entry of list){const hit=entry.rig?.findHit(start,end,best?.t??near);if(hit)best={...hit,net:entry.net.id};}
   return best;
  },
  impact(target,game){return !!target?.net&&!!list.find(e=>e.net.id===target.net)?.rig?.impact(target,game);},
  reset(){for(const e of list)e.rig?.reset();},
  snapshot:()=>Object.fromEntries(list.map(e=>[e.net.id,e.rig?.snapshot()??null])),
  dispose(){for(const e of list)e.rig?.dispose();}
 };
}
