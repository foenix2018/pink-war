// Fictional chassis sound signatures. No gameplay values are read from this table.
const profile=(stride,step,pace,weight,tone,sample,rate,pitch,tail)=>Object.freeze({stride,step,pace,weight,tone,sample,rate,pitch,tail});
export const ENEMY_AUDIO=Object.freeze({
 seer:     profile(.76,'light',1.22,.67,5900,'enemy-shot',1.24,1020,.14), // REC-01
 sentinel: profile(1.34,'heavy',.65,1.3,2300,'shotgun-body',.73,265,.29),
 se04:     profile(1.53,'heavy',.72,1.42,3000,'automatic-shot',.71,340,.25),
 synth:    profile(.97,'joint',1.03,.82,4900,'enemy-shot',1.02,810,.18),
 stalker:  profile(1.10,'joint',.88,.97,3650,'automatic-shot',1.06,580,.17),
 sp09:     profile(1.05,'light',.93,.58,6000,'sniper-shot',.96,1250,.32),
 spectre:  profile(.89,'light',1.43,.49,7000,'sniper-shot',1.18,1690,.21),
 bulwark:  profile(1.48,'heavy',.56,1.28,1850,'shotgun-body',.60,190,.33),
 brute:    profile(1.61,'heavy',.77,1.50,2850,'shotgun-body',.82,225,.28),
 listener: profile(1.17,'joint',.79,.94,2800,'sniper-shot',.87,470,.28),
 scuttler: profile(.48,'light',1.62,.65,7900,'pistol-shot',1.35,1290,.105),
 probe:    profile(0,'rotor',1.04,.95,5600,'pistol-shot',1.29,1420,.14),
 rec04:    profile(0,'servo',.88,.75,4400,'enemy-shot',1.48,1710,.115),
 rec02:    profile(0,'servo',.82,.67,4900,'enemy-shot',.85,920,.16),
 turret:   profile(0,'servo',.74,1.15,3650,'automatic-shot',.77,385,.24),
 bastion:  profile(0,'servo',.69,1.18,3200,'shotgun-body',.66,540,.32),
 cerbere:  profile(1.32,'heavy',.72,1.42,2400,'shotgun-body',.73,220,.28),
 nyx:      profile(1.12,'heavy',.86,1.18,3000,'enemy-shot',.88,390,.23),
 trooper:  profile(.90,'light',1.04,.80,4100,'automatic-shot',1.18,640,.14),
 sensor:   profile(0,'servo',1.15,.42,5300,'rifle-mechanism',1.24,1890,.13),
});
export const enemyAudioProfile=form=>ENEMY_AUDIO[form]||ENEMY_AUDIO.stalker;
// One cue per actual discharge, not per animation or impact. Preserve the
// chassis default for legacy calls and for non-firing events.
const variant=(form,sample,rate,pitch,tail,tone,weight)=>Object.freeze({...ENEMY_AUDIO[form],sample,rate,pitch,tail,tone,weight});
export const ENEMY_WEAPON_AUDIO=Object.freeze({
 'sentinel:r9':variant('sentinel','automatic-shot',.96,490,.15,3950,1.1),
 'sentinel:nova':variant('sentinel','shotgun-body',.71,195,.35,2150,1.4),
 'se04:r9':variant('se04','automatic-shot',.76,310,.19,3400,1.37),
 'se04:nova':variant('se04','enemy-shot',.62,135,.42,2100,1.48),
 'bastion:bastion-pulse':variant('bastion','enemy-shot',.56,345,.40,2650,1.26),
 'rec02:r9':variant('rec02','pistol-shot',1.22,925,.13,4800,.67),
 'probe:probe':variant('probe','pistol-shot',1.29,1420,.14,5600,.95)
});
export const enemyWeaponAudioProfile=(form,weapon)=>ENEMY_WEAPON_AUDIO[form+':'+weapon]||enemyAudioProfile(form);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function enemySpatialMix(source,eye,yaw=0,range=32,occluded=false){
 const dx=source.x-eye.x,dy=source.y-eye.y,dz=source.z-eye.z;
 const distance=Math.hypot(dx,dy,dz);
 if(!Number.isFinite(distance)||distance>=range)return null;
 const pan=clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1.4,distance),-.94,.94);
 return {distance,pan,gain:(1-distance/range)/(1+distance*.075)*(occluded?.32:1),
  cutoff:occluded?780:Math.max(1800,10200-distance*108-Math.abs(dy)*65)};
}
export function enemyListener(player,head){
 return head&&Number.isFinite(head.y)?{x:head.x,y:head.y,z:head.z}:
  {x:player.x??0,y:(player.elevation||0)+(player.crouched?.78:1.55),z:player.z??0};
}
