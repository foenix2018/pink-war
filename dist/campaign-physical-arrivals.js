export const PHYSICAL_ARRIVAL_SECONDS=2.25;
// Traverse a real entrance only if every sampled footprint and floor is valid.
// Portal remains the story fallback when the passage is obstructed or observed.
export function planPhysicalArrival(game,enemy,ingress){
 if(!ingress||!Array.isArray(ingress.points)||ingress.points.length<2||typeof game.blocked!=='function')return null;
 const y=enemy.homeHeight??0,p=game.player,r=Math.min(.95,enemy.radius??.75);
 const points=ingress.points.map(([x,z])=>({x,y,z}));
 if(points.some(q=>![q.x,q.z].every(Number.isFinite)))return null;
 const first=points[0],last=points.at(-1),eye={x:p.x,y:(p.elevation??0)+1.55,z:p.z};
 if(Math.hypot(first.x-p.x,first.z-p.z)<11||Math.hypot(last.x-p.x,last.z-p.z)<8)return null;
 if(!game.blocked(eye,{...first,y:y+1})||!game.blocked(eye,{...first,y:y+2}))return null;
 let length=0;const segments=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dist=Math.hypot(b.x-a.x,b.z-a.z);
  if(dist<.01)return null;
  const samples=Math.ceil(dist/.32);
  for(let n=0;n<=samples;n++){
   const k=n/samples,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k;
   const floor=game.surfaceHeight?.(x,z,game.time,y+.35);
   if(!Number.isFinite(floor)||Math.abs(y-floor)>.20||Math.hypot(x-p.x,z-p.z)<7)return null;
   if(game.obstacles?.some(o=>!o.walkableSurface&&!o.shotOnly&&!o.verticalOnly&&Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r&&y+.08<(o.y||0)+o.height&&y+1.2>(o.y||0)))return null;
  }
  segments.push({a,b,from:length,to:length+dist,dist});length+=dist;
 }
 return {segments,length,first,last,duration:Math.max(PHYSICAL_ARRIVAL_SECONDS,length/4.5)};
}
export function samplePhysicalArrival(path,t){
 const d=Math.min(path.length,Math.max(0,t*path.length)),s=path.segments.find(v=>d<=v.to)??path.segments.at(-1),k=(d-s.from)/s.dist;
 return {x:s.a.x+(s.b.x-s.a.x)*k,z:s.a.z+(s.b.z-s.a.z)*k,yaw:Math.atan2(s.b.x-s.a.x,s.b.z-s.a.z),vx:(s.b.x-s.a.x)*path.length/(s.dist*path.duration),vz:(s.b.z-s.a.z)*path.length/(s.dist*path.duration)};
}

// Station defenders already in a secluded part of the next sector are not
// reinforcements: keep the original position, orientation and quiet AI.
export function preferCampaignPatrol(game,enemy){
 if(!game.campaignArrivalPolicy||!enemy||enemy.boss)return false;
 const p=game.player,y=enemy.elevation??0;
 if(game.time>0&&(Math.hypot(enemy.x-p.x,enemy.z-p.z)<15||!game.blocked?.({x:p.x,y:(p.elevation??0)+1.55,z:p.z},{x:enemy.x,y:y+1,z:enemy.z})))return false;
 Object.assign(enemy,{arrivalPending:false,arrivalVisible:true,awareness:'patrol',lastSeenAt:-999,alertedUntil:0,lastKnownX:enemy.x,lastKnownZ:enemy.z,lastKnownHeight:enemy.homeHeight??0});
 return true;
}
