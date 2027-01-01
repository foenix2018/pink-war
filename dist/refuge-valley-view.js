// Exact Pink Wars panorama/terrain reference shared between the existing map and
// the outer B hangar. This does not load a second level, renderer or gameplay.
import {RD_ORIGIN,RD_HANGAR,RD_HANGAR_OUTER,rdPoint,rdLocal,RD_HALL} from './aegis-rd-layout.js?v=rd7-b03';
// Repère propre à l'aperçu aérien (relief simplifié) : indépendant de la porte de la vallée jouable.
export const VALLEY_GATE=Object.freeze({x:0.5,z:7.0});
import {readBlenderAsset} from './goeland.js?v=1';
const asset=n=>new URL('./assets/aegis-rd/'+n,import.meta.url);
export const REFUGE_VALLEY_ORIGIN=Object.freeze(rdPoint(RD_HANGAR.x-VALLEY_GATE.x,RD_HANGAR_OUTER.z-VALLEY_GATE.z));
export const REFUGE_VALLEY_YAW=RD_ORIGIN.yaw;
export const worldValleyPoint=(x,y,z)=>rdPoint(x+RD_HANGAR.x-VALLEY_GATE.x,z+RD_HANGAR_OUTER.z-VALLEY_GATE.z,y);
// Pure visibility policy: no mesh or panorama download at cold start, never
// while changing armour; the static background remains when the 3D proxy hides.
export function cameraSousToitB03(eye){
 if(!eye||eye.y<RD_ORIGIN.y-.2||eye.y>=RD_ORIGIN.y+RD_HALL.height)return false;
 const q=rdLocal(eye.x,eye.z);
 return q.x>-32.35&&q.x<RD_HALL.x1&&q.z>RD_HALL.z0-1&&q.z<RD_HANGAR.z;
}
export function refugeReliefKind(view,eye){return view==='drone'&&!cameraSousToitB03(eye)?'aerial':'threshold';}
export function refugeReliefVisible({view,eye,direction,outerOpen=0,inspection=false,ready=true}={}){
 if(!ready||inspection||!eye||!direction)return false;
 const outlet=worldValleyPoint(VALLEY_GATE.x,0,VALLEY_GATE.z),dist=Math.hypot(eye.x-outlet.x,eye.z-outlet.z);
 // La doublure aérienne de la vallée n'est pas creusée à l'intérieur du massif.
 // Sous le toit du hangar fermé, sa pente traverserait la baie et la cellule.
 if(cameraSousToitB03(eye)&&outerOpen<=.001)return false;
 const toward=direction.x>.16;
 return (view==='drone'&&!cameraSousToitB03(eye)&&eye.x>22&&eye.y>-3.4&&toward)||(outerOpen>.001&&dist<24&&toward);
}
export async function loadValleySky(T,{refuge=false}={}){
 const t=await new T.TextureLoader().loadAsync(asset(refuge?'refuge-horizon-2k.webp?v=2':'vallee-horizon-2k.webp?v=1').href);
 t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t;
}
export function applyValleySky(scene,texture){if(!texture)return false;scene.background=texture;scene.backgroundRotation?.set(0,0,0);return true;}
export function createRefugeValleyView(T,scene){
 let sky=null,skyPending=null,skyFailed=false,proxy=null,proxyPending=null,proxyFailed=new Set(),proxyKind=null,wantedKind='threshold',disposed=false,wanted=false,hiddenAt=0;
 let calls=0,triangles=0,downloads=0;const look=new T.Vector3();
 function ensureSky(){if(sky||skyPending||skyFailed||disposed)return skyPending;downloads++;skyPending=loadValleySky(T,{refuge:true}).then(t=>{if(disposed)t.dispose();else sky=t;}).catch(err=>{skyFailed=true;console.warn('Planque / horizon vallée indisponible',err);}).finally(()=>skyPending=null);return skyPending;}
 function removeProxy(){if(!proxy)return;proxy.removeFromParent();const geoms=new Set(),mats=new Set(),maps=new Set();proxy.traverse(o=>{if(o.isMesh){geoms.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)maps.add(v);}}});geoms.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());maps.forEach(t=>t.dispose());proxy=null;proxyKind=null;calls=triangles=0;}
 function ensureProxy(kind=wantedKind){
  if(disposed||proxyFailed.has(kind)||proxyPending)return proxyPending;
  if(proxy&&proxyKind===kind)return null;if(proxy)removeProxy();downloads++;
  const path=kind==='aerial'?'hangar-valley-aerial.glb.gz?v=1':'hangar-valley-view.glb.gz?v=1';
  proxyPending=readBlenderAsset(asset(path)).then(({root})=>{proxy=root;proxyKind=kind;root.name='AEGIS / relief de vallée raccordé au sas B';root.position.set(REFUGE_VALLEY_ORIGIN.x,REFUGE_VALLEY_ORIGIN.y,REFUGE_VALLEY_ORIGIN.z);root.rotation.y=REFUGE_VALLEY_YAW;root.visible=wanted;root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.userData.noWorldShadow=true;o.userData.noProjectileContact=true;o.userData.noCeilingCollision=true;calls++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});if(disposed||wantedKind!==kind)removeProxy();else scene.add(root);}).catch(err=>{proxyFailed.add(kind);console.warn('Planque / relief vallée indisponible',err);}).finally(()=>proxyPending=null);return proxyPending;
 }

 function update({view,camera,skyVisible=false,outerOpen=0,inspection=false,ready=true,time=0}={}){
  if(disposed||!camera)return;
  if(ready&&skyVisible&&!inspection)void ensureSky();camera.getWorldDirection(look);
  wanted=refugeReliefVisible({view,eye:camera.position,direction:look,outerOpen,inspection,ready});
  if(wanted){hiddenAt=0;wantedKind=refugeReliefKind(view,camera.position);void ensureProxy(wantedKind);}else if(proxy&&!hiddenAt)hiddenAt=time;
  if(proxy){proxy.visible=wanted&&proxyKind===wantedKind;if(!wanted&&hiddenAt&&time-hiddenAt>12)removeProxy();}
 }
 return {update,ensureSky,ensureProxy,sky:()=>sky,stats:()=>({sky:!!sky,proxy:!!proxy,visible:!!proxy?.visible,kind:proxyKind,calls,triangles,downloads,origin:{...REFUGE_VALLEY_ORIGIN},yaw:REFUGE_VALLEY_YAW,skyFailed,proxyFailed:[...proxyFailed]}),dispose(){disposed=true;sky?.dispose();sky=null;removeProxy();}};
}
