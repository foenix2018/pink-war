import { MAX_SIMULATION_STEP, simulationSlices } from './frame-timing.js';
import {shotIntersection} from './world-collision.js';
import {RANGE_TERMINALS,traceRangeTerminal} from './range-terminal-layout.js';
import { ArenaGame, WEAPONS, GROZA_GRENADE, segmentBox,weaponAllowedForCharacter,traceEnemyHit } from './game-logic.js';
import {availableHologramSlots,hologramContains,RANGE_HOLOGRAM_PROFILES} from './range-hologram.js?v=live-2';
import { CHARGE_MAX } from './armor-combat.js';

// Shooting range: plate drills and simulated campaign actors, with unchanged Pink War weapon
// handling, audio and VR aiming. Distances are from the firing line z=22.
export const TRAINING_BARRIER=Object.freeze({z:19.12,stopZ:19.80,height:1.13,width:25.5});
export const RANGE_CONTROLS=Object.freeze([-2,-1,0,1,2].map(lane=>Object.freeze({x:lane*4.6+.55,y:1.25,z:20.05})));
// Rack 3.86: 9 full-size, independently selectable bays. The physical supports,
 // WebXR rays and hand-reach targets all consume these same coordinates.
export const RANGE_ARMORY=Object.freeze({x:0,y:1.50,z:34.9,frontZ:34.48,width:11.95,height:2.95,depth:.7,slotPitch:1.12,slotWidth:1.00});
// Sac de frappe du stand (entraînement au corps à corps : bouton Charge, crosse, pied, poing). Portique libre derrière la ligne de tir,
// côté est, à 4 m du mur latéral (on tourne autour) et hors de la travée de l'armurerie ; le moteur le traite comme une cible de mêlée qui ne subit aucun dégât.
export const RANGE_BAG=Object.freeze({x:8.4,z:30,width:2.1,radius:.19,pivotY:2.55});
// Portillon du refuge, mur du fond côté ouest (tools/blender/stand/zones/poste.py) : on le pousse pour rentrer à la planque.
export const RANGE_EXIT=Object.freeze({id:'refuge-door',x:-9.2,y:1.05,z:35.8,reach:1.75,seconds:.85});
export const RANGE_WEAPON_SLOTS=Object.freeze([0,1,2,3,4,6,7,8,9,10]);
export const RANGE_ARMORY_SLOTS=Object.freeze(RANGE_WEAPON_SLOTS.map((index,i)=>Object.freeze({
  index,x:RANGE_ARMORY.x+(i-(RANGE_WEAPON_SLOTS.length-1)/2)*RANGE_ARMORY.slotPitch,
  y:RANGE_ARMORY.y,z:RANGE_ARMORY.frontZ,width:RANGE_ARMORY.slotWidth,height:2.36
})));
export function traceRangeArmory(origin,direction,available=RANGE_WEAPON_SLOTS){
  if(!origin||!direction||direction.z<=.001||origin.z>RANGE_ARMORY.frontZ+.01)return null;
  const distance=(RANGE_ARMORY.frontZ-origin.z)/direction.z;if(distance<0||distance>7)return null;
  const point={x:origin.x+direction.x*distance,y:origin.y+direction.y*distance,z:RANGE_ARMORY.frontZ};
  const slot=RANGE_ARMORY_SLOTS.find(s=>available.includes(s.index)&&Math.abs(point.x-s.x)<s.width/2&&Math.abs(point.y-s.y)<s.height/2);
  return slot?{index:slot.index,point,distance}:null;
}
export function rangeSessionTime(time){const seconds=Math.floor(Math.max(0,Number(time)||0));return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');}
// Same outline for the steel mesh and projectile tests, including the empty shoulders.
export const TARGET_OUTLINE=Object.freeze([[-.48,-.94],[.48,-.94],[.52,-.20],[.70,.28],[.62,.43],[.25,.54],[.25,.67],[.29,.78],[.25,1.02],[.15,1.10],[-.15,1.10],[-.25,1.02],[-.29,.78],[-.25,.67],[-.25,.54],[-.62,.43],[-.70,.28],[-.52,-.20]].map(p=>Object.freeze(p)));
export function targetContains(x,y){
  let inside=false;
  for(let i=0,j=TARGET_OUTLINE.length-1;i<TARGET_OUTLINE.length;j=i++){
    const a=TARGET_OUTLINE[i],b=TARGET_OUTLINE[j];
    if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  }
  return inside;
}
export const TARGET_IMPULSE=Object.freeze({r9:.32,duor9:.32,bloom:.26,lance:.82,thorn:.85,nova:1,m12:1,groza40:.72});
export const TRAINING_STAGES=Object.freeze([
  Object.freeze({id:'near',label:'CIBLES FIXES · 15 M',duration:20,kind:'fixed-near'}),
  Object.freeze({id:'far',label:'CIBLES FIXES · 40 À 60 M',duration:20,kind:'fixed-far'}),
  Object.freeze({id:'lateral',label:'CIBLES MOBILES · GAUCHE / DROITE',duration:25,kind:'lateral'}),
  Object.freeze({id:'depth',label:'CIBLES MOBILES · AVANT / ARRIÈRE',duration:25,kind:'depth'}),
  Object.freeze({id:'mixed',label:'CHALLENGE · VITESSE CROISSANTE',duration:Infinity,kind:'mixed'})
]);
export function trainingStage(time){
  let elapsed=Math.max(0,time);
  for(let i=0;i<TRAINING_STAGES.length;i++){
    const stage=TRAINING_STAGES[i];
    if(elapsed<stage.duration)return { ...stage,number:i+1,remaining:stage.duration-elapsed };
    elapsed-=stage.duration;
  }
  return {...TRAINING_STAGES.at(-1),number:5,remaining:Infinity};
}
export function trainingSpeed(time){return Math.min(1.5,.6+Math.max(0,time)/180);}
export function targetPosition(target,time){
  if(target.hologram&&target.actor)return {x:target.actor.x,y:(target.actor.elevation||0)+target.actor.aimHeight,z:target.actor.z};
  const age=Math.max(0,Math.min(time,target.hitAt??Infinity)-target.born),s=target.speed;
  if(target.kind==='lateral')return {x:target.x+Math.sin(age*1.2*s+target.phase)*target.range,y:target.y,z:target.z};
  if(target.kind==='depth')return {x:target.x,y:target.y,z:target.z+Math.sin(age*1.0*s+target.phase)*target.range};
  return {x:target.x,y:target.y,z:target.z};
}
export function traceTrainingTarget(origin,direction,target,time){
  if(!target||target.hit||target.expired||time<(target.readyAt??-Infinity))return null;
  const pos=targetPosition(target,time),len=Math.hypot(direction.x,direction.y,direction.z);
  if(len<1e-5||direction.z>=-.001)return null;
  if(target.hologram&&target.actor){
    const end={x:origin.x+direction.x/len*150,y:origin.y+direction.y/len*150,z:origin.z+direction.z/len*150},hit=traceEnemyHit(origin,end,target.actor);
    if(!hit)return null;const t=hit.t,point={x:origin.x+(end.x-origin.x)*t,y:origin.y+(end.y-origin.y)*t,z:origin.z+(end.z-origin.z)*t};
    return {target,position:pos,point,distance:150*t,zone:hit.zone,multiplier:hit.multiplier,bullseye:hit.zone==='weakpoint'||hit.zone==='head',points:hit.zone==='weakpoint'?150:hit.zone==='head'?125:hit.zone==='limb'?45:80};
  }
  const t=(pos.z-origin.z)/direction.z;
  if(t<=0)return null;
  const x=origin.x+direction.x*t,y=origin.y+direction.y*t;
  const dist=Math.hypot(x-pos.x,y-pos.y);
  if(target.hologram?!hologramContains(target.profile,x-pos.x,y-target.profile.hover):!targetContains((x-pos.x)/target.radius,(y-pos.y)/target.radius))return null;
  const center=Math.max(0,1-dist/target.radius);
  return {target,position:pos,point:{x,y,z:pos.z},distance:dist,bullseye:center>.76,
    points:center>.76?150:center>.47?100:center>.2?60:30};
}
const noTerrain=Object.freeze({
  routes:[],lifts:[],
  surfaces:()=>[],height:()=>0,routeForSurface:()=>null
});
export class ShootingRangeGame extends ArenaGame {
  constructor(obstacles=[],random=Math.random,initialWeapon=0,characterId='ghju'){
    super(obstacles,random,noTerrain,characterId);
    this.mode='training';this.targets=[];this.targetSerial=1;
    this.trainingHits=0;this.trainingShots=0;this.trainingEscapes=0;
    this.trainingCombo=0;this.trainingBestCombo=0;this.targetDelay=.2;
    this.targetTransition=.46;
    this.pendingHits=[];
    this.trainingActive=false;this.trainingElapsed=0;this.trainingDrill='targets';this.rangeDrillChoice=false;this.hologramProfiles=[];this.hologramError='';this.lastHologramSlot=null;this.holoShots=new Map();this.holoBulletShot=new Map();this.holoShotSerial=0;
    this.hologramKills=0;
    this.meleeDummies=[{id:'sac-de-frappe',dummy:true,name:'Sac de frappe',x:RANGE_BAG.x,z:RANGE_BAG.z,elevation:0,radius:.3,aimHeight:1.3,yaw:0,hp:1,hits:0,combo:0,lastHitAt:-99,swing:null}];
    this.rangeArmoryOpen=false;this.rangeTerminalId=null;this.rangeExit=null;
    this.armoryEquippedIndex=null;this.armoryEquippedUntil=0;
    this.wave=0;this.nextWave=-1;this.toSpawn=0;
    this.player.x=0;this.player.z=22;this.player.yaw=0;
    this.ownedWeapons=new Set(WEAPONS.map((_,i)=>i).filter(i=>!WEAPONS[i].melee&&weaponAllowedForCharacter(i,characterId)));
    this.ammo=WEAPONS.map(w=>w.capacity);
    this.weaponIndex=Number.isInteger(initialWeapon)&&initialWeapon>=0&&this.ownedWeapons.has(initialWeapon)?initialWeapon:0;
    this.state='playing';
  }
  clearDrillTargets({keepHit=false}={}){
    this.targets=keepHit?this.targets.filter(t=>t.hit):[];
    this.pendingHits=[];
    this.enemies=this.enemies.filter(e=>!e.trainingHologram);
    this.bullets=this.bullets.filter(b=>!b.hostile&&(this.trainingDrill!=='enemies'||b.phaseKnife));
    this.holoShots.clear();this.holoBulletShot.clear();
  }
  trackHologramShot(bullets){
    const id=++this.holoShotSerial,ids=new Set(bullets.filter(b=>!b.hostile).map(b=>b.id));
    if(!ids.size)return;
    this.holoShots.set(id,{ids,hit:false});
    for(const bulletId of ids)this.holoBulletShot.set(bulletId,id);
  }
  scoreHologramHits(events){
    // One score per actual player trigger, not per pellet or frame.
    const impactByBullet=new Map();
    for(const e of events)if(e.type==='impact'&&!e.hostile&&this.holoBulletShot.has(e.bulletId))impactByBullet.set(e.bulletId,e);
    for(const [bulletId,event]of impactByBullet){
      const shot=this.holoShots.get(this.holoBulletShot.get(bulletId));
      if(!shot||shot.hit)continue;
      if(!this.targets.some(t=>t.hologram&&t.id===event.targetId))continue;
      shot.hit=true;this.trainingHits++;this.trainingCombo++;this.trainingBestCombo=Math.max(this.trainingBestCombo,this.trainingCombo);
      // The hit/impact/kill presentation comes from ArenaGame itself.
      // No duplicate projectile effects, sounds, or markers here.
      const points=event.zone==='weakpoint'?150:event.zone==='head'?125:event.zone==='limb'?45:80;
      this.score+=points+Math.min(5,this.trainingCombo)*10;
      this.event('training-score',{id:event.targetId,zone:event.zone,points,combo:this.trainingCombo});
    }
    const active=new Set(this.bullets.map(b=>b.id));
    for(const [id,shot]of this.holoShots){
      if([...shot.ids].some(b=>active.has(b)))continue;
      if(!shot.hit){this.trainingCombo=0;this.event('training-miss',{});}
      for(const b of shot.ids)this.holoBulletShot.delete(b);this.holoShots.delete(id);
    }
  }
  damage(amount,source,options){
    // A holographic exercise never costs real health, shield or nano resources.
    if(this.trainingDrill==='enemies'&&this.trainingActive)return false;
    return super.damage(amount,source,options);
  }
  damageEnemy(target,amount,at,zone,multiplier,source,contact){
    if(!target.trainingHologram)return super.damageEnemy(target,amount,at,zone,multiplier,source,contact);
    const wrapper=this.targets.find(t=>t.hologram&&t.id===target.id);
    if(!wrapper||wrapper.hit||this.time<(wrapper.readyAt??0))return;
    const before=target.hp;
    super.damageEnemy(target,amount,at,zone,multiplier,source,contact);
    wrapper.hp=Math.max(0,target.hp);wrapper.maxHp=target.maxHp;
    if(target.hp<=0&&before>0){wrapper.hit=true;wrapper.hitAt=this.time;this.hologramKills++;}
    // A splash/charge may damage an enemy without a direct body ray. Attribute
    // it once to the just-emitted projectile impact if that was a tracked shot.
    if(target.hp<before&&!contact&&this._holoStepStart!=null){
      const recent=this.events.slice(this._holoStepStart).findLast(e=>e.type==='impact'&&!e.hostile&&this.holoBulletShot.has(e.bulletId));
      if(recent&&recent.splash>0&&recent.targetId==null){recent.targetId=target.id;recent.zone=zone;}
    }
  }
  // The range is for practice: impulse charges come back as soon as one is thrown.
  throwCharge(origin,direction){
    if(this.rangeArmoryOpen)return false;
    const thrown=super.throwCharge(origin,direction);
    if(!thrown)return false;
    if(this.weapon.id!=='groza40'){this.charges=CHARGE_MAX;return true;}
    // The 40 mm projectile participates in the same timed qualification as
    // standard bullets; a grenade scores one plate at most, never a whole lane.
    this.trainingShots++;
    if(this.trainingDrill==='enemies'){this.trackHologramShot([this.bullets.at(-1)]);return true;}
    const b=this.bullets.at(-1),origin3={x:b.x,y:b.y,z:b.z};
    let best=null;
    for(const target of this.targets){
      if(target.hit||b.vz>=-.0001)continue;
      let travel=(target.z-b.z)/b.vz;
      if(travel<=0||travel>b.life)continue;
      for(let i=0;i<4;i++){
        const future=targetPosition(target,this.time+travel);
        travel=(future.z-b.z)/b.vz;
      }
      if(travel<=0||travel>b.life)continue;
      const hit=traceTrainingTarget(origin3,{x:b.vx,y:b.vy,z:b.vz},target,this.time+travel);
      if(!hit||this.obstacles.some(o=>{const at=shotIntersection(origin3,hit.point,o);return at!==null&&at<.999;}))continue;
      if(!best||travel<best.travel)best={hit,travel,bulletId:b.id};
    }
    if(best)this.pendingHits.push({id:best.hit.target.id,due:this.time+best.travel,
      bulletId:b.id,hit:best.hit,weapon:'groza40',power:1,
      contacts:[best],impulse:1.35,grenade:true});
    else {this.trainingCombo=0;this.event('training-miss',{});}
    return true;
  }
  get trainingAccuracy(){return this.trainingShots?Math.min(100,Math.round(this.trainingHits/this.trainingShots*100)):100;}
  get trainingLevel(){const stage=trainingStage(this.trainingElapsed);return this.trainingDrill==='enemies'?{...stage,label:['HOLOGRAMMES · APPARITIONS','HOLOGRAMMES · DISTANCES ALÉATOIRES','HOLOGRAMMES · DEUX CIBLES','HOLOGRAMMES · MULTIPLES','HOLOGRAMMES · CHALLENGE'][stage.number-1]}:stage;}
  setHologramProfiles(profiles){this.hologramProfiles=profiles;this.hologramError='';}
  failHolograms(error){this.hologramError=String(error);this.hologramProfiles=[];this.trainingActive=false;this.clearDrillTargets();}
  requestDrillChoice(){if(this.trainingActive||this.getInteraction()?.kind!=='range-control')return false;this.rangeDrillChoice=true;this.rangeArmoryOpen=true;return true;}
  selectDrill(drill){
    if(!this.rangeDrillChoice||!['targets','enemies'].includes(drill))return false;
    if(this.trainingDrill!==drill){this.trainingElapsed=0;this.score=0;this.trainingHits=0;this.trainingShots=0;this.trainingEscapes=0;this.trainingCombo=0;this.trainingBestCombo=0;this.hologramKills=0;this.combo=0;this.bestCombo=0;this.comboUntil=-1;this.bullets=[];this.thrownCharges=[];}
    this.trainingDrill=drill;this.hologramError='';this.closeRangeArmory();
    this.trainingActive=true;this.clearDrillTargets();this.targetDelay=.18;
    this.event('training-control',{...this.getInteraction(),absoluteAudioY:true,active:true});return true;
  }
  get trainingMotionSpeed(){return trainingSpeed(this.trainingElapsed);}
  get rangeWeapons(){return RANGE_WEAPON_SLOTS.filter(i=>this.ownedWeapons.has(i)&&weaponAllowedForCharacter(i,this.characterId));}
  setInteractionPosition(p=null){
    this.interactionPosition=p&&[p.x,p.y,p.z].every(Number.isFinite)?{x:p.x,z:p.z,eyeY:p.y,elevation:this.player.elevation||0}:null;
  }
  nearRangeArmory(){
    const p=this.interactionPosition||this.player,c=RANGE_ARMORY;
    const reach=this.interactionPosition?6.5:2.65;
    if(this.state!=='playing'||(p.elevation||0)>1.6||p.z>c.frontZ+.2||Math.hypot(Math.max(0,Math.abs(p.x-c.x)-c.width/2),p.z-c.frontZ)>reach)return false;
    const goal={x:Math.max(c.x-c.width/2,Math.min(c.x+c.width/2,p.x)),y:c.y,z:c.frontZ};
    return !this.obstacles.some(b=>{const hit=segmentBox({x:p.x,y:p.eyeY??(p.elevation||0)+1.5,z:p.z},goal,b);return hit!==null&&hit<.99;});
  }
  accessibleTerminal(terminal,reach=3.5){
    if(!terminal||this.state!=='playing')return false;
    const p=this.interactionPosition||this.player;
    if((p.elevation||0)>1.6||p.z<terminal.z-.25||Math.hypot(p.x-terminal.x,p.z-terminal.z)>reach)return false;
    const origin={x:p.x,y:p.eyeY??(p.elevation||0)+1.6,z:p.z};
    return !this.obstacles.some(b=>{if(b.rangeTerminal===terminal.id)return false;const t=segmentBox(origin,terminal,b);return t!==null&&t<.99;});
  }
  terminalTarget(origin,direction){
    const hit=traceRangeTerminal(origin,direction);
    if(!hit||!this.accessibleTerminal(hit.terminal))return null;
    return this.obstacles.some(b=>{if(b.rangeTerminal===hit.terminal.id)return false;const t=segmentBox(origin,hit.point,b);return t!==null&&t<.99;})?null:hit;
  }
  terminalHandTarget(position){
    if(!position)return null;
    for(const terminal of RANGE_TERMINALS){
      if(!this.accessibleTerminal(terminal))continue;
      const sine=Math.sin(terminal.tilt),cosine=Math.cos(terminal.tilt),dy=position.y-terminal.y,dz=position.z-terminal.z;
      const normal=-dy*sine+dz*cosine,localY=dy*cosine+dz*sine;
      if(normal>=-.025&&normal<.12&&Math.abs(position.x-terminal.x)<terminal.width/2&&Math.abs(localY)<terminal.height/2)return {terminal,point:{...position}};
    }
    return null;
  }
  openRangeTerminal(id){
    const terminal=RANGE_TERMINALS.find(t=>t.id===id);if(!this.accessibleTerminal(terminal))return false;
    this.rangeTerminalId=id;this.rangeArmoryOpen=true;return true;
  }
  canAccessRangeArmory(){
    return this.rangeDrillChoice?this.getInteraction()?.kind==='range-control':this.nearRangeArmory()||(this.rangeArmoryOpen&&this.accessibleTerminal(RANGE_TERMINALS.find(t=>t.id===this.rangeTerminalId)));
  }
  armoryTarget(origin,direction){
    if(!this.nearRangeArmory())return null;
    const hit=traceRangeArmory(origin,direction,this.rangeWeapons);
    return hit&&!this.obstacles.some(b=>{const t=segmentBox(origin,hit.point,b);return t!==null&&t<.99;})?hit:null;
  }
  armoryHandTarget(position){
    if(!position||!this.nearRangeArmory()||position.z>RANGE_ARMORY.frontZ+.20)return null;
    const available=this.rangeWeapons;let slot=null,distance=.36;
    for(const s of RANGE_ARMORY_SLOTS){if(!available.includes(s.index))continue;const d=Math.hypot(position.x-s.x,position.y-s.y,position.z-s.z);if(d<distance){slot=s;distance=d;}}
    if(!slot)return null;const point={x:slot.x,y:slot.y,z:slot.z};
    return this.obstacles.some(b=>{const t=segmentBox(position,point,b);return t!==null&&t<.99;})?null:{index:slot.index,point,distance};
  }
  closeRangeArmory(){this.rangeArmoryOpen=false;this.rangeTerminalId=null;this.rangeDrillChoice=false;}
  selectFromArmory(index){
    if(!this.rangeArmoryOpen||this.rangeDrillChoice)return false;
    return this.takeFromArmory(index);
  }
  takeFromArmory(index){
    if(!this.canAccessRangeArmory()||!this.rangeWeapons.includes(index))return false;
    if(index!==this.weaponIndex&&!this.selectWeapon(index))return false;
    this.armoryEquippedIndex=index;this.armoryEquippedUntil=this.time+1.4;
    this.closeRangeArmory();return true;
  }
  selectWeapon(index){
    if(!super.selectWeapon(index))return false;
    // Reset the drill, never the world clock used by projectiles and animation.
    this.trainingElapsed=0;this.score=0;this.trainingHits=0;this.trainingShots=0;this.trainingEscapes=0;
    this.trainingCombo=0;this.trainingBestCombo=0;this.combo=0;this.bestCombo=0;this.comboUntil=-1;
    this.trainingActive=false;this.clearDrillTargets();this.hologramKills=0;this.bullets=this.bullets.filter(b=>b.phaseKnife);this.thrownCharges=[];this.targetDelay=.18;
    this.refillWeapon();this.event('training-reset',{weapon:this.weapon.id});return true;
  }
  getInteraction(){
    const p=this.interactionPosition||this.player;
    if(this.state!=='playing'||(p.elevation||0)>1.6)return null;
    if(this.rangeExit)return null;
    if(this.nearRangeExit(p))return {...RANGE_EXIT,kind:'range-exit',label:'Retourner au refuge'};
    if(this.nearRangeArmory())return {x:RANGE_ARMORY.x,y:RANGE_ARMORY.y,z:RANGE_ARMORY.frontZ,kind:'range-armory',label:'Choisir une arme · armoire'};
    const terminal=RANGE_TERMINALS.find(t=>this.accessibleTerminal(t,1.25));
    if(terminal)return {...terminal,kind:'range-terminal',label:'Choisir une arme · écran tactile'};
    const control=[...RANGE_CONTROLS].sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z)).find(c=>
      Math.hypot(p.x-c.x,p.z-c.z)<2.65&&!this.obstacles.some(box=>{
        if(Math.abs(box.x-c.x)<.01&&Math.abs(box.z-c.z)<.01)return false;
        const hit=segmentBox({x:p.x,y:p.eyeY??(p.elevation||0)+1.5,z:p.z},c,box);return hit!==null&&hit<.99;
      }));
    return control?{...control,label:this.trainingActive?'Arrêter l’exercice':'Choisir l’exercice',kind:'range-control'}:null;
  }
  nearRangeExit(p=this.interactionPosition||this.player){return p.z>RANGE_EXIT.z-RANGE_EXIT.reach&&Math.abs(p.x-RANGE_EXIT.x)<1.15;}
  collectWeapon({chooseDrill=false}={}){
    const interaction=this.getInteraction();if(!interaction)return false;
    if(interaction.kind==='range-exit'){this.rangeExit={open:0};this.trainingActive=false;this.clearDrillTargets();this.event('range-exit',{...interaction});return true;}
    if(interaction.kind==='range-terminal')return this.openRangeTerminal(interaction.id);
    if(interaction.kind==='range-armory'){this.rangeArmoryOpen=!this.rangeArmoryOpen;return true;}
    if(chooseDrill&&!this.trainingActive)return this.requestDrillChoice();
    this.trainingActive=!this.trainingActive;this.clearDrillTargets();this.targetDelay=.18;
    this.event('training-control',{...interaction,absoluteAudioY:true,active:this.trainingActive});return true;
  }
  makeTarget(){
    if(this.trainingDrill==='enemies'){
      if(!this.hologramProfiles.length)return null;
      const source={x:this.player.x,y:(this.player.elevation||0)+1.62,z:this.player.z};
      const candidates=this.hologramProfiles.map(profile=>{
        const safe=availableHologramSlots(profile,this.obstacles,this.targets,this.lastHologramSlot).filter(slot=>{
          const point={x:slot.x,y:profile.hover+profile.height*.52,z:slot.z};
          return !this.obstacles.some(o=>{const at=shotIntersection(source,point,o);return at!==null&&at<.995;});
        });
        const near=this.trainingElapsed<20?safe.filter(p=>p.z>=-8&&Math.abs(p.x-source.x)<=5):safe;
        return {profile,slots:near.length?near:safe};
      }).filter(c=>c.slots.length);
      if(!candidates.length)return null;
      const {profile,slots}=candidates[Math.floor(this.random()*candidates.length)%candidates.length];
      const slot=slots[Math.floor(this.random()*slots.length)%slots.length];this.lastHologramSlot=slot;
      const form=profile.form||RANGE_HOLOGRAM_PROFILES.find(p=>p.id===profile.id)?.form;
      if(!form)return null;
      const actor=this.spawnEnemy({trainingHologram:true,form,x:slot.x,z:slot.z});
      actor.bodyHeight=profile.height;actor.trainingFootprint=profile.width*.5;
      // Render materialization first; the actor enters physical simulation only
      // when the projection has reached full height, not while invisible.
      this.enemies=this.enemies.filter(e=>e!==actor);
      const target={id:actor.id,kind:'hologram',hologram:true,profile,actor,born:this.time,readyAt:this.time+.45,life:Infinity,x:slot.x,y:actor.elevation+actor.aimHeight,z:slot.z,radius:Math.max(profile.height,profile.width)*.5,range:0,phase:0,speed:actor.speed,hit:false,expired:false,hp:actor.hp,maxHp:actor.maxHp};
      this.targets.push(target);this.event('training-appear',{id:target.id,kind:'hologram'});return target;
    }
    const stage=this.trainingLevel,kinds=['fixed-near','fixed-far','lateral','depth'];
    const kind=stage.kind==='mixed'?kinds[Math.floor(this.random()*kinds.length)]:stage.kind;
    const far=kind==='fixed-far'||kind==='lateral'||kind==='depth';
    const z=kind==='fixed-near'?7:far?(-20-this.random()*22):-18;
    const radius=kind==='fixed-near'?.62:kind==='fixed-far'?.58:.60;
    const x=(this.random()-.5)*11,y=1.22+(this.random()-.5)*.2;
    // Do not retract a target merely because the shooter needs time to aim.
    // Targets remain until a confirmed impact or a clearly announced drill change.
    const target={id:this.targetSerial++,kind,born:this.time,readyAt:this.time+.45,life:Infinity,
      x,y,z,radius,range:kind==='lateral'?Math.min(2.6,Math.max(.6,8-Math.abs(x))):kind==='depth'?Math.min(5,Math.max(1.3,Math.abs(z)-9)):0,
      phase:0,speed:trainingSpeed(this.trainingElapsed),hit:false,expired:false};
    this.targets.push(target);this.event('training-appear',{id:target.id,kind});return target;
  }
  shoot(origin,direction,charge=1,hand=null){
    if(this.rangeArmoryOpen)return false;
    const before=this.bullets.length;
    const result=super.shoot(origin,direction,charge,hand);
    if(!result||this.weapon.melee)return result;
    this.trainingShots++;
    if(this.trainingDrill==='enemies'){this.trackHologramShot(this.bullets.slice(before));return result;}
    // Pink War fires finite-speed laser projectiles. Predict where moving
    // plates will be at the actual projectile arrival, not at trigger time.
    let best=null;const contacts=[];
    const spawned=this.bullets.slice(before);
    for(const b of spawned)for(const target of this.targets){
      if(target.hit)continue;
      if(b.vz>=-.0001)continue;
      let travel=(target.z-b.z)/b.vz;
      if(travel<=0||travel>b.life)continue;
      for(let i=0;i<4;i++){
        const predicted=targetPosition(target,this.time+travel);
        travel=(predicted.z-b.z)/b.vz;
      }
      if(travel<=0||travel>b.life)continue;
      const start={x:b.x,y:b.y,z:b.z};
      const hit=traceTrainingTarget(start,{x:b.vx,y:b.vy,z:b.vz},target,this.time+travel);
      if(!hit)continue;
      // A hard partition, safety rail or wall takes precedence over a target.
      if(this.obstacles.some(obstacle=>{
        const t=shotIntersection(start,hit.point,obstacle);
        return t!==null&&t<.999;
      }))continue;
      contacts.push({hit,travel,bulletId:b.id});
      if(!best||travel<best.travel)best={hit,travel,bullet:b};
    }
    if(best){
      const {bullet}=best;
      this.pendingHits.push({id:best.hit.target.id,due:this.time+best.travel,
        bulletId:bullet.id,hit:best.hit,weapon:this.weapon.id,power:charge,splash:bullet.splash||0,
        direction:{x:bullet.vx,y:bullet.vy,z:bullet.vz},
        contacts:contacts.filter(c=>c.hit.target.id===best.hit.target.id),
        impulse:(TARGET_IMPULSE[this.weapon.id]||.35)*Math.max(.3,charge)});
    }else{this.trainingCombo=0;this.event('training-miss',{});}
    return result;
  }
  step(dt,input={}){
    if(this.state!=='playing'||this.rangeArmoryOpen)return;
    if(dt>MAX_SIMULATION_STEP){
      const {count,dt:sub}=simulationSlices(dt);
      for(let i=0;i<count;i++)this.step(sub,i?{...input,jumpPressed:false,crouchToggle:false}:input);
      return;
    }
    dt=Math.max(0,Math.min(MAX_SIMULATION_STEP,Number(dt)||0));
    const beforeStage=this.trainingLevel.number;
    this.nextWave=-1;this.toSpawn=0;this.wave=0;
    const arriving=[];
    const nextTime=this.time+Math.max(0,Math.min(.05,dt));
    if(this.rangeExit)this.rangeExit.open=Math.min(1,this.rangeExit.open+dt/RANGE_EXIT.seconds);
    for(let i=this.pendingHits.length-1;i>=0;i--){
      const pending=this.pendingHits[i];
      if(pending.due>nextTime+1e-7)continue;
      this.pendingHits.splice(i,1);
      const target=this.targets.find(t=>t.id===pending.id&&!t.hit);
      if(!target)continue;
      const struck=new Set(pending.contacts.map(c=>c.bulletId));
      this.bullets=this.bullets.filter(b=>!struck.has(b.id));
      arriving.push({pending,target});
    }
    if(this.trainingDrill==='enemies'&&this.trainingActive){
      const allowed=new Set(this.targets.filter(t=>t.hologram&&!t.hit).map(t=>t.actor));
      this.enemies=this.enemies.filter(e=>!e.trainingHologram||allowed.has(e));
      for(const t of this.targets)if(t.hologram&&!t.hit&&nextTime>=t.readyAt&&!this.enemies.includes(t.actor))this.enemies.push(t.actor);
    }
    const start=this.events.length;
    this._holoStepStart=start;super.step(dt,input);this._holoStepStart=null;
    if(this.trainingDrill==='enemies'&&this.trainingActive){
      for(const t of this.targets)if(t.hologram){t.x=t.actor.x;t.z=t.actor.z;t.y=(t.actor.elevation||0)+t.actor.aimHeight;t.hp=Math.max(0,t.actor.hp);}
      this.scoreHologramHits(this.events.slice(start));
    }
    if(this.trainingActive&&(this.trainingDrill!=='enemies'||this.hologramProfiles.length))this.trainingElapsed+=dt;
    for(const {pending,target} of arriving){
      if(!this.targets.includes(target)||target.hit)continue;
      target.hit=true;target.hitAt=pending.due;this.trainingHits++;this.trainingCombo++;
      target.impulse=pending.impulse;
      target.hitOffset={x:(pending.hit.point.x-pending.hit.position.x)/target.radius,y:(pending.hit.point.y-pending.hit.position.y)/target.radius};
      target.impacts=pending.contacts.map(c=>({x:(c.hit.point.x-c.hit.position.x)/target.radius,y:(c.hit.point.y-c.hit.position.y)/target.radius}));
      this.trainingBestCombo=Math.max(this.trainingCombo,this.trainingBestCombo);
      const bonus=Math.min(5,this.trainingCombo)*10;
      this.score+=pending.hit.points+bonus;
      const hit=pending.hit;
      if(pending.grenade)this.event('charge-blast',{...hit.point,radius:GROZA_GRENADE.radius,kind:'launcher'});
      this.event('training-hit',{id:target.id,x:hit.point.x,y:hit.point.y,z:hit.point.z,
        bulletId:pending.bulletId,launcher:pending.grenade,splash:pending.splash,weapon:pending.weapon,power:pending.power,surface:target.hologram?'robot':'metal',hologram:!!target.hologram,normal:{x:0,y:0,z:1},
        targetId:'range:'+target.id,targetForm:target.hologram?'training-hologram':'training-target',direction:pending.direction,
        points:hit.points+bonus,bullseye:hit.bullseye,combo:this.trainingCombo});
    }
    // Safety officer's firing line: nobody can run or jump into the live lanes.
    // Clamp any movement, including sprint and airborne controller movement.
    if(this.player.z<TRAINING_BARRIER.stopZ){
      this.player.z=TRAINING_BARRIER.stopZ;
      this.player.jumpImpulseZ=Math.max(0,this.player.jumpImpulseZ||0);
      if(this.playerVelocity)this.playerVelocity.z=0;
    }
    this.nextWave=-1;this.toSpawn=0;this.wave=0;
    if(this.trainingLevel.number!==beforeStage){
      this.event('training-stage',{stage:this.trainingLevel.number,label:this.trainingLevel.label});
      // A timed drill transition is explicitly announced; old targets
      // are replaced only here, not spontaneously while the player aims.
      if(this.trainingDrill!=='enemies')this.clearDrillTargets({keepHit:true});
      this.targetDelay=.05;
      this.trainingCombo=0;
    }
    for(let i=this.targets.length-1;i>=0;i--){
      const target=this.targets[i];
      // Keep the struck plate in the scene long enough to visibly fold down.
      if(target.hit&&this.time-(target.hitAt??this.time)>1.1)this.targets.splice(i,1);
    }
    if(!this.trainingActive||this.trainingDrill==='enemies'&&!this.hologramProfiles.length)return;
    this.targetDelay-=dt;
    const live=this.targets.filter(t=>!t.hit).length;
    const maxTargets=Math.min(this.trainingElapsed<45?1:this.trainingElapsed<100?2:3,this.trainingDrill==='enemies'?(this.hologramCap||3):3);
    if(this.targetDelay<=0&&live<maxTargets){
      this.makeTarget();
      this.targetDelay=Math.max(.24,1.12/trainingSpeed(this.trainingElapsed));
    }
  }
  snapshot(){
    return {...super.snapshot(),mode:'training',training:{
      hits:this.trainingHits,shots:this.trainingShots,accuracy:this.trainingAccuracy,escapes:this.trainingEscapes,
      combo:this.trainingCombo,bestCombo:this.trainingBestCombo,stage:this.trainingLevel,
      active:this.trainingActive,drill:this.trainingDrill,hologramStatus:this.hologramError?'error':this.hologramProfiles.length?'ready':'loading',elapsed:this.trainingElapsed,control:this.getInteraction(),
      armoryOpen:this.rangeArmoryOpen,clock:rangeSessionTime(this.trainingElapsed),
      speed:trainingSpeed(this.trainingElapsed),hologramKills:this.hologramKills,targets:this.targets.map(t=>({...t,position:targetPosition(t,this.time)}))}};
  }
}
