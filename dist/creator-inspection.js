import {createWorldShadows} from './world-shadows.js';
import {mountM02Inspection} from './m02-inspection.js';

export function inspectionWaypoints(layout){
 const start=layout.START??{x:0,z:30,yaw:0};
 const height=p=>p.y??0;
 const direction=Number(start.yaw)||0;
 return [
  ['Arrivée',[start.x,height(start)+2.4,start.z],[start.x-Math.sin(direction)*7,height(start)+1.85,start.z-Math.cos(direction)*7]],
  ['Vue aérienne',[start.x+30,height(start)+52,start.z+35],[start.x,height(start),start.z-28]],
  ...(layout.INTERACTIONS??[]).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)).map(p=>[
   p.label??p.title??p.id,[p.x,height(p)+2.25,p.z+2.6],[p.x,height(p)+1.15,p.z],
  ]),
 ];
}

// Draw the exact level scene without starting its mission, AI, checkpoint or damage loops.
export function startCreatorInspection({T,scene,camera,renderer,chapter,characterId,layout,art,waypoints,onError}){
 const controls=mountM02Inspection({T,scene,view:camera,renderer,chapter,characterId,waypoints:waypoints??inspectionWaypoints(layout)});
 document.body.classList.add('pw-creator-inspecting');
 for(const id of ['shade','intro','hud','combatHud','prompt','pwMission','pwSettings']){
  const element=document.getElementById(id);if(element)element.style.display='none';
 }
 document.body.classList.remove('pw-shaded');
 document.documentElement.classList.remove('pw-auto-story');
 const q=new URLSearchParams(location.search);
 const compact=/iPhone|iPad|Android|Quest|Oculus/i.test(navigator.userAgent)||navigator.maxTouchPoints>1;
 const projected=art?.sun?.isDirectionalLight&&(!compact&&q.get('quality')!=='low')
  ?createWorldShadows(T,{scene,renderer,light:art.sun,profile:{artQuality:'low',shadowMoveThreshold:4},direction:art.sun.position.clone()})
  :null;
 let last=0;
 const point={x:0,y:0,z:0,elevation:0};
 async function frame(now){
  const dt=last?Math.min(.055,Math.max(0,(now-last)/1000)):1/60;
  last=now;controls.update(dt);
  point.x=camera.position.x;point.z=camera.position.z;point.y=point.elevation=camera.position.y-1.6;
  try{
   art?.update(now/1000,dt,camera,point,{done:[],time:0,total:1});
   projected?.update(now/1000,point,{revision:0});
   if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
   controls.afterRender();
  }catch(error){
   console.error('Contrôle du niveau',error);
   document.getElementById('m02-inspection')?.remove();
   document.getElementById('intro')?.style.removeProperty('display');
   onError?.(error);return;
  }
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
 return controls;
}
