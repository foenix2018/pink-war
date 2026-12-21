import {getPath,enter} from './trajet.mjs';
export const MAX_HP=100, MAX_SHIELD=50, SHOT_DAMAGE=14, WARNING=.95;
export const createRun=()=>({hp:MAX_HP,shield:MAX_SHIELD,phase:'playing',checkpoint:null,lastHit:-Infinity,safeUntil:0,bolts:[],gates:new Map(),events:[]});
export function resetRun(run,cfg,t,ground,fromStart=false){
 const cp=fromStart?null:run.checkpoint;
 Object.assign(run,createRun(),{checkpoint:cp,safeUntil:t+2});
 if(!cp)return enter(cfg);
 const [x,y]=getPath(cfg.points,cp.z);
 return {x,z:cp.z,y:ground?.(x,cp.z,y)??y,state:'walk',entered:false};
}
const eye=p=>({x:p.x,y:p.y+1.16,z:p.z});
const subtract=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const norm=a=>Math.hypot(a.x,a.y,a.z);
const at=(a,b,t)=>({x:a.x+b.x*t,y:a.y+b.y*t,z:a.z+b.z*t});
function touches(a,b,c){const ab=subtract(b,a),d=dot(ab,ab);const t=d?Math.min(1,Math.max(0,dot(subtract(c,a),ab)/d)):0;return norm(subtract(at(a,ab,t),c))<.67;}
export function tickRun(run,units,p,time,dt,blocked){
 run.events.length=0;if(run.phase!=='playing')return run;
 if(p.entered){run.phase='arrived';run.bolts.length=0;run.gates.clear();run.events.push({kind:'arrived'});return run;}
 if(p.state==='walk'&&p.z<=211&&!run.checkpoint){run.checkpoint={z:211};run.events.push({kind:'checkpoint'});}
 if(time-run.lastHit>4.5)run.shield=Math.min(MAX_SHIELD,run.shield+dt*17);
 const target=eye(p);
 const selected=units.filter(u=>u.contact&&u.lockAt!==null).sort((a,b)=>a.lockAt-b.lockAt).slice(0,2);
 for(const u of units){
  let g=run.gates.get(u.id);if(!g)run.gates.set(u.id,g={ready:0,until:Infinity,marked:null});
  if(!selected.includes(u)||p.state!=='walk'||time<run.safeUntil){g.marked=null;continue;}
  if(!g.marked&&time>=g.ready){g.marked=target;g.until=time+WARNING;run.events.push({kind:'warning',id:u.id});}
  if(!g.marked||time+1e-8<g.until)continue;
  const from=u.muzzle||{x:u.x,y:u.y+1.79,z:u.z},to=g.marked;
  g.marked=null;g.ready=time+2.7;
  if(blocked(from,to))continue;
  const dir=subtract(to,from),d=norm(dir)||1;
  run.bolts.push({at:from,from,vel:{x:dir.x*48/d,y:dir.y*48/d,z:dir.z*48/d},life:1.55});
  run.events.push({kind:'shot',id:u.id,from,to});
 }
 for(let i=run.bolts.length-1;i>=0;i--){const b=run.bolts[i],next=at(b.at,b.vel,dt);
  b.life-=dt;
  if(b.life<=0||blocked(b.at,next)){run.bolts.splice(i,1);continue;}
  if(p.state==='walk'&&time>=run.safeUntil&&touches(b.at,next,target)){
   const soak=Math.min(run.shield,SHOT_DAMAGE);run.shield-=soak;run.hp=Math.max(0,run.hp-(SHOT_DAMAGE-soak));run.lastHit=time;
   run.events.push({kind:'hit',x:b.from.x,y:b.from.y,z:b.from.z});run.bolts.splice(i,1);continue;
  }
  b.at=next;
 }
 if(run.hp===0){run.phase='down';run.bolts.length=0;run.gates.clear();run.events.push({kind:'down'});}
 return run;
}
