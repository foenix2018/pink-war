import {attachM01Cerbere} from './m01bis-cerbere.js?v=creuset-calibre-2';

export const CREUSET_CERBERE_STAGE=6;
export const CREUSET_CERBERE_WAVE=0;
export const CREUSET_CERBERE_SCALE_FACTOR=7.2;
export const isCreusetCerbereWave=(stage,wave)=>stage===CREUSET_CERBERE_STAGE&&wave===CREUSET_CERBERE_WAVE;
const S=CREUSET_CERBERE_SCALE_FACTOR,YAW=1.38;
const hull=[0,.30,2.07,2.76]; // midpoint local x,z / half-extents (canonical meters)
const lower=[[-1.48,-1.34,.42,1.05],[1.48,-1.34,.42,1.05],[-1.38,2.05,.48,.96],[1.49,1.92,.56,.98],[.09,1.66,.35,.76]];
// AABB vs a rotated rectangle. Low covers can stand under the elevated trunk,
// but not inside a foot's swept envelope. Upper legs/body use the full hull.
function overlaps(x,z,c,s,rect,b){
 const [lx,lz,hx,hz]=rect,dx=b.x-(x-S*(c*lx+s*lz)),dz=b.z-(z+S*(s*lx-c*lz)),w=hx*S,h=hz*S;
 const C=Math.abs(c),A=Math.abs(s);
 return Math.abs(dx)<b.hx+C*w+A*h&&Math.abs(dz)<b.hz+A*w+C*h&&
 Math.abs(c*dx-s*dz)<w+C*b.hx+A*b.hz&&Math.abs(s*dx+c*dz)<h+A*b.hx+C*b.hz;
}
export function creusetCerbereArena(world){
 const near=world.gateBoxes[5].z,far=world.gateBoxes[6].z,registered=!!world.bossSpawn;
 const ref=world.bossSpawn??{x:0,z:(near+far)/2},spawn={...ref,x:ref.x+(registered?4.6:0),z:ref.z-(registered?1.20:0),yaw:YAW};
 const cx=ref.x-57*350/1505,cz=ref.z+5*350/1505,rx=202*350/1505-.80,rz=186*350/1505-.80;
 const contains=(x,z)=>world.stageContains?.(6,x,z)??(z>near+.55&&z<far-.55);
 const obstacles=world.solids.filter(b=>b.z+b.hz>=near&&b.z-b.hz<=far);
 function inside(x,z,yaw=YAW){
  if(!contains(x,z))return false;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(const a of [-1,1])for(const b of [-1,1]){
   const lx=a*hull[2]*S,lz=(hull[1]+b*hull[3])*S,X=x-c*lx-s*lz,Z=z+s*lx-c*lz;
   if(registered&&((X-cx)/rx)**2+((Z-cz)/rz)**2>1||!contains(X,Z)||!world.canWalk(X,Z))return false;
  }
  const floor=world.height(x,z);
  for(const ob of obstacles){
   const bottom=ob.y??ob.baseY??0,top=bottom+(ob.height??0);
   if(top<floor+.06||bottom>floor+4*S||!overlaps(x,z,c,s,hull,ob))continue;
   if(top>floor+.34*S||lower.some(box=>overlaps(x,z,c,s,box,ob)))return false;
  }
  return true;
 }
 return {spawn,scale:S,inside,contains:p=>contains(p.x,p.z)&&world.canWalk(p.x,p.z),
  ground:world.height,lanes:world.bossLanes??[spawn.x,spawn.x+7.4,spawn.x-7.4,spawn.x+13.8,spawn.x-13.8]};
}
export function spawnCreusetCerbere(game,world){
 const arena=creusetCerbereArena(world),p=game.player;
 const clearPlayer=(x,z)=>Math.hypot(p.x-x,p.z-z)>3.36*S+.5;
 if(!arena.inside(arena.spawn.x,arena.spawn.z)||!clearPlayer(arena.spawn.x,arena.spawn.z)){
  const fit=world.stations?.[6]?.spawns?.map(a=>[a.x,a.z])??[];
  const x0=arena.spawn.x,z0=arena.spawn.z;
  for(let r=1;r<=27;r+=2)for(let k=0;k<16;k++)fit.push([x0+r*Math.cos(k*Math.PI/8),z0+r*Math.sin(k*Math.PI/8)]);
  const spot=fit.find(([x,z])=>clearPlayer(x,z)&&arena.inside(x,z));
  if(spot)arena.spawn={x:spot[0],z:spot[1],yaw:YAW};
 }
 const actor=attachM01Cerbere({id:game.nextId++,form:'scuttler',grounded:true,verticalSpeed:0,arrivalPending:false,bossRewardId:'cerbere-creuset'},game,arena);
 game.enemies.push(actor);return actor;
}
