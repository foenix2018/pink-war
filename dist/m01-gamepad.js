export const M01_GAMEPAD=Object.freeze({interact:0,jump:11,sprint:10});
// The Gamepad API reports stick deflection, not pressure on the left stick.
// Keep the full remaining analog range after the dead zone.
export function m01StickMotion(x,z){
 const raw=Math.hypot(x,z);
 if(!Number.isFinite(raw)||raw<=.20)return {x:0,z:0,runBlend:0};
 const length=(Math.min(1,raw)-.20)/.80;
 const moveX=x/raw*length,moveZ=z/raw*length;
 const blend=Math.max(0,Math.min(1,(Math.abs(moveZ)-.38)/.52));
 return {x:moveX,z:moveZ,runBlend:blend*blend*(3-2*blend)};
}
export function createM01PadSprint(){
 let active=false;
 return {
  update(stick,pressed,blocked=false){
   if(blocked||!Math.hypot(stick.x,stick.z))active=false;
   else if(pressed)active=!active;
   return active;
  },
  reset(){active=false;}
 };
}
