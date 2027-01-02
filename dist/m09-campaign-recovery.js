// N09 campaign: the game loop owns normal frames. During a real context loss,
// no simulation runs and this controller draws exactly one recovery frame.
export function n09CampaignRecoveryURL(href,{checkpoint=false}={}){
 const url=new URL(href);
 url.searchParams.set('renderer','webgl');url.searchParams.set('safe','1');
 if(checkpoint)url.searchParams.set('resume','1');
 return url.href;
}
export function createN09CampaignRecovery({
 canvas,renderer,document=canvas.ownerDocument,safe=false,
 suspend=()=>{},prepare=()=>{},draw=()=>{},resume=()=>{},terminal=()=>{},notify=()=>{},
 raf=cb=>requestAnimationFrame(cb),caf=id=>cancelAnimationFrame(id),
 timer=(cb,ms)=>setTimeout(cb,ms),untimer=id=>clearTimeout(id),timeoutMs=15000
}){
 let phase='initialisation',losses=0,restores=0,frames=0,restoredFrames=0,generation=0,pending=null,deadline=null,ready=false;
 const isLost=()=>{try{return renderer.getContext?.()?.isContextLost?.()===true;}catch{return false;}};
 const clear=()=>{if(deadline!==null){untimer(deadline);deadline=null;}if(pending!==null){caf(pending);pending=null;}};
 const snapshot=()=>({phase,losses,restores,frames,restoredFrames,safe:safe||losses>0});
 function stop(error){
  if(phase==='terminal'||phase==='disposed')return;
  clear();generation++;phase='terminal';suspend();terminal(error,snapshot());
 }
 function startWait(){
  if(deadline===null&&!document?.hidden)deadline=timer(()=>stop(new Error('Le navigateur n’a pas restauré le rendu WebGL.')),timeoutMs);
 }
 function lose(event){
  event?.preventDefault?.();
  if(['terminal','disposed','lost'].includes(phase))return;
  clear();losses++;generation++;
  if(!ready||losses>1){stop(new Error(!ready?'Contexte WebGL perdu pendant le chargement.':'Nouvelle perte du contexte WebGL.'));return;}
  phase='lost';suspend();notify('Le rendu WebGL est interrompu. Attente du navigateur…',snapshot());startWait();
 }
 function schedule(){
  if(phase!=='restoring'||pending!==null||document?.hidden)return;
  pending=raf(async()=>{
   pending=null;if(phase!=='restoring'||document?.hidden)return;
   const epoch=generation;
   try{
    if(isLost()){lose();return;}
    await draw();
    if(epoch!==generation||phase!=='restoring')return;
    if(isLost()){lose();return;}
    clear();frames++;restoredFrames++;phase='running';resume(snapshot());
   }catch(error){if(epoch===generation){if(isLost())lose();else stop(error);}}
  });
 }
 function restore(){
  if(phase!=='lost'||isLost())return;
  clear();restores++;phase='restoring';
  try{prepare();}catch(error){stop(error);return;}
  notify('Contexte restauré. Vérification du premier rendu…',snapshot());schedule();
 }
 function visibility(){
  if(document?.hidden){clear();return;}
  if(phase==='lost'){if(isLost())startWait();else restore();}
  else if(phase==='restoring')schedule();
 }
 function fail(error){if(isLost())lose();else stop(error);}
 canvas.addEventListener('webglcontextlost',lose);canvas.addEventListener('webglcontextrestored',restore);
 document?.addEventListener('visibilitychange',visibility);
 if(isLost())lose();
 return {
  activate(){if(phase!=='initialisation'||isLost())return false;ready=true;phase='running';return true;},
  presented(){if(!isLost()&&['initialisation','running'].includes(phase))frames++;},
  fail,snapshot,canResize:()=>['initialisation','running','restoring'].includes(phase),
  dispose(){clear();generation++;phase='disposed';canvas.removeEventListener('webglcontextlost',lose);canvas.removeEventListener('webglcontextrestored',restore);document?.removeEventListener('visibilitychange',visibility);}
 };
}

// Actor factory keeps shared geometry/material templates; dispose ONLY
// resources the individual actor owns, including late-loading special rigs.
const retired=new WeakSet();
export function retireN09Actor(model){
 if(!model||retired.has(model))return false;
 retired.add(model);
 const attached=!!model.parent;
 try{model.userData?.dispose?.();}
 finally{
  if(model.parent)model.removeFromParent();
  else if(!attached&&!model.userData?.dispose)model.dispatchEvent?.({type:'removed'});
  model.userData?.n09FallbackGeometry?.dispose();
 }
 return true;
}

// A context can be lost part way through a shadow/target render. Three r180
// rebuilds GL caches on restoration, but not every outer render-target pointer.
// Explicitly bind the default framebuffer, discard stale shadow targets,
// clear prior errors, and rebuild them before drawing the first resumed frame.
export function resetN09RestoredGPU(renderer,scene){
 if(!renderer?.isWebGLRenderer)return;
 renderer.resetState?.();renderer.setRenderTarget?.(null);renderer.setScissorTest?.(false);
 scene?.traverse(o=>{
  const shadow=o.isLight&&o.shadow;if(!shadow)return;
  // The lost context already destroyed these GPU handles. Calling dispose()
  // on an old target after restoration invokes listeners from the dead GL
  // generation (INVALID_OPERATION delete then); drop its JS references
  // instead, and let the next valid shadow pass allocate fresh targets.
  for(const key of ['map','mapPass'])if(shadow[key])shadow[key]=null;
  shadow.needsUpdate=true;
 });
 if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true;
 const gl=renderer.getContext?.();
 // Only on context restoration, never per ordinary frame. Bound the drain
 // in case this driver is already losing the context again.
 if(gl?.getError)for(let i=0;i<8;i++){const code=gl.getError();if(code===gl.NO_ERROR||gl.isContextLost?.())break;}
}
export function verifyN09RestoredGPU(renderer){
 if(!renderer?.isWebGLRenderer)return;
 const gl=renderer.getContext?.();
 if(gl?.isContextLost?.())throw new Error('Contexte WebGL de nouveau perdu.');
 const code=gl?.getError?.();
 if(Number.isFinite(code)&&code!==gl.NO_ERROR)throw new Error('Rendu WebGL invalide après restauration (0x'+code.toString(16)+').');
}
