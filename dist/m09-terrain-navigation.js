import {bodyOverlapsHeight,colliderYaw,footprintContains,solidCollider} from './world-collision.js';

// The gardens are suspended above a ravine. Cache the immutable heightfield,
// not the occupied cells: openings still change with the story. Match the
// stock navigation's samples, vertical clearance and ravine cutoff exactly.
export function makeGardenNavigationRaster(surface){
 const heightfields=new Map();
 return (obstacles,{edge=-164,size=165}={})=>{
  const tag=edge+':'+size,cell=2;
  let cache=heightfields.get(tag);
  if(!cache){
   const heights=new Float64Array(size*size),voids=new Uint8Array(size*size);
   for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    const i=z*size+x,y=surface(edge+x*cell,edge+z*cell);
    heights[i]=y;voids[i]=Number(y< -40);
   }
   cache={heights,voids};heightfields.set(tag,cache);
  }
  const {heights,voids}=cache,grid=voids.slice(),body={x:0,z:0,elevation:0,bodyHeight:1.7};
  for(const b of obstacles){
   if(!solidCollider(b)||b.passageDoor||b.walkableSurface)continue;
   const pad=b.navPad??1.3,yaw=colliderYaw(b),c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),hx=b.hx+pad,hz=b.hz+pad;
   const ax=b.shape==='disc'?hx:hx*c+hz*s,az=b.shape==='disc'?hx:hx*s+hz*c;
   const x0=Math.max(0,Math.floor((b.x-ax-edge)/cell)),x1=Math.min(size-1,Math.ceil((b.x+ax-edge)/cell));
   const z0=Math.max(0,Math.floor((b.z-az-edge)/cell)),z1=Math.min(size-1,Math.ceil((b.z+az-edge)/cell));
   for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
    const i=z*size+x;if(grid[i])continue;
    body.x=edge+x*cell;body.z=edge+z*cell;body.elevation=heights[i]+.3;
    if(footprintContains(b,body.x,body.z,pad)&&bodyOverlapsHeight(body,b))grid[i]=1;
   }
  }
  return grid;
 };
}
