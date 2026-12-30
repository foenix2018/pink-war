import {reshapeN15Walls} from './m15-v103-architecture-spec.js';
import {lateRoomShotCollisions} from './late-room-shot-collisions.js';
import {chapterSpaceCollisions} from './campaign-space-plan.js';
import {renderCampaignSpaces} from './campaign-space-render.js';
import * as L from './m15-layout.js?v=103';
const THEMES={lab:['CHIMIE / ANALYSES','BIOLOGIE CELLULAIRE','PRÉPARATION STÉRILE','OBSERVATION'],archives:['REGISTRES PHYSIQUES','CONSERVATION','LECTURE / INDEX','TRANSFERTS'],data:['BAIES DE CALCUL','RÉSEAU OPTIQUE','STOCKAGE','SUPERVISION'],destruct:['CONTRÔLE THERMIQUE','CIRCUITS SECONDAIRES','ISOLATION','MAINTENANCE'],pods:['SURVEILLANCE BIOLOGIQUE','ASSISTANCE / STASE']};
const TYPES={lab:'bench',archives:'archive',data:'server',destruct:'control',pods:'medical'};
const solid=(id,room,x,z,y,w,d,h,kind='partition')=>({id,room,x,z,y,w,d,h,kind});
const overlaps=(a,b,pad=.0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+pad&&Math.abs(a.z-b.z)<(a.d+b.d)/2+pad&&a.y<b.y+b.h&&b.y<a.y+a.h;
const distance=(p,x,z)=>Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w/2),Math.max(0,Math.abs(z-p.z)-p.d/2));
function routeSamples(){
 const paths=[...L.GUIDES.map(g=>g.map(p=>[p.x,p.z,p.y])),...L.EXPLORATION.map(r=>r.points)];
 return paths.flatMap(path=>path.slice(1).flatMap((b,i)=>{const a=path[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5));return Array.from({length:n+1},(_,j)=>a.map((v,k)=>v+(b[k]-v)*j/n));}));
}
let cached=null;
export function spacePlan(){
 if(cached)return cached;
 const walls=[],doors=[],furniture=[],shelters=[],rooms=[],routes=routeSamples(),units=[...L.INTERACTIONS,...L.SUPPLIES,...Object.values(L.ENCOUNTERS).flat(),...Object.values(L.REINFORCEMENTS).flat()];
 const occupied=()=>[...L.SOLIDS,...walls,...furniture];
 const safe=(p,pad=.35)=>!occupied().some(o=>overlaps(p,o,pad))&&!routes.some(([x,z,y])=>Math.abs(y-p.y)<2&&distance(p,x,z)<1.55)&&!units.some(o=>Math.abs((o.y||0)-p.y)<2&&distance(p,o.x,o.z)<1.5);
 const W=(id,r,x,z,w,d,h=4.4,y=r.height)=>solid(id,r.id,x,z,y,w,d,h);
 // Each room has a central cross-shaped circulation spine and independently accessible side labs.
 for(const r of L.ROOMS){
  const halfX=r.w/2-.31,halfZ=r.d/2-.31,H=4.4,innerX=r.id==='pods'?10:8,innerZ=r.id==='pods'?10:7.6,indices=r.id==='pods'?[[ -1,1],[1,1]]:[[-1,-1],[-1,1],[1,-1],[1,1]];
  for(let i=0;i<indices.length;i++){
   const [q,k]=indices[i],id=r.id+'-suite-'+i,title=THEMES[r.id][i],x=r.x+q*innerX,z0=innerZ,z1=halfZ,mid=(z0+z1)/2,gap=Math.min(3.8,z1-z0-1.6),a=mid-gap/2,b=mid+gap/2;
   const pieces=[W(id+'-cross',r,r.x+q*(innerX+halfX)/2,r.z+k*innerZ,halfX-innerX,.28,H),W(id+'-jamb-a',r,x,r.z+k*(z0+a)/2,.28,a-z0,H),W(id+'-jamb-b',r,x,r.z+k*(b+z1)/2,.28,z1-b,H),W(id+'-header',r,x,r.z+k*mid,.28,gap,H-3.1,r.height+3.1)];
   // Wall intersections at outer perimeter are intentional. The walking lane and spawns must remain clear.
   for(const p of pieces)if(p.y<r.height+2&&routes.some(([xx,zz,y])=>Math.abs(y-p.y)<2&&distance(p,xx,zz)<1.3))throw Error('partition crosses guide '+p.id);
   walls.push(...pieces);doors.push({id:id+'-door',room:r.id,title,x,z:r.z+k*mid,y:r.height,axis:'z',gap,h:3.1,side:-q,pocket:Math.min(.85,a-z0,b-z1<0?z1-b:1),style:'internal'});
   rooms.push({id,room:r.id,title,x:r.x+q*(innerX+halfX)/2,z:r.z+k*(innerZ+halfZ)/2,y:r.height,w:halfX-innerX,d:halfZ-innerZ,door:{x,z:r.z+k*mid},kind:TYPES[r.id]});
   walls.push(solid(id+'-ceiling',r.id,r.x+q*(innerX+halfX)/2,r.z+k*(innerZ+halfZ)/2,r.height+H,halfX-innerX,.0+halfZ-innerZ,.20,'ceiling'));
   // Put functional furniture inside each side room, in addition to the pre-existing equipment.
   const kind=TYPES[r.id],w=kind==='medical'?1.5:kind==='server'?1.25:2.4,d=kind==='medical'?2.4:kind==='server'?1.2:1.05,h=kind==='server'||kind==='archive'?2.1:1.25;
   let count=0;
   for(const u of [.82,.43,.65,.25])for(const v of [.18,.80,.52]){
    if(count>=2)continue;
    const px=r.x+q*(innerX+(halfX-innerX)*u),pz=r.z+k*(innerZ+(halfZ-innerZ)*v);
    const p=solid(id+'-furn-'+count,r.id,px,pz,r.height,w,d,h,kind);
    if(Math.hypot(px-x,pz-(r.z+k*mid))<3.2||!safe(p,.65))continue;
    furniture.push(p);count++;
   }
   if(count<2&&r.id==='destruct'){
    // Compact secondary maintenance console, in addition to the primary work station.
    for(const u of [.86,.64,.42,.20])for(const v of [.15,.34,.66,.85]){
     if(count>=2)continue;
     const px=r.x+q*(innerX+(halfX-innerX)*u),pz=r.z+k*(innerZ+(halfZ-innerZ)*v);
     const p=solid(id+'-furn-'+count,r.id,px,pz,r.height,1.30,.72,1.25,'control');
     if(Math.hypot(px-x,pz-(r.z+k*mid))<2.8||!safe(p,.48))continue;
     furniture.push(p);count++;
    }
   }
   if(!count)throw Error('unfurnished suite '+id);
  }
  // Existing large facade openings get visible physical door frames, with doors parked open.
  for(const q of [-1,1])for(const axis of ['x','z']){
   const x=r.x+(axis==='z'?q*r.w/2:0),z=r.z+(axis==='x'?q*r.d/2:0),id=r.id+'-entry-'+axis+q;
   doors.push({id,room:r.id,title:r.label.split('·').at(-1).trim().toUpperCase(),x,z,y:r.height,axis,gap:10,h:4.7,side:q,pocket:1.15,style:'main'});
   walls.push(W(id+'-header',r,x,z,axis==='x'?10:.6,axis==='z'?10:.6,r.h-4.7,r.height+4.7));
  }
 }
 // Outdoor spaces need real tactical structure, not featureless empty floors.
 const outdoor={access:'POSTE DE CONTRÔLE',security:'POSTE DE GARDE',arena:'ABRI DE COMBAT',evac:'SECOURS / LOGISTIQUE AEGIS'};
 for(const r of L.FLOORS.filter(f=>outdoor[f.id])){
  for(const q of [-1,1]){
   let made=false;
   for(const u of [.38,.29,.43])for(const v of (r.id==='access'?[-.429]:[-.38,.38,-.16,.16])){
    if(made)continue;
    const x=r.x+q*r.w*u,z=r.z+r.d*v,y=r.height,w=5.8,d=5.0,id=r.id+'-shelter-'+q;
    const footprint=solid(id,r.id,x,z,y,w,d,3.8,'shelter');
    if(!safe(footprint,.6)||Math.abs(x-r.x)<8)continue;
    const back=x+q*w/2,front=x-q*w/2;
    walls.push(W(id+'-back',r,back,z,.28,d,3.4),W(id+'-north',r,x,z-d/2,w,.28,3.4),W(id+'-south',r,x,z+d/2,w,.28,3.4));
    for(const k of [-1,1])walls.push(W(id+'-front-'+k,r,front,z+k*1.95,.28,1.10,3.4));
    walls.push(W(id+'-lintel',r,front,z,.28,2.8,.7,y+2.7));
    doors.push({id:id+'-door',room:r.id,title:outdoor[r.id],x:front,z,y,axis:'z',gap:2.8,h:2.7,side:-q,pocket:.55,style:'shelter'});
    furniture.push(solid(id+'-console',r.id,x+q*1.45,z,y,1.1,1.6,1.25,r.id==='arena'?'control':'bench'));
    walls.push(solid(id+'-ceiling',r.id,x,z,y+3.4,w+.3,d+.3,.28,'ceiling'));
    shelters.push({id,room:r.id,title:outdoor[r.id],x,z,y,w,d});made=true;
   }
   // If a side is already occupied by the aircraft/terrain, retain a functional position on the other side.
  }
 }
 // Tactical low cover next to the central fighting lane, never inside a portal, objective or route.
 const cover=[];
 for(const r of L.FLOORS.filter(f=>['access','security','lab','archives','data','destruct','arena','evac'].includes(f.id))){
  for(const q of [-1,1])for(const k of [-1,1]){
   let made=false;
   for(const dx of [6.4,9.5,12.0])for(const dz of [5,9,13]){
    if(made||dx>r.w/2-2||dz>r.d/2-2)continue;
    const p=solid(r.id+'-cover-'+q+'-'+k,r.id,r.x+q*dx,r.z+k*dz,r.height,2.4,.70,1.35,'cover');
    if(!safe(p,.65))continue;
    furniture.push(p);cover.push(p);made=true;
   }
  }
 }
 cached={walls:reshapeN15Walls(walls),originalWalls:walls,doors,furniture,shelters,rooms,cover};return cached;
}
export function spaceCollisions(){const p=spacePlan();return lateRoomShotCollisions(p,15,chapterSpaceCollisions(p));}
export function renderM15Spaces(plan,api){return renderCampaignSpaces(plan,{...api,floors:L.FLOORS});}
