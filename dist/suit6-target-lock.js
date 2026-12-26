import {shotIntersection} from './world-collision.js';

export const SUIT6_LOCK=Object.freeze({fullAngle:25,range:32});
const HEIGHTS=[0,.28,-.24];
const cone=v=>Math.min(30,Math.max(20,Number.isFinite(v)?v:SUIT6_LOCK.fullAngle));
const blocked=(game,a,b)=>typeof game.blockedByShot==='function'
 ?game.blockedByShot(a,b)
 :(game.obstacles||[]).some(o=>shotIntersection(a,b,o)!==null)||(game.traversal?.traceGround?.(a,b)??null)!==null;
const permitted=g=>g?.suitStats?.level===6&&g.state==='playing'&&!g.weapon?.melee;
const living=e=>e?.hp>0&&!e.inactive&&!e.untargetable&&!e.intangible&&!e.arrivalPending&&!e.friendly&&!e.civilian&&!e.neutralized&&!e.ally;
const isGuard=e=>e?.guard===true&&typeof e.guardId==='string';
const passive=Object.freeze({hostile:false,partner:false,companion:false,identification:true});
// Campaign guards use the existing visible melee roster, not game.enemies.
// Read their real mission hitboxes, never create a second damage path.
const guardRoster=game=>{
 const result=[];
 for(const provider of game?.meleeLayers||[]){
  for(const body of provider()||[])if(isGuard(body)&&living(body))result.push(body);
 }
 return result;
};
const guardHit=(game,a,b,e)=>{
 const hit=game.campaignPropTarget?.(a,b,1.001,passive);
 return hit?.guardId===e.guardId?hit:null;
};
const liveIn=(game,e)=>living(e)&&(e.suit6Exists?e.suit6Exists(game):isGuard(e)?guardRoster(game).includes(e):game.enemies?.includes(e));
const trace=(game,fn,origin,point,e)=>isGuard(e)?!!guardHit(game,origin,point,e):e.suit6Trace?!!e.suit6Trace(origin,point):!fn||!!fn(origin,point,e);

// Aiming cue only; input, ammunition, fire cadence and collision remain engine-owned.
export function createSuit6TargetLock(T,{document:doc=globalThis.document,traceEnemyHit=null,fullAngle=SUIT6_LOCK.fullAngle,range=SUIT6_LOCK.range}={}){
 const minDot=Math.cos(cone(fullAngle)*Math.PI/360),maxRangeSq=(Number.isFinite(range)&&range>0?range:SUIT6_LOCK.range)**2;
 const point=new T.Vector3(),candidate=new T.Vector3(),ndc=new T.Vector3(),projection=new T.Vector3();
 const forward=new T.Vector3(),delta=new T.Vector3(),corrected=new T.Vector3();
 const box=doc?.createElement('div');
 if(box){
  box.dataset.suit6Lock='';
  box.setAttribute('aria-hidden','true');
  Object.assign(box.style,{position:'fixed',left:'0',top:'0',boxSizing:'border-box',border:'2px solid #ff3158',borderRadius:'2px',boxShadow:'0 0 7px #ff3158b8,inset 0 0 4px #ff315866',pointerEvents:'none',zIndex:'12',display:'none'});
 }
 let target=null,runtime=null,targetOffset=0,aimOffset=0,roster=[];
 function intervenes(game,from,to,e,candidates){
  if(!traceEnemyHit)return false;
  const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
  if(n<.001)return false;
  const front=isGuard(e)?guardHit(game,from,to,e)?.t??1:e.suit6Trace?(e.suit6Trace(from,to)?.t??1):traceEnemyHit(from,to,e)?.t??1;
  if(!isGuard(e)&&candidates.some(isGuard)){
   const prop=game.campaignPropTarget?.(from,to,front,passive);
   if(prop?.guardId&&prop.t<front-.001)return true;
  }
  for(const other of candidates){
   if(other===e||!living(other)||isGuard(other))continue;
   const t=Math.max(0,Math.min(1,((other.x-from.x)*dx+(other.z-from.z)*dz)/n));
   const width=Math.max(2,other.radius||0,other.hitRadius||0);
   if(Math.hypot(from.x+dx*t-other.x,from.z+dz*t-other.z)>width)continue;
   const hit=other.suit6Trace?other.suit6Trace(from,to):traceEnemyHit(from,to,other);
   if(hit&&hit.t<front-.001)return true;
  }
  return false;
 }
 function clear(){if(target&&box)box.style.display='none';target=null;runtime=null;roster=[];return null;}
 function update({game,camera,origin,direction,viewport,enabled=true,enemies=game?.enemies||[]}={}){
  if(!enabled||!permitted(game)||!camera||!origin||!direction)return clear();
  if(runtime!==game)clear();
  forward.copy(direction).normalize();
  if(!forward.lengthSq())return clear();
  camera.updateMatrixWorld?.();
  // Union shared gameplay enemies + stage-filtered humanoid prop bodies.
  if(game.meleeLayers?.size){const guards=guardRoster(game);if(guards.length)enemies=[...new Set([...enemies,...guards])];}
  let best=null,score=-Infinity,depth=0,bestDepth=0;
  const eligible=e=>{
   if(!living(e))return null;
   const base=e.elevation||0,aim=e.aimHeight||1.15;
   for(const dy of HEIGHTS){
    candidate.set(e.x,base+Math.max(.15,aim+dy),e.z);
    const lengthSq=delta.copy(candidate).sub(origin).lengthSq();
    if(!(lengthSq>.04&&lengthSq<=maxRangeSq))continue;
    const dist=Math.sqrt(lengthSq),cos=delta.dot(forward)/dist;
    if(cos<minDot)continue;
    ndc.copy(candidate).project(camera);
    if(!(Math.abs(ndc.x)<=1&&Math.abs(ndc.y)<=1&&ndc.z>=-1&&ndc.z<=1))continue;
    if(blocked(game,origin,candidate)||!trace(game,traceEnemyHit,origin,candidate,e)||intervenes(game,origin,candidate,e,enemies))continue;
    aimOffset=candidate.y-base;depth=dist;return cos-.00001*dist;
   }
   return null;
  };
  if(target&&enemies.includes(target)&&eligible(target)!==null){best=target;bestDepth=depth;point.copy(candidate);projection.copy(ndc);targetOffset=aimOffset;}
  if(!best)for(const e of enemies){
   const next=eligible(e);
   if(next===null||next<=score)continue;
   best=e;score=next;bestDepth=depth;point.copy(candidate);projection.copy(ndc);targetOffset=aimOffset;
  }
  if(!best)return clear();
  target=best;runtime=game;roster=enemies;
  if(box){
   if(!box.parentNode)doc.body.append(box);
   const rect=viewport?.getBoundingClientRect?.()||{left:0,top:0,width:doc.documentElement.clientWidth,height:doc.documentElement.clientHeight};
   const diameter=Math.max(1.7,(best.radius||.56)*2.25,(best.aimHeight||1.15)*1.75);
   const size=Math.round(Math.max(32,Math.min(170,rect.height/2*(camera.projectionMatrix?.elements[5]||1.7)*diameter/bestDepth)));
   const x=Math.round(rect.left+(projection.x+1)*rect.width/2-size/2),y=Math.round(rect.top+(1-projection.y)*rect.height/2-size/2);
   box.style.width=box.style.height=size+'px';box.style.transform='translate('+x+'px,'+y+'px)';box.style.display='';
  }
  return target;
 }
 function directionFor(origin,fallback){
  if(!target||!permitted(runtime))return fallback;
  if(!liveIn(runtime,target))return clear(),fallback;
  point.set(target.x,(target.elevation||0)+targetOffset,target.z);
  if(blocked(runtime,origin,point)||!trace(runtime,traceEnemyHit,origin,point,target)||intervenes(runtime,origin,point,target,roster))return clear(),fallback;
  return corrected.copy(point).sub(origin).normalize();
 }
 function resolveShot(game,origin,direction){
  const next=game===runtime?directionFor(origin,direction):direction;
  const tracked=target,offset=targetOffset;
  game.suit6CentralRay=next!==direction;
  game.suit6Guide=game.suit6CentralRay?(owner=>{
   if(!liveIn(owner,tracked))return null;
   return {x:tracked.x,y:(tracked.elevation||0)+offset,z:tracked.z};
  }):null;
  return next;
 }
 function fire(game,held,dt,origin,direction){
  const next=resolveShot(game,origin,direction);
  try{return game.trigger(held,dt,origin,next);}finally{game.suit6CentralRay=false;game.suit6Guide=null;}
 }
 return {update,directionFor,resolveShot,fire,clear,dispose(){clear();box?.remove();},get target(){return target;}};
}
