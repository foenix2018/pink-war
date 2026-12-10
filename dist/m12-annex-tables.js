import {collectRoomShotPieces} from './room-prop-shot-pieces.js';

export const gray=0x94a2a9,oil=0x303841,steel=0x607688,green=0x5a8073,blue=0x79aabb,beige=0xb9ae8f,red=0xae544c,yellow=0xc3a662;
export function neutralCase(p,x,y,z,w=.44){
  p.shell([x,y+.12,z],[w,.24,.31],steel);p.shell([x,y+.242,z],[w+.03,.045,.33],gray);
  p.box([x,y+.175,z+.164],[w*.3,.053,.019],beige);
  for(const u of [-.26,.26])p.box([x+u*w,y+.144,z+.166],[.04,.073,.023],oil);
}
export function drawM12AnnexTable(p,f){
   for(const u of [-.73,.73])for(const w of [-.39,.39])p.box([u,.448,w],[.079,.896,.075],steel);
   p.shell([0,.899,0],[1.73,.072,.95],gray);
   if(f.kind==='bench'){
    neutralCase(p,-.39,.94,.068,.62);
    p.cyl([.38,1.055,-.05],[.095,.12,.224],oil,{rz:Math.PI/2});
    p.loop([.48,1.055,-.05],[.082,.021],gray,{rx:Math.PI/2,rz:Math.PI/2});
    for(const u of [.15,.28,.41,.54])p.box([u,.966,.238],[.035,.035,.28],gray,{rz:.07});
   }else if(f.room==='assaut'){
    p.shell([-.17,1.006,.02],[1.12,.13,.64],oil);
    p.shell([-.17,1.282,-.189],[.97,.41,.13],steel);
    p.box([-.17,1.29,-.113],[.88,.327,.035],oil);
    for(const u of [-.47,-.28,-.09,.10])p.box([u,1.29,-.092],[.133,.182,.014],blue);
    for(const z of [.10,.18,.26])for(const x of [-.48,-.35,-.22,-.09,.04,.17])
     p.box([x,1.079,z],[.060,.019,.042],gray);
    p.cyl([.57,1.038,-.096],[.085,.098,.193],gray);
    p.cyl([.57,1.145,-.096],[.069,.082,.047],oil);
    p.box([0,.777,0],[1.52,.11,.08],steel);
   }else{
    neutralCase(p,.37,.94,-.098,.63);
    for(let i=0;i<3;i++)p.box([-.35,.952+i*.019,.112],[.51,.018,.32],i===2?beige:oil);
    p.box([-.49,1.028,.116],[.088,.025,.146],blue);
   }
}

export function m12AnnexTableCollisions(plan,colliders){
 const tables=plan.furniture.filter(f=>f.kind==='bench'||f.kind==='control');
 const seen=new Set(),cache=new Map(tables.map(f=>[f.id,collectRoomShotPieces([f.x,f.y,f.z],0,p=>drawM12AnnexTable(p,f))]));
 return colliders.map(c=>{
  const id=c.id?.replace(/-part-\d+$/,'');
  if(!cache.has(id))return c;
  if(seen.has(id))return {...c,ballistic:false};
  seen.add(id);
  // Keep the existing movement pieces; only their combined shot model changes.
  return {...c,...cache.get(id)};
 });
}
