import {campaignFieldObjective} from './campaign-field-objectives.js';
// Approaching a combat sector, not pressing a console, arms its encounter.
// IDs and ordering are kept stable so existing campaign checkpoints still load.
const ZONE_STAGES={
 9:'bridge liberation extraction',
 10:'laboratoires kessler extraction',
 11:'access civils surveillance barrage contre-attaque extraction',
 12:'access civils breche noyau resonance assaut extraction evacuation',
 13:'access bridge bio research archives stase verite noyau evacuation',
 14:'access admin lab arrival pink arena wave-b transfer evac extract',
 15:'access security lab archives pods truth arena wave-b evac extract',
 16:'access archives medical memory gab car truth alarm security arena wave-b tunnel escape evac extract',
 17:'s0-0 s1-0 s2-0 s3-0 s3-1 s5-0 arena wave-b s6-2 s7-0 truth s7-2 extract',
 18:'s0-0 s1-0 s2-0 s4-0 s4-1 s4-2 s5-0 arena s6-2 s7-0 s7-2 extract',
 20:'s0-0 s0-1 s1-0 s2-1 s3-0 s3-1 s3-2 s4-0 s5-0 s5-1 s5-2 arena wave-b s7-0 s8-0 extract',
};
const stages=new Map(Object.entries(ZONE_STAGES).map(([chapter,ids])=>[Number(chapter),new Set(ids.split(' '))]));
export function automaticStage(chapter,id){return stages.get(chapter)?.has(id)??false;}
export function playerInStageZone(player,stage,radius=8){
 return !!stage&&Math.abs(player.elevation-stage.y)<=1.65&&Math.hypot(player.x-stage.x,player.z-stage.z)<=radius;
}
// Ring-free zones are centered on the scene anchor, not on the old interaction prop.
export function createZoneProgression(chapter,layout){
 let visited=false;
 return {
  reset(){visited=false;},
  active(){return visited;},
  enter(player,stageIndex,deploy){
   const stage=layout.INTERACTIONS[stageIndex];
   if(visited||!stage||!playerInStageZone(player,stage,stage.fieldMode==='approach'?Math.min(stage.radius||3.2,3.2):8))return false;
   visited=true;
   deploy(stage.id);
   return true;
  },
  automatic(stage){return automaticStage(chapter,stage?.id);}
 };
}

// Pure combat finishes when the authored groups have been neutralized, not
// merely because an arbitrary timer has expired. Spoken beats keep time.
const COMBAT_ONLY={
 11:new Set(['surveillance','contre-attaque']),
 12:new Set(['breche','assaut']),
 14:new Set(['arena','wave-b']),
 15:new Set(['arena','wave-b']),
 16:new Set(['arena','wave-b']),
 17:new Set(['arena','wave-b','s6-2','truth','s7-2']),
 18:new Set(['arena','s6-2','s7-2']),
 20:new Set(['s2-1','arena','wave-b','s7-0','extract']),
};
const FINAL_BEATS={'s0-1':3,'s3-1':3,'s3-2':3,'s5-1':6,'s5-2':4};
export function stageCycleSeconds(chapter,id,defaultSeconds){
 if(COMBAT_ONLY[chapter]?.has(id))return 0;
 if(['item','document'].includes(campaignFieldObjective(chapter,id)?.mode))return 0;
 return chapter===20?(FINAL_BEATS[id]??defaultSeconds):defaultSeconds;
}
