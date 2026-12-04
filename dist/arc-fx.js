import {createGlove,GRIP} from './hands.js';
import {createArcControl} from './arc-controls.js';
import {createArmCannonFX} from './energy-ball-fx.js';
import {ARC,arcBusy,arcCharge,arcAimPoint} from './arc-logic.js';
import {armAccent} from './hero-arm-module.js';
import {ARM_MODULE_ANCHORS} from './arm-module-anchors.js';
// Canon à énergie du bras gauche (tenue 6), couche « montrer et faire entendre » partagée par toutes les missions, comme le
// grappin (grapple-fx.js). Le moteur (arc-logic.js) décide ; ici :
//  - la visée (game.arcAim) : bouche du canon, œil et direction de la caméra ; en casque, la main gauche suivie ;
//  - la pose à la troisième personne : bras gauche tendu vers le point visé, avant-bras roulé canon au-dessus, main ouverte
//    paume vers le bas ; le fusil, lui, est abaissé dans la main droite par le rig (drapeau arcArm, rlh-firefighter.js) ;
//  - à la première personne : avant-bras gauche et module dans le champ, fusil abaissé ;
//  - la boule (energy-ball-fx.js) : charge à la bouche, vol calé sur le projectile du moteur, impact ; sons et vibrations.
// Aucune lumière dynamique, pools fixes, aucune allocation par image.
const SIDE=new WeakMap();
export function createArcFX(T,{scene,camera,renderer,getGame=()=>null,getModel=()=>null,getWeapon=()=>null,getLeftController=()=>null,canControl=()=>true,audio=()=>null,haptic=()=>{}}={}){
 const control=createArcControl({getGame,canControl});
 let accent=0xff1f8f;const fx=createArmCannonFX(T,{scene,accent});
 // Première personne : bras gauche (gant et manche de l'arme tenue, même tenue) et module (géométries partagées avec le
 // héros), dans le repère de la caméra.
 const fpsRoot=new T.Group();fpsRoot.name='Canon à énergie / bras gauche FPS';fpsRoot.visible=false;camera?.add(fpsRoot);
 const fpsBone=new T.Group();fpsBone.name='Canon à énergie / avant-bras FPS';fpsRoot.add(fpsBone);
 const fpsModule=new T.Group();fpsModule.name='Canon à énergie / module FPS';fpsBone.add(fpsModule);
 const fpsMuzzle=new T.Object3D();fpsMuzzle.name='Canon à énergie / bouche FPS';fpsModule.add(fpsMuzzle);
 // Matières de repli quand aucune arme à la première personne n'expose les siennes (essais sans niveau).
 const handMats={fabric:new T.MeshStandardMaterial({color:0x111922,roughness:.9}),plate:new T.MeshStandardMaterial({color:0x2c3138,roughness:.42,metalness:.6}),trim:new T.MeshStandardMaterial({color:0x6c7680,roughness:.32,metalness:.75}),glow:new T.MeshBasicMaterial({color:accent,toneMapped:false}),accent:new T.MeshBasicMaterial({color:accent,toneMapped:false}),metal:new T.MeshStandardMaterial({color:0x6a7580,metalness:.75,roughness:.35})};
 let fpsGlove=null,fpsGloveSource=null,fpsModel=null,fpsLength=.25;
 const v=new T.Vector3(),w=new T.Vector3(),e=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0),want=new T.Vector3(),m=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),mat=new T.Matrix4(),eye=new T.Vector3(),forward=new T.Vector3(),muzzle=new T.Vector3(),direction=new T.Vector3(),target=new T.Vector3(),S=new T.Vector3(-1,1,1);
 // Scratch objects for the poses (no allocation per frame).
 const basis=new T.Matrix4(),basis2=new T.Matrix4(),mirrorX=new T.Matrix4().makeScale(-1,1,1),qa=new T.Quaternion(),qb=new T.Quaternion(),qw=new T.Quaternion(),qp=new T.Quaternion(),old=new T.Quaternion(),grip=new T.Vector3(...GRIP.wrist);
 const shoulder=new T.Vector3(),elbow=new T.Vector3(),hand=new T.Vector3(),dir=new T.Vector3(),pole=new T.Vector3(),joint=new T.Vector3(),reach=new T.Vector3(),wrist=new T.Vector3(),offset=new T.Vector3(),base=[0,0,0];
 const aim={origin:{x:0,y:0,z:0},eye:{x:0,y:0,z:0},forward:{x:0,y:0,z:-1},xr:false},aimPoint={x:0,y:0,z:0,distance:0};
 const shots=new Map(),impacts=new Map(),hidden=new Map(),busyGuns=new Map(),lowered=new Set(),backup=[new T.Quaternion(),new T.Quaternion()];
 let lastGame=null,amount=0,fpsAmount=0,chargeGlow=0,disposed=false;
 const put=(o,p)=>{o.x=p.x;o.y=p.y;o.z=p.z;};

 // Open hand on a glove group: fingers along `along`, back of the hand towards `back` (both in the glove's parent frame).
 // RLH frame: +Y fingers, +Z knuckles; the left hand is the mirror. Fingers first: animate() also writes the group's roll.
 function openHand(glove,along,back,relax,k=1){
  glove.userData.animate?.({grip:0,relax},.016);
  const Y=v.copy(along).multiply(S).normalize(),Z=e.copy(back).negate().multiply(S).normalize(),X=m.crossVectors(Y,Z).normalize();Z.crossVectors(X,Y).normalize();
  const native=glove.userData.rlh;if(native)native.scale.x=Math.abs(native.scale.x);
  qa.setFromRotationMatrix(basis.makeBasis(X,Y,Z));if(native)qa.multiply(qb.copy(native.quaternion).invert());
  old.copy(glove.quaternion);mat.makeRotationFromQuaternion(qa).premultiply(mirrorX);mat.decompose(offset,glove.quaternion,glove.scale);if(k<1)glove.quaternion.copy(old.slerp(glove.quaternion,k));
 }
 function placeWrist(glove,at){offset.copy(grip).multiply(glove.scale).applyQuaternion(glove.quaternion);glove.userData.setBasePosition?.(offset.subVectors(at,offset).toArray(base));}

 // ---------------------------------------------------------------- first-person forearm built from the hero's own module
 // The FPS left arm wears the same glove and sleeve as the arm holding the gun (the weapon's glove set, outfit level), so the
 // module sits on a forearm instead of floating. Built once, at the first first-person use.
 function fpsHand(){const source=getWeapon()?.userData.gloves||handMats;if(fpsGlove&&fpsGloveSource===source)return fpsGlove;
  if(fpsGlove){fpsGlove.removeFromParent();fpsGlove.userData.dispose?.();}
  fpsGloveSource=source;fpsGlove=createGlove(source,{mirror:true,sleeve:true,arm:true});fpsGlove.name='Canon à énergie / main et manche gauches FPS';fpsRoot.add(fpsGlove);return fpsGlove;}
 // The module is authored in the hero's bind pose: bone-local frame of LeftForeArm, +Y towards the hand.
 function buildFPS(model,arm){
  fpsHand();if(fpsModel===model||!arm?.loaded)return;fpsModel=model;fpsModule.clear();fpsModule.add(fpsMuzzle);
  fpsModule.position.copy(arm.root.position);fpsModule.quaternion.copy(arm.root.quaternion);fpsModule.scale.copy(arm.root.scale);
  for(const mesh of arm.root.children)if(mesh.isMesh){const c=new T.Mesh(mesh.geometry,mesh.material);c.name=mesh.name+' (FPS)';c.renderOrder=2;fpsModule.add(c);}
  fpsMuzzle.position.fromArray(ARM_MODULE_ANCHORS.cannon.muzzle);
  // Bone-local axis and the cannon's radial side, to roll the FPS forearm cannon-up.
  const bones=model.actor.bones,data=model.actor.data.bones,i=bones.indexOf(model.actor.bone('LeftForeArm')),j=bones.indexOf(model.actor.bone('LeftHand'));
  const inv=new T.Matrix4().fromArray(data[i].inverse),toHand=new T.Vector3().setFromMatrixPosition(new T.Matrix4().fromArray(data[j].inverse).invert()).applyMatrix4(inv);
  const top=new T.Vector3().fromArray(ARM_MODULE_ANCHORS.cannon.muzzle).applyMatrix4(inv);fpsLength=toHand.length();
  const a=toHand.clone().normalize(),r=top.addScaledVector(a,-top.dot(a)).normalize();SIDE.set(model,{a,r,c:new T.Vector3().crossVectors(a,r)});
 }
 // The forearm points from the lower left of the view towards the crosshair; amount 0 → 1 raises it into view.
 function poseFPS(model,k){
  const side=SIDE.get(model);if(!side)return;const s=model.root.scale.x||1;fpsRoot.scale.setScalar(s);
  axis.set(.24,.10,-1).normalize();want.set(.22,1,.10).addScaledVector(axis,-axis.dot(want)).normalize();
  // Rotation taking the bone frame (a, r, a×r) onto the view frame (axis, want, axis×want).
  basis.makeBasis(side.a,side.r,side.c).invert();basis2.makeBasis(axis,want,v.crossVectors(axis,want)).multiply(basis);fpsBone.quaternion.setFromRotationMatrix(basis2);
  // Wrist in the lower left, sliding in from below while k grows.
  wrist.set(-.235,-.215-.30*(1-k),-.56).divideScalar(s);fpsBone.position.copy(wrist).addScaledVector(axis,-fpsLength);
  // Open left hand, fingers along the forearm, back of the hand up (cannon side); the sleeve follows the forearm.
  const glove=fpsGlove;if(!glove)return;glove.userData.setLevel?.(model.equipmentLevel||6);
  openHand(glove,axis,w.copy(want),.2);placeWrist(glove,wrist);
 }

 // ---------------------------------------------------------------- third-person arm (same solve as the validated preview)
 function orient(bone,child,to){bone.updateWorldMatrix(true,true);bone.getWorldPosition(e);child.getWorldPosition(w).sub(e);m.copy(to).sub(e);if(w.lengthSq()<1e-9||m.lengthSq()<1e-9)return;bone.getWorldQuaternion(qw);bone.parent.getWorldQuaternion(qp).invert();bone.quaternion.copy(qp.multiply(q.setFromUnitVectors(w.normalize(),m.normalize()).multiply(qw)));bone.updateWorldMatrix(false,true);}
 function poseArm(model,arm,point,k){
  const a=model?.arms?.[0];if(!a)return;backup[0].copy(a.upper.quaternion);backup[1].copy(a.fore.quaternion);
  a.upper.updateWorldMatrix(true,true);a.upper.getWorldPosition(shoulder);a.fore.getWorldPosition(elbow);a.hand.getWorldPosition(hand);
  const u=shoulder.distanceTo(elbow),l=elbow.distanceTo(hand),span=u+l-.012;dir.copy(point).sub(shoulder).normalize();const along=(u*u-l*l+span*span)/(2*span);
  pole.set(0,-1,0).addScaledVector(dir,dir.y).normalize();joint.copy(shoulder).addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(Math.max(0,u*u-along*along)));
  orient(a.upper,a.fore,joint);
  a.fore.getWorldPosition(elbow);orient(a.fore,a.hand,reach.copy(point).sub(elbow).normalize().multiplyScalar(l).add(elbow));
  // Roll the forearm about its axis: cannon muzzle straight above it.
  a.fore.getWorldPosition(elbow);a.hand.getWorldPosition(hand);axis.copy(hand).sub(elbow).normalize();
  if(arm?.loaded){arm.cannon.muzzle.getWorldPosition(m).sub(elbow);m.addScaledVector(axis,-m.dot(axis)).normalize();want.copy(up).addScaledVector(axis,-up.dot(axis)).normalize();
   const roll=Math.atan2(v.copy(m).cross(want).dot(axis),m.dot(want));q2.setFromAxisAngle(axis,roll);a.fore.getWorldQuaternion(qw);a.fore.parent.getWorldQuaternion(qp).invert();a.fore.quaternion.copy(qp.multiply(q2.multiply(qw)));}
  // Blend with the animated pose while the arm rises or falls back.
  if(k<1){qw.copy(a.upper.quaternion);a.upper.quaternion.copy(backup[0]).slerp(qw,k);qw.copy(a.fore.quaternion);a.fore.quaternion.copy(backup[1]).slerp(qw,k);}
  a.upper.updateWorldMatrix(false,true);
  // Open hand, fingers along the forearm, back of the hand up (the cannon's side), in the model root's frame.
  const glove=model.freeHand;if(!glove?.userData.rlh)return;glove.visible=true;
  a.fore.getWorldPosition(elbow);a.hand.getWorldPosition(hand);axis.copy(hand).sub(elbow).normalize();want.copy(up).addScaledVector(axis,-up.dot(axis)).normalize();
  const root=model.root;root.updateMatrixWorld(true);root.getWorldQuaternion(qp).invert();
  openHand(glove,dir.copy(axis).applyQuaternion(qp),joint.copy(want).applyQuaternion(qp),.25,k);
  placeWrist(glove,root.worldToLocal(hand));
  model.actor?.skeleton.update();
 }

 // ---------------------------------------------------------------- off-hand weapon: the left pistol / support hand step aside
 function hideOffHand(model,xr){for(const gun of new Set([getWeapon(),model?.gun])){if(!gun)continue;if(!busyGuns.has(gun))busyGuns.set(gun,!!gun.userData.leftArmBusy);gun.userData.leftArmBusy=true;for(const n of [gun.userData.support,gun.userData.weaponModels?.[7]?.getObjectByName('DUO left')])if(n){if(!hidden.has(n))hidden.set(n,n.visible);n.visible=false;}}
  if(xr)for(const node of getLeftController()?.children||[]){if(node.userData.weaponModels||node.userData.rlh){if(!hidden.has(node))hidden.set(node,node.visible);node.visible=!!node.userData.rlh;}}}
 function restoreOffHand(){for(const [node,visible] of hidden)node.visible=visible;hidden.clear();for(const [gun,busy] of busyGuns){gun.userData.leftArmBusy=busy;if(gun.userData.support)gun.userData.support.visible=!!gun.userData.showSupport&&!!gun.userData.supportPoint&&!busy;}busyGuns.clear();}
 // First person: the held rifle dips out of the line of fire. The level writes its pose every frame; the dip is composed
 // when Three.js rebuilds the weapon's matrix, so no level has to know about it.
 const dipQ=new T.Quaternion(),dipE=new T.Euler(),dipP=new T.Vector3();
 function dip(weapon){if(!weapon||lowered.has(weapon))return;lowered.add(weapon);weapon.updateMatrix=function(){const k=this.userData.arcLower||0;if(k<=0)return T.Object3D.prototype.updateMatrix.call(this);
  dipP.copy(this.position).add(v.set(.03*k,-.21*k,.07*k));dipQ.setFromEuler(dipE.set(-.85*k,.18*k,.42*k)).multiply(this.quaternion);this.matrix.compose(dipP,dipQ,this.scale);this.matrixWorldNeedsUpdate=true;};}
 function undip(){for(const weapon of lowered){delete weapon.updateMatrix;weapon.userData.arcLower=0;}lowered.clear();}

 // ---------------------------------------------------------------- sound: WebAudio, generated, no sample to load
 function sound(type){const ctx=audio();if(!ctx||ctx.state!=='running')return;const t=ctx.currentTime,out=ctx.createGain();out.connect(ctx.destination);
  const noise=(d,from,to,q,gain,shape=.22)=>{const n=Math.floor(ctx.sampleRate*d),buffer=ctx.createBuffer(1,n,ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(n*shape))*(type==='arc-impact'?.55+.45*Math.sign(Math.sin(i*.045)):1);
   const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buffer;f.type='bandpass';f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+d);f.Q.value=q;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+d);src.connect(f);f.connect(g);g.connect(out);src.onended=()=>{src.disconnect();f.disconnect();g.disconnect();};src.start(t);src.stop(t+d+.02);};
  const tone=(d,from,to,gain,kind='sawtooth')=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=kind;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+Math.min(.04,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+d+.02);};
  if(type==='arc-charge'){tone(ARC.charge,140,880,.045);noise(ARC.charge,900,4200,4,.05,.9);}
  else if(type==='arc-shot'){tone(.22,1500,160,.09,'square');noise(.2,5200,700,1.4,.16);}
  else if(type==='arc-impact'){noise(.34,3600,500,.9,.17,.35);tone(.18,420,70,.06);}
  setTimeout(()=>out.disconnect(),900);}

 function reset(){for(const shot of shots.values())fx.retire(shot);shots.clear();impacts.clear();restoreOffHand();undip();amount=fpsAmount=chargeGlow=0;fpsRoot.visible=false;fx.setCharge(0);}
 return {
  handle(event){
   if(event.type==='arc-charge'){sound('arc-charge');haptic('weapon');}
   else if(event.type==='arc-shot'){sound('arc-shot');haptic('weapon');if(event.bulletId!=null&&event.origin){muzzle.set(event.origin.x,event.origin.y,event.origin.z);direction.set(event.direction.x,event.direction.y,event.direction.z).normalize();shots.set(event.bulletId,fx.fire(muzzle,direction,{speed:ARC.speed,range:ARC.range}));}}
   else if(event.type==='impact'&&event.weapon==='arc'){impacts.set(event.bulletId,{point:new T.Vector3(event.x,event.y,event.z),normal:new T.Vector3(event.normal?.x??0,event.normal?.y??1,event.normal?.z??0)});sound('arc-impact');}
  },
  update(game,dt){
   if(disposed||!game)return;if(lastGame!==game){reset();lastGame=game;}
   const hex=armAccent({id:game.characterId});if(hex!==accent){accent=hex;fx.setAccent(hex);handMats.glow.color.setHex(hex);handMats.accent.color.setHex(hex);}
   const model=getModel(),arm=model?.shadowUnit?.arm,xr=!!renderer?.xr?.isPresenting,tracked=xr&&getLeftController(),firstPerson=!!camera&&!xr&&!model?.root?.visible;
   const a=game.arc,busy=game.arcEnabled&&arcBusy(a)&&game.player.hp>0,k=arcCharge(game);
   if(game.arcEnabled){camera?.updateWorldMatrix(true,false);camera?.getWorldPosition(eye);camera?.getWorldDirection(forward);
    if(tracked){tracked.updateWorldMatrix(true,false);tracked.getWorldPosition(muzzle);tracked.getWorldDirection(forward).negate();muzzle.addScaledVector(forward,.1);eye.copy(muzzle);}}
   // Pose: arm up during the charge and the shot, back down once the rifle returns.
   const goal=busy?1:0;amount+=(goal-amount)*(1-Math.exp(-dt*(goal?18:9)));if(amount<.002)amount=0;
   if(busy||amount>0)hideOffHand(model,xr);else restoreOffHand();
   if(!xr&&!firstPerson&&model?.root?.visible&&amount>0){put(target,arcAimPoint(game,eye,forward,ARC.range,aimPoint));poseArm(model,arm,target,amount);}
   // First person: forearm in view, rifle dipped.
   if(firstPerson&&arm?.loaded)buildFPS(model,arm);
   fpsAmount=firstPerson?amount:0;fpsRoot.visible=fpsAmount>0&&fpsModel===model;if(fpsRoot.visible)poseFPS(model,fpsAmount);
   const weapon=getWeapon();if(firstPerson&&weapon&&(busy||amount>0)){dip(weapon);weapon.userData.arcLower=amount;}else if(lowered.size&&amount===0)undip();
   // Muzzle once the arm is posed: the module's cannon, the FPS forearm, or the tracked left hand in a headset.
   if(game.arcEnabled){
    if(tracked){}
    else if(fpsRoot.visible){fpsRoot.updateWorldMatrix(true,true);fpsMuzzle.getWorldPosition(muzzle);}
    else if(arm?.loaded&&model?.root?.visible)arm.aim('cannon',muzzle,direction);
    else if(model?.arms?.[0]&&model?.root?.visible){model.arms[0].hand.updateWorldMatrix(true,false);model.arms[0].hand.getWorldPosition(muzzle);}
    else{const p=game.player,c=Math.cos(p.yaw||0),s=Math.sin(p.yaw||0);muzzle.set(p.x-c*.3-s*.55,(p.elevation||0)+(p.crouched?1:1.38),p.z+s*.3-c*.55);}
    put(aim.origin,muzzle);put(aim.eye,eye);put(aim.forward,forward);aim.xr=!!tracked;game.arcAim=aim;
   }
   // Charge at the muzzle, vials and lens brightening.
   if(a?.phase==='charge'&&busy){if(!xr||tracked){direction.copy(forward);fx.setCharge(Math.max(.05,k),muzzle,direction);}chargeGlow=k;}
   else{fx.setCharge(0);chargeGlow=Math.max(0,chargeGlow-dt*2.5);}
   arm?.setCharge(chargeGlow);
   // The ball rides the engine projectile, then bursts where the engine resolved the impact.
   for(const [id,shot] of shots){const b=game.bullets.find(b=>b.id===id);if(b){v.set(b.x,b.y,b.z);fx.follow(shot,v);}else{const hit=impacts.get(id);fx.retire(shot,hit?.point,hit?.normal);shots.delete(id);impacts.delete(id);}}
   fx.update(Math.min(dt,.05));control.sync();
  },
  stats:()=>({...fx.stats(),pose:amount,fps:fpsRoot.visible,shots:shots.size}),
  dispose(){disposed=true;reset();control.dispose();fx.dispose();fpsGlove?.userData.dispose?.();for(const mat of Object.values(handMats))mat.dispose();fpsRoot.removeFromParent();}
 };
}
