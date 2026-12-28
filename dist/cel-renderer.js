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
const fs=`varying vec2 coord;uniform sampler2D picture;uniform vec2 px;
 float pwLum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
 void main(){
  vec3 c=texture2D(picture,coord).rgb;
  vec3 a=texture2D(picture,coord+vec2(px.x,0.)).rgb;
  vec3 b=texture2D(picture,coord-vec2(px.x,0.)).rgb;
  vec3 d=texture2D(picture,coord+vec2(0.,px.y)).rgb;
  vec3 e=texture2D(picture,coord-vec2(0.,px.y)).rgb;
  vec3 contrast=max(max(a,b),max(d,e))-c;
  float edge=smoothstep(.115,.34,max(contrast.r,max(contrast.g,contrast.b)));
  float bright=max(c.r,max(c.b,c.g));edge*=1.-smoothstep(.36,.8,bright);
  float l=pwLum(c);float aa=clamp(fwidth(l),.006,.05);float mid=(floor(l*8.0)+.5)/8.0;
  float q=(floor(l*8.0)+smoothstep(mid-aa,mid+aa,l))/8.0;
  vec3 stepped=clamp(c+(q-l)*.65,0.,1.);
  float energy=smoothstep(.43,.88,bright)*smoothstep(.10,.51,bright-l);
  stepped=mix(stepped,c,.85*energy);
  gl_FragColor=vec4(mix(stepped,vec3(.021,.017,.041),.88*edge),1.);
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
function scanGL(root,actor=false){
 if(!root?.visible)return;
 actor=actor||!!root.userData?.companionLight||!!root.userData?.shadowActor||root.isCamera||/^(GHJU|LYLU|GAB-1|CAR-14|NOX-1)(\b|\s|\/)/i.test(root.name||'');
 if(root.isMesh)for(const m of Array.isArray(root.material)?root.material:[root.material])bindGL(m,actor);
 for(const child of root.children??[])scanGL(child,actor);
}
function createGLPass(T,renderer,raw){
 const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1),size=new T.Vector2(),px=new T.Vector2();
 const picture={value:null};
 const material=new T.ShaderMaterial({depthWrite:false,depthTest:false,blending:T.NoBlending,toneMapped:false,
  uniforms:{picture,px:{value:px}},vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs});
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material);mesh.frustumCulled=false;stage.add(mesh);
 return {render(){
  renderer.getDrawingBufferSize(size);if(size.x<1||size.y<1)return;
  if(!picture.value||picture.value.image.width!==size.x||picture.value.image.height!==size.y){
   picture.value?.dispose();picture.value=new T.FramebufferTexture(size.x,size.y);px.set(1.3/size.x,1.3/size.y);
  }
  renderer.copyFramebufferToTexture(picture.value);raw(stage,camera);
 },dispose(){picture.value?.dispose();mesh.geometry.dispose();material.dispose();}};
}
// Native WebGPU / Three's WebGL backend: same stylised colour + emissive protection,
// with depth-derived bands instead of GLSL material injection.
function createNativePass(T,renderer,scene,camera){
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
 const post=new T.PostProcessing(renderer);post.outputNode=S.vec4(S.mix(stepped,S.vec3(.021,.017,.041),edge.mul(.88)),image.a);
 return {scene,camera,render(async){
  renderer.getDrawingBufferSize(size);texel.value.set(1/Math.max(1,size.x),1/Math.max(1,size.y));
  inverse.value.copy(camera.projectionMatrixInverse);light.value.set(-.44,.81,.39).transformDirection(camera.matrixWorldInverse);
  return async?post.renderAsync():post.render();
 },dispose(){post.dispose();pass.dispose();}};
}
export function installCelRenderer(renderer,{three=Three}={}){
 if(!renderer||renderer.pwCelRenderer||!renderer.domElement?.ownerDocument)return renderer?.pwCelRenderer;
 const webgl=!!renderer.isWebGLRenderer,T=three,raw=renderer.render.bind(renderer),rawAsync=renderer.renderAsync?.bind(renderer),release=renderer.dispose?.bind(renderer);
 let busy=false,disposed=false,pass=null,stamp=-Infinity,lastScene=null,frames=0,failed=false,wasEnabled=false;
 const main=(s,c)=>!disposed&&!busy&&!failed&&celEnabled()&&s?.isScene&&c?.isPerspectiveCamera&&!renderer.xr?.isPresenting&&!renderer.getRenderTarget?.()&&!renderer.getScissorTest?.();
 const clear=()=>{pass?.dispose();pass=null;lastScene=null;stamp=-Infinity;};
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
    const result=original(s,c,...args);
    try{pass??=createGLPass(T,renderer,raw);pass.render();}catch(e){recovery(e);}
    return result;
   }finally{ON.value=0;busy=false;}
  }
  try{
   if(!pass||pass.scene!==s||pass.camera!==c){clear();pass=createNativePass(T,renderer,s,c);}
   const result=pass.render(async);
   if(result?.then)return Promise.resolve(result).catch(e=>{recovery(e);return original(s,c,...args);}).finally(()=>{busy=false;});
   busy=false;return result;
  }catch(e){recovery(e);busy=false;return original(s,c,...args);}
 }
 renderer.render=(s,c,...args)=>draw(raw,s,c,args);
 if(rawAsync)renderer.renderAsync=(s,c,...args)=>draw(rawAsync,s,c,args,true);
 if(release)renderer.dispose=()=>{disposed=true;clear();return release();};
 renderer.pwCelRenderer={stats:()=>({enabled:celEnabled()&&!failed,frames,backend:webgl?'webgl':'nodes',xrBypass:true})};
 return renderer.pwCelRenderer;
}
