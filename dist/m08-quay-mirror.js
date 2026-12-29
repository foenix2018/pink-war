import {bareReflectionCamera,createReflectionScene} from './webgpu-world-fx.js';
import {createJanusWetTexture} from './m08-reference-finish.js';

const FLOOR=.027;
export const QUAY_MIRROR_AREA=Object.freeze({x1:1,x2:79,z1:52,z2:96});
export function planQuayMirror(eye,renderer,{low=false,compact=false}={}){
 const area=QUAY_MIRROR_AREA;
 const inside=!!eye&&eye.y>FLOOR+.20&&eye.y<9&&eye.x>=area.x1-6&&eye.x<=area.x2+16&&eye.z>=area.z1-9&&eye.z<=area.z2+2;
 const allowed=inside&&!renderer?.xr?.isPresenting&&renderer?.frameBudget?.quality?.()!=='performance';
 return {active:!!(allowed&&renderer?.isWebGLRenderer),
  width:low?320:compact?480:640,height:low?200:compact?270:360,proxyLimit:low?38:compact?48:64,triangleLimit:low?42000:compact?56000:78000,step:low?.12:compact?.105:.08};
}

// The reflection only needs the original instance buffers on a frame
// where a fresh proxy image is actually rendered. The primary view still
// packs its own visible instances after that separate reflection pass.
export function quayMirrorNeedsRefresh(plan,visible,t,clock,movement2){
 return !!plan.active&&!(visible&&t>=clock&&t-clock<plan.step&&movement2<.30);
}
export function janusViewPassPolicy({xr=false,shadow=false,mirrorRefresh=false}={}){
 return {restoreSource:!!(xr||shadow||mirrorRefresh),packPrimary:!xr&&!shadow};
}

// Reflect the viewing rays across the horizontal water film. Clip below the
// physical surface without moving or hiding anything in the main game scene.
export function setQuayMirrorLens(T,virtual,camera){
 camera.updateMatrixWorld(true);
 const p=camera.getWorldPosition(new T.Vector3()),d=camera.getWorldDirection(new T.Vector3());
 const up=new T.Vector3(0,1,0).transformDirection(camera.matrixWorld);
 const reflected=p.clone();reflected.y=2*FLOOR-reflected.y;d.y=-d.y;up.y=-up.y;
 virtual.position.copy(reflected);virtual.up.copy(up);virtual.lookAt(reflected.clone().add(d));virtual.updateMatrixWorld(true);
 const plane=new T.Plane(new T.Vector3(0,1,0),-FLOOR).applyMatrix4(virtual.matrixWorldInverse);
 const clip=new T.Vector4(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
 const q=new T.Vector4(Math.sign(clip.x)||1,Math.sign(clip.y)||1,1,1).applyMatrix4(virtual.projectionMatrixInverse);
 const denominator=clip.dot(q);if(!Number.isFinite(denominator)||Math.abs(denominator)<1e-5)return false;
 clip.multiplyScalar(2/denominator);const m=virtual.projectionMatrix.elements;
 m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1-.003;m[14]=clip.w;
 virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert();
 return true;
}
export function attachQuayMirror(T,root,{low,webgpu,compact=false}={}){
 const a=QUAY_MIRROR_AREA;
 const plate=new T.PlaneGeometry(a.x2-a.x1,a.z2-a.z1).rotateX(-Math.PI/2);
 const grain=createJanusWetTexture(T,'surface');
 const screenMatrix=new T.Matrix4(),cache=new WeakMap(),previous=new T.Vector3(Infinity,Infinity,Infinity);
 const budget=planQuayMirror(null,null,{low,compact});
 const proxy=createReflectionScene(T,{objectLimit:budget.proxyLimit,triangleLimit:budget.triangleLimit});
 let target=null,mesh=null,marker=null,R=null,material,clock=-Infinity,frames=0;
 function installNative(){
  const S=T.TSL;
  if(!S?.reflector||!T.MeshBasicNodeMaterial)return false;
  R=S.reflector({resolutionScale:low?.16:compact?.21:.26,bounces:false,generateMipmaps:false});
  marker=R.target;marker.position.y=FLOOR;marker.rotation.x=-Math.PI/2;root.add(marker);
  const base=R.reflector,original=base.updateBefore;
  base.getVirtualCamera=c=>bareReflectionCamera(T,c,base.virtualCameras);
  base.updateBefore=function(frame){
   const c=frame.camera,visible=c.visible;
   if(frame.renderer.xr?.isPresenting)return;
   c.visible=false;
   try{proxy.update(frame.scene,c);frames++;return original.call(this,{...frame,scene:proxy.scene});}
   finally{c.visible=visible;}
  };
  material=new T.MeshBasicNodeMaterial({color:0xffffff,transparent:true,opacity:.78,depthWrite:false,toneMapped:true});
  const p=S.positionWorld,uv=S.uv(),r=S.texture(grain,p.xz.mul(S.vec2(.212,.375))).g;
  const fine=S.texture(grain,p.xz.mul(S.vec2(1.71,2.38))).g,patch=S.smoothstep(.33,.64,r.mul(.63).add(fine.mul(.37)));
  const edge=S.smoothstep(.0,.053,uv.x).mul(S.smoothstep(.0,.053,uv.y)).mul(S.smoothstep(.0,.053,S.float(1).sub(uv.x))).mul(S.smoothstep(.0,.053,S.float(1).sub(uv.y)));
  const fres=S.float(1).sub(S.normalView.dot(S.positionViewDirection).abs()).clamp(0,1).pow(2.2);
  material.colorNode=R.rgb.mul(S.vec3(.81,.91,1));
  material.opacityNode=edge.mul(fres.mul(.59).add(.19)).mul(patch.mul(.79).add(.22));
  return true;
 }
 function installWeb(){
  const Target=T.WebGLRenderTarget??T.RenderTarget;
  target=new Target(budget.width,budget.height,{depthBuffer:true});
  target.texture.generateMipmaps=false;target.texture.minFilter=T.LinearFilter;target.texture.magFilter=T.LinearFilter;
  material=new T.MeshBasicMaterial({color:0xffffff,opacity:.78,transparent:true,depthWrite:false,toneMapped:true});
  material.onBeforeCompile=shader=>{
   shader.uniforms.pwQuayMatrix={value:screenMatrix};shader.uniforms.pwQuayMirror={value:target.texture};shader.uniforms.pwQuayGrain={value:grain};
   shader.vertexShader=`uniform mat4 pwQuayMatrix; varying vec4 pwMirrorClip; varying vec3 pwFloorWorld;
   `+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   pwFloorWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   pwMirrorClip=pwQuayMatrix*vec4(pwFloorWorld,1.);`);
   shader.fragmentShader=`uniform sampler2D pwQuayMirror; uniform sampler2D pwQuayGrain;
   varying vec4 pwMirrorClip; varying vec3 pwFloorWorld;
   `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 reflected=pwMirrorClip.xy / max(.0001,pwMirrorClip.w)*.5+.5;
   vec2 edge=min(reflected,1.-reflected);
   if(pwMirrorClip.w<.001 || min(edge.x,edge.y)<.001) discard;
   float wet=texture2D(pwQuayGrain,pwFloorWorld.xz*vec2(.212,.375)).g;
   float noise=texture2D(pwQuayGrain,pwFloorWorld.xz*vec2(.89,1.43)+vec2(.22,.37)).g;
   float fine=texture2D(pwQuayGrain,pwFloorWorld.xz*vec2(1.71,2.38)).g;
   float sheet=smoothstep(.31,.67,wet*.64+fine*.36);
   reflected+=vec2(noise-.5,fine-.5)*vec2(.018,.007);
   vec3 reflectedColor=texture2D(pwQuayMirror,reflected).rgb;
   vec2 quayEdge=min(pwFloorWorld.xz-vec2(${a.x1.toFixed(2)},${a.z1.toFixed(2)}), vec2(${a.x2.toFixed(2)},${a.z2.toFixed(2)})-pwFloorWorld.xz);
   float grazing=pow(1.-abs(normalize(cameraPosition-pwFloorWorld).y),2.25);
   float crosscut=smoothstep(.0,.074,abs(sin((pwFloorWorld.z+sin(pwFloorWorld.x*.25)*.051)*1.41)));
   diffuseColor.rgb=reflectedColor*vec3(.86,.95,1.);
   diffuseColor.a*=smoothstep(.0,1.5,min(quayEdge.x,quayEdge.y))*smoothstep(.0,.024,min(edge.x,edge.y))
    *(.24+grazing*.63)*(.23+.87*sheet)*(.67+.33*crosscut);`);
  };
  material.customProgramCacheKey=()=> 'pw-janus-quay-mirror-v1';
 }
 const native=!!webgpu&&installNative();
 if(!native)installWeb();
 mesh=new T.Mesh(plate,material);mesh.position.set((a.x1+a.x2)/2,FLOOR,(a.z1+a.z2)/2);mesh.name='JANUS / reflet du quai';
 mesh.userData.noWorldShadow=true;mesh.visible=false;mesh.renderOrder=1;root.add(mesh);
 const vp=new T.Vector4(),sc=new T.Vector4();
 const currentEye=new T.Vector3();
 function willRender(r,camera,t){
  if(native||!camera)return false;
  const eye=camera.getWorldPosition(currentEye),plan=planQuayMirror(eye,r,{low,compact});
  return quayMirrorNeedsRefresh(plan,mesh.visible,t,clock,previous.distanceToSquared(eye));
 }

 function render(r,scene,camera,t){
  const eye=camera.getWorldPosition(new T.Vector3());
  const plan=planQuayMirror(eye,r,{low,compact});
  if(native){
   mesh.visible=!r.xr?.isPresenting&&r.frameBudget?.quality?.()!=='performance'&&eye.y<9&&eye.y>.3&&eye.x>a.x1-5&&eye.x<a.x2+12&&eye.z>a.z1-8&&eye.z<a.z2+2;
   return mesh.visible;
  }
  if(!plan.active){mesh.visible=false;return false;}
  if(!quayMirrorNeedsRefresh(plan,mesh.visible,t,clock,previous.distanceToSquared(eye)))return true;
  const v=bareReflectionCamera(T,camera,cache);
  if(!setQuayMirrorLens(T,v,camera)){mesh.visible=false;return false;}
  // Use only bounded opaque proxies and original sky. No second shadow pass.
  const visible=camera.visible;camera.visible=false;
  try{proxy.update(scene,camera);}finally{camera.visible=visible;}
  proxy.scene.backgroundIntensity=scene.backgroundIntensity;
  proxy.scene.fog=scene.fog;
  const oldTarget=r.getRenderTarget(),oldFace=r.getActiveCubeFace?.()??0,oldMip=r.getActiveMipmapLevel?.()??0, oldShadow=r.shadowMap.enabled,oldAuto=r.autoClear,oldTest=r.getScissorTest(),oldTone=r.toneMapping;
  r.getViewport(vp);r.getScissor(sc);
  try{
   r.shadowMap.enabled=false;r.autoClear=true;r.toneMapping=T.NoToneMapping;r.setRenderTarget(target);r.setScissorTest(false);
   r.render(proxy.scene,v);
  }finally{
   r.setRenderTarget(oldTarget,oldFace,oldMip);r.setViewport(vp);r.setScissor(sc);r.setScissorTest(oldTest);
   r.shadowMap.enabled=oldShadow;r.autoClear=oldAuto;r.toneMapping=oldTone;
  }
  screenMatrix.multiplyMatrices(v.projectionMatrix,v.matrixWorldInverse);previous.copy(eye);clock=t;mesh.visible=true;frames++;
  return true;
 }
 return {render,willRender,mesh,stats:()=>({frames,active:mesh.visible,backend:native?'webgpu':'webgl',...proxy.stats(),width:target?.width??0}),
  dispose(){mesh.removeFromParent();marker?.removeFromParent();plate.dispose();grain.dispose();material.dispose();target?.dispose();R?.dispose();proxy.dispose();}};
}

// Streak direction follows gravity on the sheet metal. The normals pick out
// rain trails and fine manufacturing grain without baking highlights into albedo.
export function createQuayRainNormal(T){
 const w=256,h=128,data=new Uint8Array(w*h*4),height=new Float32Array(w*h);
 const hash=n=>{const a=Math.sin(n*39.337+61.75)*43758.5453;return a-Math.floor(a);};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const column=hash(x+Math.floor(x/11)*5),micro=hash(x+y*419),q=hash(x-x%3);
  const trail=Math.sin(y*(.12+q*.17)+column*18),wet=(.53+.47*trail)*(.25+.75*column);
  height[y*w+x]=wet*.44+micro*.26+Math.sin(x*.167+Math.sin(y*.049)*.13)*.11;
 }
 const get=(x,y)=>height[((y+h)%h)*w+(x+w)%w];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,dx=(get(x-1,y)-get(x+1,y))*.73,dy=(get(x,y-1)-get(x,y+1))*.35,s=Math.hypot(dx,dy,1);
  data[i]=128+127*dx/s;data[i+1]=128+127*dy/s;data[i+2]=128+127/s;data[i+3]=255;
 }
 const t=new T.DataTexture(data,w,h);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}
