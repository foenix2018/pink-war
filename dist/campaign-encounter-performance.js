import {colliderYaw,footprintContains,solidCollider} from './world-collision.js';

// The stock campaign navigator is a 2D ground grid even though traversal includes
// floors and ramps. Replicate its exact ground filter and cell centers. Never
// install this raster on a navigator configured with a heightfield.
export function rasterizeCampaignGround(obstacles,{size=99,edge=-98}={}){
 const solid=new Uint8Array(size*size),cell=2;
 for(const b of obstacles){
  if(!solidCollider(b)||b.passageDoor||b.walkableSurface||!b.slope&&(b.y||0)>=2)continue;
  const pad=b.navPad??1.3,yaw=colliderYaw(b),c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
  const hx=b.hx+pad,hz=b.hz+pad;
  const ax=b.shape==='disc'?hx:hx*c+hz*s,az=b.shape==='disc'?hx:hx*s+hz*c;
  // Include boundary cells even in the presence of roundoff; the exact shared
  // footprint predicate still decides whether each center is occupied.
  const x0=Math.max(0,Math.floor((b.x-ax-edge)/cell)),x1=Math.min(size-1,Math.ceil((b.x+ax-edge)/cell));
  const z0=Math.max(0,Math.floor((b.z-az-edge)/cell)),z1=Math.min(size-1,Math.ceil((b.z+az-edge)/cell));
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
   const j=z*size+x;
   if(!solid[j]&&footprintContains(b,edge+x*cell,edge+z*cell,pad))solid[j]=1;
  }
 }
 return solid;
}

// Shader compilation uses the actual scene lighting without adding an actor to
// the playable scene. Use WebGL compile (enqueue/link the programs) rather
// than compileAsync polling that can outlive a disposed actor on restart.
// Avoid mixing with an active WebGPU/XR render pass.
export function createArrivalShaderWarmup(renderer,scene,camera){
 if(!renderer?.isWebGLRenderer||typeof renderer.compile!=='function')return null;
 return model=>{
  if(renderer.xr?.isPresenting)return null;
  model.updateMatrixWorld?.(true);
  renderer.compile(model,camera,scene);return true;
 };
}

// During charge, construct one exact actor or prepare one shader per frame.
// Never wait for shader completion at reveal; never alter encounter timing.
export function createArrivalModelWarmup(build,discard,{limit=8,prepare=null}={}){
 const prepared=new Map();let unavailable=new WeakSet(),inFlight=null;
 const count={prepared:0,reused:0,immediate:0,peak:0,shaderPrepared:0,shaderFailed:0,shaderSkipped:0};
 const retire=entry=>{if(inFlight===entry)entry.retired=true;else discard(entry.model);};
 function compile(entry){
  entry.attempted=true;inFlight=entry;
  const finish=kind=>{count[kind]++;inFlight=null;if(entry.retired)discard(entry.model);};
  try{
   const job=prepare(entry.model,entry.entity);
   if(job==null){finish('shaderSkipped');return;}
   Promise.resolve(job).then(()=>finish('shaderPrepared'),()=>finish('shaderFailed'));
  }catch{finish('shaderFailed');}
 }
 return {
  tick(enemies){
   if(prepared.size){const live=new Set(enemies);for(const [entity,entry] of prepared)if(!live.has(entity)){prepared.delete(entity);retire(entry);}}
   if(prepare&&!inFlight){
    // Build and compile on separate frames, in queue order. A physical ingress
    // or an unexpectedly early appearance still takes the existing model.
    for(const entry of prepared.values())if(!entry.attempted&&entry.entity.arrivalPending&&!entry.entity.arrivalVisible){compile(entry);return;}
   }
   if(prepared.size>=limit)return;
   for(const e of enemies){
    if(!e.arrivalPending||e.arrivalVisible||prepared.has(e)||unavailable.has(e))continue;
    const model=build(e);
    if(model){prepared.set(e,{model,entity:e,attempted:false,retired:false});count.prepared++;count.peak=Math.max(count.peak,prepared.size);}
    else unavailable.add(e);
    break;
   }
  },
  take(e){
   if(prepared.has(e)){const entry=prepared.get(e);prepared.delete(e);count.reused++;return entry.model;}
   count.immediate++;return build(e);
  },
  reset(){for(const entry of prepared.values())retire(entry);prepared.clear();unavailable=new WeakSet();},
  stats:()=>({...count,waiting:prepared.size,shaderInFlight:!!inFlight})
 };
}

// Prepare only immutable stock rig templates, never extra actors, textures or
// mission entities. Real live units take priority; otherwise choose the nearby
// authored encounters on this floor. Special GLB actors keep their own loaders.
// CPU work runs while the loading overlay is still up, AFTER the first draw.
export async function primeCampaignEnemyTemplates(factory,game,layout,{chapter=0,compact=false,headset=false,limit=compact?1:2,yieldFrame=()=>new Promise(r=>setTimeout(r,0)),maxDistance=65}={}){
 const result={warmed:0,cached:0,skipped:0,failed:0,forms:[]};
 if(!factory?.warmTemplate||!game?.player||headset||(chapter===15&&compact)||limit<=0)return result;
 const supported=new Set(['stalker','scuttler','brute','probe','listener','synth','spectre']);
 const player=game.player,py=player.elevation||0;
 const candidates=[];
 for(const e of game.enemies||[])if(e.hp>0&&!e.m15Nyx&&!e.cerbere&&!e.bastionRx&&!e.m12Airborne)candidates.push({e,d:-1});
 for(const group of Object.values(layout?.ENCOUNTERS||{})){
  const units=Array.isArray(group)?group:group.units||[],wave=group.wave??chapter;
  for(const u of units){
   if(!Number.isFinite(u.x)||!Number.isFinite(u.z)||u.bastionRx||u.m15Nyx||u.cerbere)continue;
   const y=Number.isFinite(u.y)?u.y:py,d=Math.hypot(u.x-player.x,u.z-player.z,(y-py)*3);
   if(d>maxDistance||Math.abs(y-py)>8)continue;
   const ranged=['stalker','probe','seer','synth','listener','bulwark','se04','sentinel'].includes(u.form)||(u.form==='brute'&&wave>=5);
   candidates.push({e:{...u,ranged},d});
  }
 }
 candidates.sort((a,b)=>a.d-b.d);
 const seen=new Set();
 for(const {e} of candidates){
  if(result.warmed>=limit)break;
  if(!supported.has(e.form))continue;
  const elite=!!e.elite,ranged=e.form==='stalker'?true:e.form==='spectre'?false:!!e.ranged,key=`${e.form}:${+elite}:${+ranged}`;
  if(seen.has(key))continue;seen.add(key);
  // A bounded scan avoids work on the entire campaign even if everything is cached.
  if(seen.size>6)break;
  await yieldFrame();
  try{if(factory.warmTemplate(elite,ranged,e.form)){result.warmed++;result.forms.push(key);}else result.cached++;}
  catch{result.failed++;}
 }
 return result;
}
