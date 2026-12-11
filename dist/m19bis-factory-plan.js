import {DATA_Y,DATA_Z} from './m19bis-data-plan.js';
export const FACTORY_Y=DATA_Y,FACTORY_Z=DATA_Z;
export const FACTORY_START=Object.freeze([131.3,FACTORY_Z]);
export const FACTORY_CONSOLE=Object.freeze({x:170.30,z:FACTORY_Z,radius:2.05});
export const FACTORY_EXIT=Object.freeze({x:196.6,z:FACTORY_Z,radius:2.10});
export const FACTORY_GATE=Object.freeze({x:190.10,z:FACTORY_Z,h:5.35,half:4.15,travel:5.50});
export const FACTORY_FLOORS=Object.freeze([
 {id:'seuil machine',x:137.49,z:FACTORY_Z,hx:2.08,hz:2.76},
 {id:'chaîne d’assemblage',x:169.72,z:FACTORY_Z,hx:30.81,hz:17.1}
]);
export const FACTORY_ROUTE=Object.freeze([FACTORY_START,[136.9,FACTORY_Z],[145.6,FACTORY_Z],[158.8,FACTORY_Z],[170.3,FACTORY_Z],[178.9,FACTORY_Z],[188.1,FACTORY_Z],[196.6,FACTORY_Z]]);
export const SLEEPERS=Object.freeze([
 {id:'sy-05-amont',form:'synth',x:158.45,z:FACTORY_Z-4.9,due:3.7},
 {id:'po-07-aval',form:'stalker',x:173.50,z:FACTORY_Z+4.85,due:5.2},
 {id:'sy-05-aval',form:'synth',x:183.20,z:FACTORY_Z-4.92,due:6.65}
]);
// Racks still charge in order, but ORDRE releases all three together.
const WAVE_ONSET=Math.max(...SLEEPERS.map(s=>s.due));
const solid=(id,x,z,hx,hz,y,height)=>({id,x,z,hx,hz,y,height,kind:'assemblage',surface:'metal'});
export function factoryWalk(x,z){
 for(const p of FACTORY_FLOORS)if(Math.abs(p.x-x)<=p.hx&&Math.abs(p.z-z)<=p.hz)return {id:p.id,height:FACTORY_Y,surface:'metal'};
 return null;
}
export function factoryNear(p,site){
 return Math.hypot(p.x-site.x,p.z-site.z)<site.radius&&Math.abs(p.elevation-FACTORY_Y)<.88;
}
export function factoryCollisionParts(){
 const y=FACTORY_Y,z=FACTORY_Z;
 return [
  ...FACTORY_FLOORS.map(p=>({...solid(p.id,p.x,p.z,p.hx,p.hz,y-.38,.38),groundSurface:true,walkableSurface:true})),
  solid('chaîne-nord',169.72,z-17.02,30.73,.46,y,21.8),
  solid('chaîne-sud',169.72,z+17.02,30.73,.46,y,21.8),
  solid('façade-machine-nord',139.31,z-10.0,.53,7.17,y,21.8),
  solid('façade-machine-sud',139.31,z+10.0,.53,7.17,y,21.8),
  ...[-1,1].map(s=>solid('fond-machine-'+s,200.42,z+s*10.99,.63,6.11,y,21.8)),
  solid('linteau-machine',200.42,z,.63,4.89,y+7.25,14.55),
  ...[-1,1].flatMap(s=>[
   solid('convoyeur-long-'+s,166.4,z+s*8.01,23.1,1.36,y,1.24),
   solid('retour-porte-'+s,FACTORY_GATE.x,z+s*10.67,.43,6.53,y,7.65)
  ]),
  solid('console-assemblage',FACTORY_CONSOLE.x,FACTORY_CONSOLE.z+1.65,.53,.42,y,1.41),
  solid('poste-assemblage',FACTORY_EXIT.x,FACTORY_EXIT.z+1.56,.52,.42,y,1.39)
 ];
}
const smooth=n=>{const t=Math.min(1,Math.max(0,n));return t*t*(3-2*t);};
export function createFactoryEncounter(){
 const door=solid('herse-assemblage',FACTORY_GATE.x,FACTORY_GATE.z,.33,FACTORY_GATE.half,FACTORY_Y,FACTORY_GATE.h);
 let clock=0,awake=false,release=0,finished=false,units=new Map();
 function reset(done=false){awake=finished=done;clock=done?7:0;release=done?2.45:0;units=new Map();sync();}
 function sync(){door.y=FACTORY_Y+smooth(release/2.45)*FACTORY_GATE.travel;}
 function spawn(game,s){
  const ranged=s.form==='synth',id=game.nextId++;
  const e={id,factoryId:s.id,x:s.x+.12,z:s.z+(s.z<FACTORY_Z?.58:-.58),elevation:FACTORY_Y,homeHeight:FACTORY_Y,grounded:true,verticalSpeed:0,homeX:s.x,homeZ:s.z,
   hp:ranged?114:130,maxHp:ranged?114:130,elite:false,ranged,form:s.form,aimHeight:1.15,speed:ranged?1.92:2.12,tier:2,limpUntil:0,stunnedUntil:0,radius:.73,hitRadius:.86,
   attackTimer:1.25,phase:s.due,awareness:'engaged',lastSeenAt:game.time,lastKnownX:game.player.x,lastKnownZ:game.player.z,lastKnownHeight:game.player.elevation,
   patrolAngle:0,patrolTimer:1.2,alertedUntil:game.time+6,worldBounds:game.traversal?.bounds,yaw:s.z<FACTORY_Z?0:Math.PI};
  game.enemies.push(e);units.set(s.id,id);game.event('spawn',{id,x:e.x,y:e.elevation+1.15,z:e.z});
 }
 function remaining(game){return finished?0:SLEEPERS.reduce((a,s)=>a+(!units.has(s.id)||game.enemies.some(e=>e.id===units.get(s.id)&&e.hp>0)?1:0),0);}
 function activateConsole(game){if(finished||release>0||remaining(game)>0)return false;release=.001;sync();return true;}
 function step(dt,game,inRoom){
  if(finished)return;
  if(inRoom&&!awake)awake=true;
  if(awake){clock+=dt;for(const s of SLEEPERS)if(clock>=WAVE_ONSET&&!units.has(s.id))spawn(game,s);}
  if(release>0&&release<2.45){release=Math.min(2.45,release+dt);sync();}
 }
 function snapshot(game){
  return {awake,time:clock,remaining:remaining(game),moving:release>0&&release<2.45,progress:smooth(release/2.45),open:release>=2.45,
   units:SLEEPERS.map(s=>({id:s.id,body:game.enemies.find(e=>e.id===units.get(s.id)),released:finished||units.has(s.id),charge:finished?0:smooth((clock-(s.due-2.0))/1.61)}))};
 }
 return {door,reset,step,snapshot,activateConsole,remaining};
}
