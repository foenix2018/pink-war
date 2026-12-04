import {segmentBox} from './world-collision.js';
import {grappleAttached} from './grapple-logic.js';
// Canon à énergie du bras gauche (tenue 6, Ultimate Carbon). Moteur partagé par toutes les missions, en mètres et secondes,
// sans rendu ni écoute d'entrée. La boule elle-même est un projectile du moteur (game.bullets, arme « arc ») : elle touche
// robots, drones, tourelles et boucliers projetés exactement comme les tirs ordinaires. Ce module ne porte que la charge,
// la cadence, la visée convergente et le fusil baissé pendant le geste.
//  - charge : le bras gauche se tend, le fusil s'abaisse, la boule grossit à la bouche du canon ;
//  - tir : la boule part vers le point visé (réticule), 26 m/s, 36 m ;
//  - dégâts 120 au contact, 60 → 20 dans un rayon de 2,6 m ; paralysie électrique 1,6 s au contact, 0,9 s autour ;
//  - réarmement 4 s depuis le tir ; le fusil remonte 0,4 s après.
export const ARC=Object.freeze({stage:6,charge:.45,recover:.4,cooldown:4,speed:26,range:36,radius:.6,damage:120,splash:2.6,splashDamage:60,stun:1.6,splashStun:.9,noise:16});
export const arcBusy=a=>a?.phase==='charge'||a?.phase==='recover';
// Le fusil est baissé pendant la charge et la remontée. En casque, la main droite reste libre : le fusil n'est pas bloqué.
export const arcLowersRifle=a=>arcBusy(a)&&a.lowered!==false;
export function createArcState(){return {phase:'idle',startedAt:-100,firedAt:-100,readyAt:0,lowered:true,shots:0,lastBullet:null,lastError:'',errorAt:-100};}
export const arcCooldown=game=>Math.max(0,(game?.arc?.readyAt||0)-(game?.time||0));
const finite=p=>!!p&&[p.x,p.y,p.z].every(Number.isFinite);
const normalise=p=>{const n=Math.hypot(p.x,p.y,p.z);return n>1e-6?{x:p.x/n,y:p.y/n,z:p.z/n}:null;};
function event(game,type,data={}){game.event?.(type,data);}
function refuse(game,reason){const a=game.arc;a.lastError=reason;a.errorAt=game.time;event(game,'arc-refused',{reason});return false;}

// Raisons de refus lisibles dans le HUD ; null = disponible.
export function arcUnavailable(game){
 if(!game?.arcEnabled)return 'Canon à énergie : tenue 6';
 if(game.state!=='playing'||game.player.hp<=0)return 'Indisponible';
 if(grappleAttached(game.grapple))return 'Bras gauche au grappin';
 if(arcBusy(game.arc))return 'Tir en cours';
 if(game.time<(game.arc?.readyAt||0))return 'Réarmement';
 return null;
}

// aim : {origin, eye, forward, xr} écrit chaque image par l'effet du bras (bouche du canon, œil de visée, direction).
export function triggerArc(game,aim=game.arcAim){
 if(!game.arc)game.arc=createArcState();
 const reason=arcUnavailable(game);if(reason)return reason==='Tir en cours'?false:refuse(game,reason);
 const a=game.arc,p=game.player;
 Object.assign(a,{phase:'charge',startedAt:game.time,lowered:!aim?.xr,lastError:''});
 // Le projecteur du bouclier est sur le même avant-bras : il se replie, comme pour le grappin.
 if(p.shieldDeployed){p.shieldDeployed=false;event(game,'projected-shield-toggle',{active:false});}
 p.arcActive=true;event(game,'arc-charge',{until:game.time+ARC.charge,xr:!!aim?.xr});return true;
}
export function cancelArc(game,reason='cancel'){
 const a=game.arc;if(!a||a.phase==='idle')return false;
 const charging=a.phase==='charge';a.phase='idle';game.player.arcActive=false;
 if(charging){a.readyAt=game.time+.5;event(game,'arc-cancel',{reason});}return true;
}

// Point visé : premier mur, sol ou robot sur la ligne de visée ; la boule converge vers le réticule.
// `out` évite une allocation quand l'effet l'appelle à chaque image.
const END={x:0,y:0,z:0};
export function arcAimPoint(game,eye,forward,range=ARC.range,out={}){
 const end=END;end.x=eye.x+forward.x*range;end.y=eye.y+forward.y*range;end.z=eye.z+forward.z*range;let t=1;
 for(const box of game.obstacles||[]){if(box.noCollision||box.trigger)continue;const h=segmentBox(eye,end,box);if(h!==null&&h<t)t=h;}
 const ground=game.traversal?.traceGround?.(eye,end);if(ground!=null&&ground<t)t=ground;
 const dx=end.x-eye.x,dy=end.y-eye.y,dz=end.z-eye.z,aa=dx*dx+dy*dy+dz*dz;
 for(const e of game.enemies||[]){
  if(e.arrivalPending||e.hp<=0)continue;const cx=eye.x-e.x,cy=eye.y-((e.elevation||0)+(e.aimHeight||1.15)),cz=eye.z-e.z;
  const b=2*(dx*cx+dy*cy+dz*cz),c=cx*cx+cy*cy+cz*cz-ARC.radius*ARC.radius,disc=b*b-4*aa*c;if(disc<0)continue;
  const h=(-b-Math.sqrt(disc))/(2*aa);if(h>=0&&h<t)t=h;
 }
 out.x=eye.x+dx*t;out.y=eye.y+dy*t;out.z=eye.z+dz*t;out.distance=t*range;return out;
}

export function fireArc(game,aim=game.arcAim){
 const a=game.arc,p=game.player,yaw=p.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw),height=(p.elevation||0)+(p.crouched?1:1.38);
 const ahead={x:-s,y:0,z:-c},forward=finite(aim?.forward)&&normalise(aim.forward)||ahead;
 // Repli sans effet visuel (tests, serveur) : avant-bras gauche tendu devant l'épaule.
 const origin=finite(aim?.origin)?{...aim.origin}:{x:p.x-c*.3-s*.55,y:height,z:p.z+s*.3-c*.55};
 const eye=finite(aim?.eye)?aim.eye:{x:p.x,y:(p.elevation||0)+(p.crouched?.95:1.55),z:p.z};
 let direction=forward;
 if(!aim?.xr){const target=arcAimPoint(game,eye,forward),to={x:target.x-origin.x,y:target.y-origin.y,z:target.z-origin.z};
  // Trop près (mur collé) : on garde la ligne de visée plutôt qu'un angle absurde.
  if(Math.hypot(to.x,to.y,to.z)>1.2)direction=normalise(to)||forward;}
 const shot=game.spawnArcBall(origin,direction);
 a.phase='recover';a.firedAt=game.time;a.readyAt=game.time+ARC.cooldown*(game.nanoStats?.arcCooldown||1);a.shots++;a.lastBullet=shot?.id??null;
 event(game,'arc-shot',{bulletId:shot?.id??null,origin:shot?.origin||origin,direction,xr:!a.lowered});
 return shot;
}

// Appelé une fois par pas de simulation, après le temps du pas.
export function updateArc(game,dt){
 const a=game.arc;if(!a)return;
 if(a.phase==='idle'){game.player.arcActive=false;return;}
 if(game.player.hp<=0||game.state!=='playing'||!game.arcEnabled){cancelArc(game,'interrupted');return;}
 if(a.phase==='charge'&&grappleAttached(game.grapple)){cancelArc(game,'grapple');return;}
 if(a.phase==='charge'&&game.time>=a.startedAt+ARC.charge)fireArc(game);
 else if(a.phase==='recover'&&game.time>=a.firedAt+ARC.recover){a.phase='idle';game.player.arcActive=false;}
}
// Progression de la charge (0..1) pour la boule à la bouche et la pose du bras.
export function arcCharge(game){const a=game?.arc;return a?.phase==='charge'?Math.min(1,Math.max(0,(game.time-a.startedAt)/ARC.charge)):0;}
