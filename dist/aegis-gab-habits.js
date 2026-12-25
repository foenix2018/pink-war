import {WORKSHOP_BENCH} from './aegis-workshop-placement.js';
import {footprintContains} from './world-collision.js';
const point=(x,z)=>({x,z,elevation:0});
export const GAB_HABIT_ORDER=Object.freeze(['jeu','sieste','pompes','armes','tenues','rangement']);
const yawTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const pose=(name,a,b,d,yaw)=>({name,a,b,d,yaw});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const salonGate=point(-1.13,-1.50),edge=point(-1.51,-1.50),seat=point(-1.995,-1.50);
const bench=point(-2.075,-1.51),idle=point(-1.13,1.30);
const cinemaYaw=Math.PI/2+.011;
export const HABIT_SEAT=seat;
export function isGabHabitArea(p){return !!p&&Math.abs(p.elevation??0)<1.6&&Math.abs(p.x)<11.15&&p.z>=-11.45&&p.z<11.78;}
function sortedApproaches(target,offsets){
 return offsets.map(([x,z])=>point(target.x+x,target.z+z));
}
function chooseApproach(name,navigation,layout,from){
 if(name==='pompes'){
  const mat=layout.fitnessEquipment?.find(e=>e.id==='mat')??point(-5.65,9.2);
  const candidates=sortedApproaches(mat,[[.25,0],[.8,-1.1],[.8,1.05],[1.35,0],[1.65,-1.35],[1.65,1.3],[2.25,0],[2.1,-.8],[.35,-1.25],[0,0],[-.25,.05],[-.9,.15],[-1.35,.2],[-.6,-.4]]);
  for(const p of candidates){
   if(p.x> -5.15||p.z<4.8||p.z>10.9||!navigation.free(p.x,p.z,0))continue;
   for(const yaw of [0,Math.PI/2]){
    const f=point(p.x+Math.sin(yaw)*.56,p.z+Math.cos(yaw)*.56),r=point(p.x-Math.sin(yaw)*.40,p.z-Math.cos(yaw)*.40);
    if(!navigation.clear(f,r))continue;
    let route=navigation.path(from,p);if(route?.length&&dist(route[route.length-1],p)<.06)return {route,p,yaw};
   }
  }
  return null;
 }
 const list=(name==='armes'?layout.showcase?.weapons:layout.showcase?.outfits)??[];
 const room=name==='armes'?p=>p.x>4.55&&p.z> -4&&p.z<3.07:p=>p.x>4.55&&p.z> -11.33&&p.z< -4.08;
 const targets=list.filter(room);
 if(!targets.length)targets.push(name==='armes'?point(8.7,-1.1):point(8.7,-8.32));
 for(const goal of targets){
  const reach=name==='armes'?1.25:1.75;
  for(const p of sortedApproaches(goal,[[-reach,0],[0,reach],[0,-reach],[reach,0],[-reach,.6],[-reach,-.6]])){
   if(!room(p)||!navigation.free(p.x,p.z,0))continue;
   const route=navigation.path(from,p);
   if(route?.length&&dist(route[route.length-1],p)<.06)return {route,p,yaw:yawTo(p,goal)};
  }
 }
 return null;
}
export function planGabHabit(name,from,navigation,layout){
 const parts=[];
 let at=point(from.x,from.z);
 const canNavigate=!!navigation?.path;
 const walk=(to)=>{if(dist(at,to)>.015)parts.push(pose('walk',at,to,dist(at,to)/.68,yawTo(at,to)));at=to;};
 const traverse=(to)=>{
  const path=canNavigate?navigation.path(at,to):[to];
  if(!path?.length||dist(path[path.length-1],to)>.055)return false;
  for(const p of path)walk(p);
  return true;
 };
 if(name==='jeu'||name==='sieste'||name==='rangement'){
  if(!traverse(name==='rangement'?idle:salonGate)){
   if(dist(at,salonGate)<.52)walk(salonGate);else return null;
  }
  if(name==='rangement')return {parts,startChore:true};
  walk(edge);parts.push(pose('s’asseoir',edge,seat,1.1,cinemaYaw));
  if(name==='jeu')parts.push(pose('jeu',seat,seat,14,cinemaYaw));
  else{
   parts.push(pose('s’allonger',seat,bench,1.65,cinemaYaw));
   parts.push(pose('sieste',bench,bench,14,cinemaYaw));
   parts.push(pose('se réveiller',bench,seat,1.65,cinemaYaw));
  }
  parts.push(pose('se lever',seat,edge,1.15,cinemaYaw));
  return {parts};
 }
 if(!canNavigate||!layout)return null;
 const stop=chooseApproach(name,navigation,layout,at);
 if(!stop)return null;
 for(const p of stop.route)walk(p);
 if(name==='pompes'){
  parts.push(pose('planche',at,at,1.25,stop.yaw),pose('pompes',at,at,12,stop.yaw),pose('debout',at,at,1.20,stop.yaw));
 }else parts.push(pose(name,at,at,9,stop.yaw));
 return {parts};
}
const s=u=>u*u*(3-2*u);
export function gabHabitFrame(seg,elapsed){
 const {name,a,b,d,yaw}=seg,u=Math.max(0,Math.min(1,elapsed/d));
 const f=name==='walk'?u:s(u);
 const sitting=['jeu','sieste','s’allonger','se réveiller','compagnie','se décaler'].includes(name)?1:name==='s’asseoir'?f:name==='se lever'?1-f:0;
 const rest=name==='sieste'?1:name==='s’allonger'?f:name==='se réveiller'?1-f:0;
 const plank=name==='pompes'?1:name==='planche'?f:name==='debout'?1-f:0;
 const rep=name==='pompes'?(.5-.5*Math.cos(elapsed*2*Math.PI/1.65))*(u>.83?.77:1):0;
 return {name,x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,yaw,u,elapsed,sitting,rest,plank,rep,scrap:'bac'};
}
// Genuine door openings: request the appropriate existing leaf, never change the collider.
export function gabDoorForStep(frame,next,doors){
 for(const d of doors){
  if(!['gym','armurerie','tenues','suite-ghju','suite-lylu','atelier'].includes(d.id))continue;
  const normal=d.axis==='z'?'z':'x',along=normal==='x'?'z':'x';
  const sep=next[normal]-frame[normal],f=(d[normal]-frame[normal])/sep;
  if(!Number.isFinite(f)||f<0||f>1)continue;
  const a=frame[along]+(next[along]-frame[along])*f;
  if(Math.abs(a-d[along])<d.width*.5&&Math.abs(frame[normal]-d[normal])<1.17)return d;
 }
 return null;
}

export const GAB_PLAYER_SOFA=Object.freeze({x:-2.00,z:-1.55,y:.055,yaw:-Math.PI/2,kind:'sit',tablet:false});
export const GAB_SOFA_ACCESS=Object.freeze(point(-1.39,-1.55));
export const GAB_COMPANY_SEAT=Object.freeze(point(-1.995,-.63));
export function gabRequestPlan(name,f,navigation,layout,{player=null,bench=null}={}){
 if(!navigation?.path||!layout)return null;
 const parts=[];
 let at=point(f.x,f.z);
 const step=(to)=>{if(dist(at,to)>.018)parts.push(pose('walk',at,to,dist(at,to)/.71,yawTo(at,to)));at=to;};
 const way=(route)=>{for(const p of route)step(p);};
 if(f.rest>.05){
  parts.push(pose('se réveiller',at,seat,1.35,cinemaYaw));at=seat;
 }
 if(f.sitting>.80&&['cede','ensemble'].includes(name)){
  const stop=GAB_COMPANY_SEAT;
  if(dist(at,stop)>.025)parts.push(pose('se décaler',at,stop,1.30,cinemaYaw));
  parts.push(pose('compagnie',stop,stop,name==='ensemble'?48:24,cinemaYaw),
   pose('se lever',stop,point(edge.x,stop.z),1.10,cinemaYaw));
  return {parts,request:name};
 }
 if(f.sitting>.045){
  const front=point(edge.x,at.z);
  parts.push(pose('se lever',at,front,1.05,cinemaYaw));at=front;
  step(point(salonGate.x,at.z));
 }
 if(f.plank>.05)parts.push(pose('debout',at,at,1.20,f.yaw));
 function pathTo(p){
  const route=navigation.path(at,p);
  return route?.length&&dist(route[route.length-1],p)<.06?route:null;
 }
 if(name==='cede'||name==='ensemble'){
  const front=point(salonGate.x,GAB_COMPANY_SEAT.z),path=pathTo(front);
  if(!path)return null;
  way(path);step(point(edge.x,front.z));
  const stop=GAB_COMPANY_SEAT;
  parts.push(pose('s’asseoir',at,stop,1.05,cinemaYaw),pose('compagnie',stop,stop,name==='ensemble'?48:24,cinemaYaw));
  parts.push(pose('se lever',stop,point(edge.x,stop.z),1.10,cinemaYaw));
 }else if(name==='réparation'){
  const base=bench||point(6.5,5.49);
  let picked=null;
  for(const candidate of [base,point(6.28,5.7),point(6.7,4.7),point(7.7,4.0)]){
   if(candidate.x<4.8||candidate.z<3.2||!navigation.free(candidate.x,candidate.z,0))continue;
   const path=pathTo(candidate);if(path){picked=candidate;way(path);break;}
  }
  if(!picked)return null;
  const target=point(picked.x,WORKSHOP_BENCH.z);
  const close=point(picked.x,Math.max(WORKSHOP_BENCH.z+.99,picked.z-.27));
  // Final reach uses GAB-1's narrower envelope, not the human route radius.
  const colliders=layout.colliders||null;
  if(colliders&&close.z<picked.z&&!colliders.some(c=>!c.noCollision&&!c.walkableSurface&&
   (c.y??0)<.75&&(c.y??0)+(c.height??0)>.04&&footprintContains(c,close.x,close.z,.24)))step(close);
  parts.push(pose('réparation',at,at,8,yawTo(at,target)));
 }else if(['discussion','accompagne'].includes(name)&&player&&isGabHabitArea(player)){
  const angles=name==='accompagne'?[1.20,-1.20,.34,-.58,2.25,-2.25,Math.PI]:[.34,-.58,1.12,-1.17,2.25,-2.25,Math.PI];let picked=null;
  for(const a of angles){
   // Stand in the player's forward quarter when possible; never inside the player.
   const dir=a+(player.yaw??0),q=point(player.x-Math.sin(dir)*1.44,player.z-Math.cos(dir)*1.44);
   if(!isGabHabitArea(q)||!navigation.free(q.x,q.z,0)||!navigation.clear(q,player))continue;
   const path=pathTo(q);if(path){picked=q;way(path);break;}
  }
  if(!picked)return null;
  parts.push(pose(name,at,at,name==='discussion'?9:22,yawTo(at,player)));
 }else return null;
 return {parts,request:name};
}
