// Level 20 / Secours: fixtures around the existing Blender turbine. No new
// interaction or collision geometry. Floor work is flush; overhead work sits above the walk.
export function planRelayServices(room,story){
 const machine=story.find(p=>p.id==='story-2-0'&&p.kind==='turbine');
 if(room?.id!=='sector-2'||!machine)return null;
 return {machine,deck:machine.y,roof:room.height+room.h,axisZ:machine.z,
  plateWidth:.31,platePitch:.81,plateDepth:.788,
  serviceX:machine.x-machine.w/2-.245,
  tram:[machine.x-2.67,machine.x+2.67],
 };
}
export function renderRelayServices(room,story,{box,beam,light,craneBox=box,craneBeam=beam}){
 const p=planRelayServices(room,story);
 if(!p)return {plates:0,lifters:0,parts:0};
 const {machine:m,deck,roof,axisZ,plateWidth,platePitch,plateDepth,serviceX,tram:[left,right]}=p;
 let parts=0;
 const B=(...a)=>{box(...a);parts++;};
 const CB=(...a)=>{craneBox(...a);parts++;};
 const CM=(...a)=>{craneBeam(...a);parts++;};
 const mantle=roof-1.11;
 // Three supports span between actual roof and bolted load rail.
 CB((left+right)*.5,mantle,axisZ,right-left,.25,.115,'steel');
 for(const dy of [-.149,.149])CB((left+right)*.5,mantle+dy,axisZ,right-left,.061,.46,'dark');
 for(const x of [left+.34,m.x+.19,right-.34]){
  CB(x,roof-.034,axisZ,.66,.077,.79,'steel');
  for(const z of [axisZ-.24,axisZ+.24])CM([x,mantle+.138,z],[x,roof-.06,z],.081,'steel','cyl');
  CB(x,mantle+.196,axisZ,.32,.107,.63,'steel');
 }
 // The parked carriage has no hook or swinging load in the game's route.
 const tx=m.x+.81;
 for(const z of [axisZ-.191,axisZ+.191]){
  CB(tx,mantle-.16,z,.63,.307,.13,'dark');
  for(const x of [tx-.211,tx+.211]){
   CM([x,mantle-.06,z-.077],[x,mantle-.06,z+.077],.187,'steel','cyl');
  }
 }
 CB(tx,mantle-.346,axisZ,.54,.129,.45,'bluePanel');
 CB(tx,mantle-.426,axisZ,.33,.068,.28,'dark');
 CB(tx+.333,mantle-.278,axisZ,.109,.115,.174,'yellowPaint');
 // Five access lids along the shallow cable trench next to the original plinth.
 for(let i=0;i<5;i++){
  const z=axisZ-1.12+i*platePitch;
  B(serviceX,deck+.067,z,plateWidth,.016,plateDepth,'dark');
  B(serviceX,deck+.080,z,plateWidth-.032,.014,plateDepth-.034,'grate');
  for(const u of [-.106,.106])B(serviceX+u,deck+.091,z,.034,.007,.13,'steel');
 }
 // Floor paint indicates the equipment footprint; no curb or ledge in the aisle.
 for(const x of [m.x-2.395,m.x+2.395]){
  for(const [z,len] of [[axisZ-1.45,.42],[axisZ+.69,.55],[axisZ+1.50,.32]]){
   B(x,deck+.068,z,.081,.013,len,'yellowPaint');
  }
 }
 for(const x of [m.x-1.98,m.x+1.98])B(x,deck+.068,axisZ+1.49,.72,.013,.081,'yellowPaint');
 for(const x of [m.x-1.62,m.x+1.65]){
  const z=axisZ+.22;
  B(x,mantle-.212,z,.77,.081,.268,'steel');
  B(x,mantle-.266,z,.54,.032,.136,'warm');
  light?.(x,mantle-.36,z+.21,0xffd5a5,34,11);
 }
 return {plates:5,lifters:1,parts,minClearance:mantle-.47-deck};
}
