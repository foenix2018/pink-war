// N09 inspection only. WebGL restores the same renderer/canvas internally; keep the camera and assets alive.
import {createWorldShadows} from './world-shadows.js';
import {mountM02Inspection} from './m02-inspection.js';
import {inspectionWaypoints} from './creator-inspection.js';

export function n09RecoveryURL(href){
 const url=new URL(href);url.searchParams.set('renderer','webgl');url.searchParams.set('quality','low');url.searchParams.set('safe','1');return url.href;
}

// One RAF owner, no application work while the context is lost, and no retry loop.
export function createN09ContextRecovery({canvas,renderer,resize=()=>{},notify=()=>{},safe=false,raf=cb=>requestAnimationFrame(cb),caf=id=>cancelAnimationFrame(id),timer=(cb,ms)=>setTimeout(cb,ms),untimer=id=>clearTimeout(id),timeoutMs=15000}){
 let phase='running',losses=0,restores=0,frames=0,restoredFrames=0,generation=0,draw=null,pending=null,inFlight=false,deadline=null,last=null,clock=null;
 const isLost=()=>{try{return renderer.getContext?.()?.isContextLost?.()===true;}catch{return false;}};
 const safeRatio=n=>safe||losses>0?Math.min(n,.75):n;
 const stop=()=>{generation++;last=null;if(pending!==null){caf(pending);pending=null;}};
 const clearDeadline=()=>{if(deadline!==null){untimer(deadline);deadline=null;}};
 const tell=message=>notify({phase,losses,restores,message});
 function fail(error){
  if(phase==='terminal'||phase==='disposed')return;stop();clearDeadline();phase='terminal';tell(error?.message||String(error||'Rendu interrompu'));
 }
 function lose(event){
  event?.preventDefault?.(); // Required for the browser to permit WebGL restoration.
  if(phase==='disposed'||phase==='terminal'||phase==='lost')return;
  losses++;stop();clearDeadline();
  if(losses>1){fail(new Error('Nouvelle perte du contexte WebGL.'));return;}
  phase='lost';tell('Contexte WebGL perdu. Le contrôle est en pause.');
  deadline=timer(()=>fail(new Error('Le navigateur n’a pas restauré le contexte WebGL.')),timeoutMs);
 }
 function restore(){
  if(phase!=='lost'||losses!==1||restores!==0||isLost())return;
  clearDeadline();restores=1;phase='restoring';last=null;
  try{renderer.frameBudget?.resetTiming?.();resize();}catch(error){fail(error);return;}
  tell('Contexte restauré. Premier rendu en mode sécurisé…');schedule();
 }
 function schedule(){
  if(!draw||pending!==null||inFlight||!['running','restoring'].includes(phase))return;
  pending=raf(frame);
 }
 async function frame(now){
  pending=null;if(!draw||!['running','restoring'].includes(phase))return;
  if(isLost()){lose();return;}
  const epoch=generation,restoring=phase==='restoring';
  // The first restored frame retains the exact pose before loss, with zero animation step.
  const dt=restoring?0:last===null?1/60:Math.min(.055,Math.max(0,(now-last)/1000));last=now;
  if(clock===null)clock=now/1000;else clock+=dt;
  inFlight=true;
  try{
   await draw({time:clock,dt,restoring});
   // Do not count a completion from a stale or interrupted render (renderer.info can be stale).
   if(epoch!==generation||!['running','restoring'].includes(phase))return;
   if(isLost()){lose();return;}
   frames++;
   if(restoring){restoredFrames++;phase='running';last=null;tell('Rendu restauré.');}
  }catch(error){if(epoch===generation){if(isLost())lose();else fail(error);}}
  finally{inFlight=false;schedule();}
 }
 canvas.addEventListener('webglcontextlost',lose);canvas.addEventListener('webglcontextrestored',restore);
 if(isLost())lose();
 return {start(callback){if(draw||phase==='disposed')return;draw=callback;schedule();},fail,
  pixelRatio:safeRatio,canResize:()=>phase==='running'||phase==='restoring',
  snapshot:()=>({phase,losses,restores,frames,restoredFrames,pending:pending!==null,inFlight,safe:safe||losses>0}),
  dispose(){if(phase==='disposed')return;stop();clearDeadline();phase='disposed';canvas.removeEventListener('webglcontextlost',lose);canvas.removeEventListener('webglcontextrestored',restore);draw=null;}
 };
}

// A separate accessible status, independent of the campaign's hidden intro/HUD.
export function mountN09RecoveryNotice({href=()=>location.href,navigate=url=>location.replace(url)}={}){
 const mask=document.createElement('section');mask.id='m09-creator-recovery';mask.hidden=true;
 mask.setAttribute('role','status');mask.setAttribute('aria-live','polite');
 mask.innerHTML='<div><strong>LES JARDINS SUSPENDUS</strong><p></p><button type="button" hidden>REPRENDRE EN MODE LÉGER →</button></div>';
 const css=document.createElement('style');css.textContent='#m09-creator-recovery[hidden],#m09-creator-recovery button[hidden]{display:none!important}#m09-creator-recovery{position:fixed;inset:0;display:grid;place-items:center;z-index:2147483640;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));background:#0b1521df;color:#edf4fb;font:15px system-ui;pointer-events:auto;touch-action:none}#m09-creator-recovery>div{max-width:400px;padding:22px;border:1px solid #6b8f9daa;border-radius:16px;background:#1a2934;text-align:center;box-shadow:0 12px 40px #0006}#m09-creator-recovery strong{color:#f3a5ca;letter-spacing:.07em}#m09-creator-recovery p{line-height:1.55}#m09-creator-recovery button{padding:12px 16px;background:#263f4c;color:white;border:1px solid #85b8c2;border-radius:9px;font:inherit;cursor:pointer}';
 document.head.append(css);document.body.append(mask);const p=mask.querySelector('p'),button=mask.querySelector('button');
 button.onclick=()=>navigate(n09RecoveryURL(href()));
 // The overlay also blocks keyboard flight input until an actual new frame succeeds.
 const block=event=>{if(!mask.hidden&&event.target!==button&&!event.target?.closest?.('#pw-diag')&&!(event.ctrlKey&&event.shiftKey&&event.code==='KeyD')){event.preventDefault();event.stopImmediatePropagation();}};
 window.addEventListener('keydown',block,true);window.addEventListener('pointermove',block,true);
 return {update({phase,message}){mask.dataset.phase=phase;mask.hidden=phase==='running'||phase==='disposed';p.textContent=message;button.hidden=phase!=='terminal';if(phase==='terminal')button.focus({preventScroll:true});},dispose(){window.removeEventListener('keydown',block,true);window.removeEventListener('pointermove',block,true);mask.remove();css.remove();}};
}

// Same controls and camera waypoints as the stock creator. Only N09 uses this RAF owner.
export function startN09CreatorInspection({T,scene,camera,renderer,characterId,layout,art,recovery}){
 const controls=mountM02Inspection({T,scene,view:camera,renderer,chapter:9,characterId,waypoints:inspectionWaypoints(layout)});
 document.body.classList.add('pw-creator-inspecting');
 for(const id of ['shade','intro','hud','combatHud','prompt','pwMission','pwSettings'])document.getElementById(id)?.style.setProperty('display','none');
 document.body.classList.remove('pw-shaded');document.documentElement.classList.remove('pw-auto-story');
 const q=new URLSearchParams(location.search),compact=/iPhone|iPad|Android|Quest|Oculus/i.test(navigator.userAgent)||navigator.maxTouchPoints>1;
 const projected=art?.sun?.isDirectionalLight&&!compact&&q.get('quality')!=='low'?createWorldShadows(T,{scene,renderer,light:art.sun,profile:{artQuality:'low',shadowMoveThreshold:4},direction:art.sun.position.clone()}):null;
 const point={x:0,y:0,z:0,elevation:0};
 recovery.start(async({time,dt,restoring})=>{
  if(!restoring){controls.update(dt);point.x=camera.position.x;point.z=camera.position.z;point.y=point.elevation=camera.position.y-1.6;
   art?.update(time,dt,camera,point,{done:[],time:0,total:1});projected?.update(time,point,{revision:0});}
  if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
  if(!restoring)controls.afterRender();
 });
 return {dispose(){projected?.dispose?.();}};
}
