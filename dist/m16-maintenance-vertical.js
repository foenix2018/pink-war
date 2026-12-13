const railX=33.76, base=12, upper=14.88, span=2.18;
const zTop=-13.72,zJoin=-.88,zFoot=7.20,count=16;
const treadDepth=(zFoot-zJoin)/count,rise=(upper-base)/count;
const part=(id,x,z,y,w,d,h,kind)=>Object.freeze({id,x,z,y,w,d,h,kind});
export const SERVICE_UPPER=Object.freeze({
 x:railX,y:upper,w:span,z1:zTop,z2:zJoin,
 ladder:Object.freeze({x:railX,z:zTop-.10,low:base,high:upper})
});
export const SERVICE_STAIRS=Object.freeze(Array.from({length:count},(_,i)=>
 part('step-'+(i+1),railX,zFoot-(i+.5)*treadDepth,base+(i+1)*rise-.064,span,treadDepth,.064,'tread')));
export const SERVICE_UPPER_SLAB=part('walkway',railX,(zTop+zJoin)*.5,upper-.106,span,zJoin-zTop,.106,'deck');
const deckRails=[-1,1].map(s=>part('upper-rail-'+s,railX+s*(span*.5-.045),(zTop+zJoin)*.5+.03,upper,.065,zJoin-zTop-.085,1.0,'rail'));
const ladderEast=part('top-jamb-east',railX+.84,zTop+.028,upper,.48,.066,1,'rail');
const ladderWest=part('top-jamb-west',railX-.84,zTop+.028,upper,.48,.066,1,'rail');
export const SERVICE_UPPER_RAILS=Object.freeze([...deckRails,ladderEast,ladderWest]);
export const servicePlatformCollisions=()=>{
 const boxes=[...SERVICE_STAIRS,SERVICE_UPPER_SLAB,...SERVICE_UPPER_RAILS];
 const sides=[-1,1].flatMap(s=>SERVICE_STAIRS.map(t=>part(t.id+'-rail-'+s,railX+s*(span*.5-.037),t.z,t.y+t.h,.067,t.d,.99,'rail')));
 return [...boxes,...sides].map(p=>({id:'m16-maint-'+p.id,kind:p.kind==='rail'?'rail':'maintenance-metal',x:p.x,z:p.z,y:p.y,hx:p.w*.5,hz:p.d*.5,height:p.h,surface:'metal',navPad:.03,...(p.kind!=='rail'?{walkableSurface:true,groundSurface:true}:{})}));
};
export const maintenanceLandingReservations=()=>[
 {x:railX,z:zFoot+.78,y:base,hx:1.55,hz:1.18,height:2.1},
 {x:railX,z:zTop-.52,y:base,hx:.98,hz:.85,height:2.1},
];
const walkable=[...SERVICE_STAIRS,SERVICE_UPPER_SLAB];
export function maintenanceUpperSurfaces(x,z){
 if(Math.abs(x-railX)>span*.5+.002||z<zTop-.002||z>zFoot+.002)return [];
 return walkable.filter(p=>Math.abs(p.z-z)<=p.d*.5+.001).map(p=>({id:'m16-maint-'+p.id,height:p.y+p.h,surface:'metal'}));
}
// Positive world Z moves up the ladder; negative world Z moves down. Both approaches
// are tangential to the campaign and require moving into the narrow physical bay.
export function climbMaintenanceLadder(p,{dx,dz,dt}){
 const l=SERVICE_UPPER.ladder, state=p.maintenanceClimb;
 if(state&&(Math.abs(p.x-l.x)>.70||Math.abs(p.z-l.z)>.65)){p.maintenanceClimb=false;return false;}
 if(!state){
  const narrow=Math.abs(p.x-l.x)<.38;
  const bottom=p.grounded&&Math.abs(p.elevation-base)<.16&&p.z>=l.z-.56&&p.z<=l.z+.03&&dz>.004;
  const top=p.grounded&&Math.abs(p.elevation-upper)<.16&&p.z>=zTop&&p.z<=zTop+.53&&dz<-.004;
  if(!narrow||Math.abs(dx)>Math.abs(dz)*.70||(!top&&!bottom))return false;
  p.maintenanceClimb=true;p.elevation=top?upper-.018:base+.018;
 }
 const y=p.elevation+Math.max(-1,Math.min(1,dz/Math.max(.0001,dt*1.1)))*dt*1.22;
 p.x=l.x;p.verticalSpeed=0;p.jumpImpulseX=p.jumpImpulseZ=0;
 if(y<=base||y>=upper){
  const up=y>=upper;p.elevation=up?upper:base;p.z=up?zTop+.48:l.z-.59;
  p.grounded=true;p.maintenanceClimb=false;
 }else{
  p.z=l.z+.055*(y-base)/(upper-base);p.elevation=y;p.grounded=false;
 }
 return true;
}
