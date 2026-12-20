/** Route timings are a playtest target, not a series of forced waits.
 * Commands and defeated waves unlock progression; short wave spacing lets
 * reinforcements actually enter before a console becomes available. */
// This wing is a return branch: after the shut-off, leave it by the same
// door, cross the cooled Fonderie, then enter the lowest bridge first.
export function creusetHandoffPrompt(state,{inControl=false,inFoundry=false,bridgeOpen=false}={}){
 if(state.stage===4&&state.commands>0)return 'Alimentation coupée · ouverture du sas des passerelles';
 if(state.stage!==5||state.commands!==0)return null;
 if(inControl)return 'Reviens par la Fonderie';
 if(!bridgeOpen)return 'Attends l’ouverture du sas des passerelles';
 if(inFoundry)return 'Franchis le sas des passerelles';
 return null;
}
export const CREUSET_SAVE_PREFIX='pink-wars-creuset-cendres-director-v2-';
export const CREUSET_CHECKPOINT_STAGE=0;
export const CREUSET_FOUNDRY_CONTROL_STAGE=4;
const sector=(title,seconds,hint,commands,waves=[],extra={})=>Object.freeze({
 title,seconds,hint,commands:Object.freeze(commands.map(Object.freeze)),waves:Object.freeze(waves),...extra
});
export const CREUSET_STAGES=Object.freeze([
 sector('01 · DESCENTE',60,'Depuis la cage, traverse la galerie de service et vérifie le poste de secours à la lumière blanche.',[[0,'Valider le point de contrôle']]),
 sector('02 · SÉCURITÉ',120,'Réarme le sas. Le passage latéral évite une partie de la patrouille ; la voie centrale est plus directe.',[[0,'Réarmer le sas'],[3,'Ouvrir le verrou de sécurité']],[1,1,1],{stealthSkip:1}),
 sector('03 · ASSEMBLAGE',300,'Interromps la production depuis trois postes. Les châssis déjà sur la ligne restent actifs.',[[0,'Isoler le premier convoyeur'],[2,'Arrêter le portique des vérins'],[5,'Libérer l’accès à la fonderie']],[1,1,2,2,2]),
 sector('04 · FONDERIE',240,'La coulée et les évents sont actifs. Contourne les chenaux sur les passerelles isolées.',[[0,'Ouvrir le volet thermique'],[3,'Déverrouiller le sas de contrôle']],[1,1,1,2]),
 sector('05 · CONTRÔLE',120,'Le poste de supervision commande l’arrivée de métal de la fonderie.',[[0,'Couper l’alimentation de la fonderie']]),
 sector('06 · PASSERELLES',240,'Remonte par les escaliers en fer. Chaque hauteur a son propre poste et sa propre défense.',[[0,'Rétablir la rampe basse'],[2,'Réarmer le palier médian'],[4,'Ouvrir le passage haut']],[1,1,2,2,3,3]),
 sector('07 · ARÈNE CERBÈRE',360,'Une fois le réacteur activé, affronte Cerbère-Ω. Les parois masquent tes mouvements ; vise l’optique.',[[0,'Mettre le réacteur sous tension']],[1]),
 sector('08 · REMONTÉE',60,'Le monte-charge de service rejoint directement les Archives du niveau 2.',[[0,'Appeler le monte-charge des Archives']])
]);
export const CREUSET_ACTIVE_SECONDS=CREUSET_STAGES.reduce((a,s)=>a+s.seconds,0);
export const creusetSaveKey=hero=>CREUSET_SAVE_PREFIX+(hero==='lylu'?'lylu':'ghju');
export function readCreusetSave(hero,storage){
 try{
  const v=JSON.parse(storage?.getItem(creusetSaveKey(hero))||'null');
  return v?.version===2&&(v.completed===true||v.checkpoint==='descente')?{checkpoint:true,completed:v.completed===true}:{checkpoint:false,completed:false};
 }catch{return {checkpoint:false,completed:false}}
}
export function writeCreusetSave(hero,state,storage){
 try{
  if(!storage)return false;
  if(!state.checkpoint&&!state.completed){storage.removeItem(creusetSaveKey(hero));return true;}
  storage.setItem(creusetSaveKey(hero),JSON.stringify({version:2,checkpoint:'descente',completed:!!state.completed}));
  return true;
 }catch{return false}
}
export function canResumeCreusetFromStory({save,mode,storyMode,nextMode,requestedMode,startZone,hasLevel2Save}={}){
 return Boolean(save?.checkpoint&&!save?.completed&&mode==='campaign2'&&storyMode==='story'&&nextMode==='campaign2'&&
  !requestedMode&&!startZone&&!hasLevel2Save);
}
export function createCreusetSequence(initial={}){
 let stage=initial.completed?CREUSET_STAGES.length:CREUSET_CHECKPOINT_STAGE,
  checkpoint=Boolean(initial.checkpoint||initial.completed),completed=Boolean(initial.completed),
  time=0,commands=0,wave=0,supplied=false,route=null,active=0,inside=true,afterWave=0;
 const s=()=>CREUSET_STAGES[stage];
 const pending=()=>s()?.commands[commands]??null;
 const ready=()=>inside&&!!pending()&&wave>=pending()[0]&&active===0;
 return {
  reachCheckpoint(){
   if(checkpoint||stage!==CREUSET_CHECKPOINT_STAGE)return false;
   checkpoint=true;return true;
  },
  command(option){
   if(!ready())return false;
   if(stage===1&&commands===0)route=option==='stealth'?'stealth':'bridge';
   commands++;return true;
  },
  supply(){
   if(supplied||!s())return false;
   supplied=true;return true;
  },
  tick(dt,{inside:inSector=true,active:units=0,onWave}={}){
   inside=inSector;active=units;
   if(!inside||!s())return null;
   const elapsed=Math.max(0,Number(dt)||0);
   time+=elapsed;afterWave+=elapsed;
   const requiredCommand=s().waves[wave];
   // Give a fresh wave a moment to move into view. A player who clears it
   // quickly never needs to wait for the nominal minute budget.
   if(requiredCommand!==undefined&&commands>=requiredCommand&&active<=1&&afterWave>=((wave===0)?0:3.2)){
    const skipped=route==='stealth'&&wave===s().stealthSkip;
    if(!skipped&&onWave?.(stage,wave,route)===false)return null;
    wave++;afterWave=0;
    // The newly deployed enemies will be counted on the next frame.
    if(!skipped)active=Math.max(units,1);
    return null;
   }
   if(commands<s().commands.length||active>0||wave<s().waves.length)return null;
   const previous=stage++;time=0;commands=0;wave=0;supplied=false;route=null;afterWave=0;
   const saved=!checkpoint&&previous===CREUSET_CHECKPOINT_STAGE;if(saved)checkpoint=true;
   if(stage>=CREUSET_STAGES.length)completed=true;
   return {previous,stage,saved,completed};
  },
  snapshot(){
   const p=pending(),current=s(),units=current?current.commands.length+current.waves.length:0;
   return {stage,checkpoint,completed,time,commands,wave,supplied,route,active,
    foundryActive:stage<CREUSET_FOUNDRY_CONTROL_STAGE||stage===CREUSET_FOUNDRY_CONTROL_STAGE&&commands===0,
    nextCommand:p?.[1]??null,readyCommand:ready(),targetTime:current?.seconds??0,duration:current?.seconds??0,
    progress:units?Math.min(1,(commands+wave)/units):Number(completed)};
  },
 };
}
