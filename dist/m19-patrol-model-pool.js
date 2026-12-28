// The two authored interior patrol types each occur at most twice in one zone.
// Keep exact factory objects, hidden/unattached until their entity exists. Once
// attached, retain hidden actors instead of removing/readding: the canonical
// rig disposes its skeleton and isolated optics when it receives `removed`.
export function createM19PatrolModelPool({scene,build,prepare=null,yieldFrame=()=>new Promise(resolve=>setTimeout(resolve,0))}){
 const live=new Map(),idle=new Map(),forms=['stalker','synth'];
 const counts={built:0,warmed:0,compiled:0,compileFailed:0,reused:0,immediate:0,buildFailed:0};
 const bucket=form=>{let b=idle.get(form);if(!b)idle.set(form,b=[]);return b;};
 function create(form){const model=build(form);if(!model)throw Error('Missing patrol model '+form);model.userData.patrolForm=form;counts.built++;return model;}
 async function prewarm(){
  // The maximum two per form is derived from the unchanged authored patrol
  // list. Four total actors, not fifteen clones or a replacement visual.
  for(const form of forms){
   let compiled=false;
   const stocked=()=>bucket(form).length+[...live.values()].filter(m=>m.userData.patrolForm===form).length;
   while(stocked()<2){
    await yieldFrame();
    let m;try{m=create(form);}catch{counts.buildFailed++;break;}
    if(prepare&&!compiled){
     try{const task=prepare(m);if(task!=null){await task;counts.compiled++;}compiled=true;}catch{counts.compileFailed++;compiled=true;}
    }
    m.visible=false;bucket(form).push(m);counts.warmed++;
   }
  }
 }
 function sync(entities,update){
  const ids=new Set(entities.map(e=>e.id));
  for(const [id,m] of live)if(!ids.has(id)){m.visible=false;live.delete(id);bucket(m.userData.patrolForm).push(m);}
  for(const e of entities){
   let m=live.get(e.id);
   if(!m){m=bucket(e.form).pop();if(m)counts.reused++;else{m=create(e.form);counts.immediate++;}
    if(m.parent!==scene)scene.add(m);live.set(e.id,m);
   }
   m.visible=true;update(m,e);
  }
 }
 return {prewarm,sync,stats:()=>({...counts,live:live.size,idle:[...idle.values()].reduce((s,a)=>s+a.length,0)})};
}
