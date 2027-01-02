import {installPWColorGrade} from './pw-color-grade.js';
// WebXR passthrough uses the currently loaded gallery model; no export/CDN round-trip.
export function galleryARMode({userAgent='', platform='', maxTouchPoints=0}={},supportsAR){
 if(/iPhone|iPad|iPod/i.test(userAgent)||platform==='MacIntel'&&maxTouchPoints>1)return 'quick-look';
 if(supportsAR)return 'webxr';
 return /OculusBrowser|\bQuest\b/i.test(userAgent)?'quest-unavailable':'legacy';
}
export function localFloorHit(origin,direction){
 if(direction.y>-.07||origin.y<=0)return null;
 const t=-origin.y/direction.y;
 return t>.20&&t<12?t:null;
}
export function pointInPlane(x,z,points){
 let inside=false;
 for(let a=0,b=points.length-1;a<points.length;b=a++){
  const p=points[a],q=points[b];
  if((p.z>z)!==(q.z>z)&&x<(q.x-p.x)*(z-p.z)/(q.z-p.z)+p.x)inside=!inside;
 }
 return inside;
}
export function createGalleryQuestAR(T,WebGLRenderer,{status,onEnd,onFailure=()=>{}}){
 let active=null,busy=false;
 const instructions='Quest AR : regarde le sol ou une table. Quand le cercle apparaît, appuie sur la gâchette pour poser ou déplacer le modèle.';
 function restore(s){
  if(s.cleaned)return;s.cleaned=true;
  s.source?.cancel();
  if(s.root&&s.parent){s.parent.add(s.root);s.root.updateMatrixWorld(true);}
  s.ring?.geometry.dispose();s.ring?.material.dispose();
  s.renderer?.setAnimationLoop(null);s.renderer?.dispose();s.renderer?.forceContextLoss();
  if(active===s){active=null;busy=false;onEnd();}
 }
 function end(){
  const s=active;if(!s)return;
  void s.session?.end().catch(()=>{});
  if(s.root&&s.parent){s.parent.add(s.root);s.root=null;}
  if(!s.session)restore(s);
 }
 async function start(xr,{root,bounds,front=false,soldier=false,name=''}){
  if(active||busy)return false;
  busy=true;
  const s={root,parent:root.parent,cleaned:false,session:null};active=s;
  try{
   // Request the immersive session within the direct click gesture.
   const session=s.session=await xr.requestSession('immersive-ar',{
    optionalFeatures:['local-floor','hit-test','plane-detection']
   });
   if(s.cleaned){await session.end();return false;}
   session.addEventListener('end',()=>restore(s),{once:true});
   const renderer=s.renderer=new WebGLRenderer({alpha:true,antialias:false,powerPreference:'high-performance'});
   installPWColorGrade(renderer,{three:T}); // Only a non-XR display frame can be graded.
   let lost=false;
   const interrupt=async error=>{if(s.cleaned||lost)return;lost=true;renderer.setAnimationLoop(null);try{await s.session?.end();}catch{}restore(s);onFailure(error);};
   renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();void interrupt(Error('Contexte WebGL de la réalité augmentée perdu'));});
   renderer.setClearColor(0,0);renderer.shadowMap.enabled=false;renderer.xr.enabled=true;
   renderer.xr.setFramebufferScaleFactor(.83);
   if(typeof renderer.xr.setFoveation==='function')renderer.xr.setFoveation(1);
   const xrScene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.04,24);
   xrScene.add(new T.HemisphereLight(0xfff0f9,0xc0cfe4,2));
   const light=new T.DirectionalLight(0xfff1de,2.1);light.position.set(-2,4,3);xrScene.add(light);
   const anchor=new T.Group(),holder=new T.Group(),centering=new T.Group();
   anchor.add(holder);holder.add(centering);xrScene.add(anchor);anchor.visible=false;
   // Moving the actual model avoids a second rig, duplicated textures, and GLTF conversion.
   centering.add(root);const detached=bounds(root);
   if(detached.isEmpty())throw Error('Modèle sans dimensions pour le placement.');
   const size=detached.getSize(new T.Vector3()),center=detached.getCenter(new T.Vector3());
   centering.position.set(-center.x,-detached.min.y,-center.z);
   const max=Math.max(.02,size.x,size.y,size.z);
   const scale=soldier&&size.y>.02?(/GHJU/i.test(name)?1.7:1.8)/size.y:Math.min(1,1.8/max);
   holder.scale.setScalar(scale);
   const ring=s.ring=new T.Mesh(new T.RingGeometry(.084,.102,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x78ece2,side:T.DoubleSide}));
   ring.visible=false;xrScene.add(ring);
   let floor=true;
   try{await session.requestReferenceSpace('local-floor');}catch{floor=false;}
   renderer.xr.setReferenceSpaceType(floor?'local-floor':'local');
   await renderer.xr.setSession(session);
   if(s.cleaned)return false;
   if(session.requestHitTestSource)void (async()=>{
    try{
     const viewer=await session.requestReferenceSpace('viewer'),source=await session.requestHitTestSource({space:viewer});
     if(s.cleaned)source.cancel();else s.source=source;
    }catch{/* Room planes and the calibrated floor still work while the feature is unavailable. */}
   })();
   const hit=new T.Vector3(),viewPos=new T.Vector3(),aim=new T.Vector3(),localOrigin=new T.Vector3(),localDir=new T.Vector3(),planePoint=new T.Vector3();
   const matrix=new T.Matrix4(),inverse=new T.Matrix4(),quat=new T.Quaternion(),planeNormal=new T.Vector3();
   let aimValid=false;
   const focused=()=>!session.visibilityState||session.visibilityState==='visible';
   session.addEventListener('visibilitychange',()=>{aimValid=false;ring.visible=false;});
   status(instructions);
   session.addEventListener('select',()=>{
    if(!aimValid||s.cleaned||!focused())return;
    anchor.position.copy(hit);anchor.rotation.y=Math.atan2(viewPos.x-hit.x,viewPos.z-hit.z)+(front?Math.PI:0);
    anchor.visible=true;ring.visible=false;
   });
   renderer.setAnimationLoop((_,frame)=>{
    aimValid=false;ring.visible=false;
    const space=renderer.xr.getReferenceSpace(),pose=focused()&&space&&frame?.getViewerPose(space);
    if(pose){
     const {position,orientation}=pose.transform;viewPos.set(position.x,position.y,position.z);
     quat.set(orientation.x,orientation.y,orientation.z,orientation.w);aim.set(0,0,-1).applyQuaternion(quat);
     for(const result of s.source?frame.getHitTestResults(s.source):[]){
      const p=result.getPose(space);if(!p)continue;
      matrix.fromArray(p.transform.matrix);
      if(matrix.elements[5]<.75)continue;
      hit.setFromMatrixPosition(matrix);aimValid=true;break;
     }
     if(!aimValid){
      let nearest=12;
      for(const plane of frame.detectedPlanes||[]){
       if(plane.orientation==='vertical')continue;
       const p=frame.getPose(plane.planeSpace,space);if(!p)continue;
       matrix.fromArray(p.transform.matrix);
       planeNormal.set(0,1,0).transformDirection(matrix);
       if(planeNormal.y<.75)continue;
       inverse.copy(matrix).invert();
       localOrigin.copy(viewPos).applyMatrix4(inverse);localDir.copy(aim).transformDirection(inverse);
       if(Math.abs(localDir.y)<.06)continue;
       const t=-localOrigin.y/localDir.y;if(t<=.20||t>=nearest)continue;
       planePoint.copy(localOrigin).addScaledVector(localDir,t);
       if(!pointInPlane(planePoint.x,planePoint.z,plane.polygon))continue;
       hit.copy(planePoint).applyMatrix4(matrix);nearest=t;aimValid=true;
      }
     }
     if(!aimValid&&floor){
      const t=localFloorHit(viewPos,aim);
      if(t!==null){hit.copy(viewPos).addScaledVector(aim,t);aimValid=true;}
     }
     ring.visible=aimValid;if(aimValid)ring.position.copy(hit).addScaledVector(T.Object3D.DEFAULT_UP,.015);
    }
    try{renderer.render(xrScene,camera);}catch(error){void interrupt(error);}
   });
   return true;
  }catch(error){
   if(s.session)await s.session.end().catch(()=>{});
   restore(s);throw error;
  }
 }
 return {get active(){return !!active;},start,end,instructions};
}
