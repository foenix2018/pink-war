// N-07 GPU staging: upload existing private Blender resources in small batches
// behind the closed physical door. No offscreen image readback, duplicate
// geometry/texture, or gameplay simulation changes.
import {geometrieRevient,textureRevient,mettreAuRepos} from './sortie-memoire.js';

function inventory(roots){
 const geometry=new Set(),textures=new Set();
 for(const root of roots)root?.traverse(o=>{
  if(!o.isMesh&&!o.isPoints&&!o.isLine&&!o.isSprite)return;
  if(geometrieRevient(o.geometry)&&o.geometry.attributes?.position)geometry.add(o.geometry);
  for(const mat of [].concat(o.material||[],o.customDepthMaterial||[])){
   if(!mat)continue;
   for(const t of [...Object.values(mat),...Object.values(mat.uniforms||{}).map(u=>u?.value)])
    if(textureRevient(t))textures.add(t);
  }
 });
 return {geometry:[...geometry],textures:[...textures]};
}
export function createNanoGpuLoading(T,renderer,roots,{low=false,batch=4}={}){
 const supported=!!(low&&renderer?.isWebGLRenderer&&renderer.initTexture&&renderer.setRenderTarget&&renderer.getRenderTarget&&renderer.render);
 const maxBatch=Math.max(1,Math.min(8,Math.floor(batch)||4));
 let phase=supported?'idle':'unsupported',ready=!supported,disposed=false,evicted=false,failed=0,evictions=0,
  uploadedTextures=0,uploadedGeometry=0,renders=0,textureTotal=0,geometryTotal=0,error=null,
  queues=null,scene=null,camera=null,material=null,target=null;
 const privateRoots=()=>[...new Set((typeof roots==='function'?roots():roots??[]).filter(Boolean))];
 function helper(){
  if(scene)return;
  scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.1,10);camera.position.z=3;
  material=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,side:T.DoubleSide});
  target=new T.WebGLRenderTarget(4,4,{depthBuffer:false,stencilBuffer:false});
 }
 function start(){
  if(disposed||!supported)return false;
  if(phase==='uploading'||ready)return false;
  queues=inventory(privateRoots());evicted=false;
  textureTotal=queues.textures.length;geometryTotal=queues.geometry.length;
  uploadedTextures=uploadedGeometry=renders=0;error=null;phase='uploading';ready=false;
  if(!textureTotal&&!geometryTotal){phase='ready';ready=true;queues=null;}
  return true;
 }
 function uploadGeometry(geometries){
  helper();
  const oldTarget=renderer.getRenderTarget(),face=renderer.getActiveCubeFace?.()??0,mip=renderer.getActiveMipmapLevel?.()??0;
  const viewport=renderer.getViewport(new T.Vector4()),scissor=renderer.getScissor(new T.Vector4()),scissorOn=renderer.getScissorTest();
  const oldAutoClear=renderer.autoClear,shadow=renderer.shadowMap?.enabled,info=renderer.info,oldAutoReset=info?.autoReset,
   oldRender=info?.render?Object.fromEntries(Object.entries(info.render).filter(([k])=>k!=='frame')):null;
  try{
   for(const geometry of geometries){const proxy=new T.Mesh(geometry,material);proxy.frustumCulled=false;scene.add(proxy);}
   renderer.autoClear=true;if(renderer.shadowMap)renderer.shadowMap.enabled=false;if(info)info.autoReset=false;
   renderer.setRenderTarget(target);renderer.setViewport(0,0,4,4);renderer.setScissor(0,0,4,4);renderer.setScissorTest(false);
   renderer.render(scene,camera);renders++;
  }finally{
   scene.clear();renderer.setRenderTarget(oldTarget,face,mip);renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorOn);renderer.autoClear=oldAutoClear;
   if(renderer.shadowMap)renderer.shadowMap.enabled=shadow;if(info){info.autoReset=oldAutoReset;if(oldRender)Object.assign(info.render,oldRender);}
  }
 }
 function step(){
  if(disposed||phase!=='uploading'||!queues||renderer.xr?.isPresenting)return ready;
  try{
   if(uploadedTextures<textureTotal){
    renderer.initTexture(queues.textures[uploadedTextures]);uploadedTextures++;
   }else if(uploadedGeometry<geometryTotal){
    const group=queues.geometry.slice(uploadedGeometry,uploadedGeometry+maxBatch);
    uploadGeometry(group);uploadedGeometry+=group.length;
   }
   if(uploadedTextures>=textureTotal&&uploadedGeometry>=geometryTotal){phase='ready';ready=true;queues=null;}
  }catch(e){
   // A GPU allocation/driver error must not strand the player forever.
   // Preserve all CPU sources and continue via the renderer's native lazy
   // upload on normal entry. Retry on the next explicit eviction→start.
   failed++;error=String(e?.message??e);phase='fallback';ready=true;queues=null;
  }
  return ready;
 }
 function evict(){
  if(disposed||!supported||evicted)return false;
  // This unit receives only machine + logistics private roots, never room,
  // portal, refuge or resident materials. GPU disposal preserves CPU data.
  queues=null;
  try{mettreAuRepos(privateRoots(),renderer);evicted=true;evictions++;ready=false;phase='evicted';return true;}
  catch(e){failed++;error=String(e?.message??e);phase='fallback';ready=true;return false;}
 }
 function dispose(){
  if(disposed)return;disposed=true;queues=null;scene?.clear();material?.dispose();target?.dispose();scene=camera=material=target=null;
 }
 return {start,step,evict,dispose,get ready(){return ready;},snapshot:()=>({phase,ready,supported,evicted,evictions,failed,error,textures:{uploaded:uploadedTextures,total:textureTotal},geometry:{uploaded:uploadedGeometry,total:geometryTotal},renders,progress:textureTotal+geometryTotal?(uploadedTextures+uploadedGeometry)/(textureTotal+geometryTotal):ready?1:0})};
}
