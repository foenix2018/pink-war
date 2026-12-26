import * as T from './vendor/three.webgpu.min.js';
import {updateRempartRotor,rempartShotTube,recordRempartShot} from './rempart-profile.js';
import {enemyVolley} from './enemy-combat.js';

// A harmless gallery demonstration using the actual game rig and rotary clock.
// This state belongs only to the viewer; no projectiles or damage enter a mission.
export function createRempartGalleryDemo(root,{elite=false,source='REMPART B-11 · bunker mobile · huit tubes rotatifs · 400 PV de base'}={}){
 const enemy={form:'bulwark',elite,ranged:true,awareness:'patrol',aimPitch:-.46,aimYaw:0};
 const volley=enemyVolley(11,'bulwark'),period=1.8,lead=.25;
 const flash=new T.Mesh(new T.SphereGeometry(.045,8,6),new T.MeshBasicMaterial({color:0xff9a62,toneMapped:false,transparent:true,opacity:.95,depthWrite:false}));
 flash.name='B-11 / éclat de démonstration';flash.visible=false;root.add(flash);
 let clock=0,start=0,nextShot=0,firing=false,disposed=false;
 const setFiring=enabled=>{if(disposed)return false;firing=!!enabled;start=clock;nextShot=0;enemy.rempartShot=null;enemy.lastShotAt=-99;flash.visible=false;return firing;};
 const animate=(_t,dt=.016)=>{
  if(disposed)return;clock+=Math.min(.10,Math.max(0,Number.isFinite(dt)?dt:.016));
  const age=clock-start,cycle=age%period,spooling=firing&&cycle<lead+(volley.count-1)*volley.gap+.22;
  updateRempartRotor(enemy,clock,spooling);
  enemy.awareness=firing?'engaged':'patrol';enemy.aimPitch+=( (firing?.08:-.46)-enemy.aimPitch)*(1-Math.exp(-7*Math.min(.10,Math.max(0,dt||0))));
  root.userData.animate(clock,0,false,enemy,clock);
  const due=Math.floor(nextShot/volley.count)*period+lead+(nextShot%volley.count)*volley.gap;
  if(firing&&age>=due){const tube=rempartShotTube(enemy),bore=root.userData.muzzle(tube.index);recordRempartShot(enemy,clock,tube,bore.origin);enemy.lastShotAt=clock;nextShot++;}
  const last=enemy.rempartShot,shotAge=last?clock-last.time:99;
  flash.visible=firing&&shotAge<.075;
  if(flash.visible){const bore=root.userData.muzzle(last.index);flash.position.copy(root.worldToLocal(bore.origin));flash.scale.setScalar(Math.max(.2,1-shotAge/.075));flash.material.opacity=1-shotAge/.075;}
 };
 return {root,front:true,source,rempart:true,animate,setFiring,isFiring:()=>firing,dispose:()=>{if(disposed)return;disposed=true;flash.removeFromParent();flash.geometry.dispose();flash.material.dispose();root.userData.dispose?.();}};
}
