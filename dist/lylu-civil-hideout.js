import {capRefugeGltfImages} from './refuge-civil-textures.js';
import {TREADMILL_SPEED} from './hideout-fitness.js';
import {createAthleticShape} from './hero-athletic-shape.js?v=makehuman-reference';
import {createLyluCivilShape,hasLyluCivilGarments} from './lylu-civil-fit.js?v=planche-1';
import {createCivilPosture,postureWeight} from './lylu-civil-posture.js?v=lylu-upright-3';
import {createBackRack} from './hero-gear.js?v=carry-flat-1';
import {carryThighLandmark,civilCarrySurface} from './hero-carry-layout.js?v=1';
import * as T from './vendor/three.webgpu.min.js';
import {createCivilRetarget} from './lylu-civil-retarget.js';
import {civilCycle,civilTransferTime,createCivilTravelHeading,createCivilBodyYaw,createCivilClipBlend,civilBlendDuration} from './civil-directional-motion.js?v=transitions-3';
import {createCivilGait} from './lylu-civil-gait.js?v=biomeca-3';
import {createStationaryFootLock} from './hero-locomotion.js';
import {buildCivilMotion,FITNESS_CLIPS,STRIKE_CLIP} from './lylu-civil-motion.js?v=civil-mocap-1-bag-1';
// Civil clothes use the same poses and movement controller for both heroes in the refuge.
export const LYLU_CIVIL_ASSET=new URL('./assets/heroes/lylu-civil-v12.glb',import.meta.url).href;
export const GHJU_CIVIL_ASSET=new URL('./assets/heroes/ghju-civil-v6.glb',import.meta.url).href;
export const LYLU_EXPRESSIONS=Object.freeze(['Blink','Smile','Focus','Surprise']);
const CIVIL_JOINTS={
 Hips:'Pelvis',Spine:'Spine',Spine2:'Chest',Neck:'Neck',Head:'Head',LeftEye:'Eye_L',
 ...Object.fromEntries([['Left','L'],['Right','R']].flatMap(([side,suffix])=>
  Object.entries({Arm:'UpperArm',ForeArm:'ForeArm',Hand:'Hand',UpLeg:'Thigh',Leg:'Shin',Foot:'Foot',ToeBase:'Toe'})
   .map(([source,target])=>[side+source,target+'_'+suffix])))
};
const CIVIL_EXPRESSIONS={
 Blink:['eyeBlinkLeft','eyeBlinkRight'],Smile:['mouthSmile'],
 Focus:['browDownLeft','browDownRight'],Surprise:['eyeWideLeft','eyeWideRight','browInnerUp']
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),pulse=(t,start,duration)=>{const x=(t-start)/duration;return x>0&&x<1?Math.sin(Math.PI*x)**2:0;};
// Le modèle porte 34 expressions (paroles comprises) ; la planque en joue 8. Les autres occupaient 22 Mo de mémoire graphique.
export function garderExpressions(visual,noms=new Set(Object.values(CIVIL_EXPRESSIONS).flat())){
 const faites=new Set();
 visual.traverse(o=>{
  if(!o.isMesh||!o.morphTargetDictionary||!o.geometry.morphAttributes.position)return;
  const garde=Object.entries(o.morphTargetDictionary).filter(([nom])=>noms.has(nom)).sort((a,b)=>a[1]-b[1]);
  if(!garde.length||garde.length===Object.keys(o.morphTargetDictionary).length)return;
  if(!faites.has(o.geometry)){faites.add(o.geometry);for(const k of Object.keys(o.geometry.morphAttributes))o.geometry.morphAttributes[k]=garde.map(([,i])=>o.geometry.morphAttributes[k][i]);}
  o.morphTargetInfluences=garde.map(()=>0);o.morphTargetDictionary=Object.fromEntries(garde.map(([nom],i)=>[nom,i]));
 });
}
export function lyluExpressionState(time,{moving=false,station=null}={}){
 const phase=((time%18)+18)%18;
 const blinkPhase=((time%4.1)+4.1)%4.1;
 return {Blink:Math.max(pulse(blinkPhase,1.4,.19),pulse(phase,12.4,.19)),Smile:station==='rest'?.65:moving?0:.42*pulse(phase,2,4),Focus:moving?.38:station==='workshop'?.72:.40*pulse(phase,8,4),Surprise:station==='archive'?.42:.22*pulse(phase,14,1.3)};
}
export async function createCivilHero(scene,{characterId='lylu',load,maxTextureEdge}={}){
 const ghju=characterId==='ghju',hero=ghju?'GHJU':'LYLU',asset=ghju?GHJU_CIVIL_ASSET:LYLU_CIVIL_ASSET;
 const gltf=await (load?load():import('./vendor/s19-gltf-loader.js?v=20261124b').then(({GLTFLoader})=>capRefugeGltfImages(new GLTFLoader(),maxTextureEdge).loadAsync(asset)));
 // LYLU’s suit is intentionally absent from memory on compact profiles.
 // Load the canonical skeleton and clips, not a second armor model.
 let motionRig=null;
 // Les deux héros en ont besoin : sans lui, le corps civil n'avait aucun saut et continuait à courir en l'air.
 try{const {createLyluMotionRig}=await import('./lylu-motion-rig.js?v=canonical-lylu-1');motionRig=createLyluMotionRig();}
 catch(error){console.warn(hero+' / mouvements canoniques indisponibles',error);}
 const root=new T.Group();root.name=hero+' / tenue civile';root.visible=false;
 const visual=gltf.scene;root.add(visual);visual.updateMatrixWorld(true);
 // Modèle refait d'après la planche : corps, tenue et visage déjà définitifs, aucune retouche au chargement.
 const planche=!!visual.getObjectByName(characterId+'-visage');
 if(ghju&&!planche)try{await (await import('./ghju-portrait.js')).fitCivilPortrait(T,visual)}catch(e){console.warn('GHJU / visage civil de secours',e)}
 garderExpressions(visual);
 const bones=new Map(),morphs=[],soles=[[],[]];let draws=0,triangles=0;
 const shoes=ghju?['Shoe outsole','Shoes','Boot shafts']:['Sneaker outsole'];
 visual.traverse(o=>{
   if(o.isBone){
     const name=CIVIL_JOINTS[o.name];
     if(name){o.name=name;bones.set(name,{bone:o});}
   }
   if(o.isMesh){
     o.castShadow=true;o.receiveShadow=false;o.frustumCulled=false;
     if(o.material.name==='Hair')o.material.alphaToCoverage=true;   // pointes des mèches adoucies par l'anticrénelage
     draws+=Math.max(1,o.geometry.groups.length);triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
     if(o.morphTargetDictionary&&o.morphTargetInfluences){
       const channels=LYLU_EXPRESSIONS.flatMap(key=>CIVIL_EXPRESSIONS[key].map(name=>[key,o.morphTargetDictionary[name]])).filter(([,index])=>index!==undefined);
       if(channels.length)morphs.push({influences:o.morphTargetInfluences,channels});
     }
     if(o.isSkinnedMesh&&shoes.includes(o.material.name)){
       const p=o.geometry.attributes.position,cells=new Map(),index=o.geometry.index;
       for(let n=0;n<(index?.count??p.count);n++){
         const i=index?index.getX(n):n;
         if(p.getY(i)>.075)continue;
         const key=Math.floor(p.getX(i)/.045)+','+Math.floor(p.getZ(i)/.05),old=cells.get(key);
         if(old===undefined||p.getY(i)<p.getY(old))cells.set(key,i);
       }
       for(const index of cells.values())soles[p.getX(index)>0?0:1].push({mesh:o,index});
     }
   }
 });
 const required=['Pelvis','Spine','Chest','Neck','Head',...['L','R'].flatMap(s=>['UpperArm','ForeArm','Hand','Thigh','Shin','Foot'].map(n=>n+'_'+s))];
 if(required.some(n=>!bones.has(n))||soles.some(sole=>sole.length===0)||LYLU_EXPRESSIONS.some(n=>!morphs.some(m=>m.channels.some(([key])=>key===n))))throw new Error(hero+' : squelette civil, semelles ou expressions incomplets');
 // Blender exports front +Z; the Pink Wars hero faces -Z. Keep world gameplay root separate.
 // LYLU : carrure et vêtements modélisés dans Blender ; seuls les volumes d'entraînement s'ajoutent ici.
 let shape=!ghju&&hasLyluCivilGarments(visual)?createLyluCivilShape(T,visual):null;
 // GHJU : même champ, plus discret ; le râtelier d'armes garde son réglage (backShift ne vaut que pour LYLU).
 if(ghju&&planche){const {set,fitted}=createLyluCivilShape(T,visual,{force:.55});shape={set,fitted};}
 if(!shape?.fitted)shape=createAthleticShape(T,visual,{hero:characterId});
 shape.set(0);
 // Captures de mouvement Mixamo recibrées dans le GLB (tools/bake_civil_mocap.py) : marche, course, pas chassés,
 // marche arrière et accroupi au sol. Le calcul procédural ne garde que l'assise et le sport.
 const mocap=gltf.animations.some(c=>c.name==='civil_walk');
 // Les os principaux viennent d'être renommés (CIVIL_JOINTS) : les pistes suivent.
 for(const clip of gltf.animations)for(const track of clip.tracks){const dot=track.name.indexOf('.'),node=track.name.slice(0,dot);if(CIVIL_JOINTS[node])track.name=CIVIL_JOINTS[node]+track.name.slice(dot);}
 const mocapSpeed=new Map((gltf.parser?.json?.animations||[]).filter(a=>a.extras?.speed>0).map(a=>[a.name,a.extras.speed]));
 const civilClips=buildCivilMotion(T,visual,bones,gltf.animations,{fitDimensions:true,locomotion:!mocap});
 visual.rotation.y=Math.PI;visual.position.y=.015;
 scene.add(root);
 const retarget=createCivilRetarget(T,root,bones);
 const posture=ghju?null:createCivilPosture(T,visual);
 const eye=bones.get('Eye_L')?.bone;
 const faceHeight=eye?.getWorldPosition(new T.Vector3()).y??(ghju?1.46:1.65);
 let source=null,applySource=null,campaignBlend=0,soleLift=0;
 // Combo des niveaux : joué par un squelette léger (os seuls, sans maillage ni tenue), puis recopié sur le corps civil. Il ne dépend donc
 // pas de la tenue, absente de la mémoire sur téléphone. Chargé en entrant dans la salle de sport.
 let comboRig=null,comboPose=null,applyCombo=null,comboPending=null,dernierCombo=false;
 function prepareCombo(){
  return comboPending??=(async()=>{
   try{
    const [{createLyluMotionRig},{createHeroComboPose}]=await Promise.all([import('./lylu-motion-rig.js?v=canonical-lylu-1'),import('./hero-combo-pose.js')]);
    if(!alive)return false;
    const corps=createLyluMotionRig();comboPose=createHeroComboPose(corps);applyCombo=retarget.bind(corps);comboRig=corps;return true;
   }catch(error){console.warn(hero+' / combo indisponible',error);comboPending=null;return false;}
  })();
 }
 function setMotionSource(model){
   const next=motionRig||model;
   if(next===source)return;
   source=next;applySource=source?retarget.bind(source):null;campaignBlend=source?1:0;
 }
 setMotionSource(null);
 // The mixer plays seated, portrait and exercise poses fitted to each hero.
 const mixer=new T.AnimationMixer(visual),actions=new Map([...civilClips,...gltf.animations].map(c=>[c.name,mixer.clipAction(c)]));
 const requiredClips=['civil_idle','civil_walk','civil_run','civil_crouchIdle','civil_crouchWalk','civilSit',...Object.values(FITNESS_CLIPS)];
 if(requiredClips.some(n=>!actions.has(n)))throw new Error(hero+' : bibliothèque d’animations incomplète');
 const state={Blink:0,Smile:0,Focus:0,Surprise:0};
 const joint=n=>bones.get(n).bone,stationary=createStationaryFootLock({root,orientationRoot:visual,hips:joint('Pelvis'),legs:['L','R'].map(s=>joint('Thigh_'+s)),knees:['L','R'].map(s=>joint('Shin_'+s)),feet:['L','R'].map(s=>joint('Foot_'+s))});
 const gait=createCivilGait(root,joint,soles),travelHeading=createCivilTravelHeading(),bodyYaw=createCivilBodyYaw(),transition=createCivilClipBlend();
 let blendActive=false,volAvant=false;
 let current=null,motion='idle',clipName='idle',actionAge=99,actionKind=null,override=null,alive=true,sourceWeight=0,sourcePhase=0,preview=null,fitnessRate=1,fitnessPreview=false;
 // Furniture poses (set by the refuge): seated at the workshop chair, lying on the dormitory bed.
 let spots={},spotBlend=0,lastSpot=null;
 const standQ=new T.Quaternion(),targetQ=new T.Quaternion(),standP=new T.Vector3(),targetP=new T.Vector3(),yAxis=new T.Vector3(0,1,0),scratch=new T.Vector3();
 // Lying: head toward the spot's yaw direction, face up, back on the mattress.
 const lieQ=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(-1,0,0),new T.Vector3(0,0,-1),new T.Vector3(0,-1,0)));
 const tablet=new T.Group();tablet.name=hero+' / tablette de travail';tablet.visible=false;
 {const shell=new T.Mesh(new T.BoxGeometry(.25,.011,.17),new T.MeshStandardMaterial({color:0x1b2029,roughness:.45,metalness:.5}));
  const screen=new T.Mesh(new T.PlaneGeometry(.225,.145),new T.MeshBasicMaterial({color:0x3f8fd8,toneMapped:false}));screen.rotation.x=-Math.PI/2;screen.position.y=.0062;tablet.add(shell,screen);}
 scene.add(tablet);
 function applyBlend({weights,done}){
   for(const [n,w]of weights){const action=actions.get(n);if(!action)continue;
     action.setEffectiveWeight(w);
     if(done&&action!==current)action.stop();
   }
   blendActive=!done;
 }
 function play(name,once=false){
   const next=actions.get(name);if(!next||current===next)return;
   const old=current,weights=new Map();
   if(old)for(const [n,a]of actions)if(a.isRunning()){
     if(a.getEffectiveWeight()>1e-5)weights.set(n,a.getEffectiveWeight());
     else if(a!==next)a.stop();
   }
   const alreadyPlaying=next.isRunning()&&(weights.get(name)||0)>1e-5;
   next.stopFading();if(!alreadyPlaying){
     next.reset().setEffectiveTimeScale(1);
     if(old&&!once&&civilCycle(name)&&civilCycle(clipName))next.time=civilTransferTime(clipName,old.time,old.getClip().duration,name,next.getClip().duration);
   }
   next.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);next.clampWhenFinished=once;
   next.play();current=next;
   if(old&&weights.size){applyBlend(transition.start(weights,name,civilBlendDuration(clipName,name)));}
   else{next.setEffectiveWeight(1);blendActive=false;transition.reset();}
   clipName=name;
 }
 play('civil_idle');mixer.update(0);
 function select({moving,sprint,crouched,velocity,yaw,speed}){
   if(!moving)return crouched?'crouchIdle':'idle';
   const vx=velocity?.x||0,vz=velocity?.z||0,lx=vx*Math.cos(yaw)-vz*Math.sin(yaw),lz=vx*Math.sin(yaw)+vz*Math.cos(yaw);
   const family=crouched?'crouch':sprint?'run':'walk';
   if(Math.abs(lx)>Math.abs(lz))return family+(lx<0?'Left':'Right');
   if(lz>.05)return family+'Back';return family==='crouch'?'crouchWalk':family;
 }
 function update(time,dt,{position,yaw=0,speed=0,velocity,ground,moving=false,sprint=false,crouched=false,station=null,visible=true,followCampaign=true,strike=null,coup=null}={}){
   const seance=preview===FITNESS_CLIPS.bag;
   if(coup&&alive)void prepareCombo();
   const blow=!preview&&!moving&&!comboRig&&Number.isFinite(strike);
   if(!alive)return;root.visible=visible;if(position)root.position.set(position.x,position.elevation||0,position.z);root.rotation.set(0,yaw,0);
   const step=clamp(dt,0,.08);actionAge+=step;
   let parCampagne=false;
   if(comboRig){
    if(coup&&visible&&(!preview||seance)){
     comboRig.update(time,step,{position:{x:root.position.x,z:root.position.z,elevation:root.position.y},yaw,velocity:{x:0,y:0,z:0},ground,moving:false,sprint:false,crouched:false});
     parCampagne=comboPose.poser(coup,step)>0;
    }else comboPose.poser(null);
   }
   const interact=actionAge<1.05;
   // Interaction is an unarmed adaptation of the original aim gesture; no combat is enabled in the refuge.
   const spot=!preview&&station?spots[station]||null:null;if(spot)lastSpot=spot;
   spotBlend=clamp(spotBlend+(spot?step:-step)/.45);
   // Saut : le squelette de campagne fléchit, pousse, vole et amortit. À la réception en mouvement, la course civile
   // reprend aussitôt sur le pied qui touche, sans attendre la fin de l'amorti.
   const saut=source?.jumpPose,enLair=position?.grounded===false,reception=!enLair&&!!saut&&saut.phase!=='grounded',toucher=!enLair&&volAvant;volAvant=enLair;
   const nativeGround=mocap&&visible&&position?.grounded&&(!followCampaign||!reception||moving)&&!preview&&!interact&&!spot&&spotBlend===0&&!blow&&!parCampagne;
   const vx=velocity?.x||0,vz=velocity?.z||0,localX=vx*Math.cos(yaw)-vz*Math.sin(yaw),localZ=vx*Math.sin(yaw)+vz*Math.cos(yaw);
   const heading=travelHeading.step(step,{x:localX,z:localZ,speed,moving:nativeGround&&moving,sprint,crouched});
   const turn=bodyYaw.step(step,{yaw,bias:heading.bias,position,active:nativeGround,moving});
   visual.rotation.y=Math.PI+turn;visual.position.y=.015;
   const name=preview||(blow?STRIKE_CLIP:spot?(spot.kind==='sit'?'civilSit':'civil_idle'):enLair&&followCampaign&&source?clipName:'civil_'+(nativeGround?heading.name:select({moving,sprint,crouched,velocity,yaw,speed})));
   motion=preview|| (interact?'action':moving?(sprint?'run':'walk'):'idle');
   play(name,false);sourceWeight+=(Number(moving)-sourceWeight)*(1-Math.exp(-step*9));
   if(toucher&&saut&&civilCycle(name)&&current){const [cycles,offset]=civilCycle(name),u=(saut.lead===0?0:.5)/cycles+offset;current.time=(u-Math.floor(u))*current.getClip().duration;}
   // Presque figée, jamais à zéro : Three.js considère une vitesse nulle comme « arrêtée ». La course ne repartait plus à la
   // réception et la correction des appuis s'additionnait à chaque image, jusqu'à renverser les jambes.
   if(enLair&&followCampaign&&source&&!preview&&!blow&&!interact){travelHeading.rate(step,0,1,1,1);current?.setEffectiveTimeScale(.0001);}
   else if(nativeGround&&current&&moving&&civilCycle(name)){
     const cycles=civilCycle(name)[0],nominal=mocapSpeed.get(name)||1.6,duration=current.getClip().duration;
     const freq=travelHeading.rate(step,speed,nominal,duration,cycles,{crouched,back:/Back$/.test(name)?1:0});
     // Keep the outgoing and incoming supports synchronized for the fade.
     for(const [n,a] of actions){const c=civilCycle(n);if(c&&(a===current||a.isRunning()))a.setEffectiveTimeScale(clamp(freq*a.getClip().duration/c[0],.06,2.5));}
   }else if(current&&moving&&!preview&&!interact){const nominal=mocapSpeed.get(name)||(name.startsWith('civil_run')?4.2:name.startsWith('civil_crouch')?1.2:1.6);current.setEffectiveTimeScale(clamp(speed/nominal,.35,1.75));}
   else{travelHeading.rate(step,0,1,1,1);current?.setEffectiveTimeScale(blow?0:preview?fitnessRate:1);}
   if(blow&&current)current.time=strike;
   if(spotBlend>0&&lastSpot){
     const e=spotBlend*spotBlend*(3-2*spotBlend),sp=lastSpot;standP.copy(root.position);standQ.setFromAxisAngle(yAxis,yaw);
     targetP.set(sp.x,sp.y||0,sp.z);targetQ.setFromAxisAngle(yAxis,sp.yaw||0);if(sp.kind==='lie')targetQ.multiply(lieQ);
     root.position.lerpVectors(standP,targetP,e);root.quaternion.slerpQuaternions(standQ,targetQ,e);
   }
   // Avec les captures de mouvement, le squelette de campagne ne prend la main qu'en l'air (saut, réception).
   const airborne=enLair||reception&&!(moving&&saut.landingTime>.10);
   const useCampaign=(!!source||parCampagne)&&(!preview||parCampagne)&&!blow&&!spot&&followCampaign&&(!mocap||!!airborne||parCampagne);
   if(preview&&!parCampagne)campaignBlend=0;
   else campaignBlend+=(Number(useCampaign)-campaignBlend)*(1-Math.exp(-step*(parCampagne?45:enLair?34:16)));
   if(campaignBlend<.001)campaignBlend=0;
   if(campaignBlend>.999)campaignBlend=1;
   if(blendActive)applyBlend(transition.sample(step));
   gait.restore();posture?.restore();mixer.update(step);posture?.apply(spot||fitnessPreview||interact||blow||campaignBlend>.5?0:postureWeight(name,{moving,sprint}),step,{clip:name,moving,sprint});
   if(motionRig&&!parCampagne&&(useCampaign||mocap)&&visible&&source===motionRig&&followCampaign)motionRig.update(time,step,{position,yaw,velocity,ground,moving,sprint,crouched});
   if(parCampagne)dernierCombo=true;else if(!campaignBlend||airborne)dernierCombo=false;
   // Même retard d'impulsion que le squelette : les pieds restent au sol pendant la flexion et la poussée.
   if(campaignBlend&&!dernierCombo&&saut?.lag)root.position.y-=saut.lag;
   if(visible&&campaignBlend)(dernierCombo&&applyCombo||applySource)?.(campaignBlend);
   if(useCampaign&&visible&&position){
     // Campaign soles belong to armoured boots. Correct the civil shoes'
     // own contact points without moving the physics body or its collisions.
     let lift=0;
     if(position.grounded||parCampagne){
       root.updateMatrixWorld(true);
       for(const sole of soles)for(const {mesh,index} of sole){
         mesh.getVertexPosition(index,scratch).applyMatrix4(mesh.matrixWorld);
         lift=Math.max(lift,(position.elevation||0)-scratch.y);
       }
     }
     soleLift=Math.max(Math.min(lift,.085),soleLift*Math.exp(-step*(position.grounded||parCampagne?35:9)));
     root.position.y+=soleLift*campaignBlend;
   }else soleLift=0;
   if(useCampaign&&visible&&position?.grounded&&!parCampagne&&!dernierCombo&&source?.jumpPose?.phase==='grounded'&&campaignBlend===1){
     gait.update(step,source.locomotion,ground,position.elevation,speed);
   }else if(nativeGround&&campaignBlend===0){
     // Both native civilian actors use their own fitted Mixamo takes on
     // the ground. Apply the same rolling contact logic to their sneakers.
     gait.update(step,{lateral:localX,forward:-localZ,supportWeight:[0,0],bodyYaw:yaw+turn},ground,position.elevation,moving?speed:0,{native:true,opening:travelHeading.opening});
   }else gait.reset();
   stationary.update(step,visible&&!campaignBlend&&!moving&&!preview&&spotBlend===0&&(name==='civil_idle'||name==='civil_crouchIdle'),name);
   tablet.visible=visible&&spotBlend>.6&&lastSpot?.kind==='sit'&&lastSpot.tablet!==false;
   if(tablet.visible){root.updateMatrixWorld(true);const l=bones.get('Hand_L').bone.getWorldPosition(scratch).clone(),r=bones.get('Hand_R').bone.getWorldPosition(scratch);
     tablet.position.copy(l.add(r).multiplyScalar(.5));tablet.position.y+=.025;tablet.quaternion.copy(root.quaternion).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.55));}sourcePhase=(current?.time||0)/(current?.getClip().duration||1);
   if(useCampaign&&source){
     const phase=source.jumpPose?.phase||'grounded';
     if(!interact)motion=position?.grounded===false?'jump':phase==='landing'?'land':source.nativeMotion||motion;
     sourcePhase=source.locomotion?.gait?.phase||0;
     sourceWeight=campaignBlend;
   }
   const targetFace=lyluExpressionState(time,{moving,station});if(override)Object.assign(targetFace,override);
   for(const key of LYLU_EXPRESSIONS){const k=key==='Blink'?1-Math.exp(-step*45):1-Math.exp(-step*8);state[key]+=(targetFace[key]-state[key])*k;}
   for(const {influences,channels} of morphs)for(const [key,index] of channels)influences[index]=state[key];
 }
 // Preserve the mount in gameplay metres as the retargeted chest moves.
 root.updateMatrixWorld(true);
 function weaponMount(name){
  const bone=bones.get(name).bone,mount=new T.Group();
  const bind=bone.matrixWorld.clone().invert().multiply(root.matrixWorld);
  bind.decompose(mount.position,mount.quaternion,mount.scale);
  bone.add(mount);return mount;
 }
 const rackRoot=weaponMount('Chest'),holsterRoots={},carryLandmarks={};
 rackRoot.name='Civil / harnais de mission';
 for(const side of ghju?['left','right']:['right']){
   const suffix=side==='left'?'L':'R',thigh='Thigh_'+suffix,shin='Shin_'+suffix;
   const p=name=>root.worldToLocal(bones.get(name).bone.getWorldPosition(new T.Vector3()));
   carryLandmarks[side]=carryThighLandmark(T,p(thigh),p(shin),side);
   const mount=weaponMount(thigh);mount.name='Civil / étui magnétique cuisse '+(side==='left'?'gauche':'droite');
   mount.userData.carrySide=side;mount.userData.carryLandmark=carryLandmarks[side];holsterRoots[side]=mount;
 }
 const carrySurface=civilCarrySurface(T,visual,root,carryLandmarks);
 const rack=createBackRack(T,rackRoot,holsterRoots,{hero:characterId,civil:true,landmarks:carryLandmarks});
 // The saddle stays on the back as the refitted torso changes with training.
 const rackBase=rackRoot.position.clone(),rackBack=new T.Vector3(0,0,1).multiply(rackRoot.scale).applyQuaternion(rackRoot.quaternion);
 function setFitness(level){shape.set(level);if(shape.backShift)rackRoot.position.copy(rackBase).addScaledVector(rackBack,shape.backShift(level));}
 setFitness(0);
 // Free the dressed civil model's GPU allocations while its armor is
 // worn on mobile. Three.js uploads the same assets again on return.
 function releaseRenderResources(){
   root.visible=false;
   const resources=new Set();
   visual.traverse(o=>{
     if(!o.isMesh)return;
     resources.add(o.geometry);
     for(const m of Array.isArray(o.material)?o.material:[o.material])for(const v of Object.values(m))if(v?.isTexture)resources.add(v);
   });
   for(const resource of resources)resource?.dispose();
 }
 return {root,update,jointPositions(){root.updateWorldMatrix(true,true);const out={};for(const [side,suffix] of [['left','L'],['right','R']]){const at=n=>bones.get(n+'_'+suffix)?.bone.getWorldPosition(new T.Vector3());out[side+'Wrist']=at('Hand');out[side+'Elbow']=at('ForeArm');out[side+'Ankle']=at('Foot');out[side+'Toe']=at('Toe')||at('Foot');}return out;},releaseRenderResources,tablet,faceHeight,setFitness,portraitHeight:()=>eye?eye.getWorldPosition(scratch).y:root.position.y+faceHeight,setStowed(gun,slots,visible=true){
  rackRoot.visible=visible;for(const mount of Object.values(holsterRoots))mount.visible=visible;
  if(visible)rack.update(gun,slots,null,undefined,carrySurface);
 }, prepareCombo,get stepLength(){return travelHeading.stepLength;},get comboActif(){return dernierCombo&&campaignBlend>0;},setMotionSource,setSpots(next={}){spots={...next};},get pose(){return spotBlend>0&&lastSpot?lastSpot.kind:null;},triggerAction(kind='interact'){actionAge=0;actionKind=kind;},setExpression(value=null){override=value;},playPreview(name=null){posture?.restore();fitnessPreview=false;travelHeading.reset();bodyYaw.reset();visual.rotation.y=Math.PI;visual.position.y=.015;stationary.reset();if(name!==null&&!actions.has(name))throw Error('Unknown clip');fitnessRate=1;preview=name;},playFitness(id=null){posture?.reset();fitnessPreview=!!id;travelHeading.reset();bodyYaw.reset();visual.rotation.y=Math.PI;visual.position.y=.015;stationary.reset();preview=id?FITNESS_CLIPS[id]||null:null;fitnessRate=id==='treadmill'?TREADMILL_SPEED/4.2:1;if(preview){play(preview);mixer.stopAllAction();transition.reset();blendActive=false;current.reset().setEffectiveWeight(1).play();mixer.update(0);}},fitnessPose(){root.updateMatrixWorld(true);const point=n=>bones.get(n).bone.getWorldPosition(new T.Vector3());return{left:point('Hand_L'),right:point('Hand_R'),pelvis:point('Pelvis'),leftWrist:bones.get('Hand_L').bone.getWorldQuaternion(new T.Quaternion()),rightWrist:bones.get('Hand_R').bone.getWorldQuaternion(new T.Quaternion())};},samplePreview(name,phase=.5){posture?.reset();fitnessPreview=false;travelHeading.reset();bodyYaw.reset();visual.rotation.y=Math.PI;visual.position.y=.015;stationary.reset();if(!actions.has(name))throw Error('Unknown clip');fitnessRate=1;preview=name;play(name);mixer.stopAllAction();transition.reset();blendActive=false;current.reset().setEffectiveWeight(1).play();current.time=current.getClip().duration*clamp(phase);mixer.update(0);const moving=/^civil_(walk|run)/.test(name),sprint=/^civil_run/.test(name);posture?.apply(postureWeight(name,{moving,sprint}),2,{clip:name,moving,sprint});},snapshot:()=>({ready:alive,characterId,visible:root.visible,athletic:(shape.snapshot?.()??null),triangles,draws,bones:bones.size,motion,clip:clipName,campaignMotion:source?.nativeMotion||null,jumpPhase:source?.jumpPose?.phase||null,retargeted:!!source,motionSource:source?(source===motionRig?'skeleton-only':'armoured'):null,clips:[...actions.keys()],canonical:true,sourcePhase,sourceWeight,action:actionAge<1.05?actionKind:null,expressions:{...state},morphs:morphs.length}),dispose(){motionRig?.dispose();shape.dispose();rackRoot.removeFromParent();for(const mount of Object.values(holsterRoots))mount.removeFromParent();alive=false;mixer.stopAllAction();mixer.uncacheRoot(visual);root.removeFromParent();tablet.removeFromParent();for(const mesh of tablet.children){mesh.geometry.dispose();mesh.material.dispose();}visual.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});}};
}
