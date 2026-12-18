// Chapter 07 footsteps: the terrain kind drawn under a point (the same inputs as terrainMesh in foret.js,
// recomputed here so the 3D world file stays untouched), cached per 1.5 m cell.
import {terrainHeight,riverInfo,waterAt,PATH,PATH_EAST,CENTRE,COURT,CLIFF_Z} from './foret.js?v=m07-mill-126-iphone-127';
import {m07TerrainKind} from './m07-ground-palette.js?v=pierre-strates-1';
const ROAD=[[-104,84],[-70,90],[-40,97],[-10,104]]; // foret.js ROAD (not exported)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function segDistance(list,x,z){
 let best=1e9;
 for(let i=0;i<list.length-1;i++){
  const [ax,az]=list[i],[bx,bz]=list[i+1],dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
  best=Math.min(best,Math.hypot(x-ax-dx*t,z-az-dz*t));
 }
 return best;
}
const inRect=(r,x,z,m=0)=>x>r.x1-m&&x<r.x2+m&&z>r.z1-m&&z<r.z2+m;
const cache=new Map();
export function m07FootKind(x,z,elevation=0){
 const key=Math.round(x/1.5)+','+Math.round(z/1.5);
 let cell=cache.get(key);
 if(!cell){
  const h=terrainHeight(x,z),slope=Math.min(1,(Math.abs(terrainHeight(x+1,z)-h)+Math.abs(terrainHeight(x,z+1)-h))*.55);
  const built=inRect(CENTRE,x,z,1)||inRect(COURT,x,z,1),road=segDistance(ROAD,x,z)<4;
  const path=road?0:Math.min(segDistance(PATH,x,z),segDistance(PATH_EAST,x,z));
  const river=riverInfo(x,z).d;
  cell={kind:m07TerrainKind({slope,river,path,built,cliff:z<CLIFF_Z&&slope>.29}),ground:h,wet:river<8&&waterAt(x,z)-h>.05};
  if(cache.size>4000)cache.clear();
  cache.set(key,cell);
 }
 return {kind:cell.kind,wading:cell.wet&&elevation<cell.ground+.5,raised:elevation>cell.ground+.6};
}
