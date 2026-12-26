import {emitMechanicalTravel} from './enemy-mechanical.js';
// NYX-9 is local to the dedicated annex. Campaign stage IDs stay stable.
import {moveInArena,segmentSphere} from './game-logic.js';
import {NYX_LAB,inNyxLab} from './m15-nyx-lab-spec.js';
export const NYX_NAME='NYX-9';
export const NYX_HP=40000;
export const NYX_STAGE='wave-b';
export const NYX_ARENA=Object.freeze({...NYX_LAB,minX:58,maxX:88,minZ:-33,maxZ:3});
export const NYX_GENERATORS=Object.freeze([
 {id:'nyx-feed-west',x:59.3,y:14,z:-16,label:'Isoler le générateur OUEST',radius:2.55},
 {id:'nyx-feed-east',x:86.8,y:14,z:-25,label:'Isoler le générateur EST',radius:2.55},
 {id:'nyx-feed-north',x:73,y:14,z:-31.5,label:'Isoler le générateur NORD',radius:2.55},
]);
export const nyxGeneratorCollisions=()=>NYX_GENERATORS.map(g=>({id:g.id,x:g.x,z:g.z,y:g.y,hx:.64,hz:.49,height:1.55,kind:'nyx-generator',navPad:.14}));
const clearNotice={
  1:'NYX-9 · LA TRAQUE: les échos scintillent. Suis l’ombre et le bruit du vrai châssis.',
  2:'NYX-9 · LE CAMOUFLAGE: isole les trois générateurs physiques qui alimentent son champ.',
  3:'NYX-9 · NOYAU EXPOSÉ: esquive sa fente, puis vise le noyau neural éclairé.',
};
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
export function nyxPhase(hp){return hp>NYX_HP*.75?1:hp>NYX_HP*.40?2:3;}
export function restoreNyxCheckpoint(data){
 if(!data||typeof data!=='object'||!Number.isFinite(data.hp)||data.hp<=0||data.hp>NYX_HP||!Array.isArray(data.isolated))return null;
 const isolated=[...new Set(data.isolated)].filter(id=>NYX_GENERATORS.some(g=>g.id===id));
 // A checkpoint never loads an exposed core with generators still connected.
 return {hp:isolated.length<3?Math.max(data.hp,NYX_HP*.40+1):data.hp,isolated};
}
function worldPoint(e,x,y,z){
 const c=Math.cos(e.yaw||0),s=Math.sin(e.yaw||0);
 return{x:e.x+x*c+z*s,y:e.elevation+y,z:e.z+z*c-x*s};
}
const volumes=[
 ['head',0,2.25,-.06,.22,1.35],['torso',0,1.58,0,.40,1],
 ['limb',-.47,1.52,-.04,.23,.7],['limb',.47,1.52,-.04,.23,.7],
 ['limb',-.29,.68,.01,.23,.7],['limb',.29,.68,.01,.23,.7]
];
export function traceNyxHit(start,end,entity,coreOpen=false){
 let best=null,core=null;
 if(coreOpen){
  const t=segmentSphere(start,end,worldPoint(entity,0,1.71,-.305),.23);
  if(t!==null)core={t,zone:'nyx-core',multiplier:1};
 }
 for(const [zone,x,y,z,r,multiplier] of volumes){
  const t=segmentSphere(start,end,worldPoint(entity,x,y,z),r);
  if(t!==null&&(!best||t<best.t))best={t,zone,multiplier};
 }
 // A shutter opens ahead of the chest. It must not be selectable through NYX's back.
 return core&&(!best||core.t<=best.t+.012)?core:best;
}
export function nyxDamage({amount,zone,phase,hp,coreOpen,feedsLive}){
 if(!Number.isFinite(amount)||amount<=0)return 0;
 if(phase===1)return Math.min(amount*1.52,Math.max(0,hp-NYX_HP*.75));
 if(phase===2)return Math.min(amount*(feedsLive?.30:1.56),Math.max(0,hp-NYX_HP*.40-(feedsLive?1:0)));
 if(!coreOpen||zone!=='nyx-core')return 0;
 return amount*2.9;
}
const onDeck=inNyxLab;
const planar=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const from=e=>({x:e.x,y:e.elevation+1.48,z:e.z});
const eye=p=>({x:p.x,y:p.elevation+1.4,z:p.z});
const rotate=(e,dx,dz)=>{if(Math.hypot(dx,dz)>.01)e.yaw=Math.atan2(-dx,-dz);};
export function createNyxEncounter(game,{notice=()=>{},cue=()=>{},checkpoint=()=>{},hero='ghju'}={}){
 let e=null,phase=0,isolation=new Set(),action='track',actionAt=0,nextStrike=0,aim=null,coreUntil=0,markedAt=0,lastHitNotice=-Infinity,defeated=false,engaged=false;
 const point=(x,z)=>({x,z,elevation:game.surfaceHeight(x,z,game.time,14.4)});
 const companion=hero==='lylu'?'CAR-14':'GAB-1';
 const say=(text)=>notice(companion+' · '+text);
 const clear=()=>{e=null;phase=0;isolation=new Set();action='track';actionAt=coreUntil=nextStrike=markedAt=0;lastHitNotice=-Infinity;aim=null;defeated=engaged=false;};
 const saved=()=>e&&!defeated?{hp:e.hp,isolated:[...isolation]}:null;
 function spawn(resume=null){
  if(e)return e;
  const p=restoreNyxCheckpoint(resume);
  isolation=new Set(p?.isolated||[]);
  const start=point(NYX_ARENA.x,NYX_ARENA.z-6);
  e={id:game.nextId++,x:start.x,z:start.z,elevation:start.elevation,homeHeight:start.elevation,aimHeight:1.63,
    grounded:true,yaw:Math.PI,hp:p?.hp||NYX_HP,maxHp:NYX_HP,form:'spectre',elite:false,ranged:false,boss:NYX_NAME,m15Nyx:true,
    m15Group:'nyx',awareness:'engaged',radius:.63,hitRadius:.7,phase:0,worldBounds:game.traversal?.bounds,
    // Existing campaign effects still receive ordinary hit, kill, and damage events.
    stepCustom:()=>{},traceCustomHit:(a,b)=>traceNyxHit(a,b,e,game.time<coreUntil),
    resolveBossDamage:({amount,zone})=>{
     if(!engaged)return 0;
     const current=nyxPhase(e.hp),live=isolation.size<NYX_GENERATORS.length;
     const damage=nyxDamage({amount,zone,phase:current,hp:e.hp,coreOpen:game.time<coreUntil,feedsLive:live});
     if(!damage&&current>=2&&game.time-lastHitNotice>3){
      lastHitNotice=game.time;
      say(current===2&&live?'Le champ tient encore. Isole les générateurs.':'Attends l’ouverture du noyau après sa fente.');
     }
     return damage;
    }};
  game.enemies.push(e);phase=nyxPhase(e.hp);nextStrike=game.time+2.6;
  const entering=!engaged&&onDeck(game.player);engaged=onDeck(game.player);
  if(entering){notice(clearNotice[phase]);cue('arrival',e);}if(engaged){notice(clearNotice[phase]);cue('arrival',e);}
  checkpoint();
  return e;
 }
 function obstruction(x,z){
  const p=point(x,z);
  return Math.abs(p.elevation-NYX_ARENA.y)>1||game.obstacles?.some(b=>!b.walkableSurface&&Math.abs(x-b.x)<b.hx+.46&&Math.abs(z-b.z)<b.hz+.46&&b.y+b.height>p.elevation+.45&&b.y<p.elevation+2.2);
 }
 function moveToward(x,z,speed,dt){
  const dx=x-e.x,dz=z-e.z,l=Math.hypot(dx,dz);if(l<.05)return;
  const k=Math.min(1,speed*dt/l),oldX=e.x,oldZ=e.z;
  moveInArena(e,dx*k,dz*k,e.radius,game.obstacles||[]);
  e.x=clamp(e.x,NYX_ARENA.minX,NYX_ARENA.maxX);e.z=clamp(e.z,NYX_ARENA.minZ,NYX_ARENA.maxZ);
  const height=game.surfaceHeight(e.x,e.z,game.time,14.55);
  if(Math.abs(height-NYX_ARENA.y)>1.1){e.x=oldX;e.z=oldZ;}else e.elevation=height;
  e.motionX=e.x-oldX;e.motionZ=e.z-oldZ;
  emitMechanicalTravel(game,e,oldX,oldZ,dt);
 }
 function state(){
  if(!e||defeated)return null;
  const clones=[];
  if(engaged&&phase===1)for(let i=0;i<3;i++){
   const orbit=game.time*.53+i*Math.PI*2/3+.7;
   for(let j=0;j<10;j++){
    const a=orbit+j*.49,r=5.7+i*.36-(j>5?1.9:0);
    const x=clamp(e.x+Math.cos(a)*r,NYX_ARENA.minX+1,NYX_ARENA.maxX-1),z=clamp(e.z+Math.sin(a)*r,NYX_ARENA.minZ+1,NYX_ARENA.maxZ-1);
    if(planar({x,z},e)<1.9||clones.some(c=>planar(c,{x,z})<1.6)||obstruction(x,z))continue;
    clones.push({index:i,...point(x,z),yaw:Math.atan2(-(game.player.x-x),-(game.player.z-z))});break;
   }
  }
  return {id:e.id,name:NYX_NAME,hp:e.hp,maxHp:NYX_HP,phase,engaged,isolated:[...isolation],clones,
   coreOpen:game.time<coreUntil,action,aim:aim&&{...aim},x:e.x,z:e.z,y:e.elevation,yaw:e.yaw,warn:action==='charge'?clamp((game.time-actionAt)/(phase===3?1.12:.9),0,1):0};
 }
 function near(player){
  if(!e||defeated||!engaged||phase!==2)return null;
  return NYX_GENERATORS.find(p=>!isolation.has(p.id)&&Math.abs(player.elevation-p.y)<1.25&&planar(player,p)<p.radius)||null;
 }
 function isolate(id){
  const it=near(game.player);if(!it||it.id!==id)return false;
  isolation.add(id);cue('isolate',it);
  say(isolation.size===3?'Champ rompu. NYX ne peut plus se recharger.':`Alimentation coupée · ${isolation.size}/3.`);
  checkpoint();
  return true;
 }
 function tick(dt=0){
  if(!e||defeated)return;
  if(e.hp<=0){defeated=true;notice('NYX-9 NEUTRALISÉE · SAS DÉVERROUILLÉ · REJOINS L’HÉLIPORT');cue('shutdown',e);return;}
  if(game.state!=='playing'||!game.enemies.includes(e))return;
  const entering=!engaged&&onDeck(game.player);engaged=onDeck(game.player);
  if(entering){notice(clearNotice[phase]);cue('arrival',e);}
  if(!engaged){action='track';aim=null;coreUntil=0;nextStrike=game.time+1.7;return;}
  const t=game.time,p=game.player,next=nyxPhase(e.hp),dist=planar(e,p);
  if(next!==phase){
   phase=next;action='track';aim=null;nextStrike=t+1.9;coreUntil=0;
   notice(clearNotice[phase]);cue('phase',e);checkpoint();
  }
  if(t>markedAt){markedAt=t+(phase===1?2.45:3.7);cue('motor',e);}
  if(e.iemUntil>t&&action==='track'){nextStrike=t+.65;return;}
  if(action==='exposed'){
   if(t<coreUntil)return;
   action='track';nextStrike=t+1.1;return;
  }
  if(action==='track'){
   const a=(p.x-e.x),b=(p.z-e.z),len=Math.hypot(a,b)||1;
   rotate(e,a,b);
   if(t>=nextStrike&&dist<14&&!game.blockedByShot?.(from(e),eye(p))){
    const reach=phase===3?11.8:8.7;
    aim={x:e.x+a*Math.min(1,reach/len),z:e.z+b*Math.min(1,reach/len),x0:e.x,z0:e.z};
    action='charge';actionAt=t;cue('charge',e);return;
   }
   const side=Math.sin(t*.79)*1.8;
   if(dist>3.1)moveToward(p.x-b/len*side,p.z+a/len*side,phase===2?5.5:phase===3?4.7:4.15,dt);
   return;
  }
  const wind=phase===3?1.12:.90;
  if(action==='charge'&&t>=actionAt+wind){action='lunge';actionAt=t;cue('lunge',e);}
  if(action!=='lunge')return;
  const old=from(e);
  moveToward(aim.x,aim.z,phase===3?15.6:13.6,dt);
  const hit=segmentSphere(old,from(e),{x:p.x,y:p.elevation+.92,z:p.z},phase===3?1.13:.94);
  if((hit!==null||planar(e,p)<.96&&Math.abs(p.elevation-e.elevation)<.74)
      &&!aim.hit&&p.elevation-e.elevation<.85&&!game.blockedByShot?.(from(e),eye(p))){
   aim.hit=true;game.damage(phase===3?31:phase===2?25:21,e);
  }
  if(planar(e,aim)>.62&&t-actionAt<.87)return;
  if(phase===3){action='exposed';coreUntil=t+5.0;rotate(e,p.x-e.x,p.z-e.z);cue('core',e);}
  else{action='track';nextStrike=t+(phase===2?1.52:2.15);}
  aim=null;
 }
 return {get enemy(){return e;},get defeated(){return defeated;},get engaged(){return engaged;},clear,saved,spawn,state,near,isolate,tick};
}
