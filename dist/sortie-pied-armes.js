// Sortie libre : armes en main, bras FPS et effets de combat des niveaux. Chargé seulement avec une tenue de combat.
import {buildGun,attachViewmodelLight,weaponOptic} from './weapons.js';
import {dressRebuiltFPSArms} from './fps-outfit-arms.js';
import {characterForId} from './characters.js';
import {flatSightPose,magnifiedFov} from './optics.js';
import {createArmorFeedback,MELEE_POSE} from './armor-feedback.js';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=human-1';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {traceEnemyHit} from './game-logic.js';
import {playEnemyEvent,playLaserShot,playLaserImpact,loadCombatSamples,loadRealLaserSample} from './laser-sound.js';
export function creerArmesPied(T,{hero,scene,camera,renderer,compact,accent,getGame,getModel,vue,actif,audio}){
 const bleu=hero==='lylu',metal=(color,roughness=.54,metalness=.6)=>new T.MeshStandardMaterial({color,roughness,metalness}),glow=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const mats={dark:metal(0x17202b),iron:metal(0x45535d),black:metal(0x101a22),cyan:glow(0x58dde5),white:glow(0xcdedef),armor:metal(bleu?0x356fa6:0xb64472),armorLight:metal(bleu?0xb6d9e8:0xdec3cf),steel:metal(0x39464d),rose:glow(bleu?0x65b9ff:0xff7bab),pale:glow(0xe4f0ff),violet:glow(0x7d89ef)};
 const gloves={astraHero:hero,fabric:metal(0x222736,.86,.05),plate:mats.armor,trim:mats.armorLight,glow:mats.rose,accent:mats.cyan,metal:mats.iron};
 const weapon=buildGun({mats,gloves,sleeve:true,makeFlash:()=>{const f=new T.Mesh(new T.SphereGeometry(.062,8,6),mats.rose);f.visible=false;return f;}});
 const bras=dressRebuiltFPSArms(T,weapon,characterForId(hero),{loadHeroTexture:compact?createRefugeHeroTextureLoader(T,640):undefined});camera.add(weapon);attachViewmodelLight(camera,{rim:accent});weapon.visible=false;
 const effets=createCampaignCombatEffects(T,scene,hero,{low:compact}),verrou=createSuit6TargetLock(T,{traceEnemyHit});
 const armor=createArmorFeedback({T,scene,camera,renderer,getGame,getModel,getWeapon:()=>weapon,getLeftController:()=>null,canControl:actif,low:compact,accent,listener:()=>getGame()?.player,audio,haptic:()=>{}});
 let niveau=0;
 return {
  weapon,verrou,niveau(n){if(n===niveau)return;niveau=n;weapon.userData.setLevel?.(n);bras?.setStage(n);},
  async sons(ctx){await Promise.allSettled([loadCombatSamples(ctx),loadRealLaserSample(ctx)]);},
  champ(base,visee){const o=weaponOptic(getGame().weapon);return o?base+(magnifiedFov(base,o.magnification)-base)*visee:base;},
  bouche(out,avant){const g=getGame(),m=weapon.userData.flashFor?.(g.nextDualHand)||weapon.userData.flash;return m?m.getWorldPosition(out):out.copy(camera.position).addScaledVector(avant,.23);},
  placer(visible,visee){const g=getGame(),a=flatSightPose(weaponOptic(g.weapon),visee);weapon.position.set(a.x,a.y,a.z);weapon.rotation.set(0,a.yaw,a.roll);MELEE_POSE.apply(weapon,g);weapon.visible=visible;},
  cacher(){weapon.visible=false;verrou.clear();},montrerTout(oui){weapon.visible=!!oui;},
  image(dt,{evenements,yaw,pitch,visee,sprint,tire,camera:c,audio:ctx}){
   const g=getGame(),p=g.player;
   for(const e of evenements){effets.event(e);armor.handle(e);if(!ctx)continue;
    if(e.type==='shot'&&!e.hostile)playLaserShot(ctx,e,e.power||1,g.weapon.id);
    else if(e.type==='impact'&&!e.splash&&!e.launcher)playLaserImpact(ctx,{surface:e.surface,distance:Math.hypot(e.x-p.x,e.z-p.z),power:e.power});else playEnemyEvent(ctx,e,{game:g,yaw});}
   if(weapon.userData.index!==g.weaponIndex){weapon.userData.setVariant(g.weaponIndex);bras?.fit();}
   weapon.userData.setMovementState?.({time:g.time,dt,velocity:g.playerVelocity,yaw,pitch,grounded:p.grounded&&!p.jetpackActive,verticalSpeed:p.verticalSpeed,crouched:p.crouched,aiming:visee,sprinting:sprint,tracked:vue()==='third'});
   weapon.userData.setCombatState?.({weaponSpec:g.weapon,ammo:g.ammo[g.weaponIndex],capacity:g.weapon.capacity,time:g.time,dualState:g.dual,charge:g.charge,reloading:g.reloadRemaining>0});
   weapon.userData.setFlash?.(true,g.time);weapon.userData.animateHands?.(Number(tire),tire?.34:.18,g.reloadRemaining>0?.8:0,dt);
   effets.update(g,dt,c);armor.update(g,dt);
  }
 };
}
