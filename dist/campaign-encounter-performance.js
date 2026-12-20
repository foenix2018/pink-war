import {colliderYaw,footprintContains,solidCollider} from './world-collision.js';

// The stock campaign navigator is a 2D ground grid even though traversal includes
// floors and ramps. Replicate its exact ground filter and cell centers. Never
// install this raster on a navigator configured with a heightfield.
export function rasterizeCampaignGround(obstacles,{size=99,edge=-98}={}){
 const solid=new Uint8Array(size*size),cell=2;
 for(const b of obstacles){
  if(!solidCollider(b)||b.passageDoor||b.walkableSurface||!b.slope&&(b.y||0)>=2)continue;
  const pad=b.navPad??1.3,yaw=colliderYaw(b),c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
  const hx=b.hx+pad,hz=b.hz+pad;
  const ax=b.shape==='disc'?hx:hx*c+hz*s,az=b.shape==='disc'?hx:hx*s+hz*c;
  // Include boundary cells even in the presence of roundoff; the exact shared
  // footprint predicate still decides whether each center is occupied.
  const x0=Math.max(0,Math.floor((b.x-ax-edge)/cell)),x1=Math.min(size-1,Math.ceil((b.x+ax-edge)/cell));
  const z0=Math.max(0,Math.floor((b.z-az-edge)/cell)),z1=Math.min(size-1,Math.ceil((b.z+az-edge)/cell));
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
   const j=z*size+x;
   if(!solid[j]&&footprintContains(b,edge+x*cell,edge+z*cell,pad))solid[j]=1;
  }
 }
 return solid;
}

// One untouched actor at a time during the existing arrival charge, not at
// reveal. Key by the entity object so a restart never reuses a dead rig.
export function createArrivalModelWarmup(build,discard,{limit=8}={}){
 const prepared=new Map(),unavailable=new WeakSet();
 const count={prepared:0,reused:0,immediate:0,peak:0};
 return {
  tick(enemies){
   for(const [entity,model] of prepared)if(!enemies.includes(entity)){prepared.delete(entity);discard(model);}
   if(prepared.size>=limit)return;
   for(const e of enemies){
    if(!e.arrivalPending||e.arrivalVisible||prepared.has(e)||unavailable.has(e))continue;
    const model=build(e);
    if(model){prepared.set(e,model);count.prepared++;count.peak=Math.max(count.peak,prepared.size);}
    else unavailable.add(e);
    break;
   }
  },
  take(e){
   if(prepared.has(e)){const model=prepared.get(e);prepared.delete(e);count.reused++;return model;}
   count.immediate++;return build(e);
  },
  reset(){for(const model of prepared.values())discard(model);prepared.clear();},
  stats:()=>({...count,waiting:prepared.size})
 };
}
