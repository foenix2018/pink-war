// The terminal and operator are on opposite sides of the physical bench edge.
// Positions below are in the original apartment frame; V3 translates them together.
export const ROBOT_WORKSHOP_LOCATION=Object.freeze({x:8.93,y:.95,z:-1.24});
export const ROBOT_WORKSHOP_FACE=Object.freeze({dx:0,dy:.118,dz:.690});
export const ROBOT_WORKSHOP_APPROACH=Object.freeze({
 x:ROBOT_WORKSHOP_LOCATION.x,y:0,z:.48,radius:.74,
 face:Object.freeze({x:ROBOT_WORKSHOP_LOCATION.x,z:ROBOT_WORKSHOP_LOCATION.z+ROBOT_WORKSHOP_FACE.dz})
});
export const robotKeySide=id=>id==='gab-1'?-1:id==='car-14'?1:0;
export function isAtRobotConsole(p,s){
 const d=Math.hypot(p.x-s.x,p.z-s.z),y=p.elevation??p.y??0;
 return d<s.radius&&Math.abs(y-(s.y??0))<.32&&(!s.face||p.z>s.face.z+.64);
}
