import {menuPadBlocksGameplay} from './menu-pad-navigation.js';
import {padLook} from './sensitivity-options.js';
const scaleLook=l=>({...l,x:l.x*padLook(),z:l.z*padLook()});
import {createHeldCross,createPadCommandEdges,normalizeDesktopGamepad} from './desktop-input.js';
import {routeControllerEdges} from './controller-journal.js';
import {gamepadTravelMotion} from './gamepad-travel.js';
import {M01_GAMEPAD,m01StickMotion,createM01PadSprint} from './m01-gamepad.js';

const idle={move:{x:0,z:0,runBlend:0},look:{x:0,z:0},sprint:false,fire:false,action:false,reload:false,jump:false,jumpPressed:false,crouchToggle:false,previous:false,next:false,weaponNext:false,pause:false,charge:false,up:false,down:false,left:false,right:false};
export function createM02bisPad(){
 const sprint=createM01PadSprint(),commands=createPadCommandEdges(),cross=createHeldCross();
 let source=null,fireBlocked=true;
 function reset(){source=null;commands.reset();sprint.reset();cross(false,0);fireBlocked=true;}
 return {
  poll(pad,{menu=false,hidden=false,dt=1/60}={}){
   pad=normalizeDesktopGamepad(pad);
   if(!pad?.connected||!(pad.axes?.length>=4)||!(pad.buttons?.length>=16)||hidden){reset();return idle;}
   const id=pad.index??0;
   if(source!==id){reset();source=id;}
   const press=i=>!!pad.buttons[i]?.pressed;
   const {edges}=commands.read(pad,dt,{menu});
   const consumed=menuPadBlocksGameplay(pad)||!menu&&routeControllerEdges(edges);
   const pause=edges.has('pause');
   if(consumed){commands.suppressSquare();cross(false,0);fireBlocked=true;return idle;}
   const repeatCross=cross(!menu&&press(M01_GAMEPAD.jump),dt);
   const action=edges.has('interact'),fast=edges.has('sprint'),reload=edges.has('reload'),jumpPressed=edges.has('jump')||repeatCross,crouchToggle=edges.has('crouch');
   const previous=edges.has('up')||edges.has('left'),next=edges.has('down')||edges.has('right');
   const trigger=press(7)||(pad.buttons[7]?.value||0)>.45;
   if(menu)fireBlocked=true;else if(!trigger)fireBlocked=false;
   const motion=gamepadTravelMotion(pad.axes[0],pad.axes[1]);
   const boost=sprint.update(motion,fast,menu);
   return menu?{...idle,action,previous,next,pause,up:edges.has('up'),down:edges.has('down'),left:edges.has('left'),right:edges.has('right')}:{move:motion,look:scaleLook(m01StickMotion(pad.axes[2],pad.axes[3])),sprint:boost,fire:trigger&&!fireBlocked,action,reload,jump:press(M01_GAMEPAD.jump),jumpPressed,crouchToggle,previous:false,next:false,weaponNext:edges.has('next'),pause,charge:edges.has('charge'),melee:edges.has('melee')};
  },
  reset
 };
}
