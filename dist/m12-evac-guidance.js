import {m12RailParts} from './m12-open-rails.js';

// Fit directional egress lights onto the existing middle rail, at posts
// rather than unsupported points between the posts. No additional lamps in
// the scene's dynamic light pool.
export function planEvacRailLights(decks,rails){
 const all=[];
 const equal=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-6);
 for(const index of [31,32,33]){
  const road=decks[index];
  if(!road)continue;
  for(const [side,[a,b]] of road.edges.entries()){
   if(!rails.some(([p,q])=>equal(p,a)&&equal(q,b)))continue;
   const posts=m12RailParts(a,b,{road:true}).filter(part=>part.h===.07&&part.material==='gold');
   const [dx,dz]=[b[0]-a[0],b[2]-a[2]],yaw=Math.atan2(dx,dz);
   const facing=(side===0?-1:1);
   // Select authored post tops; avoid doubling the marker at shared ends.
   for(const i of [1,Math.floor(posts.length*.58),posts.length-2]){
    if(i<=0||i>=posts.length-1||all.some(o=>o.index===index&&o.side===side&&o.post===i))continue;
    const [x,y,z]=posts[i].p;
    const into=[Math.cos(yaw)*facing,0,-Math.sin(yaw)*facing];
    all.push({x,y:y-1.15,z,yaw,into,post:i,index,side});
   }
  }
 }
 return all;
}
export function drawEvacRailLights(lights,box){
 for(const l of lights){
  const at=(u,h,v)=>[l.x+Math.cos(l.yaw)*u+Math.sin(l.yaw)*v,l.y+h,l.z-Math.sin(l.yaw)*u+Math.cos(l.yaw)*v];
  const depth=l.into[0]*Math.cos(l.yaw)-l.into[2]*Math.sin(l.yaw);
  box(...at(depth*.033,.585,0),.15,.18,.39,'steel',l.yaw);
  // Mechanical clamp remains visibly wrapped around the rail post.
  for(const v of [-.133,.133])box(...at(depth*.04,.585,v),.205,.195,.055,'dark',l.yaw);
  box(...at(depth*.114,.587,0),.039,.111,.27,'gold',l.yaw);
  box(...at(depth*.137,.587,0),.013,.051,.17,'warm',l.yaw);
 }
}
