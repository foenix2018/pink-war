import {M01_GAMEPAD,m01StickMotion,createM01PadSprint} from './m01-gamepad.js';

const idle={move:{x:0,z:0,runBlend:0},look:{x:0,z:0},sprint:false,fire:false,action:false,reload:false,jump:false,jumpPressed:false,crouchToggle:false,previous:false,next:false};
export function createM02bisPad(){
 const sprint=createM01PadSprint(),held=new Set();
 let source=null,fireBlocked=true;
 function reset(){source=null;held.clear();sprint.reset();fireBlocked=true;}
 return {
  poll(pad,{menu=false,hidden=false}={}){
   if(!pad?.connected||!(pad.axes?.length>=4)||!(pad.buttons?.length>=16)||hidden){reset();return idle;}
   const id=pad.index??0;
   if(source!==id){reset();source=id;}
   const press=i=>!!pad.buttons[i]?.pressed;
   const edge=i=>{const down=press(i),fresh=down&&!held.has(i);if(down)held.add(i);else held.delete(i);return fresh;};
   const action=edge(M01_GAMEPAD.interact),fast=edge(M01_GAMEPAD.sprint),reload=edge(3),jumpPressed=edge(M01_GAMEPAD.jump),crouchToggle=edge(1);
   const up=edge(12),left=edge(14),down=edge(13),right=edge(15);
   const previous=up||left,next=down||right;
   const trigger=press(7)||(pad.buttons[7]?.value||0)>.45;
   if(menu)fireBlocked=true;else if(!trigger)fireBlocked=false;
   const motion=m01StickMotion(pad.axes[0],pad.axes[1]);
   const boost=sprint.update(motion,fast,menu);
   return menu?{...idle,action,previous,next}:{move:motion,look:m01StickMotion(pad.axes[2],pad.axes[3]),sprint:boost,fire:trigger&&!fireBlocked,action,reload,jump:press(M01_GAMEPAD.jump),jumpPressed,crouchToggle,previous:false,next:false};
  },
  reset
 };
}
