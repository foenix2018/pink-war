import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
// Convergence V32: reuse actual campaign equipment and movement presentation.
// This adapter neither adds geometry to the level nor creates new player assets.
import {installPinkWarsSoldier} from './level2-player.js';
import {buildGun,weaponOptic,attachViewmodelLight} from './weapons.js';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {readPreferredView,savePreferredView,normalizeView} from './view-options.js';
import {heroFlightFlags} from './hero-capabilities.js';
import {flatSightPose,magnifiedFov} from './optics.js';
import {createWeaponFeel} from './weapon-feel.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {tpsAimFrame,tpsShotRay} from './third-person-aim.js?v=1';
import {segmentBox} from './game-logic.js';
import {createPlayerCover} from './player-cover.js?v=low-cover-1';
import {presentationMeleeBlow} from './melee-body-contact.js';
import {createLocalHeroMotion} from './campaign-hero-motion.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function groundedPosition(game,position,yaw){
  const p=game.player||{};
  if(!position||position===p)return {...p,yaw};
  return {...p,...position,elevation:Number.isFinite(position.elevation)?position.elevation:Number.isFinite(position.y)?position.y:p.elevation,yaw,
    grounded:position.grounded??(position.state==='climb'||position.state==='cross'?true:p.grounded)};
}
export function createV32Player(T,scene,camera,game,characterId='ghju',{notice=()=>{},initialView=readPreferredView(),loadHeroTexture,low=false}={}){
  const blue=characterId==='lylu',accent=blue?0x4da8ff:0xff4fa1;
  const mat=(c,r=.6,m=.4)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
  const materials={monster:mat(0x3d4955,.62,.48),monsterFace:mat(0x0b1119,.5,.4),cyan:glow(0xff3a4c),rose:glow(0xff4fa1),violet:glow(0xff6a3d),pale:glow(0xffc2c8)};
  const pm={dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),cyan:glow(0x3acddd),white:glow(0xc2e5eb),armor:mat(blue?0x356fa6:0xb64472,.38,.72),armorLight:mat(blue?0xb6d9e8:0xdec3cf,.35,.68),steel:mat(0x3b4752,.45,.76),rose:glow(accent),pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
  const gloves={fabric:mat(0x222736,.9,.08),plate:pm.armor,trim:pm.armorLight,glow:pm.rose,accent:pm.cyan,metal:pm.iron};
  const cover=createPlayerCover();
  const travelClock=createLocalHeroMotion();let bodyPresented=false,lastExterior=null,lastPresented=null;
  const feel=createWeaponFeel(),diag={rig:false,weapon:false,companion:false,errors:[]};
  let rig=null,weapon=null,companion=null,disposed=false,requested=normalizeView(initialView),view='fps',ads=0,lastAmmo=null,lastIndex=-1,flashUntil=0,climbing=false,lastTime=-Infinity,presentationVelocity={x:0,z:0};
  const muzzle=new T.Vector3(),aimDir=new T.Vector3(),worldMuzzle=new T.Vector3();
  const muzzleLight=new T.PointLight(accent,0,2.4,2);muzzleLight.name='Campaign muzzle glow';scene.add(muzzleLight);
  function ownGun(g){if(weapon){weapon.removeFromParent();weapon.userData.disposeDynamic?.();}weapon=g;camera.add(g);g.position.set(.19,-.24,-.56);g.userData.setVariant?.(game.weaponIndex);diag.weapon=true;}
  // The initial gun is the same campaign fallback; never a proxy capsule.
  try{ownGun(buildGun({mats:pm,gloves,makeFlash:parent=>{
    const f=new T.Mesh(new T.SphereGeometry(.07,8,6),pm.rose);f.visible=false;parent.add(f);return f;
  }}));}catch(e){diag.errors.push('Arme : '+e.message);}
  const lights=attachViewmodelLight(camera,{rim:blue?0x5fb0ff:0xff6fb8});
  try{companion=createCampaignPlayerCompanion(T,scene,characterId);diag.companion=true;}catch(e){diag.errors.push('Sonde : '+e.message);}
  function setView(next,{save=true}={}){
    requested=normalizeView(next);if(save)savePreferredView(requested);
    if(requested==='third'&&!rig){view='fps';notice('Personnage Shadow Unit en cours de chargement',2);return false;}
    if(view!==requested){bodyPresented=false;travelClock.reset();}
    view=requested;if(view!=='third')cover.show(false);visibility();return true;
  }
  function visibility(){if(weapon)weapon.visible=view==='fps'&&!climbing;if(rig)rig.model.root.visible=view==='third'&&!climbing;for(const light of Object.values(lights||{}))if(light)light.visible=view==='fps'&&!climbing;}
  const ready=(async()=>{
    try{
      const model=await installPinkWarsSoldier(T,scene,characterId,materials,{loadHeroTexture});
      if(disposed){model.dispose();return diag;}
      rig=model;diag.rig=true;rig.model.setWeapon(game.weaponIndex);rig.model.setLevel(game.hideoutArmorLevel||1);
      try{ownGun(model.createGun());}catch(e){diag.errors.push('Armes Shadow Unit : '+e.message);}
      setView(requested,{save:false});
    }catch(e){diag.errors.push('Personnage Shadow Unit : '+e.message);console.warn('[Convergence V32]',e);}
    return {...diag,errors:[...diag.errors]};
  })();
  function cameraPose({position=game.player,yaw=0,pitch=0,obstacles=game.obstacles||[],aim=false}={}){
    const p=groundedPosition(game,position,yaw),eye=blue?1.71:1.61;
    climbing=p.state==='climb'||p.state==='cross';
    const cameraYaw=climbing?yaw*.13:yaw,normal=view==='third'&&!climbing?64:72,optic=weaponOptic(game.weapon);
    camera.fov=normal+(optic?(magnifiedFov(normal,optic.magnification)-normal)*ads:0);
    camera.rotation.set(pitch+feel.state.pitch*.18,cameraYaw+feel.state.yaw*.07,0,'YXZ');
    const stance=visualStance(camera,p,game.time,{obstacles,standing:eye,tracked:climbing});
    if(view==='fps'||climbing){resetShoulderBoom(camera);camera.position.set(p.x,p.elevation+eye-.55*stance,p.z);if(!climbing)applyFPSCameraMotion(camera,game,{player:p,yaw,velocity:position===game.player?game.playerVelocity:presentationVelocity});else camera.userData.fpsMotion?.driver.reset();}
    else{
      const start={x:p.x,y:p.elevation+eye-.2-.45*stance,z:p.z},dist=4.2;
      const end={x:p.x+Math.sin(yaw)*dist*Math.cos(pitch)+Math.cos(yaw)*.65,y:start.y-Math.sin(pitch)*dist,z:p.z+Math.cos(yaw)*dist*Math.cos(pitch)-Math.sin(yaw)*.65};
      cover.cameraEnd(end);
      start.y=Math.max(p.elevation+.35,start.y);end.y=Math.max(p.elevation+.35,end.y);
      const near=smoothShoulderBoom(camera,shoulderClearance(start,end,obstacles),game.time,start);
      camera.position.set(start.x+(end.x-start.x)*near,Math.max(p.elevation+.35,start.y+(end.y-start.y)*near),start.z+(end.z-start.z)*near);
    }
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);visibility();return camera;
  }
  function aimRay({obstacles=game.obstacles||[],enemies=game.enemies||[]}={}){
    if(view==='third'&&!climbing&&rig)return tpsShotRay(T,{camera,model:rig.model,hand:game.nextDualHand,obstacles,enemies,origin:muzzle,direction:aimDir});
    camera.updateMatrixWorld(true);camera.getWorldDirection(aimDir);muzzle.copy(camera.position).addScaledVector(aimDir,.21);return {origin:muzzle,direction:aimDir};
  }
  function update({position=game.player,yaw=0,pitch=0,moving=false,sprint=false,fire=false,aim=false,dt=.016,active=true,audioContext=null,weaponIndex=game.weaponIndex,obstacles=game.obstacles||[],view:next}={}){
    if(disposed)return;
    dt=clamp(Number(dt)||0,0,.05);if(next&&normalizeView(next)!==requested)setView(next);
    const p=groundedPosition(game,position,yaw),spec=game.weapon||{},ammo=game.ammo?.[weaponIndex],time=Number(game.time)||0;
    climbing=p.state==='climb'||p.state==='cross';
    const exterior=position!==game.player,bodyVisible=view==='third'&&!climbing&&!!rig;
    const reveal=bodyVisible&&!bodyPresented;
    const changed=lastExterior!==null&&lastExterior!==exterior,resetTime=lastTime>time;
    const motionDt=Number.isFinite(lastTime)&&!changed&&!resetTime?clamp(time-lastTime,0,dt):0;
    const travel=travelClock.sample(p,{dt:motionDt,sprint,active:active&&motionDt>0,snap:changed||resetTime||reveal,suppressed:climbing,
      ground:bodyVisible&&!exterior&&typeof game.footGroundHeight==='function'?(x,z,y)=>game.footGroundHeight(x,z,y):undefined});
    bodyPresented=bodyVisible;lastExterior=exterior;lastPresented=p;
    if(resetTime){lastAmmo=null;lastIndex=-1;flashUntil=0;feel.reset();}lastTime=time;
    if(lastIndex===weaponIndex&&Number.isFinite(lastAmmo)&&Number.isFinite(ammo)&&ammo<lastAmmo){feel.fire(spec.id,1,ads>.5);flashUntil=time+.06;}
    if(lastIndex!==weaponIndex)feel.reset();lastAmmo=ammo;lastIndex=weaponIndex;feel.update(dt);
    ads+=(Number(!!aim&&active&&!climbing)-ads)*(1-Math.exp(-dt*13));
    visibility();
    const state={weaponSpec:spec,nanoReload:game.nanoReloading,ammo:ammo??0,capacity:spec.capacity??1,time,dualState:game.dual,charge:game.charge,reloading:game.reloadRemaining>0,reloadProgress:spec.reload?clamp(1-game.reloadRemaining/spec.reload,0,1):0,heat:feel.state.heat,kick:feel.state.kick,impulse:feel.state.impulse};
    const pose=flatSightPose(weaponOptic(spec),ads),held=spec.dual?{yaw:0,kick:0,pitch:0}:feel.state;
    presentationVelocity=travel.velocity;
    if(weapon){
      if(weapon.userData.index!==weaponIndex)weapon.userData.setVariant?.(weaponIndex);
      weapon.position.set(pose.x+held.yaw*.15,pose.y-held.kick*.18,pose.z+held.kick);weapon.rotation.set(held.pitch,held.yaw+pose.yaw,-held.yaw*.35+pose.roll);
      weapon.userData.setMovementState?.({time,dt,velocity:presentationVelocity,yaw,pitch,grounded:p.grounded&&!p.jetpackActive,verticalSpeed:p.verticalSpeed,crouched:p.crouched,aiming:ads,sprinting:sprint,tracked:!active||climbing||view!=='fps'});
      weapon.userData.setSight?.(ads>.55,camera);weapon.userData.setCombatState?.(state);
      weapon.userData.setFlash?.(active&&!climbing&&time<flashUntil,time);
      weapon.userData.animateHands?.(Number(fire&&active&&!climbing),fire?.34:.18,game.reloadRemaining>0?.8:0,dt);

    }
    if(rig){const model=rig.model,exteriorMelee=presentationMeleeBlow(game);
      model.root.position.set(p.x,p.elevation,p.z);cover.place(model.root);model.root.rotation.y=cover.yaw(yaw);
      if(model.weapon!==weaponIndex)model.setWeapon(weaponIndex);
      if(game.hideoutArmorLevel&&model.equipmentLevel!==game.hideoutArmorLevel)model.setLevel(game.hideoutArmorLevel);
      model.gun.userData.setCombatState?.(state);model.gun.userData.setFlash?.(active&&!climbing&&time<flashUntil,time);
      if(bodyVisible&&(motionDt>0||reveal||changed||resetTime))model.animate(time,travel.moving,feel.state.pitch,0,Number(fire&&active&&!climbing),motionDt||.016,{...heroFlightFlags(p),...travel,...(exteriorMelee?{melee:exteriorMelee}:{}),firing:!!fire&&active&&!climbing,aim:ads>.2,...tpsAimFrame(T,{camera,enabled:view==='third'&&!climbing,aiming:!!aim||!!fire,game,enemies:game.enemies,obstacles})});
    }
    // Escort follows actual valley coordinates as well as native interior player.
    if(companion){const gun=view==='third'&&!climbing?rig?.model.gun:weapon;companion.update(dt,{game,camera,active:false,escort:active,followPlayer:p,audioContext,reloadGun:active?gun:null});}
    // Real point light at the selected muzzle, not the camera.
    const flashGun=view==='third'?rig?.model.gun:weapon;
    muzzleLight.intensity=0;
    if(flashGun&&active&&time<flashUntil&&!climbing&&!spec.melee){
      const tip=flashGun.userData.flashFor?.(game.nextDualHand)||flashGun.userData.flash;
      if(tip?.parent){tip.getWorldPosition(worldMuzzle);muzzleLight.position.copy(worldMuzzle);muzzleLight.intensity=8*Math.max(0,(flashUntil-time)/.06);}
    }
  }
  function coverStep(options){return cover.step(game.player,game.obstacles,{...options,allow:!!options.allow&&view==='third'&&!!rig});}
  function clearCover(){cover.show(false);}
  function dispose(){if(disposed)return;disposed=true;cover.dispose();muzzleLight.removeFromParent();weapon?.removeFromParent();weapon?.userData.disposeDynamic?.();companion?.dispose?.();rig?.dispose?.();for(const light of Object.values(lights||{}))light?.removeFromParent?.();if(camera.userData.viewmodelLight===lights)delete camera.userData.viewmodelLight;weapon=rig=companion=null;}
  const api={ready,update,cameraPose,aimRay,coverStep,clearCover,setView,toggleView:()=>setView(requested==='third'?'fps':'third'),dispose,get view(){return view;},get requestedView(){return requested;},get rig(){return rig;},get weapon(){return weapon;},get companion(){return companion;},diagnostics:()=>({...diag,errors:[...diag.errors]})};
  // Read only diagnostic of the actual packed campaign's native host.
  if(new URLSearchParams(globalThis.location?.search||'').has('debug'))globalThis.__PW_M20_MOTION={snapshot:()=>{const p=lastPresented,m=rig?.model;return p&&{time:game.time,player:{x:p.x,y:p.elevation,z:p.z},root:m?.root.position.toArray()||null,visible:!!m?.root.visible,motion:m?.nativeMotion||null,speed:m?.locomotion?.speed??null,distance:m?.locomotion?.gait?.distance??null,crouched:!!p.crouched,grounded:p.grounded!==false,exterior:lastExterior,climbing,view};}};
  return api;
}
