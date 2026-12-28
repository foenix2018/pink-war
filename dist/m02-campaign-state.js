import {applyHideoutPreparation,readHideoutProfile} from './hideout-state.js';
import {configureNanoForge} from './nano-forge.js';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {rehearseM02bisExtraction,m02bisShadowStorage} from './m02bis-handoff.js';
import {M02_CAMPAIGN_KEY,M02_CHOICE,validateM02CampaignSave} from './m02-campaign-checkpoint.js';
import {m02bisNextChapter} from './m02bis-journey.js?v=gold-route-2';
import {captureM02bisKit,restoreM02bisKit} from './m02bis-kit.js';

export function writeM02Changes(storage,entries){
 if(!storage)return false;
 const written=[];
 try{
  const before=Object.keys(entries).map(k=>[k,storage.getItem(k)]);
  for(const [k,prior] of before){
   const value=entries[k];
   if(prior===value)continue;
   if(value===null)storage.removeItem(k);else storage.setItem(k,value);
   written.push([k,prior]);
  }
  return true;
 }catch{
  for(const [k,prior] of written.reverse())try{if(prior===null)storage.removeItem(k);else storage.setItem(k,prior);}catch{}
  return false;
 }
}
export function prepareM02CampaignCombat(game,hero,storage,{kit=null}={}){
 const shadow=m02bisShadowStorage(storage);
 game.nanoWeapons=WEAPONS;game.nanoWeaponAllowed=i=>weaponAllowedForCharacter(i,hero);
 const profile=readHideoutProfile(hero,shadow);
 game.setFitness(profile.fitness);
 configureNanoForge(game,{storage:shadow,allowCreator:false});
 game.enableArmorShield();
 game.hideoutPreparationChecked=false;
 applyHideoutPreparation(game,{storage:shadow});
 if(kit)restoreM02bisKit(game,kit);
 return {writes:shadow.proposed(),kit:captureM02bisKit(game,hero),useStorage(){game.nano.storage=storage;}};
}
export function finishM02Campaign({hero,choice,snapshot,storage,search}){
 if(snapshot?.stage!==21)return null;
 const save=validateM02CampaignSave({...snapshot,stage:22,choice},hero);
 if(!save)return null;
 const result=rehearseM02bisExtraction({hero,stage:22,choice,kit:save.kit,search,source:storage});
 if(!result)return null;
 const profile=JSON.parse(result.writes[result.profileKey]??'null');
 if(!profile?.completed?.includes(2)||profile.choice!==choice)return null;
 const previous=readHideoutProfile(hero,storage);
 // Replaying the chapter must never send a player's active campaign back to 02.
 if(previous.lastChapter>2)Object.assign(profile,{lastChapter:previous.lastChapter,health:previous.health,shield:previous.shield,charges:previous.charges,selectedWeapon:previous.selectedWeapon,rested:previous.rested,recharged:previous.recharged,servicedSuit:previous.servicedSuit});
 const writes={[M02_CAMPAIGN_KEY+hero]:JSON.stringify(save),[M02_CHOICE+'-'+hero]:choice,...result.writes,[result.profileKey]:JSON.stringify(profile)};
 // Gold Master: N2 → N3. Les Sables muets only follows N8.
 return writeM02Changes(storage,writes)?{next:m02bisNextChapter(hero,search)}:null;
}
