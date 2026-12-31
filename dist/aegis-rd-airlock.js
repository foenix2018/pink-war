import {RD_AIRLOCK_DOORS,RD_AIRLOCK_STATIONS,rdPoint,rdLocal} from './aegis-rd-layout.js?v=rd6-grand-hall';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const travel=1.94,duration=.95;
export const isRDAirlockControl=id=>RD_AIRLOCK_STATIONS.find(s=>s.id===id);
export function createRDAirlock(nodes){
 const state={a:{open:0,requested:0},b:{open:0,requested:0}};
 let pending=null;
 const leaves=[];
 for(const d of RD_AIRLOCK_DOORS)for(const side of [-1,1]){
  const name='RD_Door_'+d.id.toUpperCase()+'_'+(side<0?'L':'R'),node=nodes[name];
  if(!node)throw Error('AEGIS R&D : vantail Blender absent '+name);
  const x=side*.95,b={id:name,kind:'rd-sas-leaf',...rdPoint(x,d.z),hx:.195,hz:.95,height:3.35,mantle:false,traversalFloor:true,passageDoor:true};
  leaves.push({d,side,node,origin:node.position.x,b});
 }
 // A request owns the interlock, not the player. A closing leaf waits if
 // anyone controls the threshold, then resumes when it is safe to do so.
 function request(id,{ensure=false}={}){
  if(!state[id])return false;
  const s=state[id];
  if(!ensure&&(s.requested===1||pending===id)){s.requested=0;pending=null;return true;}
  if(ensure&&s.requested===1)return true;
  pending=id;state[id==='a'?'b':'a'].requested=0;return true;
 }
 function obstructed(id,p){
  if(!p)return false;const h=(p.elevation??p.y??0)+4.6;if(h>3.45||h+1.85<-.10)return false;
  const q=rdLocal(p.x,p.z),d=RD_AIRLOCK_DOORS.find(d=>d.id===id);
  return Math.abs(q.z-d.z)<.83&&Math.abs(q.x)<2.45;
 }
 function tick(dt,player,extraOccupants=[]){
  const step=Math.max(0,Math.min(.2,dt))/duration;
  if(pending){
   const other=pending==='a'?'b':'a';
   state[other].requested=0;
   if(state[other].open<=1e-7){state[pending].requested=1;pending=null;}
  }
  for(const [id,s] of Object.entries(state)){
   const closing=s.requested<s.open;
   // Do not advance a closing door while an occupant touches its sweep.
   if(closing&&[player,...extraOccupants].some(p=>obstructed(id,p)))continue;
   s.open=clamp(s.open+Math.sign(s.requested-s.open)*Math.min(step,Math.abs(s.requested-s.open)),0,1);
  }
  for(const l of leaves){
   const u=state[l.d.id].open,offset=l.side*travel*u;
   l.node.position.x=l.origin+offset;
   l.b.z=rdPoint(l.side*.95+offset,l.d.z).z;
  }
 }
 function control(id){const s=isRDAirlockControl(id);return !!s&&request(s.rdDoor);}
 // Route guidance can announce a closed gate, never unlock it. Only an
 // explicit command from one of the four physical control posts may do so.
 function blockingDoor(player,goal){
  if(!player||!goal||Math.abs((player.elevation??0)+4.6)>.6)return null;
  const p=rdLocal(player.x,player.z),g=rdLocal(goal.x,goal.z);
  if(Math.abs(p.x)>2.6)return null;
  const dir=Math.sign(g.z-p.z);if(!dir)return null;
  return [...RD_AIRLOCK_DOORS].sort((a,b)=>dir*(a.z-b.z)).find(d=>state[d.id].open<.96&&dir*(d.z-p.z)>=-.06&&dir*(g.z-d.z)>-.05&&Math.abs(p.z-d.z)<1.40)?.id??null;
 }
 const status=()=>({a:{...state.a},b:{...state.b},pending});
 tick(0,null);
 return{control,request,tick,blockingDoor,snapshot:status,colliders:leaves.map(l=>l.b)};
}
