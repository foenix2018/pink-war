// Présentation du conducteur T-01. Aucun changement de la physique du véhicule ou du piéton.
// Tenues : les sources, matériaux, maillages et la locomotion proviennent exclusivement du modèle de campagne.
import * as T from './vendor/three.webgpu.min.js';
import {solveChain} from './hero-posing.js';

export function t01Outfit(value){return /^[1-7]$/.test(String(value??''))?Number(value):'civil';}
export const T01_ACCESS_KEYS=Object.freeze(['pilote-monter','pilote-descendre','tireur-monter','tireur-descendre']);
const T01_MOCAP_KEYS=Object.freeze([...T01_ACCESS_KEYS,'pilote-conduite',...T01_ACCESS_KEYS.map(k=>k+'-miroir')]);
let packPromise;
export async function vehicleMotionPack(){
 packPromise??=(async()=>{
  const {decompressSync}=await import('./vendor/fflate.module.js'),r=await fetch(new URL('./assets/motion/t01-mixamo-vehicle.json.gz?v=1',import.meta.url));
  if(!r.ok)throw Error('Prises Adobe T01 : '+r.status);
  const a=new Uint8Array(await r.arrayBuffer()),raw=a[0]===31&&a[1]===139?decompressSync(a):a;
  const pack=JSON.parse(new TextDecoder().decode(raw));if(pack.author!=='Adobe Mixamo'||!pack.sourceTakes||!pack.targets)throw Error('Pack de capture invalide');
  return pack;
 })().catch(e=>{packPromise=null;throw e;});
 return packPromise;
}
export async function registerVehicleMocap(actorMotion,target){
 const pack=await vehicleMotionPack(),t=pack.targets[target];if(!t)throw Error('Squelette T01 absent : '+target);
 for(const key of T01_MOCAP_KEYS){
  const c=t.clips[key],source=pack.sourceTakes[c?.source?.replace('.fbx','')];
  if(!source?.sha256||!c?.tracks?.length)throw Error('Prise Adobe non identifiée : '+key);
  const tracks=c.tracks.map(x=>new T.QuaternionKeyframeTrack(x.name,c.times,x.values));
  actorMotion.register(key,new T.AnimationClip(key,c.duration,tracks),{provider:'Adobe Mixamo',source:c.source+' · '+source.sha256,retargeted:true});
 }
 return actorMotion.ready;
}


// Point d'intégration pour les clips Adobe Mixamo, déjà retargetés dans les axes de repos
// du véritable squelette Pink Wars. Pas de clip inventé ni de téléchargement implicite.
// La trajectoire et sa durée restent contrôlées par trajetAcces/positionAcces.
// Seules les quaternions des os sont acceptées : pas de déplacement de racine ni d'échelle.
export function createT01AccessMotions(actor){
 const entries=new Map(),bones=new Map(actor.bones.map(b=>[b.name,b]));
 return {
  register(key,clip,provenance){
   if(!T01_MOCAP_KEYS.includes(key)||provenance?.provider!=='Adobe Mixamo'||!provenance.source||!provenance.retargeted||!Number.isFinite(clip?.duration)||clip.duration<=0||!clip.tracks?.length)throw Error('Clip Adobe retargeté et identifié requis.');
   const seen=new Set(),tracks=clip.tracks.map(track=>{
    const found=/^([^.]+)\.quaternion$/.exec(track.name),bone=found&&bones.get(found[1]);
    if(!bone||seen.has(bone)||track.getValueSize()!==4||!track.times.length||track.times[0]<0||track.times.at(-1)>clip.duration+.002||[...track.values,...track.times].some(x=>!Number.isFinite(x)))throw Error('Piste de rotation native, unique et à durée valide requise.');
    seen.add(bone);return {bone,sample:track.createInterpolant(new Float32Array(4))};
   });
   entries.set(key,{duration:clip.duration,tracks,source:provenance.source});
  },
  sample({poste,entre,progress,edge}){
   const k=poste+'-'+(entre?'monter':'descendre'),key=edge==='right'?k+'-miroir':k,e=entries.get(key)||entries.get(k);
   if(!e)return false;
   const t=Math.max(0,Math.min(1,progress))*e.duration;
   // At the exterior endpoint blend to the locomotion controller during the
   // final fraction; at the seat the feet/pelvis calibration takes over.
   const fade=poste==='tireur'?(entre?Math.min(1,(1-progress)*5):Math.min(1,progress*5)):(entre?Math.min(1,progress*12):Math.min(1,(1-progress)*12));
   const dst=new T.Quaternion();
   for(const {bone,sample} of e.tracks){dst.fromArray(sample.evaluate(t)).normalize();bone.quaternion.slerp(dst,.08+.92*fade);}
   return true;
  },
  sampleDriving(time){
   const e=entries.get('pilote-conduite');if(!e)return false;
   const t=((time%e.duration)+e.duration)%e.duration;
   for(const {bone,sample} of e.tracks)bone.quaternion.fromArray(sample.evaluate(t)).normalize();
   return true;
  },
  accessDuration(poste,entre){const e=entries.get(poste+'-'+(entre?'monter':'descendre'));return e?Math.max(1.7,Math.min(3.1,e.duration*.78)):0;},
  get ready(){return [...entries.keys()];}
 };
}
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const q=()=>new T.Quaternion(),m=()=>new T.Matrix4();
// Lowest toe contact is recalculated from captured bone angles. Shift only
// the pelvis in root coordinates, not the character collision body or vehicle.
export function anchorVehiclePelvis(root,hip,toes,{height=.045,maxShift=.70}={}){
 if(!hip||!toes.length)return false;
 root.updateWorldMatrix(true,true);
 const ys=toes.filter(Boolean).map(b=>root.worldToLocal(b.getWorldPosition(v())).y);
 if(!ys.length)return false;
 const shift=Math.max(-maxShift,Math.min(maxShift,height-Math.min(...ys)));
 const h=root.worldToLocal(hip.getWorldPosition(v()));h.y+=shift;
 hip.position.copy(hip.parent.worldToLocal(root.localToWorld(h)));root.updateWorldMatrix(true,true);return true;
}

export async function createT01Person(scene,{hero,stage,mobile=false}){
 stage=t01Outfit(stage);
 if(stage==='civil'){
  const {createCivilHero}=await import('./lylu-civil-hideout.js');
  const person=await createCivilHero(scene,{characterId:hero,maxTextureEdge:mobile?512:1024});
  person.setStowed(null,[],false);
  const bones=[];person.root.traverse(o=>{if(o.isBone)bones.push(o);});const motion=createT01AccessMotions({bones}),update=person.update.bind(person);person.motion=motion;
  try{await registerVehicleMocap(motion,hero+'-civil');}catch(e){console.warn('T01 / captures Adobe indisponibles',e);}
  const hip=person.root.getObjectByName('Pelvis'),toes=['Toe_L','Toe_R'].map(n=>person.root.getObjectByName(n));
  let lastAccess=null,driving=false;person.update=(t,dt,st)=>{
   update(t,dt,st);driving=false;
   lastAccess=st.access?{...st.access,clip:motion.sample(st.access)}:null;
   if(st.station==='pilote')driving=motion.sampleDriving(t);
   if(driving||lastAccess?.clip)anchorVehiclePelvis(person.root,hip,toes,{height:.045});
   person.root.updateWorldMatrix(true,true);
  };
  person.outfit=()=>({hero,stage:'civil',canonical:person.snapshot().canonical,accessClips:motion.ready,access:lastAccess,pose:driving?'adobe-driving':person.pose});
  return person;
 }
 const [{installPinkWarsSoldier},{createRefugeHeroTextureLoader}]=await Promise.all([import('./level2-player.js'),import('./refuge-hero-textures.js')]);
 const rig=await installPinkWarsSoldier(T,scene,hero,{}, {loadHeroTexture:mobile?createRefugeHeroTextureLoader(T,512):undefined});
 const model=rig.model,{root,actor}=model;
 model.setLevel(stage);root.visible=true;
 const native=model.shadowUnit;
 // Préparer le véritable équipement avant de montrer l'acteur. Les chargements du jeu
 // restent canoniques ; un modèle non confirmé n'est jamais présenté comme la tenue finale.
 const relevant=[native.gear?.ready,native.helmet?.ready,native.airBoots?.ready,
  (stage<=5?native.combat:stage===6?native.ultimate:native.astra)?.ready];
 await Promise.allSettled(relevant);
 const ready=()=>stage<=5?native.combat.visible:stage===6?native.ultimate.visible:native.astra.visible;
 if(!ready()){rig.dispose();throw Error('Maillage officiel de la tenue '+stage+' indisponible.');}
 const bone=n=>actor.bone(n),motion=createT01AccessMotions(actor);
 try{await registerVehicleMocap(motion,'armor');}catch(e){console.warn('T01 / captures Adobe indisponibles',e);}
 const gloves=[['Left',()=>model.freeHand],['Right',()=>root.getObjectByName('Main droite en appui')]];
 let spots={},lastPhase=null,registered=false,currentPose='idle',lastAccess=null,contacts=[];
 // Conserver l'ancrage natif des gants, déjà habillés par model.animate(unarmed).
 function captureGloves(){root.updateWorldMatrix(true,true);return gloves.map(([s,g])=>{const hand=bone(s+'Hand'),glove=g();if(!glove||!hand)return null;return {hand,glove,offset:m().copy(hand.matrixWorld).invert().multiply(glove.matrixWorld)};}).filter(Boolean);}
 function restoreGloves(a){root.updateWorldMatrix(true,true);for(const {hand,glove,offset} of a){glove.parent.updateWorldMatrix(true,false);m().copy(glove.parent.matrixWorld).invert().multiply(hand.matrixWorld).multiply(offset).decompose(glove.position,glove.quaternion,glove.scale);glove.userData.setBasePosition?.(glove.position.toArray());glove.userData.setBaseQuaternion?.(glove.quaternion);glove.updateMatrixWorld(true);}actor.skeleton.update();}
 // Pose d'assise de CALAGE sur le véritable siège (pas une animation de montée).
 // Pieds sur le plancher, bassin au-dessus de l'assise, jamais de translation du véhicule.
 function sit(){
  root.updateWorldMatrix(true,true);const frame=root.parent,hips=bone('Hips'),at=root.position.clone();
  const shift=v(at.x,at.y+.54,at.z-.06);frame.localToWorld(shift);
  hips.position.copy(hips.parent.worldToLocal(shift));root.updateMatrixWorld(true);
  const chest=bone('Spine'),fQ=frame.getWorldQuaternion(q()),parentQ=chest.parent.getWorldQuaternion(q()),lean=q().setFromAxisAngle(v(1,0,0),-.09);
  chest.quaternion.premultiply(parentQ.clone().invert().multiply(fQ).multiply(lean).multiply(fQ.invert()).multiply(parentQ));root.updateMatrixWorld(true);
  for(const [j,side] of ['Left','Right'].entries()){
   const leg=bone(side+'UpLeg'),shin=bone(side+'Leg'),foot=bone(side+'Foot');
   const sideX=j===0?-.12:.12,goal=v(at.x+sideX,at.y+.105,at.z-.38),pole=v(at.x+sideX,at.y+.46,at.z-.64);
   frame.localToWorld(goal);frame.localToWorld(pole);solveChain(leg,shin,foot,goal,pole);
   // Orientation de semelle conservée dans le repère du véhicule. Les contacts d'appui
   // sont des cotes statiques, indépendantes de toute durée ou clip Adobe.
   const inv=foot.parent.getWorldQuaternion(q()).invert(),frameQ=frame.getWorldQuaternion(q());
   const bind=actor.data.bones[actor.bones.indexOf(foot)];
   if(bind){const chain=[];let i=actor.bones.indexOf(foot);while(i>=0){chain.unshift(actor.data.bones[i]);i=actor.data.bones[i].parent;}const rest=q();for(const b of chain)rest.multiply(q().fromArray(b.q));foot.quaternion.copy(inv.multiply(frameQ).multiply(rest));}
  }
 }
 function update(time,dt,st={}){
  const pos=st.position,spot=st.station?spots[st.station]:null;
  if(pos)root.position.set(pos.x,pos.elevation??0,pos.z);
  root.rotation.set(0,st.yaw||0,0);root.visible=st.visible!==false;
  const phase=st.station||st.access?'vehicle':'pied',snap=phase!==lastPhase;lastPhase=phase;
  currentPose=st.station==='pilote'?'assise-calage':st.station==='tireur'?'debout':st.access?'transition-existante':'campagne';
  // La caisse est un parent mobile ; la physique du moteur reste souveraine. Les sondes
  // au sol ne sont activées qu'une fois le personnage réattaché à la scène extérieure.
  model.animate(time,!!st.moving,0,0,0,dt,{unarmed:true,preview:!!spot,speed:st.speed||0,sprint:!!st.sprint,crouched:!!st.crouched,velocity:st.velocity||{x:0,y:0,z:0},ground:phase==='pied'?st.ground:undefined,grounded:phase==='pied'&&pos?.grounded!==false,airborne:phase==='pied'&&pos?.grounded===false,presentationSnap:snap,carriedWeapons:[],bareHead:false});
  const anchors=captureGloves();
  registered=false;
  if(st.access){
   registered=motion.sample(st.access);lastAccess={...st.access,clip:registered};
   if(registered){currentPose='adobe-retargeted';anchorVehiclePelvis(root,bone('Hips'),[bone('LeftToeBase'),bone('RightToeBase')],{height:.055});}
  }else if(st.station==='pilote'){if(motion.sampleDriving(time))currentPose='adobe-driving';sit();lastAccess=null;}
  else lastAccess=null;
  restoreGloves(anchors);
 }
 // Adaptation de prises visuelles du volant et du poste arrière à la morphologie
 // native, sans toucher aux commandes du véhicule. Le gant reste attaché à son poignet.
 function grip(c,point,repere,f){
  const n=c==='L'?'Left':'Right',h=bone(n+'Arm'),el=bone(n+'ForeArm'),hand=bone(n+'Hand');
  const anchors=captureGloves(),p=point.clone().addScaledVector(f,-.052),pole=root.localToWorld(v(c==='L'?-.47:.47,.85,.23));
  solveChain(h,el,hand,p,pole);root.updateWorldMatrix(true,true);
  // Bras au contact, doigts dans le sens de la jante. Le même gant canonique suit
  // ensuite le poignet ; aucune géométrie de remplacement.
  const actual=v(0,1,0).applyQuaternion(hand.getWorldQuaternion(q())),world=q().setFromUnitVectors(actual,f.clone().normalize()).multiply(hand.getWorldQuaternion(q()));
  hand.quaternion.copy(hand.parent.getWorldQuaternion(q()).invert().multiply(world));restoreGloves(anchors);
  const position=hand.getWorldPosition(v());contacts[c==='L'?0:1]=position.distanceTo(p);
 }
 return {root,armor:true,model,rig,motion,
  get head(){return bone('Head');},setSpots(next){spots={...next};},getBone(n){return bone(n);},update,grip,
  setStowed(){},outfit:()=>({hero,stage,canonical:rig.character.id===hero&&model.equipmentLevel===stage,meshReady:ready(),accessClips:motion.ready,pose:currentPose,access:lastAccess,gripErrors:contacts.slice()}),dispose(){rig.dispose();}
 };
}

