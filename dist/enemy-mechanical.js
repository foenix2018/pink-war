// Fictional heavy robot movement events, one per actual stride.
// The audio module plays recorded CC0 mechanics, not procedural tones.
const heavy=Object.freeze({
 brute:{kind:'massive',stride:1.35,gain:.81,cutoff:2300},bulwark:{kind:'massive',stride:1.42,gain:.88,cutoff:2200},
 sentinel:{kind:'massive',stride:1.32,gain:.84,cutoff:2500},se04:{kind:'massive',stride:1.48,gain:.91,cutoff:2450},
 bastion:{kind:'massive',stride:1.64,gain:.93,cutoff:2150},cerbere:{kind:'massive',stride:1.15,gain:.90,cutoff:2600},
 nyx:{kind:'articulated',stride:1.05,gain:.71,cutoff:3600}
});
export function mechanicalTravelProfile(form){return heavy[form]||null;}
export function mechanicalTravelForm(enemy){
 if(enemy.cerbere||enemy.cerbere01)return 'cerbere';
 if(enemy.m15Nyx)return 'nyx';
 if(enemy.rx)return 'bastion';
 return mechanicalTravelProfile(enemy.form)?enemy.form:null;
}
const tracks=new WeakMap();
export function emitMechanicalTravel(game,e,oldX,oldZ,dt){
 const form=mechanicalTravelForm(e);if(!form||!game?.player)return false;
 const f=heavy[form];
 if(game.state!=='playing'||e.hp<=0||e.arrivalPending||e.grounded===false||e.iemUntil>game.time||e.stunnedUntil>game.time){tracks.delete(e);return false;}
 const d=Math.hypot(e.x-oldX,e.z-oldZ),near=Math.hypot(e.x-game.player.x,(e.elevation||0)-(game.player.elevation||0),e.z-game.player.z);
 if(!Number.isFinite(d)||d>2.8||near>42){tracks.delete(e);return false;}
 if(d<.0005||!(dt>0))return false;
 let q=tracks.get(e);if(!q){q={distance:0,variant:0,last:-Infinity};tracks.set(e,q);}
 q.distance+=d;
 if(q.distance<f.stride||game.time-q.last<.20)return false;
 q.distance%=f.stride;q.last=game.time;
 game.event?.('enemy-mechanical-travel',{id:e.id,form,x:e.x,y:(e.elevation||0)+.38,z:e.z,effort:Math.min(1,d/dt/4),variant:q.variant++%4});
 return true;
}
