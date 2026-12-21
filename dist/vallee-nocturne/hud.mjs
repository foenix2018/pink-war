import {mountCombatHud} from '../combat-hud.js?v=viseur214-charge-3';
import {MAX_SHIELD} from './survie.mjs';
import {ACCESS,getPath} from './trajet.mjs';

export function valleyObjective(cfg,p,yaw,canClimb){
 const common={label:'CHAPITRE 20 · Vallée nocturne',guided:true};
 if(p.state==='climb'||p.state==='cross')return {...common,detail:'Grimper à l’échelle de service',guidance:{route:'↑',bearing:0}};
 if(p.entered)return {...common,detail:'Entrer dans le Dernier refuge',guided:false};
 const onDeck=p.state==='deck';
 const z=onDeck?143.6:Math.max(149,p.z-14);
 const x=onDeck||z<=152?ACCESS.x:getPath(cfg.points,z)[0];
 const title=onDeck?'Rejoindre le Dernier refuge':p.z<177?'Rejoindre l’échelle de service':'Suivre le chemin de la vallée';
 const distance=Math.round(Math.hypot(p.x-x,p.z-z));
 const bearing=(Math.atan2(x-p.x,p.z-z)+yaw)*180/Math.PI;
 return {...common,detail:title,guidance:{route:canClimb?'↑':'↑ '+distance+' m',bearing}};
}
export function attachValleyHud({characterId,onUse}){
 const hud=mountCombatHud({characterId,onAction:kind=>{if(kind==='interact')onUse();}});
 const root=document.querySelector('.pw-hud');
 root.dataset.valley='true';
 // No ammunition or weapon controls before reaching the refuge.
 const gearHint=root.querySelector('.pw-hud-gear-hint');
 const status={state:'playing',characterId,time:0,shieldCapacity:MAX_SHIELD,player:{hp:100,shield:MAX_SHIELD,x:0,z:0,yaw:0},
  weapon:{},weaponIndex:-1,ammo:[],carriedWeapons:[],ownedWeapons:new Set(),charges:0};
 let prev=MAX_SHIELD;
 const draw=()=>{
   hud.update(status,{combatActions:false});
   if(gearHint)gearHint.textContent='Équipement disponible au Dernier refuge';
 };
 draw();
 return {get isOpen(){return hud.isOpen;},reset(){prev=MAX_SHIELD;status.lastHit=null;hud.reset();},prompt(label,detail){hud.setObjective({label,detail});},
  update(cfg,run,p,time,yaw,canClimb){
    Object.assign(status.player,{hp:run.hp,shield:run.shield,x:p.x,z:p.z,yaw});
    status.state=run.phase==='down'?'lost':run.phase==='arrived'?'won':'playing';
    status.time=time;status.shieldCharging=prev<run.shield&&run.shield<MAX_SHIELD;prev=run.shield;
    const hit=run.events.find(e=>e.kind==='hit');
    if(hit)status.lastHit={x:hit.x,z:hit.z,time};
    hud.setObjective(valleyObjective(cfg,p,yaw,canClimb));
    hud.setContext(canClimb?'Monter à l’échelle':'');
    draw();
  }};
}
