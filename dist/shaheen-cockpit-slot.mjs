import {createShaheenCockpitView} from './shaheen-cockpit-view.mjs?v=3';
import {bindCabinInstruments} from './shaheen-cockpit-instruments.mjs?v=3';
const ART=new URL('./assets/aegis-rd/shaheen-t-cockpit-v3.glb.gz?v=3',import.meta.url);
function disposeRoot(root){const geo=new Set(),mats=new Set(),textures=new Set(),images=new Set();root?.traverse(o=>{if(o.isMesh){geo.add(o.geometry);for(const m of [].concat(o.material||[])){mats.add(m);for(const t of Object.values(m))if(t?.isTexture){textures.add(t);images.add(t.image);}}}});for(const x of geo)x.dispose();for(const x of textures)x.dispose();for(const x of mats)x.dispose();for(const x of images)try{x?.close?.();}catch{}}
export function createCabinSlot(T,load,getLegacy,getReadout=()=>null,{idleMillis=30000}={}){
 let asset=null,view3=null,panel=null,state='idle',epoch=0,retry=0,visible=false,node=null,readout=null,angles=null,idleTimer=null;
 function mask(on){visible=on;const h=getReadout();if(h!==readout){readout?.style.removeProperty('clip-path');readout=h;}if(readout){if(on)readout.style.setProperty('clip-path','inset(50%)');else readout.style.removeProperty('clip-path');}const n=getLegacy();if(n===node&&n?.dataset.model===(on?'v3':'legacy'))return;if(node&&node!==n){delete node.dataset.model;node.style.removeProperty('visibility');}node=n;if(!n)return;n.dataset.model=on?'v3':'legacy';if(on)n.style.visibility='hidden';else n.style.removeProperty('visibility');}
 function reset(){view3?.reset();mask(false);}
 function cancelIdle(){if(idleTimer!==null){clearTimeout(idleTimer);idleTimer=null;}}
 function goIdle(){if(idleTimer===null&&(asset||state==='loading')){idleTimer=setTimeout(()=>{idleTimer=null;release();},idleMillis);idleTimer?.unref?.();}}
 function release(){cancelIdle();++epoch;reset();panel?.dispose();view3?.dispose();disposeRoot(asset);asset=view3=panel=angles=null;state='idle';retry=0;}
 function fail(err){release();state='unavailable';retry=performance.now()+30000;console.warn('Shaheen / cockpit optique de secours',err?.message||err);}
 function begin(){
  if(state==='loading'||asset||performance.now()<retry)return;const tag=epoch;state='loading';
  load(ART).then(({root})=>{if(tag!==epoch){disposeRoot(root);return;}asset=root;try{view3=createShaheenCockpitView(T,root);panel=bindCabinInstruments(T,root);
    angles=['L','R'].map(k=>{const n=root.getObjectByName('PW_STICK_'+k);return [n,n.quaternion.clone()];});state='ready';}catch(err){fail(err);}}).catch(err=>{if(tag===epoch)fail(err);});
 }
 function draw(renderer,dt,inp,e,view){
  if(e.mode!=='pilote'||view!=='fps'||renderer.xr?.isPresenting){if(visible)reset();goIdle();return false;}
  cancelIdle();
  if(!view3){begin();if(visible)mask(false);return false;}
  try{panel.update(dt,e);const yes=view3.draw(renderer,dt,inp,e.mode,view);if(visible!==yes||!node)mask(yes);return yes;}catch(err){fail(err);return false;}
 }
 function diagnostic(){return {status:state,visible,angles:angles?{L:angles[0][0].quaternion.angleTo(angles[0][1]),R:angles[1][0].quaternion.angleTo(angles[1][1])}:{L:0,R:0},screens:panel?.stats()||{}};}
 return {draw,reset,release,diagnostic};
}
