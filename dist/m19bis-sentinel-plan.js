import { THRESHOLD } from './m19bis-threshold-plan.js';

const {y,z}=THRESHOLD;
export const SENTINEL_HALL=Object.freeze({
 y,z,start:292.20,reveal:302.7,door:345.7,end:354.5,
 console:{x:342.0,z:z+3.45,radius:2.08},landing:{x:351.2,z:z-1.6,radius:2.0}
});
export const HALL_DOOR_MOTION=Object.freeze({height:6.60,travel:7.60,halfZ:4.18});
export const HALL_FLOORS=Object.freeze([
 {id:'seuil-intérieur',x:298.15,z,hx:5.95,hz:4.55},
 {id:'hall-des-sentinelles',x:324.875,z,hx:22.175,hz:15.9},
 {id:'vestibule-du-noyau',x:350.75,z,hx:3.75,hz:4.15},
]);
export const HALL_COVERS=Object.freeze([
 {x:306.3,dz:-5.05,hx:1.04,hz:1.74,high:2.12},{x:309.9,dz:5.36,hx:1.4,hz:1.83,high:2.40},
 {x:317.6,dz:-4.80,hx:1.05,hz:1.68,high:2.29},{x:321.8,dz:6.14,hx:1.40,hz:1.64,high:2.55},
 {x:329.2,dz:-6.38,hx:1.22,hz:1.62,high:2.39},{x:332.4,dz:4.96,hx:1.20,hz:1.74,high:2.18},
 {x:337.6,dz:-8.63,hx:1.17,hz:2.34,high:2.21},
]);
export const HALL_DEFENSES=Object.freeze([
 {id:'turret',name:'BASTION-04',x:324.0,y,z:z-1.20,yaw:-Math.PI/2,halfX:.73,halfZ:.74,height:1.27},
 {id:'camera',name:'VIGIE-12',x:323.4,y,z:z+2.67,yaw:-Math.PI/2,halfX:.45,halfZ:.48,height:1.46},
].map(Object.freeze));
export const HALL_ACTORS=Object.freeze([
 {id:'sentinelle',bossRewardId:'sentinelle-se04-n19',form:'se04',x:335.3,z:z+.94,delay:1.5,hp:470,aimHeight:3.1,radius:1.35,speed:1.05},
 {id:'sentinelle-se03',bossRewardId:'sentinelle-se03-n19',form:'sentinel',x:338.4,z:z+5.4,delay:2.4,hp:470,aimHeight:3.0,radius:1.35,speed:1.0},
 {id:'escorte',form:'synth',x:337.8,z:z-5.06,delay:3.35,hp:118,aimHeight:1.18,radius:.73,speed:1.62},
]);
const c=(id,x,z,hx,hz,y,height)=>({id,x,z,hx,hz,y,height,surface:'metal',kind:'salle des sentinelles'});
export const HALL_STATIC=Object.freeze([
 ...HALL_FLOORS.map(p=>({...c(p.id,p.x,p.z,p.hx,p.hz,y-.52,.52),groundSurface:true,walkableSurface:true})),
 ...[-1,1].flatMap(s=>[
  c('avant-couloir-'+s,298.0,z+s*4.74,5.9,.26,y,8.5),
  c('épaulement-coque-'+s,303.23,z+s*10.38,.54,5.65,y,18.3),
  c('longeron-coque-'+s,324.85,z+s*15.90,22.17,.54,y,20.2),
  c('môle-coque-'+s,345.65,z+s*10.03,.82,5.89,y,20.0),
  c('vestibule-'+s,350.71,z+s*4.15,4.35,.39,y,8.0),
 ]),
 ...HALL_COVERS.map(({x,dz,hx,hz,high},i)=>c('couvert-support-'+i,x,z+dz,hx*.92,hz*.92,y,high-.09)),
 ...HALL_DEFENSES.map((p)=>({...c('socle-'+p.id,p.x,p.z,p.halfX*.69,p.halfZ*.71,y,.25),ballistic:false})),
 c('pupitre-sentinelle',342,z+3.45,.42,.49,y,1.35),
 c('poste-hall',351.2,z-1.6,.38,.42,y,1.38)
]);
export function sentinelWalk(x,zz){
 for(const p of HALL_FLOORS)if(Math.abs(p.x-x)<=p.hx&&Math.abs(p.z-zz)<=p.hz)return {id:p.id,height:y,surface:'metal'};
 return null;
}
export function sentinelNear(player,site){
 return Math.abs(player.elevation-y)<.85&&Math.hypot(player.x-site.x,player.z-site.z)<site.radius;
}
export function createSentinelHall(){
 const door=c('herse-sentinelles',SENTINEL_HALL.door,z,.57,HALL_DOOR_MOTION.halfZ,y,HALL_DOOR_MOTION.height);
 let active=false,done=false,clock=0,progress=0,opening=false;
 const actors=new Map();
 function reset(completed=false){
  active=false;done=completed;opening=completed;progress=completed?1:0;door.y=y+HALL_DOOR_MOTION.travel*progress;
  clock=0;actors.clear();
 }
 function step(dt,game,inRoom){
  if(done)return;
  if(inRoom){
   garnison(game);
   // La garnison donne l'alerte quand on franchit le hall : elle était déjà là, elle se retourne.
   if(!active){active=true;for(const a of HALL_ACTORS){const e=game.enemies.find(u=>u.id===actors.get(a.id));if(e)Object.assign(e,{awareness:'engaged',attackTimer:a.delay,alertedUntil:game.time+6,lastSeenAt:game.time,
    lastKnownX:game.player.x,lastKnownZ:game.player.z,lastKnownHeight:game.player.elevation});}}
  }
  if(active)clock+=dt;
  if(opening&&progress<1){
   progress=Math.min(1,progress+dt/2.95);
   const p=progress*progress*(3-2*progress);
   door.y=y+HALL_DOOR_MOTION.travel*p;
  }
 }
 // Sentinelles en faction dès que la herse du seuil s'ouvre : on les voit patrouiller avant d'entrer, rien n'apparaît sous les yeux.
 function garnison(game){
  if(done)return;
  for(const a of HALL_ACTORS)if(!actors.has(a.id)){
    const id=game.nextId++;
    const e={id,x:a.x,z:a.z,form:a.form,bossRewardId:a.bossRewardId,hp:a.hp,maxHp:a.hp,elevation:y,homeHeight:y,homeX:a.x,homeZ:a.z,
     grounded:true,verticalSpeed:0,elite:a.form==='se04',ranged:true,aimHeight:a.aimHeight,radius:a.radius,
     hitRadius:a.radius+.18,speed:a.speed,phase:a.delay,tier:3,limpUntil:0,stunnedUntil:0,
     awareness:'patrol',attackTimer:2.1,alertedUntil:0,lastSeenAt:-999,lastKnownX:a.x,
     lastKnownZ:a.z,lastKnownHeight:y,patrolAngle:0,patrolTimer:1.4,yaw:Math.PI/2,
     worldBounds:game.traversal?.bounds};
    actors.set(a.id,id);game.enemies.push(e);game.event('spawn',{id,x:e.x,z:e.z,y:y+e.aimHeight});
  }
 }
 function remaining(game){
  return done?0:HALL_ACTORS.filter(a=>!actors.has(a.id)||game.enemies.some(e=>e.id===actors.get(a.id)&&e.hp>0)).length;
 }
 function unlock(game,network){
  if(!active||opening||remaining(game)||network.turret?.active||network.camera?.active)return false;
  opening=true;return true;
 }
 function snapshot(game){
  return {active,done,opening,open:progress===1,progress,height:door.y-y,remaining:remaining(game),clock,
   actors:HALL_ACTORS.map(a=>({id:a.id,released:done||actors.has(a.id),body:game.enemies.find(e=>e.id===actors.get(a.id))}))};
 }
 return {door,reset,step,garnison,unlock,snapshot};
}
