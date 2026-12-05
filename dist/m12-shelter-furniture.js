import {civilBuildingParts,civilLocalToWorld} from './rigid-civil-buildings.js';
import {gray,oil,steel,green,blue,beige,red,neutralCase} from './m12-annex-tables.js';
import {collectRoomShotPieces} from './room-prop-shot-pieces.js';

export function drawM12AnnexCot(p){
   p.shell([0,.52,0],[.69,.13,1.94],gray);
   for(const u of [-.29,.29])for(const w of [-.73,.73]){
    p.cyl([u,.12,w],[.073,.073,.052],oil,{rz:Math.PI/2});
    p.cyl([u,.342,w],[.036,.045,.388],steel,{rz:u>0?.15:-.15});
   }
   p.shell([0,.64,-.10],[.65,.16,1.62],green);p.shell([0,.748,-.65],[.54,.121,.4],beige,{rx:-.12});
   for(const u of [-.39,.39]){p.box([u,.81,0],[.045,.047,1.26],gray);for(const w of [-.53,.53])p.box([u,.73,w],[.047,.18,.052],steel);}
   p.shell([0,.755,.44],[.57,.081,.54],blue);
   neutralCase(p,.04,.68,.01,.28);
}

export function drawM12CampCot(p,f,hospital){
   for(const a of [-1,1])for(const b of [-1,1]){
    p.shell([a*.269,.061,b*f.d*.37],[.118,.117,.137],oil);
    p.box([a*.270,.292,b*f.d*.366],[.07,.449,.066],steel);
   }
   p.shell([0,.516,0],[.69,.115,f.d*.94],steel);
   p.shell([0,.620,0],[.678,.14,f.d*.91],hospital?green:gray);
   p.shell([0,.731,-f.d*.28],[.558,.104,f.d*.23],beige);
   p.shell([0,.725,f.d*.167],[.645,.084,f.d*.46],hospital?green:red);
   if(hospital)for(const a of [-1,1]){
    p.box([a*.326,.642,0],[.034,.137,f.d*.78],steel);
    p.box([a*.32,.744,.377],[.047,.139,.064],gray);
   }else{
    p.cyl([0,.783,f.d*.30],[.085,.087,.583],steel,{rz:Math.PI/2});
    p.box([0,.754,f.d*.311],[.045,.115,.134],gray);
   }
}

export function drawM12RackFrame(p,rack){
   p.box([0,.92,0],[rack.w,1.84,.052],oil);
   for(const a of [-1,1])p.box([a*(rack.w/2-.022),.93,.23],[.053,1.86,.494],steel);
}

export function drawM12RackCase(p,i){
   neutralCase(p,0,0,0,.465);
   p.box([0,.274,0],[.349,.014,.249],i%2?beige:green);
}
export function m12CampFurnitureShots(sites,colliders){
 const models=new Map();
 for(const s of sites){
  const parts=civilBuildingParts(s).parts,yaw=(s.heading??0)*Math.PI/2;
  for(const f of parts.filter(p=>p.id.startsWith('cot-base-'))){
   models.set('civil-'+s.id+'/'+f.id,collectRoomShotPieces(civilLocalToWorld(s,f.u,0,f.v),yaw,p=>drawM12CampCot(p,f,s.profile==='medical')));
  }
  const rack=parts.find(p=>p.id==='rack-body');
  if(!rack)continue;
  // The actual frame and back panel remain solid. Shelves and front posts
  // are rendered by the civil kit, so add those same authored sizes here.
  models.set('civil-'+s.id+'/rack-body',collectRoomShotPieces([s.x,s.y,s.z],yaw,p=>{
   const offset=(u,y,v)=>({
    box:([a,b,c],...args)=>p.box([u+a,y+b,v+c],...args),
    shell:([a,b,c],...args)=>p.shell([u+a,y+b,v+c],...args)
   });
   drawM12RackFrame(offset(rack.u,0,rack.v-.22),rack);
   for(const f of parts.filter(f=>f.id==='rack-shelf'||f.id==='rack-stanchion'))p.box([f.u,f.y,f.v],[f.w,f.h,f.d],steel);
   parts.filter(f=>f.id==='supply-case').forEach((f,i)=>drawM12RackCase(offset(f.u,f.y-.146,f.v),i));
  }));
 }
 return colliders.map(c=>models.has(c.id)?{...c,...models.get(c.id)}:c);
}

export function m12AnnexCotShots(plan,colliders){
 const models=new Map(plan.furniture.filter(f=>f.kind==='medical').map(f=>[
  f.id,collectRoomShotPieces([f.x,f.y,f.z],0,drawM12AnnexCot)
 ]));
 const used=new Set();
 return colliders.map(c=>{
  const id=c.id?.replace(/-part-\d+$/,'');
  if(!models.has(id))return c;
  if(used.has(id))return {...c,ballistic:false};
  used.add(id);
  return {...c,...models.get(id)};
 });
}
