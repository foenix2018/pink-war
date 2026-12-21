import {ammoDiscFromGame,createAmmoDiscPainter} from './combat-ammo-disc.js?v=munitions-pointilles-2';
import {createXRStickMotion} from './xr-stick-motion.js';
import {bindXRFrameBudget} from './xr-frame-budget.js?v=cadence-1';
import {missionVRRequested,rememberMissionVR,mountMissionVRContinuation} from './mission-view-continuity.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {createXRShieldButton} from './xr-shield-button.js';
import {syncTrackedHands} from './xr-hands.js';
import {shotIntersection} from './world-collision.js';
import {createXRPauseMenu,createXRJournal} from './xr-pause-menu.js';
import {createMagnifiedSight} from './magnified-sight.js';
import {hapticPlan,buzz} from './haptics.js';
import {recoilPose} from './weapon-feel.js';
import {weaponOptic} from './weapons.js';
import {sightPoint,eyeAlignedSight,trackedBarrelRay} from './sight-line.js';

export async function immersiveRendererPreferred(){
 let timer;try{return !!(globalThis.isSecureContext&&navigator.xr&&await Promise.race([navigator.xr.isSessionSupported('immersive-vr'),new Promise(resolve=>{timer=setTimeout(()=>resolve(false),1500);})]));}catch{return false;}finally{clearTimeout(timer);}
}
// Screen missions keep their actual world, simulation, inventory and progress in XR.
export function createMissionXR({getWorld,onFrame,onPause,onResume,onHome,onExit=()=>{},isPaused=()=>false,getYaw=()=>0,setYaw=()=>{},skillsInput=()=>false,canEnter=()=>true}){
 let session=null,rig=null,busy=false,blocked=true,previous=new Map(),entries=[],menu=null,scope=null,yaw=0,controls=null,hud=null,reading=null,closeReading=null,readingDismissible=true,opticalEye=null,shieldButton=null,grappleButton=null,arcButton=null,continuation=null,chapterEnded=false;
 const stickMotion=createXRStickMotion();
 const down=b=>!!b?.pressed||(b?.value||0)>.15,adsScratch={},sightScratch={},aimScratch={};
 // The right eye looks through the optic of the right-hand weapon (XR eye cameras carry world matrices only).
 const eyeCamera=()=>{const w=getWorld(),source=session&&w.renderer.xr.getCamera(w.camera).cameras?.[1];if(!source)return null;const eye=opticalEye ||=new w.T.PerspectiveCamera();eye.matrixAutoUpdate=false;eye.matrix.copy(source.matrixWorld);eye.matrixWorld.copy(source.matrixWorld);eye.matrixWorldInverse.copy(source.matrixWorld).invert();eye.projectionMatrix.copy(source.projectionMatrix);eye.projectionMatrixInverse.copy(source.projectionMatrixInverse);return eye;};
 const raised=hand=>{const g=getWorld().game;return hand==='right'&&!!controls?.aim&&!g?.weapon?.dual&&!g?.weapon?.melee;};
 const api={get active(){return !!session;},get yaw(){return yaw;},get controls(){return controls;},get entries(){return entries;},
  async enter(){
   if(session){await api.leaveVR();return;}if(busy)return;
   if(!canEnter())throw Error('Le secteur est encore en préparation. Réessayez dans un instant.');
   const w=getWorld();if(!w?.game||!w.renderer)throw Error('Le secteur est encore en préparation.');
   if(!globalThis.isSecureContext||!navigator.xr)throw Error('Ouvrez ce lien HTTPS dans Meta Quest Browser pour utiliser la VR.');
   if(!w.renderer.isWebGLRenderer)throw Error('Le casque a été branché après le lancement. Relancez la mission depuis l’accueil avec le bouton VR.');
   // requestSession is invoked synchronously inside the user's click.
   const pending=navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor'],optionalFeatures:['bounded-floor']});busy=true;
   let opened;try{
    opened=await pending;session=opened;const {T,scene,camera,renderer}=w;yaw=getYaw();rig=new T.Group();scene.add(rig);rig.add(camera);camera.clearViewOffset();camera.position.set(0,0,0);camera.rotation.set(0,0,0);renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor?.(.9);renderer.xr.setFoveation?.(.55);
    entries=[0,1].map(index=>{const ray=renderer.xr.getController(index),anchor=new T.Group(),mount=new T.Group();anchor.matrixAutoUpdate=false;anchor.visible=false;rig.add(ray,anchor);anchor.add(mount);mount.position.set(0,-.012,.018);const gun=w.createGun(),bare=w.createHand();gun.userData.recoilTracked=true;gun.userData.showSupport=false;if(gun.userData.support)gun.userData.support.visible=false;mount.add(gun,bare);return{ray,anchor,mount,gun,bare,source:null,tracked:false};});
    shieldButton=createXRShieldButton(T,scene,{getGame:()=>getWorld().game,haptic:()=>api.haptic('weapon')});
    grappleButton=createXRShieldButton(T,scene,{kind:'grapple',getGame:()=>getWorld().game,onToggle:()=>getWorld().game.toggleGrapple(),haptic:()=>api.haptic('weapon')});
    // Tenue 6 : le bouton ARC arme la gâchette gauche sur le canon à énergie du bras gauche (boule tirée là où pointe la main).
    arcButton=createXRShieldButton(T,scene,{kind:'arc',getGame:()=>getWorld().game,onToggle:()=>{const g=getWorld().game;g.arcArmedXR=!g.arcArmedXR;return true;},haptic:()=>api.haptic('weapon')});
    menu=createXRPauseMenu(T,scene,{accent:w.accent,onResume:()=>{blocked=true;onResume();},onHome:()=>void api.home(),onExit:()=>void api.leaveVR(),onShield:w.game.projectedShieldsEnabled?()=>{if(w.game.player.shield<=0)return;blocked=true;onResume();w.game.toggleProjectedShield?.();}:null,shieldLabel:()=>w.game.player.shield<=0?'BOUCLIER EN RECHARGE':w.game.player.shieldDeployed?'REPLIER LE BOUCLIER':'ACTIVER LE BOUCLIER'});
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=112;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const plane=new T.Mesh(new T.PlaneGeometry(.42,.091875),new T.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));plane.position.set(0,-.27,-1.05);plane.renderOrder=100;plane.frustumCulled=false;camera.add(plane);hud={canvas,texture,plane,key:'',paintAmmo:createAmmoDiscPainter()};
    opened.addEventListener('end',finish,{once:true});opened.addEventListener('visibilitychange',()=>{if(opened.visibilityState!=='visible'){blocked=true;onPause();}});
    document.body.classList.add('xr-mode');await renderer.xr.setSession(opened);renderer.setAnimationLoop(bindXRFrameBudget(renderer,opened,onFrame,{active:()=>!isPaused()&&!reading}));stickMotion.reset();rememberMissionVR(true);continuation?.hide();blocked=true;previous.clear();onResume();api.syncPose();
   }catch(error){if(opened)await opened.end().catch(()=>{});if(session)finish();throw error;}finally{busy=false;}
  },
  syncPose(){if(!session)return;const w=getWorld(),p=w.game.player;rig.position.set(p.x,(w.playerElevation?.()??p.elevation)||0,p.z);rig.rotation.y=yaw;rig.updateMatrixWorld(true);w.renderer.xr.updateCamera(w.camera);if(w.weapon)w.weapon.visible=false;if(w.soldier)w.soldier.visible=false;},
  input(frame,dt){
   const w=getWorld(),T=w.T;syncTrackedHands(entries,session,frame,w.renderer.xr.getReferenceSpace());api.syncPose();
   const left=entries.find(e=>e.source?.handedness==='left'),right=entries.find(e=>e.source?.handedness==='right');const lp=left?.source?.gamepad,rp=right?.source?.gamepad;
   const edge=(name,value)=>{const hit=value&&!previous.get(name);previous.set(name,value);return hit;};
   const pause=edge('pause',!!left?.tracked&&down(lp?.buttons[4]));if(pause){blocked=true;if(reading){if(readingDismissible)api.closeJournal();}else if(!session.visibilityState||session.visibilityState==='visible'){isPaused()?onResume():onPause();}}
   const trigger=down(rp?.buttons[0]),leftTrigger=down(lp?.buttons[0]);
   if(!trigger&&!leftTrigger&&right?.tracked)blocked=false;
   // A lost right-hand tracking sample blocks firing, but must not
   // re-pause the mission after an explicit X-button resume.
   if(!right?.tracked)blocked=true;
   if(session.visibilityState&&session.visibilityState!=='visible'){
     blocked=true;if(!isPaused())onPause();
   }
   const reload=edge('reload',down(rp?.buttons[5])),next=edge('next',down(lp?.buttons[5])),jump=edge('jump',down(rp?.buttons[4])),interact=edge('interact',down(lp?.buttons[3]));
   // Armour layer: right stick click strikes; the left index trigger throws a charge unless it fires the second pistol.
   const arcArmed=!!(w.game.arcArmedXR&&w.game.arcEnabled),arcShot=edge('arc',arcArmed&&leftTrigger);if(!w.game.arcEnabled)w.game.arcArmedXR=false;
   const melee=edge('melee',down(rp?.buttons[3])),charge=edge('charge',leftTrigger&&!w.game.weapon?.dual&&!arcArmed);
   if(reading){stickMotion.reset();shieldButton?.update({trigger});grappleButton?.update({trigger});arcButton?.update({trigger});menu.update({active:false});reading.update(w.camera,right?.ray,trigger);blocked=true;return controls={x:0,z:0,fire:false,leftFire:false,jump:false,aim:false,sprint:false};}
   const consumed=menu.update({active:isPaused(),camera:w.camera,ray:right?.tracked?right.ray:null,trigger:right?.tracked?trigger:false});
   if(consumed){stickMotion.reset();shieldButton?.update({trigger});grappleButton?.update({trigger});arcButton?.update({trigger});blocked=true;controls={x:0,z:0,fire:false,leftFire:false,jump:false,aim:false,sprint:false};return controls;}
   const skillsConsumed=!isPaused()&&skillsInput({T,scene:w.scene,camera:w.camera,left:left?.anchor,right:right?.ray,trigger:trigger&&!blocked,enabled:!!right?.tracked});
   const shieldConsumed=shieldButton?.update({active:!isPaused()&&!skillsConsumed&&!!left?.tracked&&!!right?.tracked,left:left?.anchor,ray:right?.ray,camera:w.camera,trigger});
   const grappleConsumed=grappleButton?.update({active:!isPaused()&&!skillsConsumed&&!shieldConsumed&&!!left?.tracked&&!!right?.tracked,left:left?.anchor,ray:right?.ray,camera:w.camera,trigger});
   const arcConsumed=arcButton?.update({active:!isPaused()&&!skillsConsumed&&!shieldConsumed&&!grappleConsumed&&!!left?.tracked&&!!right?.tracked,left:left?.anchor,ray:right?.ray,camera:w.camera,trigger});
   if(consumed||skillsConsumed||shieldConsumed||grappleConsumed||arcConsumed){stickMotion.reset();blocked=true;controls={x:0,z:0,fire:false,leftFire:false,jump:false,aim:false,sprint:false};return controls;}
   if(isPaused()||session.visibilityState&&session.visibilityState!=='visible'){stickMotion.reset();blocked=true;return controls={x:0,z:0,fire:false,leftFire:false,jump:false,aim:false,sprint:false};}
   if(reload){w.game.reload();blocked=true;}if(next){w.game.cycleWeapon();blocked=true;}
   // Armed cannon: the left trigger fires the energy ball from the tracked left hand (aim written by arc-fx.js).
   if(arcShot&&left?.tracked)w.game.triggerArc(w.game.arcAim);
   const axis=v=>Math.abs(v||0)>.16?v:0;yaw-=axis(rp?.axes?.[2]||0)*1.8*dt;setYaw(yaw);api.syncPose();
   const forward=new T.Vector3();w.camera.getWorldDirection(forward);const moveYaw=Math.atan2(-forward.x,-forward.z);
   const motion=stickMotion.read(lp?.axes,{tracked:!!left?.tracked,grip:!!right?.tracked&&down(rp?.buttons[1])});
   return controls={...motion,moveYaw,yaw,jump:down(rp?.buttons[4]),jumpPressed:jump,interact,fire:trigger&&!blocked,leftFire:leftTrigger&&!blocked&&!arcArmed,melee,charge:charge&&!blocked,aim:down(lp?.buttons[1])};
  },
  aim(hand='right'){
   const w=getWorld(),T=w.T,e=entries.find(e=>e.source?.handedness===hand),source=e?.ray||w.camera;
   const scratch=aimScratch[hand]||=( {origin:new T.Vector3(),direction:new T.Vector3(),quaternion:new T.Quaternion(),head:new T.Vector3()} );
   const {origin,direction,quaternion,head}=scratch;
   if(e?.gun){
     if(e.gun.userData.index!==w.game.weaponIndex)e.gun.userData.setVariant?.(w.game.weaponIndex);
     trackedBarrelRay(T,e.gun,scratch);
   }else{
     source.updateWorldMatrix(true,false);source.getWorldPosition(origin);
     source.getWorldQuaternion(quaternion);direction.set(0,0,-1).applyQuaternion(quaternion);
   }
   w.camera.getWorldPosition(head);const distance=head.distanceTo(origin);let near=1;
   for(const box of w.obstacles||[]){const hit=shotIntersection(head,origin,box);if(hit!==null)near=Math.min(near,hit);}
   if(near<1)origin.lerpVectors(head,origin,Math.max(0,near-.025/Math.max(distance,.001)));
   // A raised optic meets the same point indicated by the correct XR eye.
   const eye=raised(hand)&&eyeCamera();
   if(eye){
     const line=eyeAlignedSight(T,eye.matrixWorld,null,sightScratch);
     direction.copy(sightPoint(T,line.eye,line.forward,{obstacles:w.obstacles,enemies:w.game.enemies})).sub(origin).normalize();
   }
   return{origin,direction};
  },
  gun(hand='right'){return entries.find(e=>e.source?.handedness===hand&&e.tracked)?.gun;},
  get reading(){return !!reading;},
  showJournal(entry,close){const w=getWorld();reading?.dispose();closeReading=close;readingDismissible=entry.dismissible!==false;reading=createXRJournal(w.T,w.scene,entry,()=>api.closeJournal());blocked=true;},
  closeJournal(){reading?.dispose();reading=null;const close=closeReading;closeReading=null;close?.();blocked=true;},
  update(dt,feel={},flash=0){
   if(!session)return;const w=getWorld(),g=w.game;api.syncPose();
   for(const e of entries){const hand=e.source?.handedness,main=hand==='right',armed=main||!!g.weapon.dual;const grip=e.source?.gamepad?.buttons?.[1]?.value||0,trigger=e.source?.gamepad?.buttons?.[0]?.value||0;const gun=e.gun,reload=g.reloadRemaining?1-g.reloadRemaining/g.weapon.reload:0;
    gun.visible=!!(e.tracked&&armed);e.bare.visible=!!(e.tracked&&!armed);e.bare.scale.x=(hand==='left'?-1:1)*Math.abs(e.bare.scale.x);gun.scale.x=hand==='left'?-1:1;
    const level=g.suitStage||g.hideoutArmorLevel||g.equipment?.level||1;
    if(e.gloveStage!==level){gun.userData.setLevel?.(level);e.bare.userData.setLevel?.(level);e.gloveStage=level;}
    if(gun.userData.index!==g.weaponIndex)gun.userData.setVariant?.(g.weaponIndex);
    gun.userData.setCombatState?.({weaponSpec:g.weapon,nanoReload:g.nanoReloading,time:g.time,ammo:g.ammo[g.weaponIndex],capacity:g.weapon.capacity,dualState:g.weapon.dual?{...g.dual,shotAt:{right:g.dual.shotAt[hand],left:-Infinity}}:g.dual,reloading:g.reloadRemaining>0,reloadProgress:reload,charge:g.charge,heat:feel.heat||0,kick:feel.kick||0,bladeHeld:!blocked&&trigger>.15});
    const pose=recoilPose(g.weapon.id,feel,{tracked:true,dual:!!g.weapon.dual,aiming:Number(!!controls?.aim)});
    gun.rotation.set(pose.pitch+(g.nanoReloading?0:reload)*Math.PI/2-(g.weapon.melee?.55:0),pose.yaw,pose.roll);gun.position.set(pose.x,pose.y,.024+pose.z);
    if(gun.userData.palm)gun.position.sub(gun.userData.palm.clone().applyEuler(gun.rotation)).add(new w.T.Vector3(.015,-.014,0));
    // Optic raised (left grip): the sight's centre comes onto the right eye's axis, as in the Arena.
    const eye=main&&!reload&&raised(hand)&&eyeCamera();
    if(eye){const sight=eyeAlignedSight(w.T,eye.matrixWorld,gun.userData.optics?.[g.weaponIndex]?.cfg||weaponOptic(g.weapon),adsScratch);gun.parent.updateWorldMatrix(true,false);gun.position.copy(gun.parent.worldToLocal(sight.position.clone()));gun.quaternion.copy(gun.parent.getWorldQuaternion(new w.T.Quaternion()).invert().multiply(sight.quaternion));}
    gun.userData.hand?.userData.animate?.({grip:.96,trigger,reload:0},dt,hand==='left'?-1:1);e.bare.userData.animate?.({grip,trigger,reload:0},dt,hand==='left'?-1:1);gun.userData.setFlash?.(!isPaused()&&flash>0,g.time);gun.userData.setSight?.(!!controls?.aim&&!g.reloadRemaining,eyeCamera()||w.camera);
   }
   if(hud){
    const objective=w.objective?.()||'',ammo=ammoDiscFromGame(g);
    const key=[Math.ceil(g.player.hp),ammo.count,ammo.slots,ammo.melee,ammo.operation,objective].join('|');
    hud.plane.visible=!isPaused();
    if(hud.key!==key){
      hud.key=key;const c=hud.canvas.getContext('2d');c.clearRect(0,0,512,112);
      c.fillStyle='#101c29e8';c.beginPath();c.roundRect(0,0,248,112,18);c.fill();
      c.fillStyle='#becbd4';c.font='16px '+DOTO_CANVAS;c.fillText('SANTÉ',22,28);
      c.fillStyle='white';c.font='bold 45px '+DOTO_CANVAS;c.fillText(String(Math.ceil(g.player.hp)),22,objective?72:83);
      hud.paintAmmo(c,340,0,92,ammo,w.character?.accent||'#f58cbb');
      if(objective){c.font='500 17px system-ui';c.fillText(objective,22,97,468);}
      hud.texture.needsUpdate=true;
    }
   }
  },
  renderScope(){const w=getWorld(),gun=api.gun();if(controls?.aim&&!isPaused()&&gun?.userData.optics?.[w.game.weaponIndex]){scope ||=createMagnifiedSight(256);scope.render({renderer:w.renderer,scene:w.scene,gun,eyeCamera:eyeCamera()||w.camera,active:true,hide:[rig,hud?.plane,menu?.mesh]});}else scope?.release();},
  haptic(type,arg,hand='right'){try{if(JSON.parse(localStorage.getItem('pink-war-vr')||'{}').haptics===false)return;}catch{}const pulse=hapticPlan(type,arg).main;if(pulse)buzz(entries.find(e=>e.source?.handedness===hand)?.source?.gamepad,pulse);},
  async exit(){await session?.end();},
  async leaveVR(){rememberMissionVR(false,{clearURL:true});continuation?.hide();await api.exit();},
  async home(){await api.exit();onHome();}
 };
 function finish(){if(!session)return;const w=getWorld();session=null;w.renderer.setAnimationLoop(null);w.scene.add(w.camera);reading?.dispose();reading=null;menu?.dispose();menu=null;shieldButton?.dispose();shieldButton=null;grappleButton?.dispose();grappleButton=null;arcButton?.dispose();arcButton=null;scope?.dispose();scope=null;if(hud){hud.plane.removeFromParent();hud.plane.geometry.dispose();hud.plane.material.dispose();hud.texture.dispose();hud=null;}
  for(const e of entries){e.gun.userData.disposeDynamic?.();e.bare.userData.dispose?.();e.ray.removeFromParent();}entries=[];rig?.removeFromParent();rig=null;w.renderer.xr.enabled=false;document.body.classList.remove('xr-mode');setYaw(yaw);onPause();onExit();
 }
  if(typeof document!=='undefined'){
  document.addEventListener?.('pink-wars-mission-debrief',()=>{chapterEnded=true;continuation?.hide();void api.exit().catch(()=>{});});
  if(missionVRRequested()&&navigator.xr){
   void immersiveRendererPreferred().then(supported=>{
    if(!supported||chapterEnded||session)return;
    const enter=()=>{const w=getWorld();if(w?.renderer&&!w.renderer.isWebGLRenderer){const url=new URL(location.href);url.searchParams.set('renderer','webgl');url.searchParams.set('vr','1');location.replace(url);return;}return api.enter();};
    continuation=mountMissionVRContinuation({enter});continuation.show();
   });
  }
 }
 return api;
}
