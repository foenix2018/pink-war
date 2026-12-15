import {opaqueCover,bodyScreened} from './body-cover.js';
import {guardCoverVolumes} from './m08-guard-neutralization.js';
import {footprintContains,solidCollider} from './world-collision.js';

const point=(x,z)=>Object.freeze({x,z});
export function janusDefensePlan(p){
 const at=(dx,dz)=>point(p.x+dx,p.z+dz);
 if(p.id==='controle-badges')return {
  post:p,objective:'badge',label:'Contrôle du quai',kind:'alerte',initialDelay:4,wait:2.1,
  bounds:[10.30,13.18,62.88,64.12],route:[at(.68,.06),at(-.24,.04)],cover:at(-.24,.04)
 };
 if(p.id==='vigie-1')return {
  post:p,objective:'tour-est',label:'Vigie est',kind:'impulsion',initialDelay:3,wait:1.55,
  bounds:[p.x-.13,p.x+.14,p.z-1.10,p.z+.72],route:[at(.025,-.54),at(.02,.38)],cover:at(.025,-.54)
 };
 return {
  post:p,objective:'tour-sud',label:'Surveillance du quai',kind:'poste',initialDelay:4.7,wait:2.9,
  bounds:[p.x-.14,p.x+.14,p.z-1.10,p.z+.69],route:[at(-.04,.36),at(.02,-.40)],cover:at(-.04,.36)
 };
}
export function janusDefenderCanStep(plan,v,towers,obstacles,player){
 const [x0,x1,z0,z1]=plan.bounds,body=.186;
 if(v.x<x0||v.x>x1||v.z<z0||v.z>z1)return false;
 const tower=plan.post.index>0&&towers[plan.post.index-1];
 if(tower&&!tower.floor.some(f=>v.x>f.x1+body&&v.x<f.x2-body&&v.z>f.z1+body&&v.z<f.z2-body))return false;
 if(player&&Math.abs((player.elevation||0)-v.y)<.65&&Math.hypot(player.x-v.x,player.z-v.z)<.56)return false;
 return !obstacles.some(o=>solidCollider(o)&&o.y+o.height>v.y+.16&&o.y<v.y+1.40&&footprintContains(o,v.x,v.z,body));
}
export function janusPlayerPulse(game,from,to,form='ordre-janus'){
 if(!game||game.state!=='playing'||game.blockedByShot(from,to))return false;
 const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z,n=Math.hypot(x,y,z);
 if(n<.37||n>11)return false;
 // Deliberately slow, visible energy orb; uses existing shield/damage and
 // obstacle physics instead of an instant hit or a second attack system.
 const speed=9.8,bulletId=game.nextId++;
 game.bullets.push({id:bulletId,...from,vx:x/n*speed,vy:y/n*speed,vz:z/n*speed,
  hostile:true,weapon:'enemy',form,discharge:'pulse',life:1.6,damage:8,power:1});
 game.event('enemy-shot',{...from,form,weapon:'enemy',bulletId,discharge:'pulse'});
 return true;
}

// Try only a few nearby places in the current room. Use the same body and
// world footprint as walking and the same walls as projectile collisions.
export function guardShelterArea(plan){
 const p=plan.post;
 const bounds=p.index===0?[10.16,13.93,62.49,65.53]:[p.x-1.42,p.x+1.10,p.z-2.20,p.z+1.23];
 return {...plan,bounds};
}
export function guardShelterValid(post,shelter,threat){
 if(!shelter?.wall||!threat)return false;
 const yaw=shelter.yaw??Math.atan2(threat.x-shelter.x,threat.z-shelter.z);
 return bodyScreened(threat,guardCoverVolumes({...post,yaw},shelter,1),{obstacle:shelter.wall,floor:post.y});
}
export function findJanusShelter(post,plan,towers,ctx,threat,options={}){
 if(!threat)return null;
 const local=options.area??guardShelterArea(plan),obs=ctx.obstacles,original={x:post.x,y:post.y,z:post.z};
 const walkable=options.walkable??(v=>janusDefenderCanStep(local,v,towers,obs,ctx.player));
 const walls=obs.filter(w=>opaqueCover(w)&&!w.walkableSurface&&w.height>.9&&(w.y||0)<post.y+1.44&&(w.y||0)+w.height>post.y+1.16&&Math.hypot(w.x-post.x,w.z-post.z)<6)
  .sort((a,b)=>Math.hypot(a.x-post.x,a.z-post.z)-Math.hypot(b.x-post.x,b.z-post.z)).slice(0,14);
 if(!walls.length)return null;
 const clear=(from,to)=>{
  const n=Math.max(2,Math.ceil(Math.hypot(from.x-to.x,from.z-to.z)/.15));
  for(let i=1;i<=n;i++){const f=i/n;if(!walkable({x:from.x+(to.x-from.x)*f,y:post.y,z:from.z+(to.z-from.z)*f}))return false;}
  return true;
 };
 function routeTo(v,wall){
  if(clear(original,v))return [v];
  const edge=(x,z)=>({x,y:post.y,z});
  for(const off of [.34,-.34]){
   const flank=wall.z+Math.sign(off)*(wall.hz+Math.abs(off));
   const a=edge(original.x,flank),b=edge(v.x,flank);
   if(clear(original,a)&&clear(a,b)&&clear(b,v))return [a,b,v];
   const flankX=wall.x+Math.sign(off)*(wall.hx+Math.abs(off));
   const c=edge(flankX,original.z),d=edge(flankX,v.z);
   if(clear(original,c)&&clear(c,d)&&clear(d,v))return [c,d,v];
  }
  return null;
 }
 const from=Math.atan2(post.x-threat.x,post.z-threat.z);
 const candidates=[],sites=[];
 const cabin=post.index>0&&towers[post.index-1]?.screen;
 if(cabin)for(const dz of [-.24,0,.24])for(const dx of [.37,.48])sites.push({x:cabin.x+dx,y:post.y,z:cabin.z+dz});
 for(const dist of [.42,.78,1.14,1.53,1.91,2.4])for(const off of [0,.73,-.73,1.46,-1.46,2.21,-2.21,Math.PI]){
  sites.push({x:post.x+Math.sin(from+off)*dist,y:post.y,z:post.z+Math.cos(from+off)*dist});
 }
 for(const v of sites){
  const dist=Math.hypot(v.x-post.x,v.z-post.z);
  const off=Math.atan2(Math.sin(Math.atan2(v.x-post.x,v.z-post.z)-from),Math.cos(Math.atan2(v.x-post.x,v.z-post.z)-from));
  if(!walkable(v))continue;
  const wall=walls.find(w=>guardShelterValid(post,{...v,wall:w},threat));
  if(!wall)continue;
  const route=routeTo(v,wall);
  if(!route)continue;
  const distance=route.reduce((a,b,i)=>{const c=i?route[i-1]:original;return a+Math.hypot(b.x-c.x,b.z-c.z);},0);
  if(distance>5.05)continue;
  candidates.push({...v,wall,threat,route,yaw:Math.atan2(threat.x-v.x,threat.z-v.z),score:distance+.18*Math.abs(off)});
  if(candidates.length===3)return candidates.sort((a,b)=>a.score-b.score)[0];
 }
 return candidates.sort((a,b)=>a.score-b.score)[0]??null;
}
