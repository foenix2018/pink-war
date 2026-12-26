import {RPT17_DEPTH_SCALE,RPT17_EMITTER} from './rpt17-motion.js';
import {SP09,sp09Muzzle} from './sp09-profile.js';
import {RECO1,RECO1_HIT_ZONES,isReco1,reco1MuzzleLocal} from './reco1-profile.js';
import {REMPART,rempartMuzzleLocal,getRempartWeaponMotion} from './rempart-profile.js';
import {carriesFieldRifle,fieldRifleMuzzle,listenerToolMuzzle} from './enemy-weapon-layout.js';
export const ROBOT_HEAD_TOP=2.014,ROBOT_SENSOR_Y=1.88,ROBOT_CROUCH_DROP=.52,MAX_COVER_CROUCH=1.4;
// Finish a short cover manoeuvre using the last perceived contact. This never
// refreshes the remembered position or grants a shot at an unseen player.
export function remembersCoverContact(enemy,time){
 return !!enemy.tactics?.cover&&time-Math.max(enemy.lastSeenAt??-Infinity,enemy.lastHeardAt??-Infinity)<12;
}
export function enemySightPoint(enemy){
 if(enemy.form==='se04'){const a=enemy.yaw||0;return {x:enemy.x-.42*Math.sin(a),y:(enemy.elevation||0)+3.83,z:enemy.z-.42*Math.cos(a)};}
 // SE-03 : optique centrale du modèle Blender (4,40 m), légèrement en avant du casque.
 if(enemy.form==='sentinel'){const a=enemy.yaw||0;return {x:enemy.x-.34*Math.sin(a),y:(enemy.elevation||0)+3.86,z:enemy.z-.34*Math.cos(a)};}
 const scale=enemyScale(enemy.form,enemy.elite)*(enemy.roomScale||1),y=enemy.form==='brute'?2.52:enemy.form==='sp09'?SP09.opticY:enemy.form==='trooper'?1.58:isReco1(enemy.form)?RECO1.sensorY:enemy.form==='bulwark'?REMPART.sensorY:enemy.form==='probe'?.55:enemy.form==='scuttler'?.92:ROBOT_SENSOR_Y,z=enemy.form==='trooper'?-.08:isReco1(enemy.form)?-.11:enemy.form==='probe'?-.665:enemy.form==='scuttler'?-.673:enemy.form==='bulwark'?REMPART.sensorZ:-.156,angle=enemy.yaw||0;
 return {x:enemy.x+z*Math.sin(angle)*scale,y:(enemy.elevation||0)+(y-ROBOT_CROUCH_DROP*(enemy.coverCrouch||0))*scale,z:enemy.z+z*Math.cos(angle)*scale};
}
// Chest durability distinguishes light frames, infantry and armoured chassis.
// Sensor/head multipliers remain in the shared hitboxes; no minimum-hit invulnerability.
export const ROBOT_DURABILITY=Object.freeze({probe:100,scuttler:140,stalker:60,spectre:160,sp09:SP09.hp,seer:RECO1.health,synth:250,listener:275,brute:340,bulwark:400,se04:1200,trooper:150});
export function enemyDurability(wave,form='stalker',elite=false,encounterScale=1){
 const tier=Math.max(1,Number(wave)||1),base=ROBOT_DURABILITY[form]??180;
 const normalHp=form==='sp09'||form==='stalker'?base:form==='se04'?1200:Math.round(base*(1+(tier-1)*.055)*(elite?1.55:1));
 const hp=normalHp*encounterScale;
 // Apply the REC-01 ceiling after elite and scripted encounter bonuses.
 return isReco1(form)?Math.min(RECO1.maxHealth,hp):hp;
}
export function enemyVolley(wave, form='stalker') {
  if(form==='stalker')return {count:2,gap:.105,damage:3};
  if(form==='sp09')return {count:1,gap:0,damage:32};
  if(form==='se04')return {count:4,gap:.105,damage:19+Math.floor(wave*.7)};
  return {count:wave>=8&&form==='bulwark'?3:wave>=5&&['seer','brute','listener'].includes(form)?2:1,gap:form==='bulwark'?.115:form==='brute'?.135:.12,
    damage:form==='probe'?10+Math.floor(wave*.65):11+Math.floor(wave*.8)};
}
export function rangedMuzzle(enemy,shot=null) {
  if(enemy.form==='se04'){
  const a=enemy.yaw||0,i=enemy.se04ShotIndex||0,missile=enemy.se04Attack==='missile';
  const x=(i%2?1:-1)*(missile?1.10:1.32),y=missile?3.95:2.69,z=missile?-.25:-1.48;
  return {x:enemy.x+x*Math.cos(a)+z*Math.sin(a),y:(enemy.elevation||0)+y,z:enemy.z-x*Math.sin(a)+z*Math.cos(a)};
 }
 if(enemy.form==='sentinel'){
  // SE-03 : bouches des canons d'avant-bras (2 par bras) ou tubes des pods, côté alterné à chaque tir.
  const a=enemy.yaw||0,i=enemy.sentinelShot||0,missile=!!enemy.sentinelMissile,side=i%2?1:-1;
  const x=missile?side*1.02+((i>>1)%2?.13:-.13):side*1.42+((i>>1)%2?.14:-.14),y=missile?4.10:2.58,z=missile?-.44:-1.84;
  return {x:enemy.x+x*Math.cos(a)+z*Math.sin(a),y:(enemy.elevation||0)+y,z:enemy.z-x*Math.sin(a)+z*Math.cos(a)};
 }
 const crawler=enemy.form==='scuttler',scale=enemyScale(enemy.form,enemy.elite)*(enemy.roomScale||1);
  if(crawler){
    const a=enemy.yaw||0,z=RPT17_EMITTER.z*RPT17_DEPTH_SCALE*scale;
    return {x:enemy.x+z*Math.sin(a),y:(enemy.elevation||0)+RPT17_EMITTER.y*scale,z:enemy.z+z*Math.cos(a)};
  }
  const rifle=enemy.form==='sp09'?sp09Muzzle(enemy.aimPitch,enemy.aimYaw):enemy.form==='trooper'?{x:.18,y:1.40-.50*(enemy.coverCrouch||0),z:-.62}:isReco1(enemy.form)?reco1MuzzleLocal(enemy.aimPitch,enemy.aimYaw,enemy.coverCrouch):enemy.form==='bulwark'?rempartMuzzleLocal(enemy.aimPitch,enemy.aimYaw,enemy.coverCrouch,getRempartWeaponMotion(enemy),shot):enemy.form==='listener'?listenerToolMuzzle(enemy.aimPitch||0):carriesFieldRifle(enemy.form)?fieldRifleMuzzle(enemy.aimPitch||0,enemy.form):null;
  const x=rifle?.x??(crawler?0:.37),z=rifle?.z??(crawler?-.28:-.345),y=(rifle?.y??(crawler?1.04:1.69))-(enemy.form==='trooper'||isReco1(enemy.form)||enemy.form==='bulwark'?0:.52*(enemy.coverCrouch||0)),angle=enemy.yaw||0;
  return {x:enemy.x+(x*Math.cos(angle)+z*Math.sin(angle))*scale,
    y:(enemy.elevation||0)+y*scale,z:enemy.z+(-x*Math.sin(angle)+z*Math.cos(angle))*scale};
}
export function enemyScale(form='stalker',elite=false){
  if(form==='se04'||form==='sentinel')return 1;
  if(form==='scuttler')return elite?.84:.70;
  return elite?(form==='probe'?1.13:1.3):1;
}

// Solve from the actual bore, including the receiver offset. Art and ballistics share this pose.
export function aimReco1(enemy,target,shot=null){
 if(!isReco1(enemy.form)&&enemy.form!=='sp09'&&enemy.form!=='bulwark')return;
 const c=Math.cos(enemy.yaw||0),s=Math.sin(enemy.yaw||0);
 for(let i=0;i<4;i++){
  const m=rangedMuzzle(enemy,shot),dx=target.x-m.x,dy=target.y-m.y,dz=target.z-m.z;
  const x=c*dx-s*dz,z=s*dx+c*dz;
  enemy.aimPitch=Math.max(-1.05,Math.min(1.10,Math.atan2(dy,Math.hypot(x,z))));
  enemy.aimYaw=Math.atan2(-x,-z);
 }
}

// The cover planner samples the same target volumes as the projectile trace.
export function robotTargetSpheres(enemy){
 const height=enemy.elevation||0,scale=enemyScale(enemy.form,enemy.elite)*(enemy.roomScale||1);
 const yaw=enemy.yaw||0,cos=Math.cos(yaw),sin=Math.sin(yaw),crawl=enemy.form==='scuttler';
  const zones=enemy.form==='stalker'?[
    ['head',0,1.825,-.146,.162],['torso',0,1.451,-.028,.24],
    ['torso',0,1.204,0,.159],['torso',0,1.012,0,.187],
    ...[-1,1].flatMap(s=>[
      ['limb',s*.282,1.523,0,.129],['limb',s*.348,1.298,-.084,.123],
      ['limb',s*.175,.84,.095,.15],['limb',s*.207,.592,.19,.139],
      ['limb',s*.244,.359,.147,.119],['limb',s*.285,.129,s*.064-.018,.12]
    ])
  ]:enemy.form==='synth'?[
    ['head',0,1.88,-.025,.165],['torso',0,1.50,0,.235],
    ['torso',0,1.23,0,.168],['torso',0,1.01,0,.19],
    ...[-1,1].flatMap(s=>[
      ['limb',s*.29,1.54,0,.15],['limb',s*.35,1.29,-.035,.13],
      ['limb',s*.40,1.07,-.04,.12],['limb',s*.17,.83,-.025,.16],
      ['limb',s*.18,.55,-.067,.14],['limb',s*.20,.33,0,.14],['limb',s*.205,.09,-.055,.15]
    ])
  ]:enemy.form==='brute'?[
    ['weakpoint',0,1.96,-.42,.155],['head',0,2.51,-.08,.175],
    ['torso',0,2.02,.02,.375],['torso',0,1.50,0,.32],
    ...[-1,1].flatMap(s=>[
      ['torso',.35*s,2.07,-.10,.305],['limb',.72*s,2.19,0,.26],
      ['limb',.79*s,1.78,-.04,.235],['limb',.84*s,1.35,-.16,.228],
      ['limb',.28*s,1.11,0,.237],['limb',.34*s,.74,-.08,.218],
      ['limb',.37*s,.40,0,.20],['limb',.39*s,.155,-.12,.228]
    ])
  ]:enemy.form==='sp09'?[
    ['head',0,SP09.opticY,-.131,.097],['torso',0,1.81,.006,.136],
    ['torso',0,1.51,0,.255],['torso',0,1.17,0,.208],
    ['limb',-.27,1.41,-.09,.135],['limb',.27,1.41,-.09,.135],
    ['limb',-.17,.86,0,.175],['limb',.17,.86,0,.175],
    ['limb',-.25,.57,0,.153],['limb',.25,.57,0,.153],
    ['limb',-.29,.26,0,.17],['limb',.29,.26,0,.17]
  ]:enemy.form==='se04'?[
    ['head',0,3.83,-.4,.20],
    ['weakpoint',0,3.15,.72,.32],
    ['weakpoint',-1.10,3.96,-.2,.43],['weakpoint',1.10,3.96,-.2,.43],
    ['torso',0,3.10,-.10,.87],['torso',0,2.25,0,.48],
    ['limb',-1.20,2.65,0,.40],['limb',1.20,2.65,0,.40],
    ['limb',-.81,1.40,0,.42],['limb',.81,1.40,0,.42],
    ['limb',-.89,.39,0,.54],['limb',.89,.39,0,.54]
  ]:enemy.form==='sentinel'?[
    // SE-03 (modèle Blender) : optique, module dorsal et pods lance-missiles = points faibles de la planche.
    ['head',0,3.86,-.20,.30],
    ['weakpoint',0,3.15,.70,.36],
    ['weakpoint',-1.02,4.08,.04,.42],['weakpoint',1.02,4.08,.04,.42],
    ['torso',0,3.18,0,.86],['torso',0,2.45,0,.55],
    ['limb',-1.10,3.50,0,.42],['limb',1.10,3.50,0,.42],
    ['limb',-1.42,2.70,-.32,.42],['limb',1.42,2.70,-.32,.42],
    ['limb',-.64,1.55,0,.40],['limb',.64,1.55,0,.40],
    ['limb',-.64,.42,0,.55],['limb',.64,.42,0,.55]
  ]:isReco1(enemy.form)?RECO1_HIT_ZONES:enemy.form==='probe'?[
    ['head',0,.55,-.48,.18],['torso',0,.55,0,.44],
    ['limb',-.61,.49,-.42,.24],['limb',.61,.49,-.42,.24],
    ['limb',-.61,.49,.42,.24],['limb',.61,.49,.42,.24]
  ]:crawl?[
    ['head',0,RPT17_EMITTER.y,RPT17_EMITTER.z,.23],
    ['torso',0,.79,.07,.51],
    ...[-1,1].flatMap(side=>[-.39,0,.39].map(z=>['limb',side*.62,.34,z,.26]))
  ]:[
    ['head',0,1.88,-.05,.28],
    ['torso',0,1.27,0,.54],
    ['limb',-.54,1.22,0,.23],['limb',.54,1.22,0,.23],
    ['limb',-.2,.55,0,.29],['limb',.2,.55,0,.29]
  ];
  if(enemy.form==='bulwark')for(const zone of zones){if(zone[0]==='head'){zone[2]=REMPART.sensorY;zone[3]=REMPART.sensorZ;zone[4]=.19;}else if(zone[0]==='limb'&&zone[2]>1){zone[1]=Math.sign(zone[1])*.64;zone[2]=1.15;zone[3]=-.18;zone[4]=.34;}}
 return zones.map(([zone,ox,oy,oz,r])=>{
  if(crawl)oz*=RPT17_DEPTH_SCALE;
  const lowered=oy-(enemy.form==='se04'||enemy.form==='sentinel'?0:enemy.coverCrouch||0)*(oy>1?.52:.16);
  return {zone,x:enemy.x+(ox*cos+oz*sin)*scale,y:height+lowered*scale,z:enemy.z+(-ox*sin+oz*cos)*scale,r:r*scale};
 });
}
