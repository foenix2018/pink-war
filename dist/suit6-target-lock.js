import {shotIntersection} from './world-collision.js';

export const SUIT6_LOCK=Object.freeze({fullAngle:25,range:32});
const HEIGHTS=[0,.28,-.24];
const cone=v=>Math.min(30,Math.max(20,Number.isFinite(v)?v:SUIT6_LOCK.fullAngle));
const blocked=(game,a,b)=>typeof game.blockedByShot==='function'
 ?game.blockedByShot(a,b)
 :(game.obstacles||[]).some(o=>shotIntersection(a,b,o)!==null)||(game.traversal?.traceGround?.(a,b)??null)!==null;
const permitted=g=>g?.suitStats?.level===6&&g.state==='playing'&&!g.weapon?.melee;
const living=e=>e?.hp>0&&!e.inactive&&!e.untargetable&&!e.intangible;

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
 let target=null,runtime=null;
 function clear(){if(target&&box)box.style.display='none';target=null;runtime=null;return null;}
 function update({game,camera,origin,direction,viewport,enabled=true,enemies=game?.enemies||[]}={}){
  if(!enabled||!permitted(game)||!camera||!origin||!direction)return clear();
  if(runtime!==game)clear();
  forward.copy(direction).normalize();
  if(!forward.lengthSq())return clear();
  camera.updateMatrixWorld?.();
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
    if(blocked(game,origin,candidate)||traceEnemyHit&&!traceEnemyHit(origin,candidate,e))continue;
    depth=dist;return cos-.00001*dist;
   }
   return null;
  };
  if(target&&enemies.includes(target)&&eligible(target)!==null){best=target;bestDepth=depth;point.copy(candidate);projection.copy(ndc);}
  if(!best)for(const e of enemies){
   const next=eligible(e);
   if(next===null||next<=score)continue;
   best=e;score=next;bestDepth=depth;point.copy(candidate);projection.copy(ndc);
  }
  if(!best)return clear();
  target=best;runtime=game;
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
  if(!runtime.enemies?.includes(target)||!living(target))return clear(),fallback;
  if(blocked(runtime,origin,point)||traceEnemyHit&&!traceEnemyHit(origin,point,target))return clear(),fallback;
  return corrected.copy(point).sub(origin).normalize();
 }
 function fire(game,held,dt,origin,direction){
  const next=directionFor(origin,direction);
  game.suit6CentralRay=next!==direction;
  try{return game.trigger(held,dt,origin,next);}finally{game.suit6CentralRay=false;}
 }
 return {update,directionFor,fire,clear,dispose(){clear();box?.remove();},get target(){return target;}};
}
