import * as DefaultThree from './vendor/three.webgpu.min.js';
import {PW_GRADE_RGBA8,PW_GRADE_SIZE,PW_GRADE_LUMA,PW_GRADE_BIAS,PW_GRADE_SATURATION,PW_GRADE_GLSL} from './pw-color-grade-profile.js';

// A display-referred LUT, applied once to the finished 3D image. Nothing is
// attached to the document/HUD, and reflective, optical, depth and shadow
// render targets remain in their original colour spaces.
export const PW_GRADE_DECLARATIONS='uniform sampler2D pwGradeLut;uniform float pwGradeStrength;\n'+PW_GRADE_GLSL+'\n';
const VERTEX='varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}';
const FRAGMENT=PW_GRADE_DECLARATIONS+`uniform sampler2D picture;uniform float premultiplied;varying vec2 coord;
void main(){
 vec4 src=texture2D(picture,coord);
 vec3 colour=premultiplied>.5?src.rgb/max(src.a,.00001):src.rgb;
 vec3 graded=pwGradeSRGB(colour,pwGradeLut,pwGradeStrength);
 gl_FragColor=vec4(premultiplied>.5?graded*src.a:graded,src.a);
}`;
function createLUT(T){
 const texture=new T.DataTexture(PW_GRADE_RGBA8,PW_GRADE_SIZE,1,T.RGBAFormat,T.UnsignedByteType);
 texture.name='Pink Wars / approved RGB PCHIP LUT';
 texture.colorSpace=T.NoColorSpace;texture.minFilter=texture.magFilter=T.LinearFilter;
 texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;texture.generateMipmaps=false;texture.unpackAlignment=1;texture.needsUpdate=true;
 return texture;
}
function queryEnabled(){
 try{const p=new URLSearchParams(globalThis.location?.search||'');return !(p.has('debug')&&p.get('pwGrade')==='off');}catch{return true;}
}
export function finalDisplay(renderer,allowScissor=false){
 return !renderer.xr?.isPresenting&&!renderer.getRenderTarget?.()&&!renderer.getOutputRenderTarget?.()&&(allowScissor||!renderer.getScissorTest?.());
}
function nativeNode(T,source,lut,strength){
 const S=T.TSL,rgb=source.rgb.clamp(0,1),coords=rgb.mul(255).add(.5).div(256);
 const sample=x=>S.texture(lut,S.vec2(x,.5));
 const c=S.vec3(sample(coords.r).r,sample(coords.g).g,sample(coords.b).b);
 const l=c.dot(S.vec3(...PW_GRADE_LUMA)),graded=S.vec3(l).add(c.sub(S.vec3(l)).mul(PW_GRADE_SATURATION)).add(S.vec3(...PW_GRADE_BIAS)).clamp(0,1);
 // Invisible pixels must not acquire RGB tint on transparent AR canvases.
 return S.vec4(S.mix(rgb,graded,strength.mul(S.step(.0001,source.a))),source.a);
}
export function installPWColorGrade(renderer,{three=DefaultThree}={}){
 if(!renderer||renderer.pwColorGrade)return renderer?.pwColorGrade;
 // Tests/mocks without a real drawing surface may still use the same pass
 // uniforms; they must never construct or submit a framebuffer copy.
 const T=three,legacy=!!renderer.isWebGLRenderer,capableGL=legacy&&typeof renderer.copyFramebufferToTexture==='function'&&typeof renderer.getDrawingBufferSize==='function'&&typeof renderer.render==='function';
 let requested=queryEnabled();const lut=createLUT(T),strength={value:requested?1:0},uniforms={pwGradeLut:{value:lut},pwGradeStrength:strength};
 const nativeStrength=T.TSL?.uniform?.(strength.value);
 let depth=0,scissorPermit=0,disposed=false,failed=false,copy=null,quad=null,material=null,scene=null,camera=null,frames=0,copies=0,nativeOutputs=0,fused=0,reported=false;
 const size=new T.Vector2(),viewport=new T.Vector4(),logical=new T.Vector2();
 const raw=renderer.render?.bind(renderer),release=renderer.dispose?.bind(renderer);
 const outputRaw=renderer._renderOutput?.bind(renderer),postKey=new WeakMap();
 const enabled=()=>!disposed&&!failed&&strength.value>0;
 const display=()=>finalDisplay(renderer,scissorPermit>0)&&!disposed;
 const isDisplaySRGB=()=>!renderer.outputColorSpace||renderer.outputColorSpace===T.SRGBColorSpace;
 const allowed=()=>enabled()&&depth===0&&display()&&isDisplaySRGB();
 function setEnabled(v){requested=!!v;strength.value=requested&&!failed?1:0;if(!strength.value)releaseCopy();if(nativeStrength)nativeStrength.value=strength.value;if(renderer.domElement?.dataset)renderer.domElement.dataset.pwGrade=failed?'fallback':requested?'reference':'off';}
 function bypass(fn){depth++;try{const result=fn();if(result?.then)return Promise.resolve(result).finally(()=>{depth--;});depth--;return result;}catch(e){depth--;throw e;}}
 function error(e){failed=true;setEnabled(requested);if(!reported){reported=true;console.warn('Pink Wars / étalonnage indisponible : rendu original conservé',e);}}
 function releaseCopy(){copy?.dispose();copy=null;}
 function prepare(){
  renderer.getDrawingBufferSize(size);const w=Math.floor(size.x),h=Math.floor(size.y);if(w<1||h<1)return false;
  // A subview/world minimap cannot be copied as if it were the full main
  // image. Leave it untouched; regular game and gallery cameras fill canvas.
  if(renderer.getViewport&&renderer.getSize){renderer.getViewport(viewport);renderer.getSize(logical);if(viewport.x!==0||viewport.y!==0||Math.abs(viewport.z-logical.x)>1||Math.abs(viewport.w-logical.y)>1)return false;}
  if(!copy||copy.image.width!==w||copy.image.height!==h){releaseCopy();copy=new T.FramebufferTexture(w,h);copy.name='Pink Wars / final display copy';copy.colorSpace=T.NoColorSpace;copy.generateMipmaps=false;copy.minFilter=copy.magFilter=T.NearestFilter;}
  if(!quad){
   const attrs=renderer.getContext?.()?.getContextAttributes?.();
   material=new T.ShaderMaterial({depthWrite:false,depthTest:false,toneMapped:false,blending:T.NoBlending,
    uniforms:{...uniforms,picture:{value:copy},premultiplied:{value:attrs?.alpha&&attrs?.premultipliedAlpha?1:0}},vertexShader:VERTEX,fragmentShader:FRAGMENT});
   scene=new T.Scene();scene.userData.pwDisplayPass=true;camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
   quad=new T.Mesh(new T.PlaneGeometry(2,2),material);quad.frustumCulled=false;scene.add(quad);
  }
  material.uniforms.picture.value=copy;return true;
 }
 function main(s,c){return capableGL&&allowed()&&s?.isScene&&!s.userData?.pwDisplayPass&&(c?.isPerspectiveCamera||c?.isOrthographicCamera)&&!renderer.getContext?.()?.isContextLost?.();}
 function presentGL(){
  if(!capableGL||!allowed()||renderer.getContext?.()?.isContextLost?.())return false;
  try{
   if(!prepare())return false;
   renderer.copyFramebufferToTexture(copy);copies++;
   const clear=renderer.autoClear,reset=renderer.info?.autoReset;
   renderer.autoClear=false;if(renderer.info)renderer.info.autoReset=false;
   try{raw(scene,camera);frames++;return true;}finally{renderer.autoClear=clear;if(renderer.info)renderer.info.autoReset=reset;}
  }catch(e){error(e);releaseCopy();return false;}
 }
 if(capableGL)renderer.render=function(s,c,...args){
  // The actual world is rendered exactly once. For the otherwise-direct
  // normal GL path only, sample the display bytes and submit one 2-triangle
  // colour pass. No second depth buffer, HDR target or world render.
  const doGrade=main(s,c),result=raw(s,c,...args);if(doGrade)presentGL();
  return result;
 };
 // Explicit composite paths (workshop fill + lines, side-by-side stereo)
 // submit both layers/eyes before any legacy display copy. Native stereo
 // already transforms each non-overlapping eye via its own output quad.
 function composite(fn,{scissor=false}={}){
  if(legacy){const r=bypass(fn);if(r?.then)return r.then(value=>{presentGL();return value;});presentGL();return r;}
  if(!scissor)return bypass(fn);
  scissorPermit++;try{const r=fn();if(r?.then)return Promise.resolve(r).finally(()=>{scissorPermit--;});scissorPermit--;return r;}catch(e){scissorPermit--;throw e;}
 }
 // r180 native Three already submits a display-output quad for tone mapping
 // and output transfer. Compose into that node, not a second render target.
 // The cached node is refreshed when the foreground/offscreen state switches.
 let lastNative=false;
 if(!legacy&&outputRaw&&nativeStrength)renderer._renderOutput=function(target){
  const n=renderer._nodes;if(!n?.getOutputNode||!n?.hasOutputChange)return outputRaw(target);
  const apply=allowed(),get=n.getOutputNode,changed=n.hasOutputChange,switched=apply!==lastNative;
  n.getOutputNode=function(texture){const out=get.call(this,texture);return apply?nativeNode(T,out,lut,nativeStrength):out;};
  n.hasOutputChange=function(texture){return changed.call(this,texture)||switched;};
  try{const result=outputRaw(target);lastNative=apply;if(apply)nativeOutputs++;return result;}
  catch(e){
   if(!apply)throw e;error(e);lastNative=false;
   // Rebuild Three's unmodified output node on a synchronous incompatibility.
   n.getOutputNode=get;n.hasOutputChange=function(texture){changed.call(this,texture);return true;};
   return outputRaw(target);
  }finally{n.getOutputNode=get;n.hasOutputChange=changed;}
 };
 // Existing FPS/CEL native post passes bypass the built-in output quad.
 // Explicitly grade AFTER the exact same renderOutput transfer, and switch
 // back to the original node when reused for offscreen or disabled.
 function nativePost(post,linear,apply){
  if(!T.TSL||!nativeStrength)return;
  const active=!!apply&&enabled()&&display()&&isDisplaySRGB(),tone=renderer.toneMapping,colour=renderer.outputColorSpace;
  const key=postKey.get(post);
  if(key?.active===active&&key.linear===linear&&key.tone===tone&&key.colour===colour)return;
  try{post.outputColorTransform=!active;post.outputNode=active?nativeNode(T,T.TSL.renderOutput(linear,tone,colour),lut,nativeStrength):linear;}catch(e){error(e);post.outputColorTransform=true;post.outputNode=linear;}
  post.needsUpdate=true;postKey.set(post,{active,linear,tone,colour});
 }
 const restored=()=>{failed=false;reported=false;releaseCopy();lastNative=false;setEnabled(requested);};
 renderer.domElement?.addEventListener?.('webglcontextrestored',restored);
 setEnabled(strength.value>0);
 const api={uniforms,allowed,bypass,composite,nativePost,setEnabled,recordFused(){if(enabled())fused++;releaseCopy();},stats:()=>({enabled:enabled(),backend:legacy?'webgl':'nodes',frames,copies,nativeOutputs,fused,extraDraws:frames,copyBytes:copy?copy.image.width*copy.image.height*4:0,lutBytes:1024,failed,xrBypass:true})};
 renderer.pwColorGrade=api;
 if(release)renderer.dispose=()=>{disposed=true;renderer.domElement?.removeEventListener?.('webglcontextrestored',restored);releaseCopy();quad?.geometry.dispose();material?.dispose();lut.dispose();return release();};
 try{if(new URLSearchParams(globalThis.location?.search||'').has('debug')&&(!globalThis.__PW_COLOR_GRADE||renderer.domElement?.isConnected))globalThis.__PW_COLOR_GRADE=api;}catch{}
 return api;
}
