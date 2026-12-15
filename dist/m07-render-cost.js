// The conservative forest frustum already has ample margin. Reuse an identical
// sight list at rest; refresh on small movements and immediately on a fast turn
// or a teleport. This does not change any vegetation distance or LOD threshold.
export function makeM07PlantViewGate(){
 let left=0,age=1,latest=null,updates=0;
 return {
  shouldRefresh(camera,dt,aspect,force=false){
   left-=dt;age+=dt;
   const {x,y,z}=camera.position,q=camera.quaternion;
   if(!latest||force||latest.aspect!==aspect){
    latest={x,y,z,qx:q.x,qy:q.y,qz:q.z,qw:q.w,aspect};left=.1;age=0;updates++;return true;
   }
   const dx=x-latest.x,dy=y-latest.y,dz=z-latest.z,d2=dx*dx+dy*dy+dz*dz;
   const alignment=Math.abs(q.x*latest.qx+q.y*latest.qy+q.z*latest.qz+q.w*latest.qw);
   const moving=d2>.0025||alignment<.999998;
   const fast=d2>1.44||alignment<.9993876;
   if(!moving||!(left<=0||(fast&&age>=.044)))return false;
   latest={x,y,z,qx:q.x,qy:q.y,qz:q.z,qw:q.w,aspect};left=.1;age=0;updates++;return true;
  },
  count:()=>updates
 };
}

export function syncM07Device(device){
 const done=!!device.done,active=!!(device.available||device.it.log);
 if(device.renderDone===done&&device.renderActive===active)return false;
 device.renderDone=done;device.renderActive=active;
 device.station.setState(done,active);return true;
}
