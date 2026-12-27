// Visual-only adapter for authored ORDRE flying map patrols.
import {installProbeS19V3} from './probe-s19-v3.js';
const flashes=['IRIS 05 / glowing ruby tracking annulus','IRIS 07 / ruby emission eye','IRIS 08 / photonic central pupil','Bottom sensor red emitter'];
export function mountMapProbe(T,root,{fallback=[...root.children],scale=1,yaw=Math.PI,load}={}){
 if(typeof window==='undefined')return null;
 if(root.userData.mapS19)return root.userData.mapS19;
 const pivot=new T.Group();pivot.name='S-19 / repère visuel';pivot.userData.pwAnimatedS19Patrol=true;pivot.scale.setScalar(scale);pivot.rotation.y=yaw;root.add(pivot);
 const api=installProbeS19V3(root,pivot,load?{load}:{});
 if(!api)return null;
 const state={api,ready:null,disabled:false,visualReady:false};
 root.userData.mapS19=state;
 state.ready=api.ready.then(ok=>{
  if(!ok)return false;
  fallback.forEach(o=>{if(o.visible===true)o.userData.pwS19FallbackHidden=true;o.visible=false;});
  api.visual.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
  root.userData.s19MapIdentity='S-19';
  state.visualReady=true;
  return true;
 });
 return state;
}
export function animateMapProbe(root,t,{charge=0,firing=false,disabled=false}={}){
 const state=root.userData.mapS19;if(!state?.visualReady)return;
 if(disabled&&state.disabled)return;
 state.api.animate(t,{chargeProgress:charge,lastShotAt:firing?t:-99},t);
 if(disabled){
   for(const name of flashes){const mesh=state.api.visual.getObjectByName(name);if(mesh?.material)mesh.material.emissiveIntensity=0;}
 }
 state.disabled=disabled;
}
