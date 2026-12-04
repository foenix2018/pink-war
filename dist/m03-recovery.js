// Display-only geometry for the M03 recovery scene. The mission still owns
// the trailer's authored path, timing, checkpoint and parked obstacle.
export const M03_RECOVERY = Object.freeze({
 x:89, z:-70.30, hx:.58, hz:.58, height:1.04,
 cableOutlet:Object.freeze({x:89,y:.65,z:-69.72}),
 hitch:Object.freeze([6.67,1.02,0])
});
export function m03TrailerPose(trailer,progress){
 const u=Math.max(0,Math.min(1,progress));
 return {x:trailer.x+9*u,z:trailer.z-9*u,yaw:.1+u*(Math.PI/2-.1)};
}
export function m03TrailerHitch(pose){
 const [x,y,z]=M03_RECOVERY.hitch, c=Math.cos(pose.yaw),s=Math.sin(pose.yaw);
 return {x:pose.x+x*c+z*s,y,z:pose.z-x*s+z*c};
}
