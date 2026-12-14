import {createAICompanion} from './ai-companions.js?v=replay-pair-1';
import {createCompanionModel} from './companion-model.js';
import {replayCompanionHover,safeCompanionHover} from './companion-escort.js?v=replay-pair-1';

// The two existing per-hero profiles and the original completion marker are
// the only sources. A level URL or lastChapter=20 does not unlock anything.
export function campaignFinishedForCompanions(storage){
 if(storage===undefined){try{storage=globalThis.localStorage;}catch{return false;}}
 if(!storage)return false;
 try{if(Number(storage.getItem('pink-wars-last-cleared'))===20)return true;}catch{}
 for(const hero of ['ghju','lylu']){
  try{
   const p=JSON.parse(storage.getItem('pink-wars-hideout-v1-'+hero)||'null');
   if(p?.version===1&&Array.isArray(p.completed)&&p.completed.includes(20))return true;
  }catch{}
 }
 return false;
}
export function createCampaignReplayCompanions(T,scene,characterId='ghju',{storage,allowReplayPair=true}={}){
 const primary=createAICompanion(T,scene,characterId);
 primary.root.visible=false;
 const unlock=campaignFinishedForCompanions(storage),secondaryDefensive=characterId==='lylu';
 const secondaryName=secondaryDefensive?'Gaby':'Cara';
 const target=new T.Vector3(),look=new T.Vector3();let side=null,age=0,anchored=false;
 function install(){
  const root=new T.Group();
  root.name=secondaryName+' / escorte de relecture';root.visible=false;
  const model=createCompanionModel(T,root,secondaryDefensive);scene.add(root);side={root,model};
 }
 function update(dt,args={}){
  const {game,showReplay=false,partnerSphereVisible=false}=args;
  const replay=unlock&&showReplay&&game?.state==='playing'&&game?.player?.hp>0&&!game.nanoEmitterUnavailable;
  if(!replay){
   primary.update(dt,args);if(side)side.root.visible=false;anchored=false;return;
  }
  // This is a replay presence bonus, not an extra attack or new skill.
  // Keep native actions when the caller already enabled the hero's sphere.
  primary.update(dt,{...args,active:true,formation:'replay',
   assistance:args.active&&args.assistance!==false,
   torchEnabled:args.active&&args.torchEnabled!==false,
   communicationsEnabled:!!args.active});
  if(!allowReplayPair||partnerSphereVisible){if(side)side.root.visible=false;anchored=false;return;}
  if(!side)install();
  const time=Math.min(.05,Math.max(0,Number(dt)||0));age+=time;
  const {head,point}=replayCompanionHover(game.player,age,secondaryDefensive);
  const p=safeCompanionHover(head,point,game.obstacles,game.player.yaw||0);
  target.set(p.x,p.y,p.z);
  // In a narrow passage two clear anchor searches can reach the same point.
  // Prefer showing only the hero's sphere to placing two inside each other.
  if(primary.root.visible&&primary.root.position.distanceToSquared(target)<.105){
   side.root.visible=false;anchored=false;return;
  }
  if(!anchored||side.root.position.distanceTo(target)>3)side.root.position.copy(target);
  else {
   // Check the smoothed pose, not just the destination, around corners.
   const trial=side.root.position.clone().lerp(target,1-Math.exp(-time*9));
   const safe=safeCompanionHover(head,trial,game.obstacles,game.player.yaw||0);
   side.root.position.set(safe.x,safe.y,safe.z);
  }
  anchored=true;side.root.visible=true;
  const yaw=game.player.yaw||0;
  look.set(p.x-Math.sin(yaw)*3,p.y-.10,p.z-Math.cos(yaw)*3);
  side.root.lookAt(look);side.model.update(time);
 }
 return {...primary,update,
  reset(){primary.reset();primary.root.visible=false;if(side){side.root.visible=false;side.model.reset();}age=0;anchored=false;},
  snapshot(){return {...primary.snapshot(),replayUnlocked:unlock,spheres:[
   {name:primary.name,visible:primary.root.visible,position:primary.root.position.toArray()},
   {name:secondaryName,visible:!!side?.root.visible,position:side?.root.position.toArray()??null}
  ]};},
  dispose(){primary.dispose();if(side){side.model.dispose();side.root.removeFromParent();side=null;}}
 };
}
