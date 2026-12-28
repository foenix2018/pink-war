// One presentation sample for the actual committed player displacement.
// Do not use controller intent or the last substep's velocity to pose the
// visible hero. Physics, aiming, collision and AI are untouched.
import {frameDelta} from './frame-timing.js';
const samples=new WeakMap(),finite=v=>Number.isFinite(v)?v:0;
const point=p=>({x:p.x,z:p.z,y:p.elevation||0});
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
export function resetCampaignHeroMotion(game){samples.delete(game);}
export function campaignHeroMotion(game,{dt,previous,ground=true,suppressed=false,sprintHint=false}={}){
 const p=game?.player;if(!valid(p))return {moving:false,speed:0,velocity:{x:0,y:0,z:0},sprint:false,campaignClock:true,presentationSnap:true};
 let s=samples.get(game);
 if(!s){s={position:null,time:null,cache:new Map()};s.ground=(x,z,y)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z))return y;
  const key=x+':'+z+':'+y;if(s.cache.has(key))return s.cache.get(key);
  const height=game.footGroundHeight?.(x,z,y);const value=Number.isFinite(height)?height:y;
  if(s.cache.size<48)s.cache.set(key,value);return value;
 };samples.set(game,s);}
 const now=finite(game.time),elapsed=s.time==null?null:now-s.time;
 const interval=frameDelta(dt??elapsed??0),before=valid(previous)?previous:s.position;
 let snap=!!(!before||elapsed!==null&&(elapsed<0||elapsed>.20)),vx=0,vz=0,vy=0;
 const priorY=before?.y??before?.elevation??(p.elevation||0);
 if(valid(before)&&!snap&&interval>0){
  // When the entrypoint supplies its pre-step sample, include every physics
  // slice and any final collision/gate correction. Otherwise use consecutive
  // rendered samples on the simulator's own clock.
  const realDt=valid(previous)?interval:frameDelta(elapsed);
  if(realDt>0){const dx=p.x-before.x,dz=p.z-before.z,dy=(p.elevation||0)-priorY;
   if(Math.hypot(dx,dz)>Math.max(.45,realDt*13+.10)||Math.abs(dy)>Math.max(.8,realDt*20))snap=true;
   else{vx=dx/realDt;vz=dz/realDt;vy=dy/realDt;}
  }
 }else if(!valid(before)&&!previous&&interval>0){
  // First render has no trustworthy pose history. No artificial forward step.
  snap=true;
 }
 if(snap||suppressed){vx=vz=vy=0;}
 const speed=Math.hypot(vx,vz),moving=!suppressed&&speed>.035;
 const sprint=moving&&!p.crouched&&(typeof game.movement?.sprint==='boolean'?game.movement.sprint:!!sprintHint);
 s.position=point(p);s.time=now;s.cache.clear();
 return {moving,speed,velocity:{x:vx,y:vy,z:vz},sprint,crouched:!!p.crouched,campaignClock:true,presentationSnap:snap,
  ...(ground&&!suppressed&&typeof game.footGroundHeight==='function'?{ground:s.ground}:{})};
}

// The first two chapters and Convergence's exterior own their traversal
// coordinates independently of ArenaGame. Adapt the exact same presentation
// clock to those coordinates without writing back into the gameplay state.
export function createLocalHeroMotion(){
 const g={time:0,player:null,movement:{sprint:false}};
 function reset(){resetCampaignHeroMotion(g);g.time=0;}
 function sample(p,{dt=0,sprint=false,active=true,snap=false,suppressed=false,previous,ground}={}){
  if(snap||!active)reset();
  g.player=p;g.movement.sprint=!!sprint;g.time+=frameDelta(dt);
  g.footGroundHeight=typeof ground==='function'?ground:undefined;
  const travel=campaignHeroMotion(g,{dt,previous:!snap&&active?previous:undefined,ground:!!g.footGroundHeight,suppressed:suppressed||!active});
  return snap||!active?{...travel,presentationSnap:true}:travel;
 }
 return {sample,reset};
}
