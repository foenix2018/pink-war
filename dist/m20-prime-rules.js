import {awardBossNano} from './nano-forge.js';
import {primeInside,PRIME_BOUNDS,PRIME_SHIFT} from './m20-prime-arena.js?v=prime-souterrain-1';
import {rampCollision,slabCollision,railCollision} from './world-collision.js';
// Final chapter only. The physical avatar is distinct from the fixed narrative core.
export const PRIME_NAME='CONVERGENCE PRIME';
export const PRIME_VISUAL_ID='convergence-prime';
export const PRIME_STAGE='truth';
export const PRIME_POSITION=Object.freeze({x:145,y:15.22+PRIME_SHIFT,z:-74.8});
const node=(id,x,y,z,r,hp)=>Object.freeze({id,x:x+40,y:y+PRIME_SHIFT,z:z-28,r,hp});
export const PRIME_FEEDS=Object.freeze([
 node('feed-west',101.1,13.43,-42.25,.44,8000),
 node('feed-east',109.9,13.43,-46.05,.44,8000),
 node('feed-south',108.35,13.43,-53.27,.44,9000),
]);
export const PRIME_RINGS=Object.freeze([
 node('ring-low',102.25,14.58,-46.8,.51,10000),
 node('ring-mid',108.25,16.12,-46.8,.51,10000),
 node('ring-top',105,17.90,-43.1,.51,10000),
]);
export const PRIME_RESERVES=Object.freeze({2:Object.freeze({form:'probe',x:141.33,z:-76.44,y:12+PRIME_SHIFT}),3:Object.freeze({form:'probe',x:150.60,z:-79.97,y:12+PRIME_SHIFT})});
export const PRIME_CORE=node('prime-core',105,15.22,-46.8,1.1,45000);
// Temporary service gantries belong to the encounter, not the farewell set.
// Coordinates share the render source. Ground-level fire is always viable.
export const PRIME_GANTRIES=Object.freeze([
 {id:'prime-gantry-west',a:[94.25,12,-44.5],b:[94.25,15.25,-52.1],end:-54.2},
 {id:'prime-gantry-east',a:[116.31,12,-49.1],b:[116.31,14.4,-43.1],end:-41.8},
].map(g=>Object.freeze({...g,a:Object.freeze([g.a[0]+40,g.a[1]+PRIME_SHIFT,g.a[2]-28]),b:Object.freeze([g.b[0]+40,g.b[1]+PRIME_SHIFT,g.b[2]-28]),end:g.end-28})));
export function primeColliders(){
 return PRIME_GANTRIES.flatMap(g=>{
  const span=Math.abs(g.end-g.b[2]),x=g.a[0],z=g.b[2],y=g.b[1],half=1.04;
  const [a,b]=[g.a,g.b],ram=rampCollision(a,b,half,.18);
  return [
   {...ram,id:g.id+'-ramp',groundSurface:true},
   slabCollision(x,(z+g.end)*.5,y,half,span*.5,.18,{id:g.id+'-deck',groundSurface:true,surface:'metal'}),
   ...[-1,1].flatMap(sign=>{
    const side=sign*(half+.08);
    return [
     {...railCollision([x+side,a[1],a[2]],[x+side,y,z],.92),id:g.id+'-rail-ramp-'+sign},
     {...railCollision([x+side,y,z],[x+side,y,g.end],.92),id:g.id+'-rail-deck-'+sign}
    ];
   })
  ];
 });
}
const PARTS=[...PRIME_FEEDS,...PRIME_RINGS,PRIME_CORE];
export const PRIME_MAX_HP=PARTS.reduce((n,p)=>n+p.hp,0);
export const PRIME_PHASE_LABELS=Object.freeze({1:'Détruire les trois alimentations exposées',2:'Rompre les trois anneaux à différentes hauteurs',3:'Viser le cœur physique exposé',4:'Enveloppe détruite · ORDRE reste en ligne'});
const PULSE_SPEED=8.5,PULSE_RANGE=14.5;
const phaseFor=(hp)=>PRIME_FEEDS.some(p=>hp[p.id]>0)?1:PRIME_RINGS.some(p=>hp[p.id]>0)?2:hp[PRIME_CORE.id]>0?3:4;
export function primePartPhase(id){return PRIME_FEEDS.some(p=>p.id===id)?1:PRIME_RINGS.some(p=>p.id===id)?2:id===PRIME_CORE.id?3:0;}
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export function primeSphereHit(a,b,p){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,mx=a.x-p.x,my=a.y-p.y,mz=a.z-p.z;
 const norm=dx*dx+dy*dy+dz*dz;
 if(norm<1e-12)return null;
 const c=mx*mx+my*my+mz*mz-p.r*p.r;
 if(c<=0)return 0;
 const d=mx*dx+my*dy+mz*dz,disc=d*d-norm*c;
 if(disc<0||d>0)return null;
 const t=(-d-Math.sqrt(disc))/norm;
 return t>=0&&t<=1?t:null;
}
export function createPrimeEncounter({game,onCheckpoint=()=>{},onNotice=()=>{},onCue=()=>{}}){
 let hp={},active=false,started=false,beat=0,nextAttack=0,attack=null;
 const phase=()=>phaseFor(hp);
 const targetList=()=>phase()===1?PRIME_FEEDS:phase()===2?PRIME_RINGS:phase()===3?[PRIME_CORE]:[];
 function snapshot(){
  if(!active)return null;
  const p=phase();
  return {name:PRIME_NAME,phase:p,hp:PARTS.reduce((n,t)=>n+(hp[t.id]||0),0),maxHp:PRIME_MAX_HP,
    hint:PRIME_PHASE_LABELS[p],shield:1,parts:{...hp},attack:attack?{...attack}:null};
 }
 function reset(saved){
  hp=Object.fromEntries(PARTS.map(p=>[p.id,typeof saved?.parts?.[p.id]==='number'&&saved.parts[p.id]===0?0:p.hp]));
  active=false;started=saved?.started===true;beat=0;nextAttack=0;attack=null;
 }
 function save(){return started?{started:true,parts:Object.fromEntries(PARTS.map(p=>[p.id,hp[p.id]===0?0:p.hp]))}:null;}
 function enter(){
  if(active)return;
  active=started=true;attack=null;nextAttack=game.time+2.6;
  onNotice(phase()===4?PRIME_PHASE_LABELS[4]:PRIME_NAME+' · '+PRIME_PHASE_LABELS[phase()]);
  onCheckpoint();onCue('encounter');
 }
 function leave(){active=false;attack=null;}
 function findHit(a,b,max=1,bullet={}){
  if(!active||phase()===4||bullet.hostile||bullet.companion||bullet.partner)return null;
  let best=null,near=max;
  for(const p of targetList())if(hp[p.id]>0){
   const t=primeSphereHit(a,b,p);
   if(t!==null&&t<near){best={id:p.id,t,prime:true,zone:'weakpoint',visualTargetId:PRIME_VISUAL_ID};near=t;}
  }
  // Shootable couplers protrude from the armor; the armored body is not an invisible pass-through.
  if(phase()<3){
   const t=primeSphereHit(a,b,{...PRIME_POSITION,r:1.55});
   if(t!==null&&t<near)best={id:'prime-shield',t,prime:true};
  }
  return best;
 }
 function impact(target,{bullet={},at=PRIME_POSITION}={}){
  if(!active||!target?.prime||bullet.hostile||bullet.companion||bullet.partner||!Number.isFinite(bullet.damage)||bullet.damage<=0)return false;
  const previous=phase(),id=target.id;
  if(id==='prime-shield'){
   game.event?.('hit',{id,zone:'shield',damage:0,shielded:true,playerSource:true});
   return false;
  }
  if(primePartPhase(id)!==previous||!(hp[id]>0))return false;
  // Weak-point multiplier applies to all engine projectiles, not just expensive weapons.
  const damage=Math.min(hp[id],bullet.damage*(id==='prime-core'?2.9:3.35));
  hp[id]=Math.max(0,hp[id]-damage);
  game.event?.('hit',{id,zone:'weakpoint',damage,playerSource:true});
  if(hp[id]===0){
   game.event?.('charge-blast',{...at,radius:id==='prime-core'?2.7:1.0,kind:'prime'});
   const now=phase();
   if(now===4&&previous===3)awardBossNano(game,'convergence-prime',PRIME_CORE);
   onCheckpoint();
   if(now!==previous){
    attack=null;nextAttack=game.time+3;
    onNotice(PRIME_PHASE_LABELS[now]);onCue(now===4?'defeated':'phase');
   }
  }
  return true;
 }
 function present(p){return primeInside(p);}
 function update(){
  if(!active||phase()===4)return;
  const now=game.time,p=game.player;
  if(!present(p)){attack=null;nextAttack=now+1.9;return;}
  if(attack){
   if(attack.type==='pulse'){
    const r=(now-attack.fireAt)*PULSE_SPEED,dist=Math.hypot(p.x-PRIME_POSITION.x,p.z-PRIME_POSITION.z);
    if(!attack.checked&&r>=0&&r>=dist){
     attack.checked=true;
     const a={x:PRIME_POSITION.x,y:12.34+PRIME_SHIFT,z:PRIME_POSITION.z},b={x:p.x,y:12.50+PRIME_SHIFT,z:p.z};
     if(dist<=PULSE_RANGE&&p.elevation<12.73+PRIME_SHIFT&&!game.blockedByShot?.(a,b))game.damage?.(18,PRIME_POSITION);
    }
    if(r>=PULSE_RANGE)attack=null;
   }else if(now>=attack.fireAt){
    const dist=Math.hypot(p.x-attack.x,p.z-attack.z);
    const a={...PRIME_POSITION},b={x:attack.x,z:attack.z,y:p.elevation+1.05};
    if(dist<(attack.type==='charge'?1.9:1.45)&&!game.blockedByShot?.(a,b))game.damage?.(attack.type==='charge'?26:21,PRIME_POSITION);
    attack=null;
   }
   return;
  }
  if(now<nextAttack)return;
  const type=phase()===1?'ray':phase()===2?'pulse':['pulse','charge','decoy-ray'][beat++%3];
  const lead=type==='charge'?1.55:type==='decoy-ray'?1.44:type==='pulse'?1.32:1.25;
  attack={type,start:now,fireAt:now+lead,x:clamp(p.x,PRIME_BOUNDS.x0,PRIME_BOUNDS.x1),z:clamp(p.z,PRIME_BOUNDS.z0,PRIME_BOUNDS.z1),y:p.elevation,checked:false};
  nextAttack=now+(phase()===3?5.7:6.7);
  onCue(type);
 }
 reset(null);
 return {reset,save,enter,leave,findHit,impact,update,snapshot,get active(){return active;},get phase(){return phase();},get started(){return started;},get defeated(){return phase()===4;}};
}
