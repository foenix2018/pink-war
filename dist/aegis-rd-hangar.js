import {RD_HANGAR,RD_HANGAR_OUTER,RD_HANGAR_STATIONS,rdLocal,rdPoint,RD_ORIGIN} from './aegis-rd-layout.js?v=rd5-z2-zones-abc-rd-work-hangar2';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createRDHangar(node,outer=null){
 const d=RD_HANGAR;
 if(!node)throw Error('AEGIS R&D : porte sectionnelle du hangar absente');
 const state={open:0,requested:0,outerOpen:0},origin=node.position.y;const out=RD_HANGAR_OUTER;
 // Exterior gate remains closed in this scene: its continuation opens visually
 // only when the destination finishes its first actual render.
 const exterior=outer?{id:'RD_Hangar_Outer',kind:'rd-hangar-leaf',...rdPoint(out.x,out.z),hx:out.depth/2,hz:out.width/2,height:out.height,mantle:false,traversalFloor:true,passageDoor:true}:null;
 // Shared reference: ArenaGame, camera and the visual gate move in lockstep.
 const b={id:'RD_Hangar_Gate',kind:'rd-hangar-leaf',...rdPoint(d.x,d.z),hx:d.depth/2,hz:d.width/2,height:d.height,mantle:false,traversalFloor:true,passageDoor:true};
 function occupied(p){
  if(!p)return false;
  const h=(p.elevation??p.y??0)-RD_ORIGIN.y;
  if(h>d.height+d.travel||h+1.85<-.10)return false;
  const q=rdLocal(p.x,p.z);
  return Math.abs(q.z-d.z)<d.depth/2+.63&&Math.abs(q.x-d.x)<d.width/2+.63;
 }
 function tick(dt,p){
  const step=Math.max(0,Math.min(.2,dt))/1.8;
  if(!(state.requested<state.open&&occupied(p)))state.open=clamp(state.open+Math.sign(state.requested-state.open)*Math.min(step,Math.abs(state.requested-state.open)),0,1);
  const rise=d.travel*state.open;
  node.position.y=origin+rise;
  b.y=RD_ORIGIN.y+rise;b.elevation=b.y;
 }
 function control(id){
  if(!RD_HANGAR_STATIONS.some(x=>x.id===id))return false;
  state.requested=state.requested===1?0:1;return true;
 }
 function blockingDoor(player,goal){
  if(!player||!goal||Math.abs((player.elevation??player.y??0)-RD_ORIGIN.y)>.6||state.open>.96)return null;
  const p=rdLocal(player.x,player.z),g=rdLocal(goal.x,goal.z),dz=g.z-p.z;
  if(Math.abs(dz)<1e-8||Math.abs(p.z-d.z)>=1.6)return null;
  const f=(d.z-p.z)/dz;
  return f>=-.04&&f<=1.04&&Math.abs(p.x+f*(g.x-p.x)-d.x)<=d.width/2? 'hangar':null;
 }
 tick(0,null);
 return{control,tick,/** Retour d'une sortie en véhicule : portes dans l'état où l'engin les laisse. */poser(open=0){state.requested=state.open=open>.5?1:0;state.outerOpen=0;tick(0,null);},seal(){state.requested=0;},resumeOpen(){state.requested=state.open=1;state.outerOpen=0;tick(0,null);},snapshot:()=>({...state,sas:!!outer}),blockingDoor,colliders:exterior?[b,exterior]:[b]};
}
