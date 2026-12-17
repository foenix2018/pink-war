// SP-09 • Spectre. World units in metres, game forward = -Z.
export const SP09=Object.freeze({
 hp:380,range:58,lock:.92,interval:3.85,gripX:.095,gripY:1.55,gripZ:-.26,
 barrel:.875,axisHeight:.067,opticY:1.85
});
export function sp09Muzzle(pitch=0,yaw=0,crouch=0){
 const d=SP09.barrel*Math.cos(pitch)-SP09.axisHeight*Math.sin(pitch);
 return {x:SP09.gripX-d*Math.sin(yaw),
  y:SP09.gripY+SP09.barrel*Math.sin(pitch)+SP09.axisHeight*Math.cos(pitch)-.52*crouch,
  z:SP09.gripZ-d*Math.cos(yaw)};
}
