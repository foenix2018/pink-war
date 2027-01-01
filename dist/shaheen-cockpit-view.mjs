import {bindShaheenCockpitGrips} from './shaheen-cockpit-grips.mjs';
/** Optional renderer adapter for the fictional transport's first-person overlay only.
 * Root must be the dedicated, detached cockpit GLB, never the existing aircraft hull.
 * No event listeners, render targets, simulation writes, camera movement, or second WebGL context. */
export function createShaheenCockpitView(T,cockpitRoot) {
  if(cockpitRoot.parent) throw Error('A detached cockpit-only root is required');
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.035,3.8);
  scene.add(cockpitRoot);
  const hemisphere=new T.HemisphereLight(0xd7e9f2,0x697077,2.1);
  const key=new T.DirectionalLight(0xffead4,2.6);key.position.set(-.65,2.4,.8);
  const fill=new T.DirectionalLight(0xc0e2f6,1.2);fill.position.set(.9,1.8,.7);
  scene.add(hemisphere,key,fill);
  let held=false,lastAspect=0; const grips=bindShaheenCockpitGrips(cockpitRoot);
  const size=new T.Vector2();
  camera.position.set(0,2.045,.57);camera.lookAt(0,1.45,-2.55);
  function idle(){if(held){grips.reset();held=false;}}
  function draw(renderer,dt,inp,mode,view) {
    if(mode!=='pilote'||view!=='fps'){idle();return false;}
    if(renderer.xr?.isPresenting){idle();return false;}
    const {x,y}=renderer.getSize(size);if(!(x>0&&y>0))return false;
    const a=x/y;
    if(a!==lastAspect){lastAspect=a;camera.aspect=a;
      // Preserve horizontal cockpit framing on narrow handsets, with restrained vertical FOV.
      camera.fov=Math.min(138,Math.max(46,T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(47))/a))));
      camera.updateProjectionMatrix();}
    held=true;grips.update(dt,inp,true);
    const clear=renderer.autoClear;renderer.autoClear=false;
    try{renderer.clearDepth();renderer.render(scene,camera);}finally{renderer.autoClear=clear;}
    return true;
  }
  return {draw,reset:()=>{grips.reset();held=false;},dispose:()=>{idle();scene.remove(cockpitRoot);},root:cockpitRoot};
}
