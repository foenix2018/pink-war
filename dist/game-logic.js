import {isEnemyLaserHit,projectileContact} from './projectile-contact.js';
import {emitMechanicalTravel} from './enemy-mechanical.js';
import {updateRempartRotor,rempartShotTube,recordRempartShot} from './rempart-profile.js';
import {OT01,calmOT01} from './ot01-behavior.js';
import {createCombatObstacleIndex} from './combat-obstacle-index.js';
import {setGuideRouter} from './objective-arrow.js';
import {clipAscent,stopAtCeiling} from './player-ceiling.js?v=1';
import {initializeCampaignContact,readCampaignContact,campaignHomeOrder} from './campaign-enemy-context.js';
import {ECLIPSE,ECLIPSE_SLOT,ECLIPSE_PICKUP_RADIUS,eclipseProjectile,eclipseImpact} from './eclipse-knife.js';
import {xrTravelSpeed} from './xr-stick-motion.js';
import {steerSuit6Projectile,attachSuit6Guidance} from './suit6-projectile-guidance.js';
import {enemyDischargeKind,ENEMY_FLIGHT_SCALE} from './enemy-discharge.js';
import {fitnessBonuses} from './hideout-fitness.js';
import {queueCampaignArrival,resetCampaignArrivals,withActiveCampaignEnemies} from './campaign-arrivals.js';
import {openFrameObstacles} from './open-frame-shots.js';
import {segmentBox,footprintContains,solidCollider,bodyOverlapsHeight,clipWalkAxis,shotContactNormal,traceShotCollider,shotIntersection,colliderBaseAt,exposedImpact,worldAxisLimits} from './world-collision.js';
export {segmentBox};
import {findPlayerMantle,stepPlayerMantle,wantsPlayerMantle} from './player-mantle.js?v=nox-3-escalade-1';
import {IEM_INDEX,IEM_RULES,iemAvailable} from './voltis-iem.js';
import {applyHideoutPreparation,readHideoutProfile,missionWeaponSlots,isDorsalWeapon,persistMissionWeapons} from './hideout-state.js';
import {trackMaintenanceUse} from './nano-maintenance.js';
import {configureNanoForge,applyNanoLoadout,applySuitLoadout,nanoWeapon,dropNanoSalvage,updateNanoForge,nanoSnapshot,fabricateNano,setNanoConfiguration,setNanoWeaponPart,nanoMagazineCapacity,setEclipseNanoCore} from './nano-forge.js';
import {createGrappleState,toggleGrapple,releaseGrapple,updateGrapple,grappleAttached} from './grapple-logic.js';
import {ARC,createArcState,triggerArc,cancelArc,updateArc,arcLowersRifle} from './arc-logic.js';
import {describeEnemyImpact} from './enemy-body-response.js';
import {searchContactOrder,pendingMeleeOrder,updateMeleeIntent,prepareHostileShot} from './enemy-engagement.js?v=ot01-4';
import {turnEnemy,steerEnemyTravel} from './enemy-motion.js';
import {gamepadRunBlend,gamepadRunning} from './gamepad-travel.js';
import {inertialMove,PLAYER_SPEEDS,GAMEPAD_SPEED_MULTIPLIER,TOUCH_SPEED_MULTIPLIER,playerTravelSpeed,autoCoverCrouch} from './locomotion.js';
import {MAX_SIMULATION_STEP,simulationSlices} from './frame-timing.js';
import {ensureEnemyBubble,shieldFacesSource,tracePlayerShield,traceEnemyShield,playerShieldFrame,enemyShieldFrame} from './projected-shield-logic.js';
import {createArenaTurrets,fortressWaveUnit,turretHitbox,damageDefenseTurret,updateArenaTurrets} from './arena-defense.js';
import {isReco1,reco1ProjectileScale} from './reco1-profile.js';
import {trooperInit,trooperReady,trooperAim,trooperAfterShot} from './human-combat-ai.js';
import {tacticalOrder,grenadeAvoidance,npcCoverEligible,mobileCoverOrder} from './tactical-enemies.js';
import {squadOrder,relayVisualContact,clearSquadFiringLane,registerIncomingFire} from './enemy-squads.js';
import {individualCombatOrder} from './enemy-brain.js';
import {specialistCombatOrder,specialistVisualRelay} from './enemy-specialists.js';
import { equipmentForLevel } from './equipment.js';
import { waveSuitStage } from './armor-progression.js';
import { PLATFORMS, STAIRS, LIFTS, BRIDGES, BRIDGE_APPROACHES, insideSurface, traversalSurfaces, liftHeightAt } from './world-layout.js';
import { PROBE, updateProbe } from './aerial-probes.js?v=infiltration-1';
import {PROBE_ROTORS,probeRotorAt,probeRotorIndex,probeRotorMaxHp,damageProbeRotor} from './probe-damage.js';
import { NOISE_RADIUS, SHOT_RADIUS, propagateNoise, soundWaypoint } from './hearing.js';
import { tryJump, updateJetpack, JETPACK_RULES, SLIDE_RULES, canSlide, startSlide, endSlide, slideVelocity, tickSlideCooldown } from './locomotion.js';
import { createSquadMind } from './enemy-squad-mind.js';
import { hostileShotProfile, predictShot } from './enemy-fire.js';
import {SP09} from './sp09-profile.js';
import {standHologramMotionOrder} from './stand-hologram-motion.js';
import { enemyDurability, enemyVolley, rangedMuzzle, enemyScale, enemySightPoint, remembersCoverContact, aimReco1, robotTargetSpheres } from './enemy-combat.js';
import { sweepBlade, bladeBulletContact, reflectedVelocity } from './blade-combat.js';
import { SHIELD_MAX, CHARGE_START, CHARGE_FUSE, CHARGE_RADIUS, soakDamage, rechargeShield, meleeCombo, meleeInContact, updateMelee, throwCharge, grantCharges, updateCharges, forwardOf, MELEE_IMPACT_DELAY } from './armor-combat.js';
// World units are metres. The playable arena is exactly 200 × 200 m.
export const ARENA_SIZE = 200;

// Un ennemi qui a vraiment vu le joueur ne lâche pas la piste tant qu'il n'est pas arrivé à l'endroit où il l'a vu : un
// détour (cloison, couloir couvert, porte voisine) peut durer plus que sa mémoire, qui ne compte qu'à partir du dernier contact.
export const PURSUIT_GRACE_S=24;
export function stillClosingOnLastKnown(e,time){
  if(e.awareness==='patrol'||e.boss||e.cerbere||e.defense||e.patrolRoute)return false;
  if(!(e.lastSeenAt>-900)||time-e.lastSeenAt>PURSUIT_GRACE_S)return false;
  const d=Math.hypot((e.lastKnownX??e.x)-e.x,(e.lastKnownZ??e.z)-e.z);
  return Number.isFinite(d)&&d>2.4;
}

export const PORTAL = Object.freeze({ x: 0, z: -20 });
// Breach sites are spread around the city. Only collision-free ones can open.
export const PORTAL_SITES = Object.freeze([
  PORTAL,{x:-58,z:-17},{x:57,z:-13},{x:-72,z:63},{x:73,z:77},
  {x:40,z:-76},{x:-43,z:-78},{x:6,z:84},{x:-81,z:-47},{x:80,z:-52},
  {x:-50,z:72},{x:41,z:41},{x:6,z:-52},{x:-82,z:12}
].map(point=>Object.freeze({...point})));
export function chooseWavePortals(obstacles=[],random=Math.random,wave=1,player={x:0,z:22},time=0) {
  const count=wave<3?1:wave<6?2:wave<11?3:wave<16?4:5;
  const available=PORTAL_SITES.filter(p=>
    Math.hypot(p.x-player.x,p.z-player.z)>17 &&
    obstacles.every(b=>(b.walkableSurface&&!b.traversal)||Math.abs(p.x-b.x)>b.hx+9||Math.abs(p.z-b.z)>b.hz+8)
  );
  if(!available.length)available.push(PORTAL);
  const chosen=[];
  while(chosen.length<count&&available.length) {
    const index=Math.min(available.length-1,Math.floor(Math.min(.999999,Math.max(0,random()))*available.length));
    const [point]=available.splice(index,1);
    const yaw=Math.atan2(player.x-point.x,player.z-point.z);
    chosen.push({id:wave*10+chosen.length,x:point.x,z:point.z,yaw,
      openedAt:time+(chosen.length===0?0:Math.min(3,(chosen.length-1)*1.45 + random()*.65))});
  }
  return chosen;
}
export const MAX_LEVEL = 20;
export const MAX_ACTIVE_ENEMIES = 18;
// Engaged melee units within PACK_RANGE of the player share out slots round it (keeping their angular order), so
// they flank instead of queuing; a shooter closer than RANGED_RETREAT backs away while firing.
export const PACK_RANGE = 7, SLOT_RADIUS = 1.3, RANGED_RETREAT = 9;
// Survival kill streaks: each kill within COMBO_WINDOW of the previous one raises the multiplier by a quarter, up
// to double points. The first kill of a streak scores as usual.
export const COMBO_WINDOW = 4, PICKUP_LIFE = 14, PICKUP_RADIUS = 1.2, PICKUP_HEAL = 35, MAX_PICKUPS = 4;
export const comboMultiplier = count => 1 + Math.min(4, Math.max(0, count - 1)) * .25;
export function meleePack(enemies, player) {
  const slots = new Map(), members = enemies.filter(e => e.form !== 'probe' && !e.ranged && e.awareness === 'engaged'
    && Math.abs((e.elevation || 0) - (player.elevation || 0)) < .5 && Math.hypot(e.x - player.x, e.z - player.z) < PACK_RANGE);
  if (members.length < 2) return slots;
  const bearing = e => Math.atan2(e.x - player.x, e.z - player.z);
  let sx = 0, sz = 0; for (const e of members) { sx += Math.sin(bearing(e)); sz += Math.cos(bearing(e)); }
  const centre = Math.atan2(sx, sz), offset = e => Math.atan2(Math.sin(bearing(e) - centre), Math.cos(bearing(e) - centre));
  members.sort((a, b) => offset(a) - offset(b) || a.id - b.id);
  const spacing = Math.min(1.1, Math.PI * 2 / members.length);
  members.forEach((e, i) => { const a = centre + (i - (members.length - 1) / 2) * spacing;
    slots.set(e, { x: player.x + Math.sin(a) * SLOT_RADIUS, z: player.z + Math.cos(a) * SLOT_RADIUS }); });
  return slots;
}
export const REGEN_DELAY = 5;
export const CATWALK = Object.freeze({ x: 22.4, halfWidth: 2, end: 20, landing: 8, height: 1.58 });
export const GROZA_GRENADE=Object.freeze({radius:5.5,directDamage:145,splashDamage:120});
export const WEAPONS = Object.freeze([
  Object.freeze({ id: 'r9', name: 'VX-9', label: 'Pistolet Orbital Defense', level: 1, damage: 24, capacity: 12, interval: .2, reload: 1.25, speed: 110, pellets: 1, spread: 0, chargeTime: 0, splash: 0 }),
  Object.freeze({ id: 'bloom', name: 'NEXUS V9', label: 'Mitraillette tactique numérique', level: 3, damage: 34, capacity: 24, interval: .11, reload: 1.7, speed: 135, pellets: 1, spread: .009, chargeTime: 0, splash: 0 }),
  Object.freeze({ id: 'lance', name: 'ARES X9', label: 'Fusil de précision numérique', level: 5, damage: 160, capacity: 5, interval: .85, reload: 2.15, speed: 280, pellets: 1, spread: 0, semiAuto:true, chargeTime: 0, splash: 0 }),
  Object.freeze({ id: 'thorn', name: 'THORN', label: 'Canon à rail', level: 7, damage: 190, capacity: 6, interval: .28, reload: 2.1, speed: 200, pellets: 1, spread: 0, chargeTime: .7, splash: 1.8 }),
  Object.freeze({ id: 'nova', name: 'NOVA', label: 'Canon à énergie', level: 9, damage: 340, capacity: 4, interval: .4, reload: 2.4, speed: 80, pellets: 1, spread: 0, chargeTime: 1.05, splash: 5 }),
  Object.freeze({ id:'aurora',name:ECLIPSE.name,label:'Couteau énergétique · neutralisation temporaire',level:2,damage:155,capacity:0,interval:.48,reload:0,speed:0,pellets:0,spread:0,semiAuto:true,chargeTime:0,splash:0,melee:true }),
  Object.freeze({id:'m12',name:'M–12',label:'Fusil à pompe',level:4,damage:18,capacity:8,interval:.88,reload:2.8,speed:170,pellets:8,spread:.038,semiAuto:true,chargeTime:0,splash:0,falloffStart:12,falloffEnd:40,minDamage:.2}),
  Object.freeze({id:'duor9',name:'VX-9 DUO',label:'Doubles pistolets Orbital',level:1,damage:24,capacity:24,handCapacity:12,interval:.2,reload:1.65,speed:110,pellets:1,spread:0,chargeTime:0,splash:0,dual:true}),
  Object.freeze({id:'vortex',name:'VORTEX AR-7',label:'Fusil d’assaut tactique · indicateur rose',level:6,damage:43,capacity:36,interval:.115,reload:1.95,speed:175,pellets:1,spread:.009,chargeTime:0,splash:0}),
  Object.freeze({id:'iem',name:IEM_RULES.name,label:'Fusil à impulsion électromagnétique · immobilisation 3 s',level:10,damage:8,capacity:6,interval:1.3,reload:2.4,speed:160,pellets:1,spread:0,semiAuto:true,chargeTime:0,splash:0,stunSeconds:3}),
  Object.freeze({id:'groza40',name:'SILEX–40 VESPER',label:'Bullpup 7,62 mm · lance-grenades 40 mm / 30 s',level:3,damage:26,capacity:30,interval:.12,reload:1.95,speed:180,pellets:1,spread:.011,chargeTime:0,splash:0})
]);
// Tenues 5 et 6 : l'inventaire du HUD propose toutes les armes du personnage, sans passer par l'armurerie.
export const FULL_ARSENAL_STAGE=5;
export const starterWeaponIndex=characterId=>characterId==='lylu'?6:7;
export const VORTEX_SECONDARY_INDEX=8;
// Character-specific main weapon remains first. VORTEX is the second quick-switch
// weapon in every mode, regardless of its stable data index (8).
export const starterWeaponOrder=characterId=>[starterWeaponIndex(characterId),VORTEX_SECONDARY_INDEX,0];
export const weaponCycleOrder=(ownedWeapons,characterId='ghju')=>{
  const preferred=[...starterWeaponOrder(characterId),...WEAPONS.map((_,i)=>i)];
  return preferred.filter((index,position)=>preferred.indexOf(index)===position
    &&ownedWeapons.has(index)&&weaponAllowedForCharacter(index,characterId));
};
export const weaponAllowedForCharacter=(index,characterId='ghju')=>!!WEAPONS[index]&&(!WEAPONS[index].dual||characterId==='ghju');
export function projectileDamage(b,at){
 const w=WEAPONS.find(w=>w.id===b.weapon);if(!w?.falloffStart)return b.damage;
 const distance=Math.hypot(at.x-(b.originX??b.x),at.y-(b.originY??b.y),at.z-(b.originZ??b.z));
 const t=clamp((distance-w.falloffStart)/(w.falloffEnd-w.falloffStart),0,1);
 return b.damage*(1-t*(1-w.minDamage));
}
// Low enough to hide behind, tall enough to stop standing-height shots.
export const COVER_WALLS = Object.freeze([
  { x: -5.6, z: 14, hx: 4, hz: .55, height: 2.65 },
  { x: 5.6, z: 29, hx: 4, hz: .55, height: 2.65 },
  { x: -11, z: 24, hx: .55, hz: 4.5, height: 2.65 },
  { x: 11, z: 4, hx: .55, hz: 4.5, height: 2.65 },
  { x: -9, z: -3, hx: 4.5, hz: .55, height: 2.65 },
  { x: 9, z: -37, hx: 4.5, hz: .55, height: 2.65 },
  { x: 28, z: 31, hx: 4.5, hz: .55, height: 2.65 },
  { x: -34, z: 39, hx: .55, hz: 5, height: 2.65 }
].map(b => Object.freeze({ ...b, cover: true })));
// Smoothly follows the stair treads so the player and camera rise onto the deck.
export function walkSurfaceHeight(x, z, time=0, maxHeight=Infinity) {
  const heights=[0,...traversalSurfaces(x,z,time).map(s=>s.height)];
  if(Math.abs(x-CATWALK.x)<=CATWALK.halfWidth && Math.abs(z)<=CATWALK.end)
    heights.push(Math.abs(z)>CATWALK.landing ? CATWALK.height*(CATWALK.end-Math.abs(z))/(CATWALK.end-CATWALK.landing) : CATWALK.height);
  return Math.max(0,...heights.filter(height=>height<=maxHeight+.001));
}
export const levelCount = level => Math.min(128,5 + (Math.max(1,Math.floor(level)) - 1) * 3);
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export function segmentSphere(start, end, center, radius) {
  const dx = end.x - start.x, dy = end.y - start.y, dz = end.z - start.z;
  const ox = start.x - center.x, oy = start.y - center.y, oz = start.z - center.z;
  const a = dx * dx + dy * dy + dz * dz;
  const c = ox * ox + oy * oy + oz * oz - radius * radius;
  if (c <= 0) return 0;
  if (a < 1e-12) return null;
  const b = 2 * (ox * dx + oy * dy + oz * dz);
  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  return t >= 0 && t <= 1 ? t : null;
}

// An arm or a long barrel may extend beyond nearby cover. Always start a shot on
// the player's side of the nearest wall, in every mission and in WebXR.
export function clipMuzzleOrigin(player, muzzle, obstacles) {
  const eye={x:player.x,y:(player.elevation||0)+(player.crouched?.95:1.55),z:player.z};
  const distance=Math.hypot(muzzle.x-eye.x,muzzle.y-eye.y,muzzle.z-eye.z);
  // Far-away origins belong to turrets / companion / simulation shots, not the held weapon.
  if(distance>3.5||distance<1e-6)return {...muzzle};
  let nearest=1;
  for(const box of obstacles){const t=shotIntersection(eye,muzzle,box);if(t!==null)nearest=Math.min(nearest,t);}
  const t=Math.max(0,nearest-(nearest<1?.035/distance:0));
  return {x:eye.x+(muzzle.x-eye.x)*t,y:eye.y+(muzzle.y-eye.y)*t,z:eye.z+(muzzle.z-eye.z)*t};
}

export function moveInArena(entity, dx, dz, radius, obstacles) {
  const [minX,maxX]=worldAxisLimits(entity.worldBounds,'x',radius,null,ARENA_SIZE/2-1);
  const [minZ,maxZ]=worldAxisLimits(entity.worldBounds,'z',radius,null,ARENA_SIZE/2-1);
  let x=clamp(entity.x+dx,minX,maxX),z=clamp(entity.z+dz,minZ,maxZ);
  if(entity.worldCanWalk&&!entity.worldCanWalk(x,entity.z,radius,entity))x=entity.x;
  for (const b of obstacles) {
    if (!solidCollider(b) || b.walkableSurface || !bodyOverlapsHeight(entity,b)) continue;
    // Treads advance under the body; the sides of the flight remain solid.
    if (b.stairBody && Math.abs(entity.x-b.x)<b.hx-.08 && Math.abs(x-b.x)<b.hx-.08 && (b.y||0)+b.height<=(entity.elevation||0)+.62) continue;
    x = clipWalkAxis(entity.x,x,entity.z,true,radius,b);
  }
  for (const b of obstacles) {
    if (!solidCollider(b) || b.walkableSurface || !bodyOverlapsHeight(entity,b)) continue;
    if (b.stairBody && Math.abs(entity.x-b.x)<b.hx-.08 && Math.abs(x-b.x)<b.hx-.08 && (b.y||0)+b.height<=(entity.elevation||0)+.62) continue;
    z = clipWalkAxis(entity.z,z,x,false,radius,b);
  }
  if(entity.worldCanWalk){
    if(!entity.worldCanWalk(x,entity.z,radius,entity))x=entity.x;
    if(!entity.worldCanWalk(x,z,radius,entity))z=entity.z;
  }
  entity.x = x; entity.z = z;
}

// Zoned raycast keeps head / torso / extremities distinct in 3D, including in WebXR.
// Old simulation fixtures (without a 'form') retain the original single hit sphere.
export const HIT_ZONE_DAMAGE=Object.freeze({head:2.5,torso:1,limb:.6});
export function traceEnemyHit(start, end, enemy) {
  if(typeof enemy.traceCustomHit==='function')return enemy.traceCustomHit(start,end);
  const height=enemy.elevation||0;
  if(!enemy.form) {
    const t=segmentSphere(start,end,{x:enemy.x,y:height+(enemy.aimHeight||1.15),z:enemy.z},enemy.hitRadius||1.05);
    return t===null?null:{t,zone:'torso',multiplier:1};
  }
  if(enemy.form==='probe'){
    let rotorHit=null;
    for(let i=0;i<PROBE_ROTORS.length;i++){
      if(enemy.rotorDestroyed?.[i])continue;
      const p=probeRotorAt(enemy,i),t=segmentSphere(start,end,p,.205*(enemy.elite?1.13:1));
      if(t!==null&&(!rotorHit||t<rotorHit.t))rotorHit={t,zone:'rotor',multiplier:1};
    }
    if(rotorHit)return rotorHit;
  }
  let best=null;
  for(const sphere of robotTargetSpheres(enemy)) {
    const {zone,r}=sphere,hit=segmentSphere(start,end,sphere,r);
    if(hit!==null && (best===null || hit<best.t))best={t:hit,zone,multiplier:(enemy.form==='brute'?(zone==='weakpoint'?2.5:zone==='head'?1:HIT_ZONE_DAMAGE[zone]):enemy.form==='se04'?(zone==='weakpoint'?2.8:zone==='head'?1.7:zone==='limb'?.72:1):HIT_ZONE_DAMAGE[zone])*(enemy.form==='bulwark'&&zone==='torso'?.72:1)};
  }
  return best;
}

// A shared navigation field lets a crowd actually go around cover. Rebuilding it
// twice per second costs far less than finding a separate path for each monster.
class CoverNavigation {
  constructor(obstacles, terrain=null, index=null, sameTickSolid=null) {
    this.size = terrain?.size || 99; this.cell = 2; this.edge = terrain?.edge ?? -98; this.obstacles = obstacles;
    const raster = sameTickSolid ?? terrain?.rasterizeSolid?.(obstacles,terrain);
    this.solid = raster??new Uint8Array(this.size * this.size); this.distance = new Int16Array(this.solid.length);
    this.queue = new Int32Array(this.solid.length); this.refreshAt = -1; this.goal = -1;
    if(raster)return;
    const ground=b=>solidCollider(b)&&!b.passageDoor&&!b.walkableSurface&&(terrain?.surface||b.slope||(b.y||0)<2);
    const groundSolids=obstacles.filter(ground);
    const maxPad=index?groundSolids.reduce((n,b)=>Math.max(n,b.navPad??1.3),0):0;
    const pt=index?{x:0,z:0}:null;
    for (let z = 0; z < this.size; z++) for (let x = 0; x < this.size; x++) {
      const wx = this.edge + x * 2, wz = this.edge + z * 2;
      const floor=terrain?.surface?terrain.surface(wx,wz):0;
      if(terrain?.surface&&floor< -40){this.solid[z*this.size+x]=1;continue;}
      let local=groundSolids;
      if(index){pt.x=wx;pt.z=wz;local=index.forSegment(obstacles,pt,pt,maxPad);}
      this.solid[z * this.size + x] = local.some(b=>(!index||ground(b))&&footprintContains(b,wx,wz,b.navPad??1.3)&&(!terrain?.surface||bodyOverlapsHeight({x:wx,z:wz,elevation:floor+.3,bodyHeight:1.7},b))) ? 1 : 0;
    }
  }
  point(index) { return { x: this.edge + index % this.size * 2, z: this.edge + Math.floor(index / this.size) * 2 }; }
  index(x, z) { return clamp(Math.round((z-this.edge)/2),0,this.size-1)*this.size + clamp(Math.round((x-this.edge)/2),0,this.size-1); }
  neighbours(index) {
    const x=index%this.size,z=Math.floor(index/this.size), result=[];
    if(x>0)result.push(index-1);if(x<this.size-1)result.push(index+1);
    if(z>0)result.push(index-this.size);if(z<this.size-1)result.push(index+this.size);
    return result;
  }
  nearestOpen(x, z) {
    const base=this.index(x,z);if(!this.solid[base])return base;
    let best=-1,cost=Infinity;
    for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){
      const xx=base%this.size+dx,zz=Math.floor(base/this.size)+dz;
      if(xx<0||zz<0||xx>=this.size||zz>=this.size)continue;
      const index=zz*this.size+xx;if(this.solid[index])continue;
      const p=this.point(index),d=Math.hypot(p.x-x,p.z-z);if(d<cost){best=index;cost=d;}
    }
    return best;
  }
  update(player, time) {
    if(time<this.refreshAt)return;this.refreshAt=time+.5;
    const goal=this.nearestOpen(player.x,player.z);if(goal===this.goal)return;this.goal=goal;
    this.distance.fill(-1);if(goal<0)return;
    let read=0,write=1;this.queue[0]=goal;this.distance[goal]=0;
    while(read<write){const index=this.queue[read++];for(const next of this.neighbours(index))if(!this.solid[next]&&this.distance[next]<0){this.distance[next]=this.distance[index]+1;this.queue[write++]=next;}}
  }
  // Route d'un objectif de mission : la flèche doit suivre le chemin réel (portes, couloirs) et non la ligne droite
  // à travers un mur. Champ de distance depuis le but (recalculé seulement quand la case du but change) ; on renvoie
  // le point le plus lointain visible sans obstacle, ou null quand la ligne droite est libre (flèche inchangée).
  guide(from, goal) {
    if(!from||!goal||![from.x,from.z,goal.x,goal.z].every(Number.isFinite))return null;
    this.guideBlockers||=this.obstacles.filter(b=>solidCollider(b)&&!b.passageDoor&&!b.walkableSurface);
    const clear=(a,b)=>!this.guideBlockers.some(o=>segmentBox({x:a.x,y:1,z:a.z},{x:b.x,y:1,z:b.z},{...o,hx:o.hx+.32,hz:o.hz+.32})!==null);
    if(clear(from,goal))return null;
    const goalCell=this.nearestOpen(goal.x,goal.z),startCell=this.nearestOpen(from.x,from.z);
    if(goalCell<0||startCell<0)return null;
    if(goalCell!==this.guideGoal||!this.guideDistance){
      this.guideDistance||=new Int16Array(this.solid.length);this.guideDistance.fill(-1);this.guideGoal=goalCell;
      let read=0,write=1;this.queue[0]=goalCell;this.guideDistance[goalCell]=0;
      while(read<write){const i=this.queue[read++];for(const n of this.neighbours(i))if(!this.solid[n]&&this.guideDistance[n]<0){this.guideDistance[n]=this.guideDistance[i]+1;this.queue[write++]=n;}}
    }
    const d=this.guideDistance;if(d[startCell]<0)return null;
    // Détour absurde (sols définis hors des colliders, zone fermée…) : on garde la ligne droite plutôt qu'un faux tour.
    if(d[startCell]*2>Math.hypot(goal.x-from.x,goal.z-from.z)*2.5+30)return null;
    let index=startCell,target=this.point(index);
    for(let n=0;n<40&&d[index]>0;n++){
      const options=this.neighbours(index).filter(i=>d[i]>=0&&d[i]<d[index]);
      if(!options.length)break;
      options.sort((a,b)=>d[a]-d[b]);
      const next=options[0],p=this.point(next);
      if(!clear(from,p))break;
      target=p;index=next;
    }
    if(clear(from,goal))return null;
    return {x:target.x,z:target.z,length:d[startCell]*2};
  }
  waypoint(enemy,indexCache=null) {
    let index=this.nearestOpen(enemy.x,enemy.z);if(index<0||this.distance[index]<0)return null;
    let target=this.point(index);
    // Look ahead only along segments that clear the monster's entire body.
    for(let n=0;n<5;n++){
      const options=this.neighbours(index).filter(i=>this.distance[i]>=0&&this.distance[i]<this.distance[index]);
      if(!options.length)break;
      options.sort((a,b)=>this.distance[a]-this.distance[b] || Math.hypot(this.point(a).x-enemy.x,this.point(a).z-enemy.z)-Math.hypot(this.point(b).x-enemy.x,this.point(b).z-enemy.z));
      const next=options[0],p=this.point(next),start={x:enemy.x,y:1,z:enemy.z},end={...p,y:1};
      const pad=enemy.radius+.08;
      const candidates=indexCache?indexCache.forSegment(this.obstacles,start,end,pad):this.obstacles;
      if(candidates.some(b=>!b.walkableSurface&&segmentBox(start,end,{...b,hx:b.hx+pad,hz:b.hz+pad})!==null))break;
      target=p;index=next;
    }
    return target;
  }
}

// All three approach ramps share grounded navigation and obstacle avoidance.
const ELEVATED_ROUTES=[...STAIRS,...BRIDGE_APPROACHES];
export function elevatedRouteForSurface(id,x=0) {
  if(['garden','garden-link','garden-deck'].includes(id))return 'garden-stairs';
  if(['relay','relay-link','relay-deck'].includes(id))return 'relay-stairs';
  if(['ruin-deck','ruin-approach'].includes(id))return 'ruin-approach';
  // A broken crossing never creates an imaginary traversable shortcut.
  if(id==='ruin-link')return x< -15.7?'garden-stairs':'ruin-approach';
  return null;
}
// Enemy navigation must never treat an intentionally destroyed span as solid.
// Falling from a 5m high bridge to pursue the opposite bank is not tactical AI.
export function brokenBridgeDetour(enemy,player) {
  for(const bridge of BRIDGES){
    if(!bridge.damage)continue;
    if((enemy.elevation||0)<bridge.height-.38||(player.elevation||0)<bridge.height-.38)continue;
    if(Math.abs(enemy.z-bridge.z)>bridge.halfWidth+.7||Math.abs(player.z-bridge.z)>bridge.halfWidth+.7)continue;
    const start=bridge.x1+(bridge.x2-bridge.x1)*bridge.gapFrom;
    const end=bridge.x1+(bridge.x2-bridge.x1)*bridge.gapTo;
    if(enemy.x<start-.15&&player.x>end+.15)return 'garden-stairs';
    if(enemy.x>end+.15&&player.x<start-.15)return 'ruin-approach';
  }
  return null;
}
export class ArenaGame {
  constructor(obstacles = [], random = Math.random, traversal = null, characterId='ghju') { this.traversal=traversal;this.routes=traversal?.routes||ELEVATED_ROUTES;this.lifts=traversal?.lifts||LIFTS;this.obstacles = openFrameObstacles(obstacles); this.random = random; this.navigation = new CoverNavigation(obstacles,this.traversal?.navigation); setGuideRouter((from,goal)=>this.navigation.guide(from,goal)); this.stairNavigation=this.routes.map(()=>new CoverNavigation(obstacles,this.traversal?.navigation)); this.fortressArena=this.constructor===ArenaGame&&obstacles.some(o=>o.kind==='fortress-wall'); this.reset(characterId); }
  replaceObstacles(obstacles) {
    // Renderer recovery / entering WebXR rebuilds the scene. Keep aiming and
    // simulation on the same moving lift and gate colliders after that switch.
    this.obstacles=obstacles=openFrameObstacles(obstacles);this.updateLifts(this.time);
    this.navigation=new CoverNavigation(obstacles,this.traversal?.navigation);this.stairNavigation=this.routes.map(()=>new CoverNavigation(obstacles,this.traversal?.navigation));
    this.searchFields=new Map();
  }
  reset(characterId=this.characterId||'ghju') {
    resetCampaignArrivals(this);
    this.hideoutPreparationChecked=false;this.hideoutArmorLevel=null;
    this.fitnessStats=null;this.nano=null;this.nanoStats=null;this.suitStats=null;this.suitStage=null;this.nanoCraftAt=-100;
    if(this.baseShieldCapacity)this.shieldCapacity=this.baseShieldCapacity;
    this.checkpointPosition=null;
    this.companionAmplifyUntil=0;this.companionHazards=[];this.companionWard=null;
    this.searchFields=new Map();
    this.navigation.refreshAt = -1; this.navigation.goal = -1;
    this.player = { x: 0, z: 22, elevation: 0, hp: 100, yaw: 0, verticalSpeed: 0, grounded: true, jumpHeld: false, crouched:false,sliding:false,slideTime:0,slideCooldown:0,airJumps:0,jumpImpulseX:0,jumpImpulseZ:0,lastGroundedAt:0,doubleJumpEnabled:this.mode!=='campaign',jetpackEnabled:this.mode!=='campaign',jetpackArmed:false,jetpackActive:false,jetpackElapsed:0 };
    if(this.traversal?.bounds)this.player.worldBounds=this.traversal.bounds;
    if(this.traversal?.canWalk)this.player.worldCanWalk=this.traversal.canWalk;
    this.playerVelocity={x:0,y:0,z:0};this.planarVelocity={x:0,z:0};
    this.grappleEnabled=true;this.grapple=createGrappleState();this.grappleAim=null;this.grappleCollider=null;this.grappleLastPosition=null;
    // Canon à énergie du bras gauche : débloqué par la tenue 6 (applySuitLoadout), visé par l'effet du bras (arcAim).
    this.arcEnabled=false;this.arc=createArcState();this.arcAim=null;
    this.bladePrevious=null;this.bladeHitTimes=new Map();this.bladeSlashAt=-99;this.bladeSlashSide=1;this.bladeSpeed=0;this.bladeGuard=false;this.bladeHumAt=0;
    this.enemies = []; this.bullets = []; this.events = [];
    this.suit6Guide=null;this.suit6CentralRay=false;
    this.turrets=this.fortressArena?createArenaTurrets():[];
    this.wave = 0; this.score = 0; this.kills = 0; this.time = 0;this.nanoWeaponSwap=null;this.nanoSwapSerial=0; this.eclipseReadyAt=0;this.eclipseSessionCore=true;this.eclipseDrop=null;this.medkitReserve=0;
    this.combo = 0; this.comboUntil = -1; this.bestCombo = 0; this.pickups = [];
    this.endless=false;this.footstepDistance=0;
    this.state = 'playing'; this.cooldown = 0; this.invulnerable = 0;
    this.nextWave = .75; this.spawnTimer = 0; this.toSpawn = 0; this.nextId = 1;
    this.activePortals=[];
    this.characterId=characterId==='lylu'?'lylu':'ghju';
    this.weaponIndex = starterWeaponIndex(this.characterId); this.eclipseReturnWeapon=null;this.ammo = WEAPONS.map(w => w.capacity);
    this.dual={ammo:{left:12,right:12},readyAt:{left:0,right:0},shotAt:{left:-Infinity,right:-Infinity},held:{left:false,right:false},next:'right',flatAt:0};
    this.carriedWeapons=null;
    this.ownedWeapons = new Set([...starterWeaponOrder(this.characterId),ECLIPSE_SLOT]); this.weaponOffers = []; // Primary + VORTEX AR-7 as second weapon; preserve the VX-9.
    this.reloadRemaining = 0; this.charge = 0; this.triggerHeld = false; this.semiPending=false;
    this.aimingPrecision=false;
    this.lastDamage = 0; this.regenerating = false;
    // Armour layer (armor-combat.js): shield on when an engine enables it, two impulse charges to start.
    this.player.shield = this.shieldCapacity || 0; this.player.shieldDeployed=false;this.player.shieldHitAt=-100;this.player.shieldBreakAt=-100;this.shieldGeneration=(this.shieldGeneration||0)+1; this.shieldCharging = false; this.lastHit = null;
    this.grenade40ReadyAt=0;this.charges = CHARGE_START; this.thrownCharges = []; this.chargeReadyAt = 0; this.meleeReadyAt = 0; this.meleeAt = -99; this.meleePending = null; this.meleeChain = null; this.meleeStage = null; this.meleeBuffer = 0; this.meleeSlides = []; this.meleeKind = 'butt'; this.meleeHit = false; this.meleeDelay = 0; this.chargeAt = -99;
    for(const nav of this.stairNavigation){nav.refreshAt=-1;nav.goal=-1;}
    if(this.mode)this.configureWeaponAccess();
    this.updateLifts(0);
  }
  surfacesAt(x,z,time=this.time) { return this.traversal?.surfaces(x,z,time)||traversalSurfaces(x,z,time); }
  surfaceHeight(x,z,time=this.time,max=Infinity) { return this.traversal?.height(x,z,time,max)??walkSurfaceHeight(x,z,time,max); }
  groundHeight(x,z,standingHeight=this.player.elevation||0) {
    let floor=this.surfaceHeight(x,z,this.time,standingHeight+.3);
    const obstacles=this.localObstacleCandidates?.({x,z},undefined,0)??this.obstacles;
    for(const b of obstacles){
      if(b.traversalFloor)continue; // exact walking surface is already in the level traversal
      const top=colliderBaseAt(b,x,z)+b.height;
      const max=b.groundSurface?standingHeight+.3:standingHeight+.12;
      if((b.groundSurface||top<=standingHeight+.022||!b.walkableSurface&&b.height<=1.35)&&top<=max){
        if(solidCollider(b)&&footprintContains(b,x,z))floor=Math.max(floor,top);
      }
    }
    return floor;
  }
  footGroundHeight(x,z,standingHeight=this.player.elevation||0) {
    let floor=this.groundHeight(x,z,standingHeight);
    const connected=this.surfacesAt(this.player.x,this.player.z).filter(s=>Math.abs(s.height-standingHeight)<.35);
    for(const s of this.surfacesAt(x,z))if(Math.abs(s.height-standingHeight)<1.8&&connected.some(c=>c.id===s.id))floor=Math.max(floor,s.height);
    return floor;
  }
  routeForSurface(id,x=0) { return this.traversal?.routeForSurface(id,x)??elevatedRouteForSurface(id,x); }
  updateLifts(previousTime) {
    for(const lift of this.lifts){
      const height=liftHeightAt(lift,this.time),delta=height-liftHeightAt(lift,previousTime);
      for(const entity of [this.player,...this.enemies])if(entity.onLift===lift.id && entity.grounded && insideSurface(entity.x,entity.z,lift))entity.elevation+=delta;
      for(const obstacle of this.obstacles){
        if(obstacle.liftId===lift.id && obstacle.walkableSurface)obstacle.y=height-obstacle.height;
        if(obstacle.liftGateId===lift.id){const open=Math.abs(height-obstacle.gateFloor)<.08;obstacle.y=obstacle.gateFloor+(open?2.4:0);obstacle.height=open?.18:1.15;}
      }
    }
  }
  settle(entity,dt,isPlayer=false) {
    const previous=entity.elevation||0;
    let floor=this.groundHeight(entity.x,entity.z,previous);
    if(entity.grounded && previous-floor>.32){entity.grounded=false;entity.verticalSpeed=0;}
    if(entity.grounded){entity.elevation=floor;entity.verticalSpeed=0;}
    else{
      entity.verticalSpeed=Math.max(-18,(entity.verticalSpeed||0)-(isPlayer&&entity.jetpackActive&&entity.jetpackElapsed>JETPACK_RULES.boostWindow?0:18)*dt);
      entity.elevation=previous+entity.verticalSpeed*dt;
      const bodyHeight=entity.crouched?.95:entity.bodyHeight||1.8;
      const rising=entity.verticalSpeed>0;
      if(rising){
        const next=clipAscent(previous,entity.elevation,{x:entity.x,z:entity.z,bodyHeight,
          radius:(isPlayer?.55:entity.radius||.45)*.85,obstacles:this.obstacles,probe:isPlayer?this.playerCeiling:null});
        if(next<entity.elevation){entity.elevation=next;stopAtCeiling(entity);}
      }else for(const b of this.obstacles){
        if(!solidCollider(b))continue;
        const top=colliderBaseAt(b,entity.x,entity.z)+b.height;
        if(previous>=top-.002&&entity.elevation<=top&&top>floor&&footprintContains(b,entity.x,entity.z))floor=top;
      }
      if(!rising&&entity.elevation<=floor){entity.elevation=floor;entity.verticalSpeed=0;entity.grounded=true;if(isPlayer){entity.jetpackArmed=false;entity.jetpackActive=false;this.event('land');}}
    }
    entity.onLift=null;
    if(entity.grounded)for(const l of this.lifts)if(insideSurface(entity.x,entity.z,l) && Math.abs(entity.elevation-liftHeightAt(l,this.time))<.025){entity.onLift=l.id;break;}
  }
  get equipment() { const e=equipmentForLevel(this.suitStage||this.hideoutArmorLevel||waveSuitStage(this.wave));if(this.nano)e.unlocked=equipmentForLevel(this.nano.profile.suitStage).unlocked;return e; }
  toggleGrapple(aim){return toggleGrapple(this,aim);}
  triggerArc(aim){return triggerArc(this,aim);}
  cancelArc(reason){return cancelArc(this,reason);}
  // The energy ball is an ordinary engine projectile (weapon 'arc'): walls, robots, drones, turrets and bubbles resolve it.
  spawnArcBall(origin,direction){
    if(this.state!=='playing'||!origin||!direction||![origin.x,origin.y,origin.z,direction.x,direction.y,direction.z].every(Number.isFinite))return null;
    const n=Math.hypot(direction.x,direction.y,direction.z);if(n<.001)return null;
    origin=clipMuzzleOrigin(this.player,origin,this.obstacles);const id=this.nextId++,v=ARC.speed/n;
    this.bullets.push({id,x:origin.x,y:origin.y,z:origin.z,vx:direction.x*v,vy:direction.y*v,vz:direction.z*v,life:ARC.range/ARC.speed,
      originX:origin.x,originY:origin.y,originZ:origin.z,originElevation:this.player.elevation,damage:ARC.damage*(this.nanoStats?.arcDamage??1),splash:ARC.splash,splashDamage:ARC.splashDamage,power:1,weapon:'arc',hostile:false});
    this.emitNoise('shot',ARC.noise,origin);return {id,origin};
  }
  releaseGrapple(options){return releaseGrapple(this,options);}
  isWeaponAvailable(index){
    if(index===10)return this.mode!=='campaign'||(this.missionLevel??this.campaign?.level??1)>=3;
    return index!==IEM_INDEX||iemAvailable(this.mode||'arena',this.missionLevel??this.campaign?.level??1);
  }
  configureWeaponAccess({mode=this.mode||'arena',level=this.missionLevel??this.campaign?.level??1}={}){
    this.mode=mode;this.setFitness(mode==='campaign'?readHideoutProfile(this.characterId).fitness:null);this.missionLevel=Math.max(1,Math.floor(Number(level)||1));
    if(this.isWeaponAvailable(IEM_INDEX)){this.ownedWeapons.add(IEM_INDEX);}
    else{
      this.ownedWeapons.delete(IEM_INDEX);this.weaponOffers=this.weaponOffers.filter(o=>o.index!==IEM_INDEX);
      if(this.weaponIndex===IEM_INDEX){this.weaponIndex=starterWeaponIndex(this.characterId);this.reloadRemaining=0;this.charge=0;}
    }
    if(this.isWeaponAvailable(10))this.ownedWeapons.add(10);
    else{this.ownedWeapons.delete(10);this.weaponOffers=this.weaponOffers.filter(o=>o.index!==10);if(this.weaponIndex===10)this.weaponIndex=starterWeaponIndex(this.characterId);}
    this.nanoWeapons=WEAPONS;this.nanoWeaponAllowed=i=>weaponAllowedForCharacter(i,this.characterId);
    configureNanoForge(this);applyNanoLoadout(this);
    return this;
  }
  setFitness(fitness){this.fitnessStats=fitness?fitnessBonuses(fitness):null;}
  hasEclipseCore(){return this.eclipseSessionCore!==false&&this.nano?.profile?.eclipseCore!==false;}
  get weapon() {
    const w=nanoWeapon(this,WEAPONS[this.weaponIndex]);
    if(w.melee&&!this.hasEclipseCore()){
      if(this.eclipseCoatedBlade?.base!==w)this.eclipseCoatedBlade={base:w,weapon:Object.freeze({...w,phaseCore:false})};
      return this.eclipseCoatedBlade.weapon;
    }
    return w;
  }
  fabricateNano(id){return fabricateNano(this,id);}
  setNanoWeaponPart(index,kind,id){return setNanoWeaponPart(this,index,kind,id);}
  setNanoConfiguration(mode){return setNanoConfiguration(this,mode);}
  get nextDualHand(){if(grappleAttached(this.grapple))return 'right';const hand=this.dual.next,other=hand==='right'?'left':'right';return this.dual.ammo[hand]>0&&this.time>=this.dual.readyAt[hand]?hand:this.dual.ammo[other]>0&&this.time>=this.dual.readyAt[other]?other:hand;}
  refillWeapon(){this.ammo[this.weaponIndex]=this.weapon.capacity;if(this.weapon.dual)this.dual.ammo={left:12,right:12};}
  restoreDualAmmo(saved){
    const total=clamp(Math.floor(Number(this.ammo[7])||0),0,24);
    const valid=['left','right'].every(hand=>Number.isInteger(saved?.[hand])&&saved[hand]>=0&&saved[hand]<=12)&&saved.left+saved.right===total;
    this.dual.ammo=valid?{...saved}:{left:Math.floor(total/2),right:Math.ceil(total/2)};
  }
  // L'arène garde ses armes gagnées au fil des vagues, la planque son armurerie, NOX son propre équipement. `ownedWeapons` n'est
  // jamais modifié : revenir à la tenue 4 rend l'emport choisi à l'armurerie.
  get fullArsenal(){return !this.inHideout&&this.mode!=='arena'&&(this.characterId==='ghju'||this.characterId==='lylu')&&(this.suitStage||this.hideoutArmorLevel||0)>=FULL_ARSENAL_STAGE;}
  equippableSlots(){
    if(!this.fullArsenal)return this.carriedWeapons||weaponCycleOrder(this.ownedWeapons,this.characterId).filter(i=>this.isWeaponAvailable(i));
    return weaponCycleOrder(new Set(WEAPONS.keys()),this.characterId).filter(i=>this.isWeaponAvailable(i));
  }
  canEquipWeapon(index){
    if(index===ECLIPSE_SLOT)return true;
    if(this.fullArsenal)return weaponAllowedForCharacter(index,this.characterId)&&this.isWeaponAvailable(index);
    return this.ownedWeapons.has(index)&&weaponAllowedForCharacter(index,this.characterId)
      &&this.isWeaponAvailable(index)&&(!this.carriedWeapons||this.carriedWeapons.includes(index));
  }
  setCarriedWeapons(slots){
    this.ownedWeapons.add(ECLIPSE_SLOT);
    this.carriedWeapons=missionWeaponSlots(this.characterId,slots,i=>this.ownedWeapons.has(i)&&this.isWeaponAvailable(i));
    this.ownedWeapons.add(this.carriedWeapons[0]);
    this.player.carriedWeapons=this.carriedWeapons;
    this.player.weaponParts=this.nano?.profile.weaponParts;
  }
  get unlockedWeapons() { return WEAPONS.filter((_,i)=>this.canEquipWeapon(i)); }
  projectileDamageOf(b,at){return projectileDamage(b,at);}
  // Optional local campaign effect. With no hook, awareness is unchanged.
  localDarknessActive(){return this.campaignVisualCover?.(this.player)===true;}
  event(type, data = {}) { this.events.push({ type, ...data }); if(this.maintenanceUse)trackMaintenanceUse(this.maintenanceUse,type,data,WEAPONS[this.weaponIndex]?.id); }
  emitNoise(kind,radius,position={x:this.player.x,y:this.player.elevation+1,z:this.player.z}) {
    if(this.squadRecruits?.length)propagateNoise(this.squadRecruits,{...position,elevation:this.player.elevation,kind,radius},this.obstacles,segmentBox,this.time);
    const heard=propagateNoise(this.enemies,{...position,elevation:this.player.elevation,kind,radius},this.obstacles,segmentBox,this.time);
    for(const listener of this.enemies)if(listener.form==='listener'&&heard.includes(listener.id)&&this.time>=(listener.relayAt||0)){
      listener.relayAt=this.time+4;listener.listenerPulseUntil=this.time+.6;
      for(const ally of this.enemies)if(ally.id!==listener.id&&ally.form!=='spectre'&&ally.awareness!=='engaged'&&Math.hypot(ally.x-listener.x,ally.z-listener.z)<18){
        ally.awareness='search';ally.lastKnownX=position.x;ally.lastKnownZ=position.z;
        ally.lastKnownHeight=this.player.elevation;ally.alertedUntil=Math.max(ally.alertedUntil||0,this.time+4);
      }
      this.event('enemy-scan',{x:listener.x,y:listener.elevation+1.8,z:listener.z});
    }
    if(heard.length)this.event('heard',{kind,ids:heard,position:{...position}});
    return heard;
  }
  startEndless() {
    if(this.state!=='won')return false;
    this.endless=true;this.state='playing';this.nextWave=4;this.player.hp=100;this.player.shield=this.shieldCapacity||0;
    this.event('survival');return true;
  }
  drainEvents() { const e = this.events; this.events = []; return e; }
  combatObstacleCandidates(start,end,padding=0){
    return this._combatIndexActive?this._combatIndex.forSegment(this.obstacles,start,end,padding):this.obstacles;
  }
  blocked(start,end) {
    return this.combatObstacleCandidates(start,end).some(b=>segmentBox(start,end,b)!==null)||(this.traversal?.traceGround?.(start,end)??null)!==null;
  }
  blockedByShot(start,end) {
    return this.combatObstacleCandidates(start,end).some(b=>shotIntersection(start,end,b)!==null)||(this.traversal?.traceGround?.(start,end)??null)!==null;
  }
  get triggerHeld(){return this._triggerHeld;}
  set triggerHeld(held){
    this._triggerHeld=!!held;
    // The adapters already report release by resetting triggerHeld (some call
    // trigger(false), others set it directly). Either is a new firing gesture.
    if(!held)this.eclipseFireRelease=false;
  }
  selectWeapon(index) {
    if (this.state !== 'playing' || !this.canEquipWeapon(index) || index === this.weaponIndex) return false;
    if(!this.inHideout&&!this.nanoEmitterUnavailable&&this.missionLevel!==13&&this.player.hp>0)this.nanoWeaponSwap={from:this.weaponIndex,to:index,at:this.time,id:++this.nanoSwapSerial};
    if(index===ECLIPSE_SLOT&&!WEAPONS[this.weaponIndex]?.melee)this.eclipseReturnWeapon=this.weaponIndex;
    this.weaponIndex = index; this.reloadRemaining = 0; this.charge = 0; this.triggerHeld = false; this.semiPending=false;
    this.dual.held={left:false,right:false};
    this.bladePrevious=null;this.bladeHitTimes.clear();this.bladeSlashAt=-99;this.bladeSpeed=0;this.bladeGuard=false;
    if(this.carriedWeapons)persistMissionWeapons(this);
    this.cooldown = Math.max(this.cooldown, .25); this.event('weapon', { index, name: this.weapon.name }); return true;
  }
  cycleWeapon(direction = 1) {
    this.ownedWeapons.add(ECLIPSE_SLOT);
    const slots=this.equippableSlots();
    if(slots.length<2)return false;
    const at=slots.indexOf(this.weaponIndex),offset=direction<0?-1:1;
    return this.selectWeapon(slots[(Math.max(0,at)+offset+slots.length)%slots.length]);
  }
  // Weapons rise from a tactical holographic pedestal. Acquiring one is a deliberate action.
  offerWeapon(index) {
    if(!this.isWeaponAvailable(index)||!weaponAllowedForCharacter(index,this.characterId))return;
    if(this.ownedWeapons.has(index)||this.weaponOffers.some(offer=>offer.index===index))return;
    const p=this.player;
    // Candidate pedestals are just ahead or to the side of the player,
    // on open ground and within their immediate line of sight.
    const dirX=Math.sin(p.yaw||0),dirZ=-Math.cos(p.yaw||0);
    const offsets=[[0,4],[2.6,3],[-2.6,3],[4,1],[-4,1],[0,-4],[5,-3],[-5,-3]];
    const offerEdge=(this.traversal?.bounds?.max??98)-4;
    const candidates=offsets.map(([side,forward])=>({
      x:clamp(p.x+dirX*forward+dirZ*side,-offerEdge,offerEdge),
      z:clamp(p.z+dirZ*forward-dirX*side,-offerEdge,offerEdge)
    }));
    const clear=point=>this.obstacles.every(b=>b.walkableSurface||
      Math.abs(point.x-b.x)>b.hx+1.4||Math.abs(point.z-b.z)>b.hz+1.4);
    const chosen=candidates.find(point=>clear(point)&&!this.blocked(
      {x:p.x,y:p.elevation+1.5,z:p.z},
      {x:point.x,y:this.surfaceHeight(point.x,point.z,this.time,p.elevation+.3)+1.7,z:point.z}
    ))||candidates.find(clear)||{x:p.x,z:p.z};
    const offer={index,x:chosen.x,z:chosen.z,elevation:this.surfaceHeight(chosen.x,chosen.z,this.time,p.elevation+.3),createdAt:this.time};
    this.weaponOffers.push(offer);this.event('weapon-offer',{...offer,name:WEAPONS[index].name});
  }
  nearbyWeapon(maxDistance=2.65) {
    return this.weaponOffers.find(offer=>Math.hypot(this.player.x-offer.x,this.player.z-offer.z)<=maxDistance
      &&Math.abs(this.player.elevation-offer.elevation)<1.6)||null;
  }
  collectWeapon() {
    if(this.state!=='playing')return false;
    const offer=this.nearbyWeapon();if(!offer)return false;
    this.weaponOffers.splice(this.weaponOffers.indexOf(offer),1);
    this.ownedWeapons.add(offer.index);
    if(this.carriedWeapons&&isDorsalWeapon(offer.index))this.setCarriedWeapons([offer.index]);
    this.event('unlock',{index:offer.index,name:WEAPONS[offer.index].name});
    this.selectWeapon(offer.index);
    return true;
  }
  get nanoReloading(){return this.reloadRemaining>0&&!this.weapon.melee&&!this.nanoEmitterUnavailable;}
  reload() {
    if(this.weapon.melee)return false;
    if (this.state !== 'playing' || this.reloadRemaining > 0 || this.ammo[this.weaponIndex] >= this.weapon.capacity) return false;
    this.reloadRemaining = this.weapon.reload; this.charge = 0;this.semiPending=false;
    this.emitNoise('reload',NOISE_RADIUS.reload);
    this.event('reload', { duration: this.reloadRemaining,nanites:this.nanoReloading }); return true;
  }
  autoReload(){
    if(this.weapon.melee||this.state!=='playing'||this.reloadRemaining>0)return false;
    const empty=this.ammo[this.weaponIndex]<=0||(this.weapon.dual&&(this.dual.ammo.left<=0||this.dual.ammo.right<=0));
    return empty?this.reload():false;
  }
  beginWave() {
    if ((!this.endless && this.wave >= MAX_LEVEL) || this.state !== 'playing') return;
    this.wave++; this.toSpawn = levelCount(this.wave); this.spawned = 0; if (this.wave > 1) grantCharges(this, 1);
    this.spawnTimer = 0; this.nextWave = -1;
    this.activePortals=chooseWavePortals(this.obstacles,this.random,this.wave,this.player,this.time);
    this.event('portals',{count:this.activePortals.length,sites:this.activePortals.map(p=>({...p}))});
    this.ammo = WEAPONS.map((w,i) => this.nanoWeapons?nanoMagazineCapacity(this,i):w.capacity); this.reloadRemaining = 0; this.charge = 0;
    this.dual.ammo={left:12,right:12};
    // IEM access follows the campaign chapter; arena/range grant it directly.
    // An encounter wave inside an earlier chapter must not create a pickup.
    const offered = WEAPONS.findIndex((w,i) => i!==IEM_INDEX && w.level === this.wave);
    if (offered > 0) this.offerWeapon(offered);
    this.event('equipment', this.equipment);
    this.event('wave', { wave: this.wave, count: this.toSpawn });
  }
  spawnEnemy(options=null) {
    // Training projections are genuine simulated enemies, at the base difficulty.
    // The override is available only in the fictional shooting-range mode.
    const training=this.mode==='training'&&options?.trainingHologram?options:null;
    const wave=training?1:this.wave;
    const ordinal = this.spawned++;
    const unit=training?{form:training.form,elite:false}:this.fortressArena?fortressWaveUnit(wave,ordinal):null;
    const special=wave>=4&&ordinal%9===7?'spectre':wave>=3&&ordinal%7===1?'synth':wave>=11&&ordinal%7===5?'bulwark':wave>=6&&ordinal%7===4?'listener':null;
    const elite = unit?unit.elite:!special && wave >= 3 && ordinal % (wave >= 8 ? 3 : 5) === 2;
    const probe = unit?unit.form==='probe':!special && wave >= 3 && !elite && (ordinal % 6 === 3 || (wave >= 7 && ordinal > 0 && ordinal % 6 === 0));
    const forms = ['stalker','stalker','scuttler','stalker','seer','stalker','brute'];
    // Soldats ORDRE humains : une recrue sur quatre à partir de la vague 2 (jamais pour les forces d'arène à rôle imposé).
    const trooper=!unit&&!special&&!probe&&!elite&&this.ordreTroopers!==false&&wave>=2&&ordinal%4===3;
    const form = unit?unit.form:trooper?'trooper':wave===1 && ordinal===0 ? 'sentinel' : special || (probe ? 'probe' : elite ? 'brute' : forms[(ordinal + wave - 1) % forms.length]);
    const ranged = form==='stalker'||form==='trooper'?true:form==='spectre'?false:probe || ['synth','listener','bulwark','sp09'].includes(form) || (!unit&&!!special) || form==='seer' || (wave>=3&&ordinal%3===1) || (wave>=5&&form==='brute');
    const angle = this.random() * Math.PI * 2;
    const available=this.activePortals.filter(p=>p.openedAt<=this.time);
    const site=available.length?available[ordinal%available.length]:this.activePortals[0]||PORTAL;
    const front=form==='sentinel'&&!unit?this.sentinelSpawn():null;
    const x=training?training.x:front?front.x:site.x+Math.sin(site.yaw||0)*3.2+Math.cos(angle)*.95;
    const z=training?training.z:front?front.z:site.z+Math.cos(site.yaw||0)*3.2+Math.sin(angle)*.95;
    const aimHeight = form==='stalker'?1.38:form==='brute'?1.96:form==='sp09'?1.48:form==='trooper'?1.32:probe ? PROBE.aimHeight : form === 'scuttler' ? .88 : isReco1(form)?1.16:['seer','listener'].includes(form) ? 1.38 : ['brute','bulwark'].includes(form) ? 1.42 : 1.15;
    const homeHeight = this.surfaceHeight(x, z,this.time,.3);
    const enemy = { id: this.nextId++, x, z, elevation: homeHeight + (probe ? PROBE.hover : 0),grounded:!probe,verticalSpeed:0,homeHeight,
      hp: form==='sentinel'?1200:enemyDurability(wave,form,elite), elite, ranged:ranged||form==='synth'||form==='sentinel', form, aimHeight,
      ...(probe?{rotorHp:Array(4).fill(probeRotorMaxHp(wave,elite)),rotorDestroyed:[false,false,false,false]}:{}),
      speed: form==='sp09'?1.95:form==='sentinel'?1.5:form==='trooper'?Math.min(3.1,2.2+(wave-1)*.05):isReco1(form)?Math.min(2.7,1.8+(wave-1)*.04):probe ? Math.min(5,3.6 + wave * .07) : Math.min(4.3,2.4+(wave-1)*.055)*(form==='bulwark'?.7:form==='spectre'?1.18:form==='scuttler'?1.12:1),
      tier: Math.max(1,Math.ceil(wave/2)),limpUntil:0,stunnedUntil:0,
      homeX:site.x,homeZ:site.z,portalId:site.id,
      radius: form==='sp09'?.49:form==='sentinel'?1.4:form==='trooper'?.45:isReco1(form)?.45:probe ? PROBE.radius : elite ? 1.05 : form === 'scuttler' ? .86 : form === 'brute' ? .95 : .8,
      hitRadius: form==='sp09'?.52:form==='sentinel'?1.65:form==='trooper'?.42:isReco1(form)?.42:probe ? .44 : form === 'scuttler' ? .91 : form === 'brute' ? 1.18 : form === 'seer' ? .94 : 1.05,
      attackTimer: form==='stalker'?.32+this.random()*.16:.8 + this.random() * .6, phase: this.random() * Math.PI * 2,
      awareness:'patrol',lastSeenAt:-999,lastKnownX:x,lastKnownZ:z,lastKnownHeight:homeHeight,patrolAngle:angle,patrolTimer:.7+this.random()*2,alertedUntil:0 };

    if(training){
      enemy.trainingHologram=true;enemy.homeX=x;enemy.homeZ=z;
      enemy.awareness='engaged';enemy.lastSeenAt=this.time;
      enemy.lastKnownX=this.player.x;enemy.lastKnownZ=this.player.z;
      enemy.yaw=Math.atan2(this.player.x-x,this.player.z-z)+Math.PI;
      enemy.worldBounds={minX:-12.5,maxX:12.5,minZ:-58,maxZ:17.2};
      enemy.maxHp=enemy.hp;
      this.enemies.push(enemy);return enemy;
    }
    if(form==='trooper')trooperInit(enemy,()=>this.random());
    if(form==='sentinel'&&!unit){enemy.awareness='engaged';enemy.lastSeenAt=this.time;enemy.yaw=Math.PI;}
    if(this.traversal?.bounds)enemy.worldBounds=this.traversal.bounds;
    if(this.traversal?.canWalk)enemy.worldCanWalk=this.traversal.canWalk;
    enemy.maxHp=enemy.hp;if(this.projectedShieldsEnabled)ensureEnemyBubble(enemy);
    this.enemies.push(enemy); this.toSpawn--; if(!queueCampaignArrival(this,enemy))this.event('spawn', { id: enemy.id, x: enemy.x, y: enemy.elevation + enemy.aimHeight, z: enemy.z });
  }
  // The first-wave Sentinel stands in plain view ahead of the player: free ground for its 1.4 m body (no
  // wall, cover block or portal frame) and an open line of sight, else the next nearby spot.
  sentinelSpawn() {
    const p=this.player,radius=1.4,base=p.elevation||0,edge=ARENA_SIZE/2-radius-1;
    for(const distance of [14,12,16,10,18,8])for(const side of [0,-2.5,2.5,-5,5]){
      const x=clamp(p.x+side,-edge,edge),z=clamp(p.z-distance,-edge,edge),y=this.surfaceHeight(x,z,this.time,.3);
      const solid=this.obstacles.some(b=>!b.walkableSurface&&Math.abs(x-b.x)<b.hx+radius&&Math.abs(z-b.z)<b.hz+radius&&y<(b.y||0)+b.height-.02&&y+3.2>(b.y||0));
      const portal=this.activePortals.some(site=>Math.hypot(x-site.x,z-site.z)<3.5);
      if(!solid&&!portal&&!this.blocked({x:p.x,y:base+1.5,z:p.z},{x,y:y+2,z}))return {x,z};
    }
    return {x:p.x,z:clamp(p.z-14,-edge,edge)};
  }
  searchWaypoint(enemy,target) {
    // Search uses the last sound/visual contact, never the hidden player's live
    // position. Share bounded fields for nearby destinations instead of turning
    // in place when a local corner cannot clear several successive obstacles.
    const key=this.navigation.index(target.x,target.z);
    let field=this.searchFields.get(key);
    if(!field){
      if(this.searchFields.size>=6)this.searchFields.delete(this.searchFields.keys().next().value);
      const active=this._combatIndexActive;
      field=new CoverNavigation(this.obstacles,this.traversal?.navigation,active?this._combatIndex:null,
        active&&this._combatSearchSolid?.obstacles===this.obstacles?this._combatSearchSolid.solid:null);
      if(active)this._combatSearchSolid={obstacles:this.obstacles,solid:field.solid};
      this.searchFields.set(key,field);
    }
    field.update(target,this.time);
    return field.waypoint(enemy,this._combatIndexActive?this._combatIndex:null)||soundWaypoint(enemy,target,this.obstacles,segmentBox);
  }
  throwEclipse(origin=null,direction=null){
    const idx=ECLIPSE_SLOT;
    if(this.state!=='playing'||this.inHideout||!this.hasEclipseCore()||!this.canEquipWeapon(idx)||this.time<(this.eclipseReadyAt??0))return false;
    const p=this.player;origin??={x:p.x,y:p.elevation+(p.crouched?.95:1.43),z:p.z};
    direction??={...forwardOf(p.yaw||0),y:0};
    if(![origin.x,origin.y,origin.z].every(Number.isFinite))return false;
    const from=clipMuzzleOrigin(p,origin,this.obstacles),b=eclipseProjectile(this.nextId,from,direction,p.elevation);
    if(!b)return false;
    if(!setEclipseNanoCore(this,false))return false;
    this.eclipseSessionCore=false;this.eclipseDrop=null;this.bladePrevious=null;
    this.nextId++;this.bullets.push(b);this.eclipseReadyAt=this.time+ECLIPSE.recharge;
    this.cooldown=Math.max(this.cooldown,this.weapon.melee?this.weapon.interval:0);
    this.emitNoise('eclipse',6,from);
    this.event('shot',{weapon:'eclipse',power:1,bulletId:b.id,origin:{...from},direction:{...direction},color:b.color,eclipse:true});
    // Never disturb a gun if the blade was thrown via a quick-use call. When
    // the blade itself was selected, dispatch the ordinary weapon change so
    // the viewmodel, third-person rig, VR hands, HUD and save stay in sync.
    if(this.weaponIndex===idx){
      const equipped=this.carriedWeapons??this.equippableSlots();
      const usable=index=>Number.isInteger(index)&&!WEAPONS[index]?.melee&&this.canEquipWeapon(index);
      const next=usable(this.eclipseReturnWeapon)?this.eclipseReturnWeapon:equipped.find(usable);
      if(next!==undefined)this.selectWeapon(next);
    }
    return true;
  }
  settleEclipse(point,bullet,placement=null){
    if(this.hasEclipseCore()||!bullet?.phaseKnife||this.eclipseDrop||![point?.x,point?.y,point?.z].every(Number.isFinite))return;
    const h=Math.hypot(bullet.vx,bullet.vz)||1;
    const x=point.x-.18*bullet.vx/h,z=point.z-.18*bullet.vz/h;
    if(placement?.walkable?placement.walkable(x,z,point.y)===false:this.player.worldCanWalk?.(x,z)===false)return;
    const floor=placement?.ground?placement.ground(x,z,point.y):this.groundHeight(x,z,point.y-.13);
    if(!Number.isFinite(floor)||floor>point.y+.19)return;
    this.eclipseDrop={x,y:floor+.09,z,yaw:Math.atan2(bullet.vx,-bullet.vz),placedAt:this.time};
    this.event('eclipse-drop',this.eclipseDrop);
  }
  recoverEclipse(player=this.player){
    const d=this.eclipseDrop;if(!d||this.hasEclipseCore()||this.state!=='playing'||this.time<d.placedAt+.22)return false;
    if(Math.hypot(player.x-d.x,player.z-d.z)>ECLIPSE_PICKUP_RADIUS||Math.abs((player.elevation||0)-d.y)>.75)return false;
    if(this.blocked({x:player.x,y:(player.elevation||0)+.56,z:player.z},{x:d.x,y:d.y+.14,z:d.z}))return false;
    if(!setEclipseNanoCore(this,true))return false;
    this.eclipseDrop=null;this.eclipseSessionCore=true;this.eclipseReadyAt=0;this.event('eclipse-recovered',d);return true;
  }
  shoot(origin, direction, charge = 1, hand = null) {
    if(this.player.mantle)return false;
    if(!this.isWeaponAvailable(this.weaponIndex))return false;
    // The rifle (or blade) is lowered while the left arm charges and fires the energy ball.
    if(arcLowersRifle(this.arc))return false;
    if(this.weapon.melee){
      if(this.state!=='playing'||this.cooldown>0||!this.hasEclipseCore())return false;
      if(origin&&direction&&[origin.x,origin.y,origin.z,direction.x,direction.y,direction.z].every(Number.isFinite)){
        const n=Math.hypot(direction.x,direction.y,direction.z);
        if(n<.001)return false;
        const a=clipMuzzleOrigin(this.player,origin,this.obstacles),reach=ECLIPSE.close/n;
        const b={x:a.x+direction.x*reach,y:a.y+direction.y*reach,z:a.z+direction.z*reach};
        const closeEnemy=this.enemies.some(e=>{if(e.arrivalPending||e.hp<=0)return false;const hit=traceEnemyHit(a,b,e);
          if(!hit)return false;
          const p={x:a.x+(b.x-a.x)*hit.t,y:a.y+(b.y-a.y)*hit.t,z:a.z+(b.z-a.z)*hit.t};return !this.blocked(a,p);});
        if(!closeEnemy&&this.time>=this.eclipseReadyAt)return this.throwEclipse(origin,direction);
      }
      this.cooldown=this.weapon.interval;this.bladeSlashAt=this.time;this.bladeSlashSide*=-1;
      this.emitNoise('blade-swing',14,origin);this.event('blade-swing',{weapon:'aurora',origin:{...origin}});return true;
    }
    if (this.state !== 'playing' || this.cooldown > 0 || this.reloadRemaining > 0 || this.ammo[this.weaponIndex] <= 0) return false;
    if(this.weapon.dual){hand=hand||this.nextDualHand;if(hand==='left'&&grappleAttached(this.grapple)||!['left','right'].includes(hand)||this.dual.ammo[hand]<=0||this.time<this.dual.readyAt[hand])return false;}
    if(!origin||!direction||![origin.x,origin.y,origin.z,direction.x,direction.y,direction.z].every(Number.isFinite))return false;
    const length = Math.hypot(direction.x, direction.y, direction.z);
    if (length < .001) return false;
    origin=clipMuzzleOrigin(this.player,origin,this.obstacles);
    const bulletId=this.nextId;
    const w = this.weapon, power = w.chargeTime ? .3 + .7 * clamp(charge, 0, 1) : 1;
    const nx = direction.x / length, ny = direction.y / length, nz = direction.z / length;
    const flat = Math.hypot(nx, nz), rx = flat>1e-6?-nz/flat:1, rz = flat>1e-6?nx/flat:0;
    const ux=-rz*ny,uy=rz*nx-rx*nz,uz=rx*ny;
    // ADS keeps the line of sight centred while hip fire retains the original cone.
    const spread=w.spread*(this.aimingPrecision&&w.id!=='m12'?.08:1);
    for (let i = 0; i < w.pellets; i++) {
      // A deterministic ring keeps the plasma spread consistent on touch screens.
      const angle = w.id==='m12'?(i-1)/Math.max(1,w.pellets-1)*Math.PI*2:i/Math.max(1,w.pellets-1)*Math.PI*2;
      const centerPellet=i===0&&(w.id==='m12'||this.suitStats?.level===6&&this.suit6CentralRay===true);
      const sx = centerPellet?0:w.pellets > 1 && i > 0 ? Math.cos(angle) * spread : (this.random() - .5) * spread;
      const sy = centerPellet?0:w.pellets > 1 && i > 0 ? Math.sin(angle) * spread : (this.random() - .5) * spread;
      const vx = nx + rx * sx+(w.id==='m12'?ux*sy:0), vy = ny + (w.id==='m12'?uy*sy:sy), vz = nz + rz * sx+(w.id==='m12'?uz*sy:0), n = Math.hypot(vx, vy, vz);
      const bullet={ id: this.nextId++, x: origin.x, y: origin.y, z: origin.z,
        vx: vx / n * w.speed, vy: vy / n * w.speed, vz: vz / n * w.speed, life: 2.4,
        originX:origin.x,originY:origin.y,originZ:origin.z,originElevation:this.player.elevation,
        damage: w.damage * power, splash: w.splash * power, power, weapon: w.id, hostile: false, ...(w.stunSeconds!==undefined&&w.id==='iem'?{stunSeconds:w.stunSeconds}:{}) };
      if(i===0&&this.suitStats?.level===6&&this.suit6CentralRay===true)attachSuit6Guidance(this,bullet);
      this.bullets.push(bullet);
    }
    this.ammo[this.weaponIndex]--;this.charge = 0;
    if(w.dual){this.dual.ammo[hand]--;this.dual.readyAt[hand]=this.time+w.interval;this.dual.shotAt[hand]=this.time;this.dual.next=hand==='right'?'left':'right';}
    else this.cooldown = w.interval;
    this.emitNoise('shot',SHOT_RADIUS[w.id]*(.75+.25*power),origin);
    this.event('shot', { weapon: w.id, power,bulletId,hand,origin:{...origin},direction:{x:nx,y:ny,z:nz} }); return true;
  }
  triggerHand(hand,held,dt,origin,direction){
    if(!this.weapon.dual||!['left','right'].includes(hand))return false;
    if(this.eclipseFireRelease){
      if(hand==='right'&&!held)this.triggerHeld=false;
      return false;
    }
    this.dual.held[hand]=!!held;this.triggerHeld=this.dual.held.left||this.dual.held.right;
    const fired=held?this.shoot(origin,direction,1,hand):false;
    if(held&&this.ammo[this.weaponIndex]===0)this.reload();return fired;
  }
  trigger(held, dt, origin, direction) {
    if(this.eclipseFireRelease){
      if(!held)this.triggerHeld=false;
      return;
    }
    const w = this.weapon;
    if(arcLowersRifle(this.arc)){this.charge=0;this.triggerHeld=held;return;}
    if(w.dual){
      if(held&&this.time>=this.dual.flatAt&&this.shoot(origin,direction,1,this.nextDualHand))this.dual.flatAt=this.time+w.interval/2;
      this.triggerHeld=!!held;if(held&&this.ammo[this.weaponIndex]===0)this.reload();return;
    }
    if(w.melee){
      if(held&&!this.triggerHeld)this.semiPending=true;if(!held)this.semiPending=false;
      if(held&&this.semiPending&&this.shoot(origin,direction)){
        this.semiPending=false;
        if(!this.weapon.melee)this.eclipseFireRelease=true;
      }
      this.triggerHeld=held;return;
    }
    if (!w.chargeTime) {
      if(w.semiAuto){
        if(held&&!this.triggerHeld)this.semiPending=true;
        if(!held)this.semiPending=false;
        // Keep one held press through the equip/cadence delay. A successful
        // discharge consumes it; holding cannot create another shot.
        if(held&&this.semiPending&&this.shoot(origin,direction))this.semiPending=false;
      }else if(held)this.shoot(origin,direction);
      this.charge=0;
    }
    else if (this.reloadRemaining <= 0 && this.cooldown <= 0 && this.ammo[this.weaponIndex] > 0) {
      if (held) {
        this.charge = clamp(this.charge + dt / w.chargeTime, 0, 1);
        if (this.charge >= 1) this.shoot(origin, direction, 1);
      } else if (this.triggerHeld && this.charge > .08) this.shoot(origin, direction, this.charge);
      else this.charge = 0;
    } else this.charge = 0;
    this.triggerHeld = held;
    if (held && this.ammo[this.weaponIndex] === 0) this.reload();
  }
  // `source` (optional {x,z}) is where the hit came from, for the HUD's direction arcs.
  damage(amount, source = null, {pierceInvulnerability=false,at=null,shieldContact=false} = {}) {
    if (this.state !== 'playing' || (this.invulnerable > 0 && !pierceInvulnerability)) return;
    const protectedNow=this.shieldCapacity>0&&(!this.projectedShieldsEnabled||this.player.shieldDeployed&&(shieldContact||shieldFacesSource(this.player,source)));
    const shieldResistance=(this.suitStats?.shieldResistance??1)*(this.nanoStats?.shieldArmor??1);
    const soaked = protectedNow?soakDamage(this.player, amount*shieldResistance):{held:0,rest:amount,broke:false};
    if(protectedNow)soaked.rest=Math.max(0,amount-soaked.held/shieldResistance);
    if(soaked.held>0){this.player.shieldHitAt=this.time;this.event('projected-shield-hit',{id:'player',frame:playerShieldFrame(this.player),...at,absorbed:soaked.held,shield:this.player.shield,source});}
    const hpBefore=this.player.hp;this.player.hp = Math.max(0, this.player.hp - soaked.rest*(this.nanoStats?.armor??1)*(this.suitStats?.resistance??1)*(this.fitnessStats?.resistance??1)); this.invulnerable = .3;
    this.lastDamage = this.time; this.regenerating = false; this.shieldCharging = false;
    if (source && Number.isFinite(source.x) && Number.isFinite(source.z)) this.lastHit = { x: source.x, z: source.z, time: this.time };
    if (soaked.broke) {this.player.shieldDeployed=false;this.player.shieldBreakAt=this.time;this.event('shield-break');this.event('projected-shield-break',{id:'player',frame:playerShieldFrame(this.player),...at});}
    this.event('damage', { hp: this.player.hp, shield: this.player.shield, absorbed: soaked.held, lost: hpBefore-this.player.hp, from: source ? { x: source.x, z: source.z } : null });
    if (this.player.hp <= 0) { this.grapple=createGrappleState();this.grappleCollider=null;this.arc=createArcState();this.player.arcActive=false;this.player.shieldDeployed=false;this.state = 'over'; this.charge = 0; this.event('over'); }
  }
  // Armour layer API for the engines (armor-combat.js holds the rules).
  enableArmorShield(capacity = SHIELD_MAX) { if(this.suitStats)capacity=this.suitStats.shield;this.meleeDelay = MELEE_IMPACT_DELAY;this.baseShieldCapacity=capacity; this.shieldCapacity = capacity>0?capacity+(this.nanoStats?.shieldBonus||0):0; this.player.shield = this.shieldCapacity; this.shieldCharging = false; }
  enableProjectedShields(){this.projectedShieldsEnabled=true;if(!this.shieldCapacity)this.enableArmorShield();this.player.shieldDeployed=false;for(const e of this.enemies)ensureEnemyBubble(e);}
  toggleProjectedShield(){
    if(!this.projectedShieldsEnabled||this.state!=='playing'||this.suitStats?.level<2)return false;
    if(!this.player.shieldDeployed&&(this.player.shield<=0||this.player.hp<=0))return false;
    if(!this.player.shieldDeployed)releaseGrapple(this,{reason:'shield'});
    this.player.shieldDeployed=!this.player.shieldDeployed;this.event('projected-shield-toggle',{active:this.player.shieldDeployed});return true;
  }
  // Touche X, manette, bouton Charge : le même combo, un coup par appui (six au plus).
  // Hors combat : certains niveaux ne font pas tourner la simulation complète entre deux rencontres. Coups et grenades y vivent quand même.
  stepActions(dt){updateCharges(this,dt);updateMelee(this);}
  melee(forward = forwardOf(this.player.yaw)) { return this.meleeCombo(forward); }
  meleeCombo(forward = forwardOf(this.player.yaw)) { return withActiveCampaignEnemies(this,()=>meleeCombo(this,forward)); }
  meleeInContact(forward = forwardOf(this.player.yaw)) { return withActiveCampaignEnemies(this,()=>meleeInContact(this,forward)); }
  // SILEX 40 mm uses the grenade control; armour charges keep their own pool.
  throwCharge(origin,direction){
    if(this.weapon?.id!=='groza40')return throwCharge(this,origin,direction);
    if(this.state!=='playing'||!this.isWeaponAvailable(this.weaponIndex)||this.time<this.grenade40ReadyAt)return false;
    if(!origin||!direction||![origin.x,origin.y,origin.z,direction.x,direction.y,direction.z].every(Number.isFinite))return false;
    const length=Math.hypot(direction.x,direction.y,direction.z);if(length<.001)return false;
    const dir={x:direction.x/length,y:direction.y/length,z:direction.z/length};
    const from=clipMuzzleOrigin(this.player,origin,this.obstacles),bulletId=this.nextId++;
    this.bullets.push({id:bulletId,x:from.x,y:from.y,z:from.z,
      vx:dir.x*62,vy:dir.y*62,vz:dir.z*62,life:2.4,
      originX:from.x,originY:from.y,originZ:from.z,originElevation:this.player.elevation,
      damage:GROZA_GRENADE.directDamage,splash:GROZA_GRENADE.radius,splashDamage:GROZA_GRENADE.splashDamage,grenade:true,power:1,weapon:'groza40',hostile:false});
    const cooldown=this.weapon?.launcherCooldown??30;this.grenade40ReadyAt=this.time+cooldown;
    this.emitNoise('shot',95,from);
    this.event('shot',{weapon:'groza40',launcher:true,bulletId,power:1,origin:{...from},direction:dir});
    this.event('groza40-launch',{bulletId,cooldown,readyAt:this.grenade40ReadyAt});
    return true;
  }
  grantCharges(count = 1) { grantCharges(this, count); }
  knockback(enemy, dx, dz) { moveInArena(enemy, dx, dz, enemy.radius || .5, this.obstacles); }
  // Pas en avant d'un coup au contact (armor-combat.js) : mêmes collisions que la marche.
  advancePlayer(dx, dz) { moveInArena(this.player, dx, dz, .55, this.obstacles); }
  // Visible charges in flight join the companions' energy spheres as dangers the machines step away from.
  chargeHazards() {
    const charges = (this.thrownCharges || []).map(c => ({ x: c.x, y: c.y, z: c.z, vx: c.vx, vz: c.vz, life: c.fuse??CHARGE_FUSE, age: this.time - c.thrownAt, radius: c.radius??CHARGE_RADIUS }));
    return charges.length ? [...(this.companionHazards || []), ...charges] : this.companionHazards;
  }
  get bladePhase(){return this.weapon.melee?Math.max(0,Math.min(1,(this.time-this.bladeSlashAt)/.42)):1;}
  updateBlade(segment,dt,guard=false,head=null){
    this.bladeGuard=!!guard;
    if(!this.weapon.melee||!this.hasEclipseCore()||this.state!=='playing'||!segment||segment.extension<.95){this.bladePrevious=null;this.bladeSpeed=0;return;}
    const previous=this.bladePrevious;
    this.bladeEye=head?{x:head.x,y:head.y,z:head.z}:{x:this.player.x,y:this.player.elevation+1.35,z:this.player.z};
    this.bladeSpeed=previous&&dt>0?Math.min(12,Math.hypot(segment.tip.x-previous.tip.x-this.playerVelocity.x*dt,segment.tip.y-previous.tip.y-this.playerVelocity.y*dt,segment.tip.z-previous.tip.z-this.playerVelocity.z*dt)/dt):0;
    if(this.time>=this.bladeHumAt){this.emitNoise('blade-hum',6);this.bladeHumAt=this.time+1.5;}
    if(this.bladeSpeed>.65||this.bladePhase<1){
      const eye=this.bladeEye;
      for(const hit of sweepBlade(previous,segment,[...this.enemies.filter(e=>!e.arrivalPending),...this.turrets.filter(t=>t.hp>0)],this.obstacles,eye,segmentBox,(a,b,e)=>{if(!e.defenceTurret)return traceEnemyHit(a,b,e);const t=segmentBox(a,b,turretHitbox(e));return t===null?null:{t,zone:'torso',multiplier:1};})){
        if(this.time-(this.bladeHitTimes.get(hit.enemy.id)??-99)<.48)continue;
        this.bladeHitTimes.set(hit.enemy.id,this.time);
        const damage=this.weapon.damage*(this.fitnessStats?.melee??1);
        if(hit.enemy.defenceTurret)this.damageDefenseTurret(hit.enemy,damage,{weapon:'aurora',at:hit.point});
        else this.damageEnemy(hit.enemy,damage,hit.point,hit.zone,hit.multiplier);
        this.event('blade-hit',{...hit.point,surface:'robot',weapon:'aurora',power:1,normal:{x:0,y:1,z:0}});
      }
    }
    this.bladePrevious={base:{...segment.base},tip:{...segment.tip},extension:segment.extension};
    for(const [id,at] of this.bladeHitTimes)if(this.time-at>3)this.bladeHitTimes.delete(id);
  }
  damageDefenseTurret(t,amount,options){return damageDefenseTurret(this,t,amount,options);}
  damageEnemy(target, amount, at, zone='torso',multiplier=HIT_ZONE_DAMAGE[zone]??1,source=this.player,laserContact=null) {
    if (target.arrivalPending||!this.enemies.includes(target)) return;
    if(this.projectedShieldsEnabled){
      ensureEnemyBubble(target);
      if(target.shield>0){const held=Math.min(target.shield,Math.max(0,amount));target.shield-=held;amount-=held;target.shieldHitAt=this.time;target.alertedUntil=this.time+5;target.awareness='search';target.lastKnownX=source.x;target.lastKnownZ=source.z;target.lastKnownHeight=source.elevation??this.player.elevation;
        this.event('projected-shield-hit',{id:target.id,frame:enemyShieldFrame(target),...at,absorbed:held,shield:target.shield,source});
        if(target.shield<=0){target.shieldBreakAt=this.time;this.event('projected-shield-break',{id:target.id,frame:enemyShieldFrame(target),...at});}
        if(amount<=0){this.event('hit',{id:target.id,zone:'shield',damage:0,absorbed:held,shielded:true,playerSource:!source?.companion});return;}
      }
    }
    const electromagnetic=source.weapon==='iem',arcBall=source.weapon==='arc';
    if(electromagnetic){multiplier=1;zone='torso';}
    const armor=target.form?Math.min(.18,Math.max(0,(target.tier||1)-1)*.025):0;
    const support=source?.companion?1:(this.time<(target.companionMarkUntil||0)?1.2:1)*(this.time<(this.companionAmplifyUntil||0)?1.15:1);
    const effective=target.form==='sentinel' ? amount*support*(zone==='weakpoint'?2.8:zone==='head'?3:zone==='limb'?.65:1) : amount*multiplier*support*(1-armor*(zone==='head'?.35:1));
    let rotorResult=null;
    if(target.form==='probe'&&zone==='rotor'){
      const rotorIndex=probeRotorIndex(target,at);
      rotorResult=damageProbeRotor(target,rotorIndex,effective,this.wave,this.time);
      if(rotorResult.destroyed)this.event('probe-rotor-destroyed',{id:target.id,rotorIndex,...probeRotorAt(target,rotorIndex),lost:rotorResult.lost});
    }
    // External motor damage bleeds through only 20% to the main hull.
    // damageScale: a phase shield (mission bosses) lets only a share of the damage through.
    const normalDamage=(rotorResult?effective*.2:effective)*(target.damageScale??1);
    // Mission specialists may enforce a telegraphed, physical weak point or a phase floor.
    const adjusted=typeof target.resolveBossDamage==='function'?target.resolveBossDamage({game:this,target,amount:normalDamage,at,zone,multiplier,source}):normalDamage;
    const scaled=Number.isFinite(adjusted)?Math.max(0,adjusted):normalDamage;
    target.hp -= scaled;
    // Energy ball of the left arm: the same electric paralysis as the IEM, shorter (1.6 s on contact, 0.9 s around it).
    if(arcBall&&scaled>0&&target.hp>0){const until=this.time+(source.stun??ARC.stun);target.iemAt=this.time;target.iemUntil=Math.max(target.iemUntil||0,until);target.stunnedUntil=Math.max(target.stunnedUntil||0,target.iemUntil);target.motionX=target.motionZ=0;target.shotIntent=null;target.burstRemaining=0;target.chargeProgress=0;this.event('iem-stun',{id:target.id,until:target.iemUntil,weapon:'arc',...at});}
    if(electromagnetic&&scaled>0&&target.hp>0){target.iemAt=this.time;target.iemUntil=Math.max(target.iemUntil||0,this.time+(source.stunSeconds??IEM_RULES.stunSeconds));target.stunnedUntil=Math.max(target.stunnedUntil||0,target.iemUntil);target.motionX=target.motionZ=0;target.shotIntent=null;target.burstRemaining=0;target.chargeProgress=0;this.event('iem-stun',{id:target.id,until:target.iemUntil,...at});}
    if(target.form!=='spectre'){
      target.lastKnownX=source.x;target.lastKnownZ=source.z;target.lastKnownHeight=source.elevation??this.player.elevation;
      target.alertedUntil=this.time+5;target.awareness='search';target.lastSeenAt=this.time;
    }
    if(zone==='rotor'&&rotorResult?.destroyed)target.limpUntil=Math.max(target.limpUntil||0,this.time+1);
    if(zone==='limb')target.limpUntil=Math.max(target.limpUntil||0,this.time+2);
    if(zone==='head')target.stunnedUntil=Math.max(target.stunnedUntil||0,this.time+.32);
    target.hitImpulse=describeEnemyImpact(target,at,laserContact?.trailStart||source,scaled,this.time,laserContact?.zone);if(target.hitImpulse)target.hitSide=target.hitImpulse.side;
    target.hitAt=this.time;target.hitZone=zone;target.suppressedUntil=this.time+1.6;
    this.event('hit', { id: target.id, zone, damage:scaled,playerSource:!source?.companion,shielded:(target.damageScale??1)<1 });
    if (target.hp <= 0) {
      this.combo = this.time <= this.comboUntil ? this.combo + 1 : 1; this.comboUntil = this.time + COMBO_WINDOW;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const multiplier = comboMultiplier(this.combo);
      this.score += Math.round((target.elite ? 250 : target.ranged ? 150 : 100) * multiplier); this.kills++;
      this.enemies.splice(this.enemies.indexOf(target), 1); this.event('kill', { ...at, id:target.id, form:target.form, elite: target.elite, x:target.x, y:target.elevation+target.aimHeight, z:target.z, combo:this.combo });
      if (this.combo > 1) this.event('combo', { count: this.combo, multiplier });
      this.dropPickup(target);
      dropNanoSalvage(this,target);
    }
  }
  // Survival only: an elite, or every fifth kill, leaves a pickup where it fell: a medkit when the player is
  // hurt, otherwise an energy cell that refills the weapon in hand. No dice: the run stays reproducible.
  get survival() { return this.constructor === ArenaGame; }
  dropPickup(target) {
    if (!this.survival || this.pickups.length >= MAX_PICKUPS || !(target.elite || this.kills % 5 === 0)) return;
    const pickup = { id: this.nextId++, kind: this.player.hp < 70 ? 'heal' : 'cell', x: target.x, y: target.elevation || 0, z: target.z, until: this.time + PICKUP_LIFE };
    this.pickups.push(pickup); this.event('pickup-drop', { ...pickup });
  }
  useMedkit(){
    if(this.state!=='playing'||this.player.hp>=100||!(this.medkitReserve>0))return false;
    this.medkitReserve--;this.player.hp=Math.min(100,this.player.hp+PICKUP_HEAL);
    this.event('pickup',{kind:'heal',x:this.player.x,y:this.player.elevation+.6,z:this.player.z,reserve:true});
    return true;
  }
  collectPickups() {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pickup = this.pickups[i];
      if (this.time > pickup.until) { this.pickups.splice(i, 1); continue; }
      if (Math.hypot(pickup.x - this.player.x, pickup.z - this.player.z) > PICKUP_RADIUS || Math.abs(pickup.y - this.player.elevation) > 1.4) continue;
      if(pickup.kind==='heal'&&this.player.hp>=100&&this.medkitReserve>=2)continue;
      this.pickups.splice(i, 1);
      if (pickup.kind === 'heal') {
        if(this.player.hp>=100)this.medkitReserve=Math.min(2,(this.medkitReserve??0)+1);
        else this.player.hp=Math.min(100,this.player.hp+PICKUP_HEAL);
      }
      else { if (!this.weapon.melee) { this.refillWeapon(); this.reloadRemaining = 0; } grantCharges(this, 1); }
      this.event('pickup', { kind: pickup.kind, x: pickup.x, y: pickup.y + .6, z: pickup.z });
    }
  }
  step(dt,input={}) {
    // The user's existing chapter 13 remains explicitly on its original path.
    if(this.mode!=='campaign'||this.missionLevel===13||this.obstacles.length<24||this.combatIndexDisabled)
      return withActiveCampaignEnemies(this,()=>this.stepActive(dt,input),{advance:true});
    this._combatIndex||=createCombatObstacleIndex({profile:this.combatIndexProfile===true});
    return withActiveCampaignEnemies(this,()=>{
      this._combatIndex.sync(this.obstacles);
      this._combatIndexActive=true;
      this._combatSearchSolid=null;
      try{return this.stepActive(dt,input);}finally{this._combatIndexActive=false;this._combatSearchSolid=null;}
    },{advance:true});
  }
  stepActive(dt, input = {}) {
    if (this.state !== 'playing') return;
    applyHideoutPreparation(this);
    if(this.mode==='campaign'&&this.isWeaponAvailable(IEM_INDEX))this.ownedWeapons.add(IEM_INDEX);
    // At 10–20 FPS, preserve elapsed travel using small collision/AI steps.
    // One-shot toggles apply once; held jump remains held across the substeps.
    if(dt>MAX_SIMULATION_STEP){
      const slices=simulationSlices(dt);
      for(let i=0;i<slices.count;i++)this.step(slices.dt,i?{...input,crouchToggle:false,jumpPressed:false}:input);
      return;
    }
    if(this.nano)applySuitLoadout(this);
    this.autoReload();
    if(this.projectedShieldsEnabled){for(const e of this.enemies)ensureEnemyBubble(e);if(this.player.hp<=0)this.player.shieldDeployed=false;}
    dt = clamp(dt, 0, .05); const previousTime=this.time;this.time += dt;this.updateLifts(previousTime);
    this.cooldown = Math.max(0, this.cooldown - dt); this.invulnerable = Math.max(0, this.invulnerable - dt);
    if (this.reloadRemaining > 0) {
      this.reloadRemaining = Math.max(0, this.reloadRemaining - dt);
      if (this.reloadRemaining === 0) { this.refillWeapon(); this.event('reloaded'); }
    }
    rechargeShield(this, dt); updateCharges(this, dt); updateMelee(this); updateArc(this, dt);
    this.regenerating = this.player.hp < 100 && this.time - this.lastDamage >= REGEN_DELAY;
    if (this.regenerating) this.player.hp = Math.min(100, this.player.hp + 18 * dt);
    const yaw = input.yaw ?? this.player.yaw; this.player.yaw = yaw;
    let ix = input.x || 0, iz = input.z || 0; const magnitude = Math.hypot(ix, iz);
    if (magnitude > 1) { ix /= magnitude; iz /= magnitude; }
    // RLH-inspired locomotion: jump is an edge-triggered ballistic state, independent of frame rate.
    const p = this.player, jumpDown = !!(input.jump||input.jumpPressed);
    const coverMove=input.coverMove&&p.grounded&&!jumpDown&&!p.sliding&&this.grapple?.phase==='idle'&&
      Number.isFinite(input.coverMove.vx)&&Number.isFinite(input.coverMove.vz)?input.coverMove:null;

    tickSlideCooldown(p,dt);
    if(input.sprint||Math.hypot(this.planarVelocity.x,this.planarVelocity.z)>=SLIDE_RULES.runSpeed)p.lastRunAt=this.time;
    const crouchedBefore=p.crouched;
    const lowCeiling=()=>this.obstacles.some(b=>{
      const base=colliderBaseAt(b,p.x,p.z);
      return solidCollider(b)&&base>=p.elevation+.94&&base<p.elevation+1.8&&footprintContains(b,p.x,p.z,.46);
    });
    p.crouched=autoCoverCrouch(p,coverMove,{crouched:p.crouched,lowCeiling:lowCeiling(),toggled:!!input.crouchToggle});
    if(input.crouchToggle&&!coverMove) {
      if(p.crouched&&lowCeiling()){
        if(p.sliding)endSlide(p);
        p.crouched=true;
      }
      else if(p.sliding){endSlide(p);this.event('crouch',{active:false});}
      else if(!grappleAttached(this.grapple)&&canSlide(p,this.planarVelocity,input.sprint,this.time)){startSlide(p,this.planarVelocity);this.event('slide',{speed:p.slideSpeed});this.emitNoise('sprint',NOISE_RADIUS.sprint);}
      else { p.crouched=!p.crouched;this.event('crouch',{active:p.crouched}); }
    }
    if(p.sliding&&input.jump&&!p.jumpHeld&&SLIDE_RULES.duration-p.slideTime>=SLIDE_RULES.jumpCancelAfter)endSlide(p);
    const jumpEdge=input.jumpPressed||(jumpDown&&!p.jumpHeld);
    const legacyMantle=this.missionLevel===13;
    const mantleRequest=legacyMantle?jumpEdge&&iz<-.35&&Math.abs(ix)<.8&&!p.arcActive:
      wantsPlayerMantle(p,{forward:-iz,lateral:ix,jumpEdge,steady:p.mantleBlocked});
    if(this.mode!=='noxlab'&&this.mode!=='lab'&&this.grapple?.phase==='idle'&&!coverMove&&mantleRequest&&
       (jumpEdge||this.time>=(p.nextMantleCheck||0))){
      const a=input.moveYaw??yaw, fz=iz<-.12?iz:-1, fx=iz<-.12?ix:0;
      const mantle=findPlayerMantle(this,p,Math.cos(a)*fx+Math.sin(a)*fz,-Math.sin(a)*fx+Math.cos(a)*fz,{legacy:legacyMantle});
      p.nextMantleCheck=this.time+.12;
      if(mantle){p.mantle=mantle;p.mantleBlocked=0;this.event('mantle',{vault:mantle.vault});}
    }
    if(jumpEdge&&!p.mantle){
      let kind=null;
      if(this.grapple.phase==='flying'){releaseGrapple(this);kind=tryJump(p,this.obstacles,this.time);}
      else if(grappleAttached(this.grapple))kind=releaseGrapple(this,{jump:true})?'grapple':null;
      else if(this.grapple.phase!=='glide')kind=tryJump(p,this.obstacles,this.time);
      if(kind){this.event('jump',{kind,jetpack:kind==='double'&&p.jetpackArmed===true});this.emitNoise('jump',14);}
    }
    p.jumpHeld = jumpDown;
    updateJetpack(p,dt,jumpDown);
    // Analog run is deliberately separate from sprint (which changes the
    // animation, slide and noise rules). Existing inputs omit this field.
    const analogPad=!!input.gamepadMoving&&!input.touchMoving&&!Number.isFinite(input.xrRunBlend);
    const runBlend=analogPad&&!this.precisionAiming?(Number.isFinite(input.gamepadRunBlend)?clamp(input.gamepadRunBlend,0,1):gamepadRunBlend(ix,iz)):0;
    const chosenSpeed=playerTravelSpeed({crouched:p.crouched,sprint:!!input.sprint,runBlend,
      xr:Number.isFinite(input.xrRunBlend)?{runBlend:input.xrRunBlend,sprintGrip:input.xrSprintGrip,aim:input.xrAim||this.precisionAiming}:null});
    const speed = chosenSpeed*(this.nanoStats?.movement||1)*(this.fitnessStats?.movement??1)*(p.speedMul||1), moveYaw = input.moveYaw ?? yaw;
    ix*=PLAYER_SPEEDS.side;if(iz>0)iz*=PLAYER_SPEEDS.back;
    // A sprint boosts forward travel. A full-speed sideways run cannot retain
    // a forward-facing, non-crossing combat stance.
    const lateralSpeed=Math.max(-PLAYER_SPEEDS.strafeMax,Math.min(PLAYER_SPEEDS.strafeMax,ix*speed));
    const oldX=p.x,oldZ=p.z,oldY=p.elevation,wasGrounded=p.grounded;
    const moveScale=input.touchMoving?TOUCH_SPEED_MULTIPLIER:input.gamepadMoving?GAMEPAD_SPEED_MULTIPLIER:1;
    const slide=slideVelocity(p,dt);this.xrInput=Number.isFinite(input.xrRunBlend);
    if(crouchedBefore&&!p.crouched&&lowCeiling())p.crouched=true;
    const travel=coverMove?
      (this.planarVelocity.x=clamp(coverMove.vx,-4,4),this.planarVelocity.z=clamp(coverMove.vz,-4,4),
      {x:this.planarVelocity.x*dt,z:this.planarVelocity.z*dt}):slide?(this.planarVelocity.x=slide.x,this.planarVelocity.z=slide.z,{x:slide.x*dt,z:slide.z*dt}):inertialMove(this.planarVelocity,(Math.cos(moveYaw)*lateralSpeed+Math.sin(moveYaw)*iz*speed)*moveScale,(-Math.sin(moveYaw)*lateralSpeed+Math.cos(moveYaw)*iz*speed)*moveScale,dt,{grounded:p.grounded,crouched:p.crouched});
    const dx=travel.x,dz=travel.z;
    // Fine treads must be sampled along the whole move, including sprint at low FPS.
    // Subdivide locomotion and gravity together; AI, firing and mission time still tick once.
    const impulseX=(p.jumpImpulseX||0)*dt,impulseZ=(p.jumpImpulseZ||0)*dt;
    const substeps=Math.max(1,Math.ceil((Math.hypot(dx,dz)+Math.hypot(impulseX,impulseZ))/(this.traversal?.maxMoveStep||Infinity)));
    const grappleMoved=updateGrapple(this,dt);
    const climbing=this.traversal?.climb;
    const climbed=!grappleMoved&&(stepPlayerMantle(this,p,dt)||climbing?.(p,{dt,dx:(Math.cos(moveYaw)*lateralSpeed+Math.sin(moveYaw)*iz*speed)*moveScale*dt,dz:(-Math.sin(moveYaw)*lateralSpeed+Math.cos(moveYaw)*iz*speed)*moveScale*dt}));
    if(!grappleMoved&&!climbed)for(let step=0;step<substeps;step++){
      moveInArena(p,dx/substeps,dz/substeps,.55,this.obstacles);
      if(impulseX||impulseZ)moveInArena(p,impulseX/substeps,impulseZ/substeps,.55,this.obstacles);
      this.settle(p,dt/substeps,true);
    }
    const requestedMove=Math.hypot(dx,dz);
    p.mantleBlocked=p.grounded&&!climbed&&iz<-.29&&requestedMove>.0001&&
      Math.hypot(p.x-oldX,p.z-oldZ)<requestedMove*.35?(p.mantleBlocked||0)+dt:0;
    if(impulseX||impulseZ){p.jumpImpulseX*=Math.exp(-dt*5);p.jumpImpulseZ*=Math.exp(-dt*5);}
    if(p.grounded){p.airJumps=0;p.jumpImpulseX=p.jumpImpulseZ=0;p.lastGroundedAt=this.time;p.jetpackArmed=false;p.jetpackActive=false;p.jetpackElapsed=0;}
    // Stop storing momentum into a blocked face; sliding along its other axis remains free.
    if(Math.abs(p.x-oldX)<Math.abs(dx)*.35)this.planarVelocity.x=0;
    if(Math.abs(p.z-oldZ)<Math.abs(dz)*.35)this.planarVelocity.z=0;
    p.tpsCoverYaw=coverMove?coverMove.bodyYaw:null;p.tpsCoverOffset=coverMove?.bodyOffset??null;
    this.analogPadRunning=gamepadRunning(analogPad&&!this.precisionAiming,this.analogPadRunning,{speed:Math.hypot(this.planarVelocity.x,this.planarVelocity.z),runBlend,crouched:p.crouched,covered:!!coverMove});
    const running=!!input.sprint||this.analogPadRunning;
    this.movement={sprint:running&&!coverMove,aiming:!!this.aimingPrecision,grounded:p.grounded};
    if(dt>0)this.playerVelocity={x:(p.x-oldX)/dt,y:(p.elevation-oldY)/dt,z:(p.z-oldZ)/dt};
    if(!wasGrounded&&p.grounded)this.emitNoise('land',NOISE_RADIUS.land);
    if(p.grounded){
      this.footstepDistance+=Math.hypot(p.x-oldX,p.z-oldZ);
      if(this.footstepDistance>(p.crouched?.65:running?1.7:1.0)){
        this.footstepDistance=0;const kind=p.crouched?'crouch':running?'sprint':'step';
        this.emitNoise(kind,NOISE_RADIUS[kind]);
      }
    }
    if (this.pickups.length) this.collectPickups();
    if(this.eclipseDrop)this.recoverEclipse();
    updateNanoForge(this,segmentBox,dt);
    if (this.nextWave >= 0) { this.nextWave -= dt; if (this.nextWave <= 0) this.beginWave(); }
    if (this.toSpawn > 0 && this.enemies.length<MAX_ACTIVE_ENEMIES) { this.spawnTimer -= dt; if (this.spawnTimer <= 0) {
      const available=this.activePortals.filter(p=>p.openedAt<=this.time);
      if(available.length){this.spawnEnemy();this.spawnTimer=Math.max(.35,1.15-this.wave*.045);}
      else this.spawnTimer=.1;
    } }
    this.navigation.update(this.player, this.time);
    // Some scripted patrols supply legacy unarmed P-07 records.
    for(const e of this.enemies)if(e.form==='stalker'&&!e.stepCustom&&!e.boss&&!e.ranged)e.ranged=true;
    const pack=meleePack(this.enemies,this.player);
    const inDarkness=this.localDarknessActive();
    (this.squadMind||=createSquadMind()).step(this,dt);
    for (const e of this.enemies) {
      const hunter=e.form==='spectre';
      if(hunter)e.ranged=false;
      if(e.iemUntil>this.time){if(e.form==='bulwark')updateRempartRotor(e,this.time,false);if(hunter)calmOT01(e);e.motionX=e.motionZ=0;e.shotIntent=null;e.burstRemaining=0;e.chargeProgress=0;continue;}
      if(typeof e.stepCustom==='function'){const oldX=e.x,oldZ=e.z;e.stepCustom(this,dt);emitMechanicalTravel(this,e,oldX,oldZ,dt);continue;}
      const sectorDuty=initializeCampaignContact(this,e);
      if(e.form==='probe'){updateProbe(this,e,dt,segmentBox,inDarkness);continue;}
      e.maxHp ??= e.hp;
      e.aimHeight ??= e.elite ? 1.35 : 1.15;
      e.hitRadius ??= e.elite ? 1.3 : 1.05;
      e.grounded ??= true;e.elevation ??= 0;
      let dx=this.player.x-e.x,dz=this.player.z-e.z;
      const horizontalDistance=Math.hypot(dx,dz)||1;
      const eye=enemySightPoint(e),motionOrigin={x:e.x,y:(e.elevation||0)+.4*enemyScale(e.form,e.elite),z:e.z};
      const playerHead={x:this.player.x,y:this.player.elevation+(this.player.crouched?.83:1.25),z:this.player.z};
      const verticalDistance=playerHead.y-eye.y,distance=Math.hypot(horizontalDistance,verticalDistance);
      // At arm’s length only, contact remains possible in the dark.
      const unobstructed=(!inDarkness||distance<1.35)&&!this.blockedByShot(eye,playerHead);
      // Patrol until visual contact. Buildings fully conceal the player;
      // approaching from behind a patrol has a narrower detection window.
      const facing=e.yaw===undefined?(e.patrolAngle||0):e.yaw-Math.PI;
      const facingX=Math.sin(facing),facingZ=Math.cos(facing);
      const directionDot=(facingX*dx+facingZ*dz)/horizontalDistance;
      const isVisible=unobstructed && horizontalDistance<(e.patrolRoute?.range??(e.form==='sp09'?SP09.range:e.elite?50:38))
        && (hunter?directionDot>=OT01.cosHalfView:(horizontalDistance<5 || directionDot>-.28));
      const seen=readCampaignContact(sectorDuty,dt,isVisible,horizontalDistance,e.awareness==='engaged');
      if(hunter)e.otGuard=seen&&horizontalDistance<=OT01.guard;
      if(seen){
        if(e.awareness!=='engaged')this.event('spotted',{id:e.id});
        e.awareness='engaged';e.lastSeenAt=this.time;e.lastKnownX=this.player.x;e.lastKnownZ=this.player.z;e.lastKnownHeight=this.player.elevation;e.lastKnownEyeY=this.player.elevation+(this.player.crouched?.95:1.55);
        e.alertedUntil=this.time+((!e.boss&&!e.cerbere?this.contactMemory:null)??sectorDuty?.p.memory??(e.form==='synth'?10:3.8));
      }else if(hunter){
        calmOT01(e);
      }else if(this.time<(e.alertedUntil||0)||remembersCoverContact(e,this.time)||stillClosingOnLastKnown(e,this.time)){
        e.awareness='search';
      }else{
        e.awareness='patrol';
        if(this.contactMemory)e.searchSweep=null;
      }
      let destinationX=e.lastKnownX,destinationZ=e.lastKnownZ;
      const pursuit=e.awareness==='engaged'?this.player:{x:e.lastKnownX,z:e.lastKnownZ,elevation:e.lastKnownHeight||0};
      if(e.awareness==='engaged'){destinationX=this.player.x;destinationZ=this.player.z;}
      else if(e.awareness==='patrol'&&e.patrolRoute){
        const {points}=e.patrolRoute;
        let target=points[e.patrolIndex??0];
        if(Math.hypot(target[0]-e.x,target[1]-e.z)<.83){
          e.patrolIndex=((e.patrolIndex??0)+1)%points.length;
          target=points[e.patrolIndex];
        }
        destinationX=target[0];destinationZ=target[1];
        e.patrolAngle=Math.atan2(destinationX-e.x,destinationZ-e.z);
      }
      else if(e.awareness==='patrol'){
        // Loiter near the portal, occasionally changing direction. This isn't a
        // global navigation path to the player: hidden players remain undetected.
        e.patrolTimer-=dt;
        if(e.patrolTimer<=0){
          e.patrolTimer=1.25+this.random()*2.6;
          e.patrolAngle=(e.patrolAngle||0)+(this.random()-.5)*2.1;
        }
        const homeX=e.homeX??PORTAL.x,homeZ=(e.homeZ??PORTAL.z)+(sectorDuty?0:4);
        const offsetX=e.x-homeX,offsetZ=e.z-homeZ;
        if(Math.hypot(offsetX,offsetZ)>17)e.patrolAngle=Math.atan2(-offsetX,-offsetZ);
        destinationX=e.x+Math.sin(e.patrolAngle||0)*5;
        destinationZ=e.z+Math.cos(e.patrolAngle||0)*5;
        const home=campaignHomeOrder(sectorDuty,e,this.time);
        if(home){destinationX=home.x;destinationZ=home.z;}
      }
      // An alerted ground unit approaches the bottom of the stairs, then climbs.
      // It never snaps onto a balcony just because it walked underneath it.
      const playerSurface=this.surfacesAt(pursuit.x,pursuit.z,this.time)
        .filter(surface=>surface.height>2&&Math.abs(surface.height-pursuit.elevation)<.37)
        .sort((a,b)=>Math.abs(a.height-pursuit.elevation)-Math.abs(b.height-pursuit.elevation))[0];
      const playerRoute=playerSurface&&this.routeForSurface(playerSurface.id,pursuit.x);
      let stairRoute=false;
      if(e.awareness!=='patrol'&&!e.bridgeDetour)
        e.bridgeDetour=this.traversal?null:brokenBridgeDetour(e,pursuit);
      if(e.bridgeDetour&&e.elevation<=.3)e.bridgeDetour=null;
      if(e.bridgeDetour&&e.awareness!=='patrol'){
        // Descend the ramp on the enemy's own bank, then navigate across the
        // street and climb the other approach rather than walking over air.
        const stair=this.routes.find(route=>route.id===e.bridgeDetour);
        if(e.stairRoute!==stair.id||e.stairDirection!=='down'){
          e.stairRoute=stair.id;e.stairStage=0;e.stairDirection='down';
        }
        if(e.stairStage===0&&Math.hypot(e.x-stair.x,e.z-(stair.topZ-.6))<1.3)
          e.stairStage=1;
        destinationX=stair.x;
        destinationZ=e.stairStage===0?stair.topZ-.6:stair.bottomZ+1;
        stairRoute=true;
      }else if(playerRoute && e.elevation<pursuit.elevation-.3 && e.awareness!=='patrol'){
        const si=this.routes.findIndex(route=>route.id===playerRoute),stair=this.routes[si];
        if(e.stairRoute!==stair.id||e.stairDirection!=='up'){e.stairRoute=stair.id;e.stairStage=0;e.stairDirection='up';}
        if(e.stairStage===0 && Math.hypot(e.x-stair.x,e.z-(stair.bottomZ+1))<1.7)e.stairStage=1;
        if(e.stairStage===0){
          const target={x:stair.x,z:stair.bottomZ+1};this.stairNavigation[si].update(target,this.time);
          const waypoint=this.stairNavigation[si].waypoint(e)||target;destinationX=waypoint.x;destinationZ=waypoint.z;
        }else{destinationX=stair.x;destinationZ=stair.topZ-.8;}
        stairRoute=true;
      }else{
        const enemySurface=this.surfacesAt(e.x,e.z,this.time)
          .filter(surface=>surface.height>2&&Math.abs(surface.height-e.elevation)<.37)[0];
        const enemyRoute=enemySurface&&this.routeForSurface(enemySurface.id,e.x);
        const stair=enemyRoute?this.routes.find(route=>route.id===enemyRoute):
          e.stairDirection==='down'?this.routes.find(route=>route.id===e.stairRoute):null;
        if(stair && e.elevation>.3 && pursuit.elevation<e.elevation-.4 && e.awareness!=='patrol'){
          if(e.stairRoute!==stair.id||e.stairDirection!=='down'){e.stairRoute=stair.id;e.stairStage=0;e.stairDirection='down';}
          if(e.stairStage===0&&Math.hypot(e.x-stair.x,e.z-(stair.topZ-.6))<1.1)e.stairStage=1;
          destinationX=stair.x;destinationZ=e.stairStage===0?stair.topZ-.6:stair.bottomZ+1;stairRoute=true;
        }else{e.stairRoute=null;e.stairStage=0;e.stairDirection=null;}
      }
      // Engaged melee units close in on their own slot round the player instead of queuing behind each other.
      let slot=!stairRoute&&e.awareness==='engaged'?pack.get(e):null;
      // A slot behind a wall or a crate is no slot: that unit goes straight for the player.
      if(slot){
        const a={x:this.player.x,y:eye.y,z:this.player.z},b={x:slot.x,y:eye.y,z:slot.z};
        if(this.combatObstacleCandidates(a,b,e.radius).some(o=>!o.walkableSurface&&segmentBox(a,b,{...o,hx:o.hx+e.radius,hz:o.hz+e.radius})!==null))slot=null;
      }
      if(slot){destinationX=slot.x;destinationZ=slot.z;}
      const tacticContext={time:this.time,seen,searchSeconds:this.contactMemory,threat:{x:e.lastKnownX,y:e.lastKnownEyeY??((e.lastKnownHeight||0)+1.55),floor:e.lastKnownHeight||0,z:e.lastKnownZ},obstacles:this.obstacles,allies:this.enemies,hazards:this.chargeHazards(),segmentBox,...this.squadMind.context(e)};
      relayVisualContact(e,tacticContext);
      specialistVisualRelay(e,tacticContext);
      // Grenade avoidance and survival retain priority over specialist tactics.
      const coverFirst=(e.suppressedUntil||0)>this.time||!!e.tactics?.cover;
      const crossing=!stairRoute&&this.contactPath&&!e.boss&&!e.cerbere&&e.awareness!=='patrol'?this.contactPath(this,e,pursuit):null;
      const crossOrder=crossing===false?{point:{x:e.x,z:e.z},stopDistance:.1,state:'search-listen',speedScale:0,canFire:seen}:
        crossing?{point:crossing,stopDistance:.22,state:'advance',speedScale:1,canFire:seen}:null;
      let order=stairRoute?null:hunter?
        (seen?(grenadeAvoidance(e,tacticContext)||pendingMeleeOrder(e,this.time)||crossOrder||specialistCombatOrder(e,tacticContext)):null):
        (grenadeAvoidance(e,tacticContext)||individualCombatOrder(e,tacticContext)||pendingMeleeOrder(e,this.time)||crossOrder||(npcCoverEligible(e)?mobileCoverOrder(e,tacticContext):null)||this.squadMind.order(this,e,tacticContext)||searchContactOrder(e,tacticContext)||(!npcCoverEligible(e)&&coverFirst?(tacticalOrder(e,tacticContext)||squadOrder(e,tacticContext)):null)||specialistCombatOrder(e,tacticContext)||(!npcCoverEligible(e)?(tacticalOrder(e,tacticContext)||squadOrder(e,tacticContext)):null)||this.sectorOrder?.(e,tacticContext));
      if(e.trainingHologram&&!stairRoute&&!order?.crouched&&order?.state!=='melee-windup')order=standHologramMotionOrder(e,this.obstacles,this.time,seen)||order;
      e.combatPose=order?.state||(hunter&&!seen?'patrol':'advance');
      e.coverCrouch=((e.coverCrouch||0)+((order?.crouchAmount??Number(!!order?.crouched))-(e.coverCrouch||0))*(1-Math.exp(-dt*12)));
      if(order){destinationX=order.point.x;destinationZ=order.point.z;}
      dx=destinationX-e.x;dz=destinationZ-e.z;
      const goalDistance=Math.hypot(dx,dz)||1;
      dx/=goalDistance;dz/=goalDistance;
      const motionEnd={x:destinationX,y:motionOrigin.y,z:destinationZ},motionPad=e.radius+.08;
      if(this.combatObstacleCandidates(motionOrigin,motionEnd,motionPad).some(b=>!b.walkableSurface&&segmentBox(motionOrigin,motionEnd,{...b,hx:b.hx+motionPad,hz:b.hz+motionPad})!==null)){
        if((e.awareness!=='patrol'||e.patrolRoute)&&!stairRoute){
          const waypoint=e.awareness==='engaged'&&!order?this.navigation.waypoint(e,this._combatIndexActive?this._combatIndex:null):this.searchWaypoint(e,{x:destinationX,z:destinationZ});
          if(waypoint){dx=waypoint.x-e.x;dz=waypoint.z-e.z;const n=Math.hypot(dx,dz)||1;dx/=n;dz/=n;}
          else if(!crossOrder) { e.patrolAngle=(e.patrolAngle||0)+.6;dx=Math.sin(e.patrolAngle);dz=Math.cos(e.patrolAngle); }
        }else{e.patrolAngle=(e.patrolAngle||0)+Math.PI*.64;e.patrolTimer=.6;}
      }
      for(const other of this.enemies){
        if(other.id===e.id)continue;
        const ax=e.x-other.x,az=e.z-other.z,d=Math.hypot(ax,az);
        if(d>.01&&d<1.7){dx+=ax/d*.65;dz+=az/d*.65;}
      }
      // A shooter caught at close range on the player's own level backs off while keeping its aim on the player
      // (never back down a stair it has just climbed).
      const retreat=!order&&e.ranged&&seen&&e.awareness==='engaged'&&!stairRoute&&horizontalDistance<RANGED_RETREAT
        &&Math.abs(e.elevation-this.player.elevation)<.15;
      if(retreat){dx=-(this.player.x-e.x)/horizontalDistance;dz=-(this.player.z-e.z)/horizontalDistance;}
      if(!order&&e.ranged&&seen&&!stairRoute&&(retreat||distance>8&&distance<28)){
        // Shooters weave: the strafe side switches every few seconds, out of step from one unit to the next.
        const n=Math.hypot(dx,dz)||1,oldX=dx/n,oldZ=dz/n,side=(Math.floor(this.time/2.6+e.id*.37)%2?1:-1)*.32;dx+=oldZ*side;dz-=oldX*side;
      }
      const norm=Math.hypot(dx,dz)||1;
      const stopDistance=order?order.stopDistance:stairRoute?.15:slot?.3:e.awareness==='engaged' ? (e.ranged?14:1.45) : e.awareness==='search'?1.8:.7;
      const walking=(goalDistance>stopDistance||retreat)&&(e.stunnedUntil||0)<=this.time&&(order?.speedScale??1)>0;
      const injury=(e.limpUntil>this.time?.62:1)*(order?.speedScale??1),searchSpeed=retreat?.8:e.awareness==='engaged'?1:e.awareness==='search'?.75:.48;
      const travelSpeed=(hunter?(seen?OT01.run:OT01.walk):e.speed*searchSpeed)*injury;
      const travel=steerEnemyTravel(e,walking?dx/norm*travelSpeed:0,walking?dz/norm*travelSpeed:0,dt,{stop:!walking});
      moveInArena(e,travel.x,travel.z,e.radius,this.obstacles);
      if(Math.abs(e.x-motionOrigin.x)<Math.abs(travel.x)*.35)e.travelVelocity.x=0;
      if(Math.abs(e.z-motionOrigin.z)<Math.abs(travel.z)*.35)e.travelVelocity.z=0;
      this.settle(e,dt);
      e.motionX=(e.x-motionOrigin.x)/Math.max(dt,.001);e.motionZ=(e.z-motionOrigin.z)/Math.max(dt,.001);
      emitMechanicalTravel(this,e,motionOrigin.x,motionOrigin.z,dt);
      let desiredYaw=e.yaw;
      if(order)desiredYaw=order.yaw??(Math.atan2(e.lastKnownX-e.x,e.lastKnownZ-e.z)+Math.PI);
      else if(e.ranged&&seen)desiredYaw=Math.atan2(this.player.x-e.x,this.player.z-e.z)+Math.PI;
      else if(e.awareness!=='patrol'&&goalDistance>.15)desiredYaw=Math.atan2(dx,dz)+Math.PI;
      else if(e.awareness==='patrol')desiredYaw=(e.patrolAngle||0)+Math.PI;
      turnEnemy(e,desiredYaw,dt);
      if(seen&&(isReco1(e.form)||e.form==='sp09'||e.form==='bulwark'))aimReco1(e,playerHead);
      if((e.stunnedUntil||0)<=this.time)e.attackTimer-=dt;
      // Tir de couverture : l'escouade vise le dernier endroit vu, jamais la position réelle d'un joueur caché.
      const covering=!seen&&order?.suppress?order.suppress:null,sighted=seen||!!covering;
      if(!sighted||e.stunnedUntil>this.time||npcCoverEligible(e)&&e.tactics?.cover&&!order?.canFire){e.burstRemaining=0;e.chargeProgress=0;e.shotIntent=null;}
      else e.chargeProgress=e.ranged&&e.attackTimer>0&&e.attackTimer<.25?1-e.attackTimer/.25:0;
      // Never attack through walls or while merely searching the last seen position.
      const attackAllowed=(!order||order.canFire)&&(e.awareness==='engaged'||!!covering)&&(e.form!=='trooper'||trooperReady(e,this.time,sighted));
      if((e.form==='sp09'&&(!attackAllowed||Math.abs(e.facingError||0)>=.22||distance>=SP09.range))||(e.form==='bulwark'&&(!attackAllowed||Math.abs(e.facingError||0)>=.22||(covering?Math.hypot(covering.x-e.x,covering.z-e.z):distance)>=38))){
        e.shotIntent=null;e.chargeProgress=0;
      }
      if(e.form==='bulwark')updateRempartRotor(e,this.time,sighted&&attackAllowed&&(e.stunnedUntil||0)<=this.time&&Math.abs(e.facingError||0)<.22&&(covering?Math.hypot(covering.x-e.x,covering.z-e.z):distance)<38&&(!!e.shotIntent||e.burstRemaining>0||this.time-(e.lastShotAt??-99)<.22));
      const hadMeleeIntent=!!e.meleeIntent;
      const meleeHit=updateMeleeIntent(e,{time:this.time,seen,allowed:attackAllowed,player:this.player,blocked:(a,b)=>this.blocked(a,b)});
      if(!hadMeleeIntent&&e.meleeIntent)this.event('enemy-melee-windup',{...enemySightPoint(e),form:e.form,id:e.id});
      if(meleeHit){
        this.event('enemy-melee',{...enemySightPoint(e),form:e.form,id:e.id});
        this.damage(e.elite?20+this.wave:10+Math.floor(this.wave/2),e);
      }else if(e.ranged&&Math.abs(e.facingError||0)<.22&&(covering?Math.hypot(covering.x-e.x,covering.z-e.z):distance)<(e.form==='sp09'?SP09.range:38)&&prepareHostileShot(e,{time:this.time,seen:sighted,allowed:attackAllowed,allies:this.enemies})){
        const profile=hostileShotProfile(this.wave,e.form);
        const volley=enemyVolley(this.wave,e.form);
        if(e.form==='se04'&&!(e.burstRemaining>0)){e.se04Attack=(e.se04Volleys||0)%3===2?'missile':'cannon';e.se04ShotIndex=0;}
        const weapon=e.form==='sp09'?'lance':e.form==='se04'?(e.se04Attack==='missile'?'nova':'r9'):e.form==='sentinel'?(Math.floor(this.time/4)%2?'nova':'r9'):'enemy';
        const discharge=enemyDischargeKind(e.form,weapon),speed=profile.speed*ENEMY_FLIGHT_SCALE[discharge];
        if(e.form==='sentinel')e.sentinelMissile=weapon==='nova';
        const rempartTube=e.form==='bulwark'?rempartShotTube(e):null;
        let muzzle=rangedMuzzle(e,rempartTube);
        let target=covering?{x:covering.x+(this.random()-.5)*.9,y:covering.y+(this.random()-.5)*.3,z:covering.z+(this.random()-.5)*.9}:predictShot(muzzle,playerHead,this.playerVelocity,speed,profile.lead);
        if(e.form==='trooper'&&!covering)target=trooperAim(e,muzzle,target,Math.hypot(this.playerVelocity?.x||0,this.playerVelocity?.z||0),()=>this.random());
        if(isReco1(e.form)||e.form==='sp09'||rempartTube){aimReco1(e,target,rempartTube);muzzle=rangedMuzzle(e,rempartTube);}
        if(!this.blockedByShot(enemySightPoint(e),muzzle)&&!this.blockedByShot(muzzle,target)&&clearSquadFiringLane(e,muzzle,target,this.enemies)){
          const n=Math.hypot(target.x-muzzle.x,target.y-muzzle.y,target.z-muzzle.z)||1;
          e.shotIntent=null;e.firedAt=this.time;
          if(e.form==='se04'&&!(e.burstRemaining>0)){e.se04AttackAt=this.time-(e.se04Attack==='missile'?.50:.40);e.se04Volleys=(e.se04Volleys||0)+1;}
          const bulletId=this.nextId++;
          if(rempartTube)recordRempartShot(e,this.time,rempartTube,muzzle);
          this.bullets.push({id:bulletId,...muzzle,discharge,form:e.form,vx:(target.x-muzzle.x)/n*speed,
            vy:(target.y-muzzle.y)/n*speed,vz:(target.z-muzzle.z)/n*speed,
            life:3,damage:volley.damage,hostile:true,weapon,splash:e.form==='se04'&&e.se04Attack==='missile'?1.7:e.form==='sentinel'&&Math.floor(this.time/4)%2?2.8:0});
          if(e.form==='se04')e.se04ShotIndex=(e.se04ShotIndex||0)+1;
          if(e.form==='sentinel')e.sentinelShot=(e.sentinelShot||0)+1;
          e.burstRemaining=e.burstRemaining>0?e.burstRemaining-1:volley.count-1;
          e.attackTimer=e.burstRemaining>0?(e.form==='se04'&&e.se04Attack==='missile'?.18:volley.gap):e.form==='se04'?2.85:profile.interval;e.lastShotAt=this.time;
          if(e.form==='trooper'){const nx=trooperAfterShot(e,this.time,()=>this.random());e.burstRemaining=nx.burst;e.attackTimer=nx.wait;if(nx.reload)this.event('enemy-reload',{form:e.form,id:e.id});}e.chargeProgress=0;if(e.tactics)e.tactics.shots++;
          e.aimPitch=Math.atan2(target.y-muzzle.y,Math.hypot(target.x-muzzle.x,target.z-muzzle.z));
          this.event('enemy-shot',{...muzzle,form:e.form,id:e.id,weapon,bulletId,discharge,...(rempartTube?{barrel:rempartTube.index}:null)});
        }else{e.attackTimer=.3;e.burstRemaining=0;if(e.form==='sp09'||e.form==='bulwark')e.shotIntent=null;}
      }
      if (this.state !== 'playing') break;
    }
    updateArenaTurrets(this);
    const [bulletMinX,bulletMaxX]=worldAxisLimits(this.player.worldBounds,'x',0,null,ARENA_SIZE*1.5);
    const [bulletMinZ,bulletMaxZ]=worldAxisLimits(this.player.worldBounds,'z',0,null,ARENA_SIZE*1.5);
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i], start = { x: b.x, y: b.y, z: b.z };
      if(b.suit6Guide)steerSuit6Projectile(this,b,dt);
      const motion=b.phaseKnife?Math.min(dt,Math.max(0,b.life)):dt;
      const end = { x: b.x + b.vx * motion, y: b.y + b.vy * motion, z: b.z + b.vz * motion };
      if(b.hostile&&this.weapon.melee&&this.bladePrevious?.extension>.95){
        const contact=bladeBulletContact(start,end,this.bladePrevious.base,this.bladePrevious.tip,this.bladeGuard?.10:.075);
        const playerHit=segmentSphere(start,end,{x:this.player.x,y:this.player.elevation+(this.player.crouched?.58:1.25),z:this.player.z},this.player.crouched?.46:.62);
        if(contact&&(playerHit===null||contact.t<=playerHit)&&!this.blocked(start,contact.point)&&!this.blocked(this.bladeEye||{x:this.player.x,y:this.player.elevation+1.35,z:this.player.z},contact.point)){
          const reflected=reflectedVelocity({x:b.vx,y:b.vy,z:b.vz},this.bladePrevious,contact);
          b.vx=reflected.x;b.vy=reflected.y;b.vz=reflected.z;b.hostile=false;b.reflected=true;b.weapon='aurora';b.power=1;
          b.x=contact.point.x;b.y=contact.point.y;b.z=contact.point.z;
          b.originX=contact.point.x;b.originY=contact.point.y;b.originZ=contact.point.z;b.life=Math.max(b.life,1.2);
          this.event('blade-parry',{...contact.point,bulletId:b.id,surface:'metal',weapon:'aurora',power:1,normal:reflected.normal,direction:{x:b.vx,y:b.vy,z:b.vz}});continue;
        }
      }
      let shieldContact=false;
      let nearest = 1.01, target = null, zone='torso',multiplier=1,surface='concrete',hitBox=null,missionProp=null;
      if (b.hostile) {
        const center={x:this.player.x,y:(this.player.elevation||0)+(this.player.crouched?.58:1.25),z:this.player.z};
        const hit = segmentSphere(start,end,center,this.player.crouched?.46:.62);
        if (hit !== null && exposedImpact(this,start,end,hit,center)) { nearest = hit; target = this.player; }
        const barrier=tracePlayerShield(this,start,end);if(barrier!==null&&barrier<nearest&&exposedImpact(this,start,end,barrier,center)){nearest=barrier;target=this.player;shieldContact=true;}
      } else for (const e of this.enemies) {
        const barrier=traceEnemyShield(this,e,start,end),bodyHit=traceEnemyHit(start,end,e),hit=barrier!==null&&(!bodyHit||barrier<=bodyHit.t)?{t:barrier,zone:'shield',multiplier:1}:bodyHit;
        if (hit && hit.t < nearest && exposedImpact(this,start,end,hit.t,{x:e.x,y:(e.elevation||0)+(e.aimHeight||1.15),z:e.z})) { nearest = hit.t; target = e;zone=hit.zone;multiplier=hit.multiplier; }
      }
      for(const turret of this.turrets){
        if(turret.hp<=0||b.turretId===turret.id)continue;
        const box=turretHitbox(turret),hit=segmentBox(start,end,box);
        if(hit!==null&&hit<nearest){nearest=hit;target=b.hostile?null:turret;hitBox=b.hostile?box:null;surface='metal';zone='torso';multiplier=1;}
      }
      if(this.campaignPropTarget&&!b.phaseKnife){
        missionProp=this.campaignPropTarget(start,end,nearest,b);
        if(missionProp){nearest=missionProp.t;target=null;shieldContact=false;hitBox=null;surface=missionProp.surface||'metal';}
      }
      for (const obstacle of this.combatObstacleCandidates(start,end)) { const hit=traceShotCollider(start,end,obstacle); if (hit && hit.t <= nearest) { nearest = hit.t; target = null;missionProp=null;shieldContact=false;hitBox=hit.part;surface=hit.part.surface||obstacle.surface||'concrete'; } }
      const terrain=this.traversal?.traceGround;
      const soil=terrain?terrain(start,end):end.y<.06&&start.y>=.06?(start.y-.06)/(start.y-end.y):null;
      if(soil!==null&&soil<=nearest){nearest=soil;target=null;missionProp=null;shieldContact=false;hitBox=null;surface=terrain?'rock':'ground';}
      if(b.hostile&&this.companionWard?.until>this.time&&this.companionWard.remaining>0){
        const shieldHit=segmentSphere(start,end,{x:this.player.x,y:this.player.elevation+(this.player.crouched?.58:1.25),z:this.player.z},1.7);
        if(shieldHit!==null&&shieldHit<nearest&&exposedImpact(this,start,end,shieldHit,{x:this.player.x,y:this.player.elevation+1.25,z:this.player.z})){this.companionWard.remaining--;this.bullets.splice(i,1);this.event('companion-assist',{name:'Gaby',kind:'ward'});continue;}
      }
      if(!b.hostile){const t=Math.min(1,nearest);registerIncomingFire(this.squadRecruits?.length?[...this.enemies,...this.squadRecruits]:this.enemies,start,{x:start.x+(end.x-start.x)*t,y:start.y+(end.y-start.y)*t,z:start.z+(end.z-start.z)*t},this.time,(a,c)=>this.blocked(a,c));}
      if (nearest <= 1) {
        const at = { x: start.x + (end.x - start.x) * nearest, y: start.y + (end.y - start.y) * nearest, z: start.z + (end.z - start.z) * nearest };
        const normal=hitBox?shotContactNormal(at,hitBox,start):missionProp?.normal||{x:0,y:1,z:0};
        const contact={ type:'impact', ...at, bulletId:b.id, discharge:b.discharge, form:b.form, reflected:b.reflected, launcher:b.grenade, trailStart:Number.isFinite(b.originX)?{x:b.originX,y:b.originY,z:b.originZ}:start, enemy: !!target, hostile: b.hostile, splash: b.splash,weapon:b.weapon,power:b.power||1,...(b.color!=null?{color:b.color}:{}),surface:target?'robot':surface,
          ...projectileContact(b,target,this.projectedShieldsEnabled && target?.shield>0 ? 'shield' : zone,missionProp,normal) };
        this.event('impact',contact);
        if(b.grenade)this.event('charge-blast',{...at,radius:b.splash,kind:'launcher'});
        if(b.phaseKnife){eclipseImpact(this,target,zone,at);this.settleEclipse(at,b);}
        else if(missionProp)this.onCampaignPropImpact?.(missionProp,{at,bullet:b});
        else if (target === this.player) { const n=Math.hypot(b.vx,b.vz)||1; this.damage(b.damage,{x:this.player.x-b.vx/n*8,z:this.player.z-b.vz/n*8},{at,shieldContact}); }
        else if(target?.defenceTurret)this.damageDefenseTurret(target,projectileDamage(b,at),{weapon:b.weapon,at,source:{x:b.originX??start.x,y:b.originY??start.y,z:b.originZ??start.z,companion:!!b.companion}});
        else if (target) this.damageEnemy(target, projectileDamage(b,at)*reco1ProjectileScale(target,zone), at, zone, multiplier,{x:b.originX??this.player.x,z:b.originZ??this.player.z,elevation:b.originElevation??this.player.elevation,weapon:b.weapon,...(b.stunSeconds!==undefined?{stunSeconds:b.stunSeconds}:{}),...(b.companion?{companion:true}:{})},isEnemyLaserHit(contact)?contact:null);
        if (!b.hostile && b.splash > 0) for (const e of [...this.enemies]) {
          if (e === target) continue;
          const center = { x: e.x, y: e.elevation + e.aimHeight, z: e.z }, d = Math.hypot(e.x - at.x, e.z - at.z, center.y - at.y);
          // Cover also stops blast damage; back off the impact point from a wall.
          const blast = { x: at.x - b.vx * .0001, y: at.y - b.vy * .0001, z: at.z - b.vz * .0001 };
          if (d < b.splash && !this.blocked(blast, center)) this.damageEnemy(e, (b.splashDamage??b.damage) * (1 - d / b.splash * .65), center,'torso',1,{x:b.originX??this.player.x,z:b.originZ??this.player.z,elevation:b.originElevation??this.player.elevation,...(b.weapon==='arc'?{weapon:'arc',stun:ARC.splashStun}:{})});
        }
        this.bullets.splice(i, 1);
      } else {
        b.x = end.x; b.y = end.y; b.z = end.z; b.life -= dt;
        const outside=b.x<=bulletMinX||b.x>=bulletMaxX||b.z<=bulletMinZ||b.z>=bulletMaxZ;
        if(b.life<=0||outside||(!terrain&&b.y<0)){if(b.phaseKnife&&!outside)this.settleEclipse(end,b);this.bullets.splice(i,1);}
      }
    }
    if (this.wave > 0 && this.toSpawn === 0 && this.enemies.length === 0 && this.nextWave < 0 && this.state === 'playing') {
      this.activePortals=[]; // Enemy gates close as soon as a wave is defeated.
       this.score += 250 + this.wave * 50; this.event('clear', { wave: this.wave });
      if (!this.endless && this.wave === MAX_LEVEL) { this.state = 'won'; this.charge = 0; this.bullets = []; this.score += 2000; this.event('win'); }
      else this.nextWave = 5;
    }
  }
  snapshot() { return { fortressArena:!!this.fortressArena,turrets:this.turrets.map(t=>({...t,target:t.target&&{...t.target}})), equipment: this.equipment, state: this.state, player: { ...this.player }, wave: this.wave, maxLevel: MAX_LEVEL, endless:this.endless, score: this.score, kills: this.kills, time: this.time,
    eclipse:{available:this.hasEclipseCore(),drop:this.eclipseDrop&&{...this.eclipseDrop}},nano:nanoSnapshot(this),grapple:{...this.grapple,anchor:this.grapple.anchor&&{...this.grapple.anchor},velocity:{...this.grapple.velocity}},weaponIndex: this.weaponIndex, weapon: { ...this.weapon }, unlockedWeapons: this.unlockedWeapons.map(w => w.id),weaponOffers:this.weaponOffers.map(offer=>({...offer})), ammo: this.ammo[this.weaponIndex],
    reloadRemaining: this.reloadRemaining, charge: this.charge, regenerating: this.regenerating, regenIn: Math.max(0, REGEN_DELAY - (this.time - this.lastDamage)),
    toSpawn: this.toSpawn, nextWave: this.nextWave, activePortals:this.activePortals.map(p=>({...p})), enemies: this.enemies.map(e => ({ ...e })), bullets: this.bullets.map(b => ({ ...b })),
    shield: this.player.shield || 0, shieldCapacity: this.shieldCapacity || 0, shieldDeployed:!!this.player.shieldDeployed,projectedShields:!!this.projectedShieldsEnabled, shieldCharging: !!this.shieldCharging, charges: this.charges, thrownCharges: (this.thrownCharges || []).map(c => ({ ...c })), lastHit: this.lastHit && { ...this.lastHit }, meleeAt: this.meleeAt,
    combo: this.time <= this.comboUntil ? this.combo : 0, comboRemaining: Math.max(0, this.comboUntil - this.time), bestCombo: this.bestCombo, pickups: this.pickups.map(p => ({ ...p })) }; }
}
