import {buildGun,attachViewmodelLight,weaponOptic} from './weapons.js';
import {flatSightPose,magnifiedFov} from './optics.js';
import {characterForId} from './characters.js';
import {dressRebuiltFPSArms} from './fps-outfit-arms.js?v=n1-tenue-1';
import {createWeaponFeel,recoilPose} from './weapon-feel.js';
import {MELEE_POSE} from './armor-feedback.js';
import {createMeleeLimbFX} from './melee-limb-fx.js?v=1';

// Standard Pink Wars weapon/hand models only; no full-body suit is loaded in FPS.
export function mountRebuiltViewmodel(T,scene,camera,hero,{outfitPlates=false,loadPlates,loadHeroTexture}={}){
 const blue=hero==='lylu',accent=blue?0x4da8ff:0xff4fa1;
 const mat=(c,r=.5,m=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const mats={dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),
  cyan:glow(0x3acddd),white:glow(0xc2e5eb),armor:mat(blue?0x356fa6:0xb64472,.38,.72),
  armorLight:mat(blue?0xb6d9e8:0xdec3cf,.35,.68),steel:mat(0x3b4752,.45,.76),
  rose:glow(accent),pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
 const gloves={fabric:mat(0x222736,.9,.08),plate:mats.armor,trim:mats.armorLight,glow:mats.rose,accent:mats.cyan,metal:mats.iron};
 const gun=buildGun({mats,gloves,makeFlash:parent=>{const f=new T.Mesh(new T.SphereGeometry(.062,8,6),mats.rose);f.visible=false;parent.add(f);return f;}});
 gun.name='Pink Wars · bras et arme FPS';
 const arms=outfitPlates?dressRebuiltFPSArms(T,gun,characterForId(hero),{load:loadPlates,loadHeroTexture}):null;
 if(!camera.parent)scene.add(camera);
 camera.add(gun);
 const lights=attachViewmodelLight(camera,{rim:blue?0x5fb0ff:0xff6fb8});
 const feel=createWeaponFeel(),baseFov=camera.fov;
 let blend=0;
 let gait=0,suitLevel=1,shown=false;
 // Combo au contact : crosse, poing libre et botte, comme dans les autres niveaux.
 const limbs=createMeleeLimbFX(T,{camera,getModel:()=>({root:{visible:!shown},equipmentLevel:suitLevel}),getWeapon:()=>gun});
 const origin=new T.Vector3();
 return {
  gun,get aimBlend(){return blend;},get suitLevel(){return suitLevel;},get outfitArms(){return arms;},
  rayOrigin(fallback,hand){
   const f=gun.userData.flashFor?.(hand)||gun.userData.flash;if(!gun.visible||!f)return fallback;
   camera.updateMatrixWorld(true);f.getWorldPosition(origin);
   return origin;
  },
  events(events,aiming){for(const e of events)if(e.type==='shot'&&!e.hostile&&!e.companion)feel.fire(e.weapon,e.power,aiming);},
  update(g,{dt=0,aim=false,moving=false,firing=false,visible=true}={}){
   if(!g)return;
   gun.visible=shown=visible;limbs?.update(g,dt);
   for(const node of Object.values(lights))node.visible=visible;
   const a=gun.userData;
   const changedWeapon=a.index!==g.weaponIndex;
   if(changedWeapon){a.setVariant(g.weaponIndex);feel.reset();}
   const level=outfitPlates?(g.suitStats?.level??1):1;
   if(changedWeapon||suitLevel!==level){a.setLevel?.(level);suitLevel=level;arms?.fit();}
   if(arms?.stage!==level)arms?.setStage(level);
   blend+=(Number(visible&&aim)-blend)*(dt?1-Math.exp(-18*dt):1);
   const optic=weaponOptic(g.weapon),mag=optic?.magnification??1;
   const fov=baseFov+(magnifiedFov(baseFov,Math.max(1.16,mag))-baseFov)*blend;
   if(Math.abs(camera.fov-fov)>.025){camera.fov=fov;camera.updateProjectionMatrix();}
   if(!visible)return;
   const v=feel.update(dt),p=flatSightPose(optic,blend),r=recoilPose(g.weapon.id,v,{aiming:blend,dual:g.weapon.dual,magnification:mag});
   // Keep grips in frame in portrait; landscape retains the standard sight alignment.
   const portrait=Math.min(1,camera.aspect/.72),h=(1-blend);
   const paired=g.weapon.dual,separation=.44*Math.max(.58,portrait);
   if(paired&&a.dualLeft)a.dualLeft.position.x=-separation;
   gait+=dt*(moving?9:2.6);
   gun.position.set((paired?(separation*.50)*(1-blend*.35):p.x*portrait)+r.x+Math.sin(gait)*.006*h,p.y+r.y+(moving?Math.cos(gait*2)*.012*h:0)-(paired?.024*h:0),p.z+r.z-(1-portrait)*.22-(paired?.065*h:0));
   gun.rotation.set(r.pitch,r.yaw+p.yaw,r.roll+p.roll);MELEE_POSE.apply(gun,g);
   a.setSight?.(blend>.62,camera);
   a.setCombatState?.({weaponSpec:g.weapon,nanoReload:g.nanoReloading,ammo:g.ammo[g.weaponIndex],capacity:g.weapon.capacity,time:g.time,dualState:g.dual,
    charge:g.charge,reloading:g.reloadRemaining>0,reloadProgress:g.weapon.reload?1-g.reloadRemaining/g.weapon.reload:0,heat:v.heat,kick:v.kick,impulse:v.impulse});
   a.setFlash?.(paired||v.flash>0,g.time);
   a.animateHands?.(Number(firing),firing?.34:.18,g.reloadRemaining>0?.8:0,dt);
  }
 };
}
