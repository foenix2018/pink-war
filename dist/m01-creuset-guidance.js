import {arrowGuidance} from './objective-arrow.js';
import {bodyOverlapsHeight,footprintContains,solidCollider} from './world-collision.js';

export function creusetGuideGoal(world,state,player,objective,{exitReady=false}={}){
 const label=state.nextCommand||'Suivre le parcours';
 const inside=i=>world.stageContains(i,player.x,player.z);
 const gate=(i,passing,label)=>({...world.gateBoxes[i],radius:passing?1.12:2.1,label});
 if(exitReady)return {...world.exit,radius:1.55,label:'Prendre le monte-charge des Archives'};
 if(state.stage===0&&!state.checkpoint)return {...world.checkpoint,radius:1.55,label:'Point de contrôle'};
 if(state.stage===5&&inside(4))return gate(3,true,'Revenir par la Fonderie');
 if(state.stage>0&&!inside(state.stage)){
  const i=state.stage-1;
  return gate(i,world.gatePassable(i),world.gatePassable(i)?'Franchir le sas':'Attendre l’ouverture du sas');
 }
 if(state.active>0)return null;
 return objective?{...objective,radius:1.75,label}:null;
}

export function createCreusetGuide(world){
 const size=5,boxes=new Map(),key=(x,z)=>x+':'+z;
 let revision=-1,plan=null,last=-Infinity,target='',origin;
 const dis=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
 const grid=(x,z)=>boxes.get(key(Math.floor(x/size),Math.floor(z/size)))||[];
 const pass=(x,z)=>{
  if(!world.canWalk(x,z,.55))return false;
  const p={x,z,elevation:world.height(x,z)};
  return !grid(x,z).some(b=>bodyOverlapsHeight(p,b)&&footprintContains(b,x,z,.55));
 };
 const clear=(a,b)=>{
  const n=Math.max(1,Math.ceil(dis(a,b)/.26));
  for(let i=1;i<=n;i++)if(!pass(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
  return true;
 };
 function path(start,goal){
  if(clear(start,goal))return [goal];
  const unit=.57,seen=new Map(),heap=[];
  function queue(node){
   let i=heap.length;heap.push(node);
   while(i){const p=(i-1)>>1;if(heap[p].score<=node.score)break;heap[i]=heap[p];i=p;}
   heap[i]=node;
  }
  function take(){
   const a=heap[0],end=heap.pop();if(!heap.length)return a;
   let i=0;
   while(i*2+1<heap.length){let k=i*2+1;if(k+1<heap.length&&heap[k+1].score<heap[k].score)k++;
    if(heap[k].score>=end.score)break;heap[i]=heap[k];i=k;}
   heap[i]=end;return a;
  }
  queue({i:0,j:0,x:start.x,z:start.z,cost:0,score:dis(start,goal)});
  for(let count=0;heap.length&&count<5200;count++){
   const q=take();
   if(q.cost>(seen.get(key(q.i,q.j))??0))continue;
   if(dis(q,goal)<goal.radius){
    const chain=[];let p=q;while(p.prev){chain.push(p);p=p.prev;}chain.reverse();return chain;
   }
   for(const [di,dj] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    const i=q.i+di,j=q.j+dj,k=key(i,j),cost=q.cost+(di&&dj?Math.SQRT2:1)*unit;
    if(cost>=(seen.get(k)??Infinity))continue;
    const node={i,j,x:start.x+i*unit,z:start.z+j*unit,cost,prev:q};
    if(di&&dj&&(!pass(node.x,q.z)||!pass(q.x,node.z))||!clear(q,node))continue;
    seen.set(k,cost);node.score=cost+dis(node,goal)*1.12;queue(node);
   }
  }
  return null;
 }
 return {
  setCollision(solids,stamp){
   boxes.clear();revision=stamp;plan=null;target='';
   for(const b of solids){
    if(!solidCollider(b)||b.walkableSurface)continue;
    const p=b.collisionYaw?Math.hypot(b.hx,b.hz)+.56:0,A=p||b.hx+.56,B=p||b.hz+.56;
    for(let i=Math.floor((b.x-A)/size);i<=Math.floor((b.x+A)/size);i++)
     for(let j=Math.floor((b.z-B)/size);j<=Math.floor((b.z+B)/size);j++){
      const tag=key(i,j);if(!boxes.has(tag))boxes.set(tag,[]);boxes.get(tag).push(b);
     }
   }
  },
  update(now,p,goal,heading){
   if(!goal){plan=null;target='';return null;}
   if(dis(p,goal)<=goal.radius)return {...arrowGuidance(p,goal,heading),route:'0 m'};
   const tag=[revision,goal.x,goal.z,goal.radius,goal.label].join(':');
   if(tag!==target||(now-last>.45&&(!origin||dis(origin,p)>1.65))){
    target=tag;origin={x:p.x,z:p.z};last=now;plan=path(p,goal);
   }
   if(!plan?.length)return null;
   let next=0;
   for(let i=1;i<plan.length&&clear(p,plan[i]);i++)next=i;
   if(!clear(p,plan[next]))return null;
   if(next)plan.splice(0,next);
   const length=plan.reduce((acc,q)=>({len:acc.len+dis(acc,q),x:q.x,z:q.z}),{len:0,x:p.x,z:p.z}).len;
   return {...arrowGuidance(p,plan[0],heading),title:goal.label,route:Math.ceil(Math.max(dis(p,goal),length))+' m',chemin:plan};
  }
 };
}
