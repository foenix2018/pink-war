import {railCollision} from './world-collision.js';
// The forum soffit remains at y=-.77. This floor has its own structure and
// stays visible in cutaway, since it is an actual walking level.
const deck=(id,x1,z1,x2,z2)=>Object.freeze({id,y:0,x1,z1,x2,z2});
export const FORUM_BRIDGE_DECKS=Object.freeze([
 deck('forum-toit-marchable',-26.65,17,-9,27),
 deck('jonction-forum-repos',-22,27,-16,28.5),
 deck('repos-toit-marchable',-25.8,28.5,-11,36.3),
 deck('repos-palier-extérieur',-11,34.94,-7.10,36.30)
]);
export const FORUM_BRIDGE_OPENING=Object.freeze([-22,-16]);
export const FORUM_BRIDGE_STAIR=Object.freeze({id:'volée-forum-repos',x:-8.05,zTop:34.94,zBottom:24.73,high:0,low:-4.6,steps:27,width:1.88});
export const FORUM_BRIDGE_ROUTE=Object.freeze([
 Object.freeze({x:-8.05,z:35.64,elevation:0}),Object.freeze({x:-8.05,z:23.87,elevation:-4.6})
]);
export function forumStairAt(x,z,padding=0){
 const s=FORUM_BRIDGE_STAIR;
 return Math.abs(x-s.x)<=s.width/2+padding+1e-6&&z>=s.zBottom-1e-6&&z<=s.zTop+1e-6;
}
export function forumStairHeight(z){
 const s=FORUM_BRIDGE_STAIR;
 const i=Math.max(0,Math.min(s.steps,Math.floor((z-s.zBottom)/(s.zTop-s.zBottom)*s.steps+1e-6)+1));
 return s.low+(s.high-s.low)*i/s.steps;
}
export function forumBridgeRails(){
 const rails=[],s=FORUM_BRIDGE_STAIR;
 for(const a of FORUM_BRIDGE_DECKS){
  for(const [across,at,lo,hi,out] of [[true,a.z1,a.x1,a.x2,-1],[true,a.z2,a.x1,a.x2,1],[false,a.x1,a.z1,a.z2,-1],[false,a.x2,a.z1,a.z2,1]]){
   const covered=[];
   for(const b of FORUM_BRIDGE_DECKS)if(a!==b){
    const where=at+out*.005;
    if(across&&b.z1<where&&b.z2>where)covered.push([b.x1,b.x2]);
    if(!across&&b.x1<where&&b.x2>where)covered.push([b.z1,b.z2]);
   }
   if(across&&Math.abs(at-17)<.001){
    // Existing street rail serves the rest of this shared edge.
    continue;
   }
   if(across&&Math.abs(at-s.zTop)<.001)covered.push([s.x-s.width/2,s.x+s.width/2]);
   let head=lo;
   const emit=(l,r)=>{if(r-l>.075)rails.push({y:0,a:across?[l,at]:[at,l],b:across?[r,at]:[at,r]});};
   for(const [l,r] of covered.sort((v,w)=>v[0]-w[0])){
    if(r<=head||l>=hi)continue;emit(head,Math.max(head,l));head=Math.max(head,Math.min(hi,r));
   }emit(head,hi);
  }
 }
 return rails;
}
export function addForumBridgeColliders(layout){
 for(const d of FORUM_BRIDGE_DECKS)layout.colliders.push({id:d.id,kind:'forum-bridge-deck',x:(d.x1+d.x2)/2,z:(d.z1+d.z2)/2,hx:(d.x2-d.x1)/2,hz:(d.z2-d.z1)/2,y:-.54,height:.54,walkableSurface:true,traversalFloor:true});
 for(const r of forumBridgeRails()){
  const [x,z]=r.a,[a,b]=r.b;
  layout.colliders.push({kind:'forum-bridge-rail',x:(x+a)/2,z:(z+b)/2,hx:Math.abs(a-x)/2||.046,hz:Math.abs(b-z)/2||.046,y:0,height:1.13,mantle:false,traversalFloor:true});
 }
 const s=FORUM_BRIDGE_STAIR;
 for(const side of [-1,1]){
  const x=s.x+side*s.width/2;
  layout.colliders.push({...railCollision([x,s.low-.08,s.zBottom],[x,s.high-.08,s.zTop],1.22),kind:'forum-bridge-stair-rail',hx:.05,mantle:false,traversalFloor:true});
 }
}
