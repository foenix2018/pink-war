import {installPWColorGrade,PW_GRADE_DECLARATIONS} from './pw-color-grade.js';
import * as Three from './vendor/three.webgpu.min.js';
import {celEnabled,setRenderStyle} from './cel-style.js';
// Same bands + full-frame five-tap ink pass as the approved Stand V2.
// No additional draw or material changes until the player selects Cel Shading.
const glMaterials=new WeakSet();
const ON={value:0},PINK={value:1};
const ink=`
 if (pwCel > .5){
   vec3 Npw = normalize(normal);
   vec3 Kpw = normalize(mat3(viewMatrix)*vec3(-.44,.81,.39));
   float pwDot = dot(Npw,Kpw);
   float pwForeshorten=abs(dot(Npw,normalize(vViewPosition)));
   float pwLight = pwDot*.50+.46;
   float pwAA = clamp(.65*fwidth(pwLight),.009,.055);
   float pwRamp=.48+.51*smoothstep(.35-pwAA,.35+pwAA,pwLight)+.59*smoothstep(.75-pwAA,.75+pwAA,pwLight);
   vec3 pwBase=max(outgoingLight-totalEmissiveRadiance,vec3(0.));
   float pwL=dot(pwBase,vec3(.2126,.7152,.0722));
   vec3 pwHue=max(vec3(.0),mix(vec3(pwL),pwBase,1.22));
   vec3 pwLit=pwHue*pwRamp+vec3(.017,.024,.044)*max(.0,1.1-pwRamp);
   #ifdef PW_ACTOR
     pwLit+=vec3(.030,.042,.068)*pwRamp*pwRamp;
     pwLit+=mix(vec3(.23,.36,.63),vec3(.67,.14,.31),pinkSuit)*(1.-smoothstep(.16,.27,pwForeshorten))*smoothstep(.24,.54,pwLight);
     pwLit=mix(vec3(.001,.001,.004),pwLit,smoothstep(.085,.15,pwForeshorten));
   #else
     pwLit=vec3(.014,.019,.032)+pwLit;
   #endif
   outgoingLight=pwLit+totalEmissiveRadiance;
 }
`;
const fs=PW_GRADE_DECLARATIONS+`varying vec2 coord;uniform sampler2D picture;uniform vec2 px;
 vec3 pwRead(vec2 uv){return texture2D(picture,uv).rgb;}
 float pwLum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
 void main(){
  vec3 c=pwRead(coord);
  vec3 a=pwRead(coord+vec2(px.x,0.));
  vec3 b=pwRead(coord-vec2(px.x,0.));
  vec3 d=pwRead(coord+vec2(0.,px.y));
  vec3 e=pwRead(coord-vec2(0.,px.y));
  vec3 contrast=max(max(a,b),max(d,e))-c;
  float edge=smoothstep(.115,.34,max(contrast.r,max(contrast.g,contrast.b)));
  float bright=max(c.r,max(c.b,c.g));edge*=1.-smoothstep(.36,.8,bright);
  float l=pwLum(c);float aa=clamp(fwidth(l),.006,.05);float mid=(floor(l*8.0)+.5)/8.0;
  float q=(floor(l*8.0)+smoothstep(mid-aa,mid+aa,l))/8.0;
  vec3 stepped=clamp(c+(q-l)*.65,0.,1.);
  float energy=smoothstep(.43,.88,bright)*smoothstep(.10,.51,bright-l);
  stepped=mix(stepped,c,.85*energy);
  gl_FragColor=vec4(pwGradeSRGB(mix(stepped,vec3(.021,.017,.041),.88*edge),pwGradeLut,pwGradeStrength),1.);
 }`;
function bindGL(material,actor){
 if(!material?.isMeshStandardMaterial||material.transparent&&material.opacity<.85||glMaterials.has(material))return;
 glMaterials.add(material);
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey?.call(material)??'';
 material.customProgramCacheKey=()=>key+'|pw-cel-v2-'+actor;
 material.onBeforeCompile=function(shader,renderer){
  previous?.call(this,shader,renderer);
  if(!shader.fragmentShader.includes('#include <opaque_fragment>'))return;
  shader.uniforms.pwCel=ON;shader.uniforms.pinkSuit=PINK;
  shader.fragmentShader='uniform float pwCel;uniform float pinkSuit;\n'+(actor?'#define PW_ACTOR\n':'')+shader.fragmentShader.replace('#include <opaque_fragment>',ink+'\n#include <opaque_fragment>');
 };
 material.needsUpdate=true;
}
function scanGL(root,actor=false,includeHidden=false,watch=null){
 if(!root||(!includeHidden&&!root.visible))return;
 actor=actor||!!root.userData?.companionLight||!!root.userData?.shadowActor||root.isCamera||/^(GHJU|LYLU|GAB-1|CAR-14|NOX-1)(\b|\s|\/)/i.test(root.name||'');
 watch?.(root,actor);
 if(root.isMesh)for(const m of Array.isArray(root.material)?root.material:[root.material])bindGL(m,actor);
 for(const child of root.children??[])scanGL(child,actor,includeHidden,watch);
}
function createGLPass(T,renderer,raw,{direct=false,grade}={}){
 const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1),size=new T.Vector2(),px=new T.Vector2();
 stage.userData.pwDisplayPass=true;
 const picture={value:null};
 const material=new T.ShaderMaterial({depthWrite:false,depthTest:false,blending:T.NoBlending,toneMapped:false,
  uniforms:{picture,px:{value:px},...grade.uniforms},vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs});
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material);mesh.frustumCulled=false;stage.add(mesh);
 let target=null,validateTarget=false;
 function resize(){
  renderer.getDrawingBufferSize(size);if(size.x<1||size.y<1)return false;
  if(direct){
   if(!target){target=new T.WebGLRenderTarget(size.x,size.y,{type:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false,samples:0,colorSpace:renderer.outputColorSpace});
    // Pinned Three r180's display-target flag enables exactly the default
    // framebuffer tone mapping + output transfer, without an XR session.
    // Store display-encoded bytes in RGBA8 (not SRGB8) so texture sampling
    // reads those exact bytes, just like FramebufferTexture. No extra tone-mapping ALU.
    target.isXRRenderTarget=true;target.texture.internalFormat='RGBA8';picture.value=target.texture;validateTarget=true;}
   else if(target.width!==size.x||target.height!==size.y){target.setSize(size.x,size.y);validateTarget=true;}
  }else if(!picture.value||picture.value.image.width!==size.x||picture.value.image.height!==size.y){
   picture.value?.dispose();picture.value=new T.FramebufferTexture(size.x,size.y);
  }
  px.set(1.3/size.x,1.3/size.y);return true;
 }
 function bindTarget(){renderer.setRenderTarget(target);if(validateTarget){const gl=renderer.getContext?.();if(gl?.checkFramebufferStatus&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Cible HDR indisponible');validateTarget=false;}}
 return {direct,prepare(){renderer.compile?.(stage,camera);},async warm(scene,view){
  if(!direct||!resize())return;
  // Retain only a tiny target while the user is still in Original mode.
  if(target.width!==2||target.height!==2){target.setSize(2,2);validateTarget=true;}
  let timer;const oldON=ON.value,oldScissor=target.scissor.clone(),oldTest=target.scissorTest;
  try{
   bindTarget();
   if(renderer.compileAsync)await Promise.race([renderer.compileAsync(scene,view),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Préparation Cel interrompue')),6000);})]);else renderer.compile?.(scene,view);
   // Compile alone does not populate all actual WebGL draw variants. Submit
   // the identical visible scene into a two-pixel scissor while still loading.
   // No display copy, no hidden geometry draw, no visible alteration.
   target.scissor.set(0,0,2,2);target.scissorTest=true;renderer.setRenderTarget(target);ON.value=1;raw(scene,view);renderer.getContext?.().flush?.();
  }finally{clearTimeout(timer);ON.value=oldON;target.scissor.copy(oldScissor);target.scissorTest=oldTest;renderer.setRenderTarget(null);}
 },render(scene,view,original,args){
  if(!resize())return original(scene,view,...args);
  if(direct){
   // A tile GPU need not copy the default framebuffer; render once directly to
   // the sampled display-encoded target. The five ink taps are unchanged.
   try{bindTarget();grade.bypass(()=>original(scene,view,...args));}
   finally{renderer.setRenderTarget(null);}
   const reset=renderer.info?.autoReset;if(renderer.info)renderer.info.autoReset=false;
   try{const result=raw(stage,camera);grade.recordFused();return result;}finally{if(renderer.info)renderer.info.autoReset=reset;}
  }
  const result=grade.bypass(()=>original(scene,view,...args));
  renderer.copyFramebufferToTexture(picture.value);
  const reset=renderer.info?.autoReset;if(renderer.info)renderer.info.autoReset=false;
  try{raw(stage,camera);grade.recordFused();return result;}finally{if(renderer.info)renderer.info.autoReset=reset;}
 },dispose(){if(target)target.dispose();else picture.value?.dispose();mesh.geometry.dispose();material.dispose();}};
}
// Native WebGPU / Three's WebGL backend: same stylised colour + emissive protection,
// with depth-derived bands instead of GLSL material injection.
function createNativePass(T,renderer,scene,camera,grade){
 const S=T.TSL,texel=S.uniform(new T.Vector2(1,1)),inverse=S.uniform(new T.Matrix4()),light=S.uniform(new T.Vector3()),size=new T.Vector2();
 const pass=S.pass(scene,camera,{samples:0}),image=pass.getTextureNode('output'),depth=pass.getTextureNode('depth'),u=S.screenUV;
 const c=image.rgb,lum=S.vec3(.2126,.7152,.0722),l=c.dot(lum);
 const bright=c.r.max(c.g.max(c.b)),energy=S.smoothstep(.43,.88,bright).mul(S.smoothstep(.10,.51,bright.sub(l)));
 const normal=S.getNormalFromDepth(u,depth,inverse),centre=depth.sample(u).r;
 const shade=normal.dot(light).mul(.50).add(.46);
 const ramp=S.float(.48).add(S.smoothstep(.32,.38,shade).mul(.51)).add(S.smoothstep(.72,.78,shade).mul(.59));
 const solid=S.float(1).sub(S.smoothstep(.999,.99999,centre)).mul(S.float(1).sub(energy));
 const band=S.mix(c,c.mul(ramp).add(S.vec3(.017,.024,.044).mul(S.max(0,S.float(1.1).sub(ramp)))),solid);
 const bl=band.dot(lum),q=bl.mul(8).add(.5).floor().div(8);
 const stepped=S.mix(band.add(q.sub(bl).mul(.65)).max(0),c,energy.mul(.85));
 let maxCol=c;
 for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])maxCol=S.max(maxCol,image.sample(u.add(texel.mul(S.vec2(x*1.3,y*1.3))).clamp(.001,.999)).rgb);
 const contrast=maxCol.sub(c),edge=S.smoothstep(.115,.34,contrast.r.max(contrast.g.max(contrast.b))).mul(S.float(1).sub(S.smoothstep(.36,.8,bright)));
 const post=new T.PostProcessing(renderer),linearOutput=S.vec4(S.mix(stepped,S.vec3(.021,.017,.041),edge.mul(.88)),image.a);post.outputNode=linearOutput;
 return {scene,camera,render(async){
  renderer.getDrawingBufferSize(size);texel.value.set(1/Math.max(1,size.x),1/Math.max(1,size.y));
  inverse.value.copy(camera.projectionMatrixInverse);light.value.set(-.44,.81,.39).transformDirection(camera.matrixWorldInverse);
  grade.nativePost(post,linearOutput,true);grade.recordFused();return grade.bypass(()=>async?post.renderAsync():post.render());
 },dispose(){post.dispose();pass.dispose();}};
}
export function installCelRenderer(renderer,{three=Three,refugeMobile=false}={}){
 if(!renderer||renderer.pwCelRenderer||!renderer.domElement?.ownerDocument)return renderer?.pwCelRenderer;
 const webgl=!!renderer.isWebGLRenderer,T=three,grade=installPWColorGrade(renderer,{three:T}),raw=renderer.render.bind(renderer),rawAsync=renderer.renderAsync?.bind(renderer),release=renderer.dispose?.bind(renderer);
 let busy=false,disposed=false,pass=null,stamp=-Infinity,lastScene=null,frames=0,failed=false,wasEnabled=false,prepared=false,copyFallback=false,preferDirect=true;
 const directGL=webgl&&refugeMobile&&String(T.REVISION)==='180'&&!!T.WebGLRenderTarget&&!!renderer.setRenderTarget;
 const glPasses=new Map(),hooks=new Map();
 function unwatchMaterialTree(node){if(!node)return;const h=hooks.get(node);if(h){node.removeEventListener('childadded',h.added);node.removeEventListener('childremoved',h.removed);hooks.delete(node);}for(const child of node.children??[])unwatchMaterialTree(child);}
 function watchMaterialTree(node,actor){
  if(!node.addEventListener||hooks.has(node))return;
  const added=e=>scanGL(e.child,actor,true,watchMaterialTree),removed=e=>unwatchMaterialTree(e.child);
  node.addEventListener('childadded',added);node.addEventListener('childremoved',removed);hooks.set(node,{added,removed});
 }
 function glPass(direct){if(!glPasses.has(direct))glPasses.set(direct,createGLPass(T,renderer,raw,{direct,grade}));return glPasses.get(direct);}
 const main=(s,c)=>!disposed&&!busy&&!failed&&celEnabled()&&s?.isScene&&c?.isPerspectiveCamera&&!renderer.xr?.isPresenting&&!renderer.getRenderTarget?.()&&!renderer.getScissorTest?.();
 const clear=()=>{if(webgl){for(const p of glPasses.values())p.dispose();glPasses.clear();}else pass?.dispose();pass=null;lastScene=null;stamp=-Infinity;};
 function recovery(error){
  if(!failed){failed=true;console.warn('Pink Wars / cel shading indisponible : retour au rendu original',error);setRenderStyle('original');}
  clear();
 }
 function draw(original,s,c,args,async=false){
  if(busy)return original(s,c,...args);
  const enabled=celEnabled();
  if(!enabled&&wasEnabled){clear();wasEnabled=false;failed=false;}
  if(!main(s,c))return original(s,c,...args);
  wasEnabled=true;busy=true;frames++;
  if(webgl){
   try{
    const now=globalThis.performance?.now?.()??Date.now();
    if(s!==lastScene||now-stamp>900){scanGL(s);stamp=now;lastScene=s;}
    PINK.value=(renderer.domElement.ownerDocument.documentElement.dataset.universe==='blue')?0:1;ON.value=1;
    try{
     const direct=directGL&&preferDirect&&!copyFallback;
     pass=glPass(direct);
     return pass.render(s,c,original,args);
    }catch(e){
     if(pass?.direct){copyFallback=true;glPasses.get(true)?.dispose();glPasses.delete(true);try{pass=glPass(false);return pass.render(s,c,original,args);}catch(fallback){recovery(fallback);}}
     else recovery(e);
     return original(s,c,...args);
    }
   }finally{ON.value=0;busy=false;}
  }
  try{
   if(!pass||pass.scene!==s||pass.camera!==c){clear();pass=createNativePass(T,renderer,s,c,grade);}
   const result=pass.render(async);
   if(result?.then)return Promise.resolve(result).catch(e=>{recovery(e);return original(s,c,...args);}).finally(()=>{busy=false;});
   busy=false;return result;
  }catch(e){recovery(e);busy=false;return original(s,c,...args);}
 }
 renderer.render=(s,c,...args)=>draw(raw,s,c,args);
 if(rawAsync)renderer.renderAsync=(s,c,...args)=>draw(rawAsync,s,c,args,true);
 if(release)renderer.dispose=()=>{disposed=true;for(const [node,h] of hooks){node.removeEventListener('childadded',h.added);node.removeEventListener('childremoved',h.removed);}hooks.clear();clear();return release();};
 renderer.pwCelRenderer={
  // The refuge already compiles room materials offscreen during loading.
  // Bind the single uniform-controlled shader before that existing warm-up,
  // so switching style does not invalidate every room on the first frame.
  prepareMaterials(scene){if(!directGL||disposed)return false;scanGL(scene,false,true,watchMaterialTree);prepared=true;try{pass=glPass(true);pass.prepare();}catch(error){copyFallback=true;clear();}return true;},
  async warmScene(scene,view){if(!directGL||copyFallback||disposed)return false;try{pass=glPass(true);await pass.warm(scene,view);return true;}catch(error){copyFallback=true;clear();return false;}},
  // Diagnostic/compatibility selector; never changes the player's style or quality.
  setDirectEnabled(value){preferDirect=!!value;},
  stats:()=>({enabled:celEnabled()&&!failed,frames,backend:webgl?'webgl':'nodes',xrBypass:true,direct:!!pass?.direct,directAvailable:directGL&&!copyFallback,prepared})
 };
 return renderer.pwCelRenderer;
}
