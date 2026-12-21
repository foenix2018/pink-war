// WebXR pads come from the active session, never navigator.getGamepads().
export const xrInputsVisible=session=>!session?.visibilityState||session.visibilityState==='visible';
export const xrPad=source=>source?.gamepad?.connected===false?null:source?.gamepad??null;
export function xrControllerSources(sources=[]){
  const selected=new Map();
  for(const source of sources){
    const hand=source?.handedness;
    if(hand!=='left'&&hand!=='right'||source.targetRayMode&&source.targetRayMode!=='tracked-pointer')continue;
    const candidate=selected.get(hand);
    const score=s=>(xrPad(s)?2:0)+(s?.hand?0:1);
    if(!candidate||score(source)>score(candidate))selected.set(hand,source);
  }
  return [...selected.values()];
}
// Hand models follow the tracked grip, independently of Three's target-ray visibility.
// Reconcile live sources every frame: connected can precede asynchronous model loading.
export function reconcileHandSources(entries, sources = []) {
  const live = xrControllerSources(sources);
  const used = new Set();
  for (const entry of entries) {
    const current = entry.source || entry.ray?.userData.source;
    entry.source = live.includes(current) && !used.has(current) ? current : null;
    if (entry.source) used.add(entry.source);
  }
  for (const entry of entries) {
    if (!entry.source) { entry.source = live.find(s => !used.has(s)) || null; if (entry.source) used.add(entry.source); }
    if (entry.ray) entry.ray.userData.source = entry.source;
  }
}
export function xrControllerPose(source,frame,referenceSpace){
  let grip=null,ray=null;
  if(frame&&referenceSpace){
    // A failed grip sample must not discard the independently tracked pointing pose.
    try { if(source?.gripSpace)grip=frame.getPose(source.gripSpace,referenceSpace); }catch{}
    try { if(source?.targetRaySpace)ray=frame.getPose(source.targetRaySpace,referenceSpace); }catch{}
  }
  return {grip,ray};
}
export function syncTrackedHands(entries, session, frame, referenceSpace) {
  reconcileHandSources(entries, session?.inputSources);
  for (const entry of entries) {
    const {grip,ray:rayPose}=xrControllerPose(entry.source,xrInputsVisible(session)?frame:null,referenceSpace);
    const matrix=grip?.transform?.matrix?.length===16?grip.transform.matrix:rayPose?.transform?.matrix;
    if(entry.ray&&rayPose?.transform?.matrix){
      entry.ray.matrixAutoUpdate=false;entry.ray.matrix.fromArray(rayPose.transform.matrix);
      entry.ray.matrixWorldNeedsUpdate=true;
    }
    entry.tracked = !!matrix && matrix.length === 16;
    if (entry.anchor) {
      entry.anchor.visible = entry.tracked;
      if (entry.tracked) {
        // RLH gloves/guns use the pointing axis as their local barrel axis. The
        // grip's tilt differs on Touch Plus: use ray rotation with grip position.
        entry.anchor.matrix.fromArray(rayPose?.transform?.matrix || matrix);
        const a=entry.anchor.matrix.elements;a[12]=matrix[12];a[13]=matrix[13];a[14]=matrix[14];
        entry.anchor.matrixWorldNeedsUpdate = true;
      }
    }
  }
}

// An untracked trigger is not a physical release; cancel any queued discharge.
export function cancelXRFire(game){
  if(!game)return;
  game.charge=0;game.triggerHeld=false;game.semiPending=false;
  if(game.dual)game.dual.held={left:false,right:false};
}
