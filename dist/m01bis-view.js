import {normalizeView,readPreferredView,savePreferredView} from './view-options.js';

export function resolveM01View(search){
 const explicit=new URLSearchParams(search).get('view');
 return explicit==='third'||explicit==='fps'?explicit:readPreferredView();
}

// Sweep the same doors, walls and props as the feet, starting at the hero,
// without forcing a minimum pullback that would put the eye beyond a wall.
export function m01Shoulder(player,height,canOccupy,adjustEnd=null,shoulderBlend=1){
 const {x,z,yaw,pitch}=player,arm=3.45;
 const horiz=arm*Math.cos(pitch),shoulderOffset=.57*shoulderBlend;
 const end={x:x+horiz*Math.sin(yaw)+shoulderOffset*Math.cos(yaw),z:z+horiz*Math.cos(yaw)-shoulderOffset*Math.sin(yaw)};
 adjustEnd?.(end);const dx=end.x-x,dz=end.z-z;
 const count=Math.ceil(Math.hypot(dx,dz)/.105);
 let t=1;
 for(let i=1;i<=count;i++){const f=i/count;if(!canOccupy(x+dx*f,z+dz*f,.14)){t=(i-1)/count;break;}}
 return {x:x+dx*t,y:height+1.50+Math.max(-1.06,Math.min(.6,-Math.sin(pitch)*arm*t)),z:z+dz*t,showHero:t>.24};
}
export function keepM01View(next){const v=normalizeView(next);savePreferredView(v);return v;}
