import {ARMOR_STAGES} from './armor-progression.js';
import {jetpackDuration,jetpackFuel} from './locomotion.js';

const positive=n=>Math.max(0,Number(n)||0);
const format=n=>String(Math.round(n*10)/10).replace('.',',');
export function hudWeaponMode(game,weapon=game?.weapon??{}){
 const cooldown=weapon.id==='groza40'?Math.max(0,(Number(game?.grenade40ReadyAt)||0)-(Number(game?.time)||0)):0;
 const kind=weapon.melee?'melee':weapon.dual?'dual':weapon.id==='groza40'?'launcher':weapon.stunSeconds>0?'iem':weapon.chargeTime>0?'charged':weapon.pellets>1?'spread':weapon.semiAuto||weapon.id==='r9'?'semi':'auto';
 const left=positive(game?.dual?.ammo?.left),right=positive(game?.dual?.ammo?.right);
 const chargeRatio=weapon.chargeTime>0?Math.min(1,positive(game?.charge)):0;
 const labels={melee:'Lame · sans munitions',dual:'G '+left+' · D '+right,launcher:cooldown?'40 mm · '+Math.ceil(cooldown)+' s':'40 mm · prêt',iem:'Impulsion · '+format(weapon.stunSeconds||0)+' s',charged:chargeRatio?'Charge · '+Math.floor(chargeRatio*100)+' %':'Tir chargé',spread:'Dispersion · '+weapon.pellets+' projectiles',semi:'Tir au coup par coup',auto:'Tir continu'};
 return {kind,label:labels[kind],cooldown,chargeRatio};
}
export function hudSuitState(game,limits={}){
 const player=game?.player??{},profile=game?.nano?.profile;
 const worn=!(game?.inHideout&&game?.refugeSuitWorn===false);
 const active=worn?(limits.level??game?.suitStats?.level??game?.suitStage??game?.hideoutArmorLevel??1):0;
 const spec=ARMOR_STAGES[active-1]??null;
 const cap={
  doubleJump:worn&&player.doubleJumpEnabled===true,
  jetpack:worn&&player.jetpackEnabled===true,
  shield:worn&&active>=2&&game?.projectedShieldsEnabled===true&&positive(game?.shieldCapacity)>0&&limits.shield!==false,
  grapple:worn&&active>=4&&(limits.grapple??game?.grappleEnabled)===true,
  arc:worn&&active>=6&&(limits.arc??game?.arcEnabled)===true,
  lock:worn&&active>=6&&limits.lock!==false&&game?.mode==='campaign'
 };
 const fabrication=profile?Math.max(1,Math.min(ARMOR_STAGES.length,Number(profile.suitStage)||1)):null;
 const next=fabrication===null?null:ARMOR_STAGES[fabrication]??null;
 const nextKnown=!!next&&profile.discovered?.includes('tenue-'+next.level)===true;
 return {level:active,name:spec?.name??'Sans armure',cap,duration:cap.jetpack?jetpackDuration(player):0,
  fuel:cap.jetpack&&player.jetpackActive?jetpackFuel(player):null,
  shieldOn:cap.shield&&!!player.shieldDeployed,shieldReady:cap.shield&&(!!player.shieldDeployed||positive(player.shield)>0),
  resistance:Math.round((1-(spec?.resistance??1))*100),fabrication,next,
  progression:next?(nextKnown?'Plan de la tenue '+next.level+' acquis · assemblage à la planque.':'Prochain plan : tenue '+next.level+' · chapitre '+next.chapter+'.'):''
 };
}
