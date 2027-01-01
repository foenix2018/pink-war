/** Fictional S-19 stealth gameplay for La Signature. No shared combat AI is changed. */
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const bearing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const point=p=>({x:p.x,z:p.z});
const key=(x,z)=>x+','+z;
export const I2_SURVEILLANCE=Object.freeze({sightTime:.42,shotInterval:1.55,alertMemory:5,investigateTime:4.5,reinforceRange:17,reinforcePath:30,reinforceMemory:12,patrolSpeed:1.6,searchSpeed:2.6,hitHP:64});

/** Map-route search on the existing three-metre game grid. Never move a probe through a wall/conveyor. */
export function i2SearchRoute(grid,from,to,walkable=()=>true){
 const cell=p=>[Math.round(p.x/3),Math.round(p.z/3)];
 const open=(x,z)=>!!grid[z]?.[x]&&!['#','T'].includes(grid[z][x])&&walkable(x*3,z*3);
 const [sx,sz]=cell(from),[tx,tz]=cell(to);
 if(!open(sx,sz))return [];
 const q=[[sx,sz]],parents=new Map([[key(sx,sz),null]]);let best=q[0],bestD=Infinity;
 for(let i=0;i<q.length;i++){
  const [x,z]=q[i],d=Math.hypot(x-tx,z-tz);
  if(d<bestD){bestD=d;best=q[i];}
  if(d===0)break;
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+a,nz=z+b,k=key(nx,nz);
   if(!open(nx,nz)||parents.has(k))continue;
   parents.set(k,[x,z]);q.push([nx,nz]);
  }
 }
 if(bestD>1.5)return [];
 const route=[];for(let p=best;p;p=parents.get(key(...p)))route.push({x:p[0]*3,z:p[1]*3});
 return route.reverse();
}
function travel(d,target,dt,clock,grid,walkable){
 if(!d.route||clock>=(d.routeAt??0)||distance(d.routeTarget??d,target)>2){
  d.route=i2SearchRoute(grid,d,target,walkable);d.routeTarget=point(target);d.routeAt=clock+.65;
 }
 while(d.route.length>1&&distance(d,d.route[0])<.24)d.route.shift();
 const goal=d.route[0];if(!goal||distance(d,goal)<.24)return;
 const D=distance(d,goal),n=Math.min(D,I2_SURVEILLANCE.searchSpeed*dt),x=d.x+(goal.x-d.x)*n/D,z=d.z+(goal.z-d.z)*n/D;
 if(walkable(x,z)){d.x=x;d.z=z;}
}
function routeLength(route){let n=0;for(let i=1;i<route.length;i++)n+=distance(route[i-1],route[i]);return n;}
function setTarget(d,p,until,kind){if(!d.search||d.searchKind!==kind){d.route=null;d.routeAt=0;}d.search=point(p);d.searchUntil=until;d.searchKind=kind;}
// Calibrated to the campaign walking pace (2.2 m/s, 2.75 with touch).
// Measurements are post-collision world displacement, never a stick/button state.
const clamp01=v=>Math.max(0,Math.min(1,v));
export function i2MovementNoise(before,after,dt,previous={x:0,z:0}){
 const silent={x:0,z:0,speed:0,jerk:0,landingImpact:0};
 if(!(dt>0&&dt<=.125)||!before||!after)return silent;
 const dx=after.x-before.x,dz=after.z-before.z,d=Math.hypot(dx,dz);
 if(!Number.isFinite(d)||d>dt*11+.10)return silent; // no noise from teleport/restart
 const x=dx/dt,z=dz/dt,speed=d/dt;
 // Ignore camera rotation, blocked movement and ordinary deceleration.
 const jerk=speed>2.5?Math.hypot(x-previous.x,z-previous.z)/Math.max(dt,.045):0;
 return {x,z,speed:after.grounded?speed:0,jerk:after.grounded?jerk:0,
  landingImpact:!before.grounded&&after.grounded?Math.max(0,-(before.verticalSpeed||0)):0};
}
export function i2NoiseRadius({speed=0,jerk=0,landed=false,landingImpact,low=false,trainNoise=false}={}){
 if(trainNoise)return 0;
 const pace=Number.isFinite(speed)?Math.max(0,speed):0;
 const rush=low?clamp01((pace-2.15)/3.2):clamp01((pace-3.1)/3);
 const abrupt=pace>(low?2.15:2.5)?clamp01((jerk-16)/20)*clamp01((pace-2.25)/1.4):0;
 const impact=landingImpact===undefined?(landed?1:0):clamp01((landingImpact-3.2)/5.8);
 return Math.max(rush*(low?4.8:7),abrupt*(low?3.5:5),impact*7);
}
// Existing recorded footfalls: quieter and softer at low speeds, heavier at a run.
export function i2FootfallMix({speed=0,crouched=false,landing=false}={}){
 const intensity=clamp01((speed-.15)/5.85);
 return landing?{volume:.045+.09*intensity,cutoff:2300+2400*intensity}:
  {volume:(crouched?.009:.016)+(crouched?.037:.085)*intensity,cutoff:1150+3650*intensity};
}
export function stepI2Surveillance({drones,p,dt,clock,grid,off=false,speed=0,jerk=0,landed=false,landingImpact,trainNoise=false,walkable=()=>true,see=()=>true,canPatrol=()=>true}){
 const k=I2_SURVEILLANCE,events=[];let threat=0;
 dt=Math.max(0,Math.min(dt,.1));
 for(const [i,d] of drones.entries()){
  d.opticCue=null;d.home??=point(d);
  if(d.down){d.detection=0;d.search=null;d.shot=null;continue;}
  const active=d.search&&d.searchUntil>clock,attracted=d.target&&d.lure>clock&&!(d.confirmedUntil>clock);
  if(!active&&d.search){d.search=null;d.searchKind=null;d.route=null;}
  const searching=!!active&&!attracted;
  if(searching){d.returning=true;travel(d,d.search,dt,clock,grid,walkable);}
  else if(!attracted&&d.returning){travel(d,d.home,dt,clock,grid,walkable);if(distance(d,d.home)<.30){d.x=d.home.x;d.z=d.home.z;d.returning=false;d.route=null;}}
  else if(!attracted){
   const v=d.lo+(d.hi-d.lo)*(.5+.5*Math.sin(clock*.39+i)),diff=v-d[d.axis],candidate=d[d.axis]+Math.max(-k.patrolSpeed*dt,Math.min(k.patrolSpeed*dt,diff));
   if(canPatrol(d,candidate))d[d.axis]=candidate;
  }
  const a=attracted?bearing(d,d.target):searching?bearing(d,d.search):d.returning?bearing(d,d.home):Math.sin(clock*.73+i)*1.75+clock*.45+i*2;
  d.angle+=wrap(a-d.angle)*Math.min(1,dt*6);
  const D=distance(d,p),angle=bearing(d,p),withinView=D<(off?5:10);let lineClear=withinView?see(d,p):null;const clear=withinView&&lineClear;
  const sight=clear&&(D<1.04||Math.abs(wrap(d.angle-angle))<.52)&&!(p.low&&grid[Math.round(p.z/3)]?.[Math.round(p.x/3)]==='T');
  // Listening is distinct from seeing: even loud movement only triggers a search.
  const radius=i2NoiseRadius({speed,jerk,landed,landingImpact,low:p.low,trainNoise});
  let heard=false;
  if(!attracted&&radius>0&&D<radius){
   if(lineClear===null)lineClear=see(d,p);
   if(lineClear)heard=true;
   else{
    // At most a few route checks per second while listening around a corner.
    const cell=key(Math.round(d.x/3),Math.round(d.z/3))+'|'+key(Math.round(p.x/3),Math.round(p.z/3));
    if(d.hearCell!==cell||clock>=(d.hearAt??0)){const path=i2SearchRoute(grid,d,p,walkable);d.hearCell=cell;d.hearAt=clock+.3;d.hearDistance=path.length?routeLength(path):Infinity;}
    heard=d.hearDistance<=radius+1.5;
   }
  }
  if(sight){
   d.opticCue='sight';d.detection=Math.min(1,(d.detection||0)+dt/(p.low?k.sightTime*1.35:k.sightTime));
   setTarget(d,p,clock+k.alertMemory,'contact');
   threat=Math.max(threat,.55+.45*d.detection);
   if(d.detection>=1){
    const justConfirmed=!(d.confirmedUntil>clock);
    d.confirmedUntil=clock+k.alertMemory;
    if(justConfirmed){
     const isSupport=d.reinforcementUntil>clock;
     events.push({type:'spotted',drone:d});
     if(!isSupport){
      const backup=drones.filter(o=>o!==d&&!o.down&&!(o.confirmedUntil>clock)&&!(o.reinforcementUntil>clock)&&distance(o,d)<=k.reinforceRange)
       .map(o=>({drone:o,route:i2SearchRoute(grid,o,p,walkable)})).filter(o=>o.route.length&&routeLength(o.route)<=k.reinforcePath)
       .sort((a,b)=>distance(a.drone,d)-distance(b.drone,d))[0]?.drone;
      if(backup){setTarget(backup,p,clock+k.reinforceMemory,'reinforcement');backup.reinforcementUntil=clock+k.reinforceMemory;events.push({type:'reinforcement',drone:backup,caller:d});}
     }
    }
    if(clock>=(d.fireAt??0)){d.fireAt=clock+k.shotInterval;d.shot={at:clock,x:p.x,z:p.z,y:p.elevation+(p.low?.85:1.3)};events.push({type:'shot',drone:d,target:point(p)});}
   }
  }else{
   d.detection=Math.max(0,(d.detection||0)-dt*2);
   if(heard){
    if(!(d.confirmedUntil>clock)&&!(d.reinforcementUntil>clock))setTarget(d,p,clock+k.investigateTime,'sound');
    d.opticCue='sound';threat=Math.max(threat,.34);
   }else if(d.search&&d.searchUntil>clock){
    d.opticCue=d.searchKind==='reinforcement'||d.searchKind==='contact'?'reinforcement':'sound';threat=Math.max(threat,.18);
   }
  }
 }
 return {threat,events};
}
