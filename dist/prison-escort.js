// Authored interlude choreography in Blender scene coordinates; no change to
// campaign inventory, damage rules or the player's equipment.
export const PRISON_ESCORT_COVER=Object.freeze({x:2.73,z:-41.05});
const WALK=[
 ['cell',4.35,-37,1.9],['rendezvous',2.45,-37,1.9],
 ['corridor',.95,-37,2.1],['approach-cover',.95,-41.05,2.1],
 ['enter-cover',PRISON_ESCORT_COVER.x,PRISON_ESCORT_COVER.z,1.72],
 ['cover',PRISON_ESCORT_COVER.x,PRISON_ESCORT_COVER.z,0],
 ['leave-cover',.95,-41.05,1.72],['safe',.95,-50.1,2.1]
];
const ENDPOINT={9:{x:.95,z:-61.7},10:{x:.95,z:-80.1}};
const HOLD=.92,COVER_HOLD=3.0;
const still=()=>({vx:0,vz:0});
const near=(a,b,r=.075)=>Math.hypot(a.x-b.x,a.z-b.z)<=r;
const supported=(pos,player)=>Math.abs((player?.elevation??player?.y??0)-(pos.y||0))<.8&&near(pos,player||{x:Infinity,z:Infinity},2.05);
export function createPrisonEscort(){
 let index=0,armed=false,progress=0,coverTime=0,ready=false,handovers=0,mode='captivity';
 function reset(stage=0,handed=stage>=8){index=0;armed=stage>=9||stage===8&&!!handed;progress=0;coverTime=0;ready=false;handovers=0;mode=stage<8?'captivity':stage===8?'cell':'departure';}
 function beginRelease(){reset(7);mode='cell';}
 function move(pos,goal,dt,speed,free){
  if(dt<=0)return still();
  const dx=goal.x-pos.x,dz=goal.z-pos.z,d=Math.hypot(dx,dz);if(d<=.045)return still();
  const n=Math.min(d,speed*dt),nx=pos.x+dx/d*n,nz=pos.z+dz/d*n;
  if(!free(pos,{x:nx,z:nz,y:pos.y||0}))return still();
  const v={vx:(nx-pos.x)/dt,vz:(nz-pos.z)/dt};pos.x=nx;pos.z=nz;return v;
 }
 const status=(velocity=still(),extra={})=>({velocity,mode,armed,progress,ready,handovers,crouched:mode==='cover',defending:mode==='cover',...extra});
 function step({stage,dt,pos,player,doorOpen,free=()=>true,groupReady=false}){
  dt=Math.max(0,Math.min(.1,Number(dt)||0));if(stage<8){mode='captivity';return status();}
  if(stage>=9){mode='departure';armed=true;return status(move(pos,ENDPOINT[stage]||ENDPOINT[10],dt,2.1,free));}
  if(!doorOpen){mode='cell';return status();}
  let node=WALK[index];if(!node){mode='safe';ready=true;return status();}
  const [name,x,z,speed]=node,goal={x,z};
  // This rendezvous is a played handoff, not a cutscene. Walking away
  // cancels the gesture and it can be restarted without giving a second prop.
  if(name==='rendezvous'&&near(pos,goal)&&!armed){
   if(!supported(pos,player)){mode='rendezvous';progress=0;return status();}
   mode='handoff';progress=Math.min(1,progress+dt/HOLD);
   if(progress<1)return status();
   armed=true;handovers++;index++;mode='handoff';return status(still(),{handed:true});
  }
  if(name==='cover'){
   mode='cover';coverTime+=dt;
   // Let the three released actors get ahead, with a bounded wait so the
   // choreography cannot soft-lock if they are delayed by collisions.
   if((coverTime>=COVER_HOLD&&groupReady)||coverTime>=5){index++;mode='leave-cover';}
   return status();
  }
  mode=name;const velocity=move(pos,goal,dt,speed,free);
  if(near(pos,goal)){
   if(name==='safe'){ready=true;}
   else if(!(name==='rendezvous'&&!armed)){index++;mode=WALK[index]?.[0]||name;}
  }
  return status(velocity);
 }
 return {reset,beginRelease,step,snapshot:()=>({mode,armed,progress,ready,handovers,coverTime})};
}
// Test against the same physical manifest as player/navigation. Do not ignore
// a door merely because the corresponding story checkbox has become true.
export function escortStepClear(from,to,obstacles,r=.24,bodyHeight=1.5){
 const y=from.y||0;const minX=Math.min(from.x,to.x),maxX=Math.max(from.x,to.x),minZ=Math.min(from.z,to.z),maxZ=Math.max(from.z,to.z);
 return !obstacles.some(b=>!b.walkable&&(b.y||0)<y+bodyHeight&&(b.y||0)+(b.height||0)>y+.14&&maxX>b.x-b.hx-r&&minX<b.x+b.hx+r&&maxZ>b.z-b.hz-r&&minZ<b.z+b.hz+r);
}
