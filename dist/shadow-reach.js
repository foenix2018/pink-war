import * as Three from './vendor/three.webgpu.min.js';
import {ShaderChunk} from './vendor/three.module.min.js';
import {shadowsEnabled} from './shadow-options.js';
import {SHADOW_FADE_START,SHADOW_REACH} from './shadow-reach-policy.js';

// Shared world-space receiver distance for the ordinary path, VR and mirrors.
// Orthographic inventory previews fall back to their own camera.
const origin=new Three.Vector4(),eye=new Three.Vector3();
const shaderOrigin={value:origin};
const {Fn,vec3,uniform,positionWorld,materialOpacity,mix,smoothstep}=Three.TSL;
const position=uniform(origin);
const falloff=()=>smoothstep(SHADOW_FADE_START,SHADOW_REACH,positionWorld.distance(position.xyz)).oneMinus().mul(position.w);
const webGLMaterials=new WeakSet(),nativeMaterials=new WeakSet(),nativeReceivers=new WeakMap(),renderers=new WeakSet();
let glChunks=false;
// This wrapper only derives a varying from the existing mvPosition and fades
// received shadow. Record its identity so static view compaction can distinguish
// it from a custom vertex shader that might actually displace the geometry.
const standardGLShadowCallbacks=new WeakMap();
export function hasOnlyStandardGLShadowCallback(material){
 return material?.onBeforeCompile===standardGLShadowCallbacks.get(material)&&standardGLShadowCallbacks.has(material);
}
const reachFn=`
#if defined(PW_LOCAL_SHADOW)
varying vec3 pwShadowDelta;
uniform vec4 pwShadowOrigin;
float pwShadowReach() {return pwShadowOrigin.w * (1.0 - smoothstep(${SHADOW_FADE_START}.0,${SHADOW_REACH}.0,length(pwShadowDelta)));}
#else
float pwShadowReach() {return 1.0;}
#endif
`;
function installGLChunks(){
 if(glChunks)return;glChunks=true;
 const key='shadowmap_pars_fragment';
 ShaderChunk[key]=reachFn+ShaderChunk[key].replaceAll(
  'return mix( 1.0, shadow, shadowIntensity );',
  'return mix( 1.0, shadow, shadowIntensity * pwShadowReach() );');
 // Une lampe éteinte ou hors de portée ne change rien à l'image : son éclairage complet n'est plus calculé.
 ShaderChunk.lights_fragment_begin=ShaderChunk.lights_fragment_begin.replaceAll('RE_Direct( directLight','if ( directLight.visible ) RE_Direct( directLight');
}
function installGLMaterial(material){
 if(!material||webGLMaterials.has(material))return;
 const overlay=material.userData?.pwShadowOverlay;
 if(!overlay&&!material.isMeshStandardMaterial&&!material.isMeshLambertMaterial&&!material.isMeshPhongMaterial&&!material.isMeshToonMaterial&&!material.isShadowMaterial)return;
 webGLMaterials.add(material);
 const before=material.onBeforeCompile,cacheKey=material.customProgramCacheKey?.call(material)??'';
 material.customProgramCacheKey=()=>cacheKey+(overlay?'|pw-local-shadow-alpha':'|pw-local-shadow');
 material.onBeforeCompile=function(shader,renderer){
  before?.call(this,shader,renderer);
  // Standard shaders use the transformed mvPosition (skin, batching, instancing).
  if(!shader.vertexShader.includes('#include <project_vertex>')||!shader.fragmentShader.includes('#include <common>'))return;
  shader.uniforms.pwShadowOrigin=shaderOrigin;
  shader.vertexShader='uniform vec4 pwShadowOrigin;\nvarying vec3 pwShadowDelta;\n'+shader.vertexShader.replace('#include <project_vertex>',
   '#include <project_vertex>\npwShadowDelta = mvPosition.xyz - (viewMatrix * vec4(pwShadowOrigin.xyz, 1.0)).xyz;');
  shader.fragmentShader='#define PW_LOCAL_SHADOW\n'+shader.fragmentShader;
  if(overlay&&!shader.fragmentShader.includes('#include <shadowmap_pars_fragment>'))shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+reachFn);
  if(overlay)shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\n diffuseColor.a *= pwShadowReach();');
 };
 if(before===Three.Material.prototype.onBeforeCompile)standardGLShadowCallbacks.set(material,material.onBeforeCompile);
 material.needsUpdate=true;
}
function installNativeMaterial(node,source){
 if(!node||nativeMaterials.has(node))return node;
 nativeMaterials.add(node);
 // Some node materials supply a custom receive function. Retain it, then fade.
 if(node.lights||node.isShadowNodeMaterial){
  let wrapped=nativeReceivers.get(source);
  if(!wrapped){
   const next=source.receivedShadowNode;
   wrapped=Fn(([shadow])=>mix(vec3(1),next?next(shadow):shadow,falloff()));
   nativeReceivers.set(source,wrapped);
   // r180's ShadowNode reads builder.material, i.e. the original material.
   Object.defineProperty(source,'receivedShadowNode',{value:wrapped,writable:true,configurable:true,enumerable:false});
  }
  node.receivedShadowNode=wrapped;
 }
 if(source?.userData?.pwShadowOverlay)node.opacityNode=(node.opacityNode??materialOpacity).mul(falloff());
 return node;
}
export function installShadowReach(renderer){
 if(!renderer||renderers.has(renderer))return renderer;
 renderers.add(renderer);
 if(renderer.isWebGLRenderer){
  installGLChunks();
  const buffer=renderer.renderBufferDirect;
  renderer.renderBufferDirect=function(camera,scene,geometry,material,...args){
   installGLMaterial(material);return buffer.call(this,camera,scene,geometry,material,...args);
  };
  const compile=renderer.compile;
  if(compile)renderer.compile=function(scene,camera,...args){
   scene?.traverse?.(o=>{
    if(Array.isArray(o.material))o.material.forEach(installGLMaterial);else installGLMaterial(o.material);
   });
   return compile.call(this,scene,camera,...args);
  };
 }else if(renderer.library?.fromMaterial){
  const from=renderer.library.fromMaterial.bind(renderer.library);
  renderer.library.fromMaterial=source=>installNativeMaterial(from(source),source);
 }
 let drawing=0;
 function wrap(name){
  if(typeof renderer[name]!=='function')return;
  const draw=renderer[name];
  renderer[name]=function(scene,camera,...args){
   if(!drawing){
    const point=scene?.userData?.pwShadowFocus;
    if(point)origin.set(point.x,point.y,point.z,shadowsEnabled()?1:0);
    else if(camera?.getWorldPosition){camera.getWorldPosition(eye);origin.set(eye.x,eye.y,eye.z,shadowsEnabled()?1:0);}
   }
   drawing++;
   try{
    const frame=draw.call(this,scene,camera,...args);
    if(frame?.then)return Promise.resolve(frame).finally(()=>{drawing--;});
    drawing--;return frame;
   }catch(error){drawing--;throw error;}
  };
 }
 wrap('render');wrap('renderAsync');
 return renderer;
}
