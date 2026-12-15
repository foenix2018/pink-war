import {authoredRound} from './authored-patrol.js';

const guard=(form,y,range,points)=>Object.freeze({form,x:points[0][0],z:points[0][1],y,patrolRoute:authoredRound(points,range)});
const beat=(sector,stages,units)=>Object.freeze({sector,stages:Object.freeze(stages),units:Object.freeze(units)});

// Physical paths on the authored floors, away from interaction anchors and safe zones.
export const CAMPAIGN_LOCAL_PATROLS=Object.freeze({
 11:beat('controle',['surveillance'],[
  guard('seer',12,20,[[-48,-18],[-44.5,-18],[-44.5,-14.5],[-48,-14.5]])]),
 12:beat('generateurs',['gen-a','gen-b','gen-c'],[
  guard('stalker',4,15,[[-85,15],[-81.5,15],[-81.5,18.5],[-85,18.5]]),
  guard('scuttler',4,12,[[-97,15],[-93.5,15],[-93.5,18.5],[-97,18.5]])]),
 13:beat('security',['security','security-data'],[
  guard('listener',14,21,[[-150,73],[-146.5,73],[-146.5,76.5],[-150,76.5]])]),
 14:beat('data',['data','data-copy'],[
  guard('synth',32,22,[[-44,-58],[-40.5,-58],[-40.5,-54.5],[-44,-54.5]]),
  guard('stalker',32,16,[[-24,-62],[-20.5,-62],[-20.5,-58.5],[-24,-58.5]])]),
 15:beat('data',['data','upload'],[
  guard('seer',26,19,[[45,-98],[48.5,-98],[48.5,-94.5],[45,-94.5]]),
  guard('listener',26,20,[[73,-102],[76.5,-102],[76.5,-98.5],[73,-98.5]])]),
 16:beat('security',['security','seal'],[
  guard('listener',12,18,[[19,-69],[22.5,-69],[22.5,-65.5],[19,-65.5]])]),
 17:beat('rue des ateliers',['s1-0','s1-1'],[
  guard('stalker',12,18,[[-160.01,45.01],[-157.31,45.01],[-157.31,48.11],[-160.01,48.11]]),
  guard('bulwark',12,21,[[-137,39.4],[-134.3,39.4],[-134.3,42.5],[-137,42.5]])]),
 18:beat('archives d’autorité',['s2-0','s2-1'],[
  guard('synth',12,23,[[-56,37],[-52.5,37],[-52.5,40.5],[-56,40.5]]),
  guard('seer',12,20,[[-44,61],[-40.5,61],[-40.5,64.5],[-44,64.5]])]),
 20:beat('relais de secours',['s2-0','s2-1'],[
  guard('listener',12,18,[[-66,27],[-62.5,27],[-62.5,30.5],[-66,30.5]]),
  guard('stalker',12,16,[[-62,47],[-58.5,47],[-58.5,50.5],[-62,50.5]])])
});

export const LOCAL_ROUND_GROUP='rondes-contexte';
export function syncChapterRound(chapter,stage,game,groups,deploy){
 const plan=CAMPAIGN_LOCAL_PATROLS[chapter];
 if(plan?.stages.includes(stage)){
  if(!groups.has(LOCAL_ROUND_GROUP))deploy(LOCAL_ROUND_GROUP,plan.units);
 }else if(groups.has(LOCAL_ROUND_GROUP)){
  const ids=new Set(groups.get(LOCAL_ROUND_GROUP));
  game.enemies=game.enemies.filter(e=>!ids.has(e.id));groups.delete(LOCAL_ROUND_GROUP);
 }
}
