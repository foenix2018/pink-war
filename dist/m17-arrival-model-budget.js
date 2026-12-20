// Presentation only: build a pending unit's detached visual during its authored
// entrance. Never delay simulation, change the squad, or let an active unit go invisible.
export function createArrivalModelBudget(make,discard,{limit=6,clock=()=>performance.now()}={}){
 const ready=new Map();
 let frame={prebuilt:0,prebuildMs:0,liveBuilt:0,liveBuildMs:0,earlyHits:0};
 let summary={frames:0,prebuilt:0,liveBuilt:0,earlyHits:0,peakLiveBuilt:0,peakLiveBuildMs:0,peakPrebuildMs:0};
 const drop=(unit,model)=>{ready.delete(unit);discard(model);};
 return {
  begin(){frame={prebuilt:0,prebuildMs:0,liveBuilt:0,liveBuildMs:0,earlyHits:0};},
  take(unit){
   if(ready.has(unit)){const model=ready.get(unit);ready.delete(unit);frame.earlyHits++;return model;}
   const started=clock(),model=make(unit);
   frame.liveBuilt++;frame.liveBuildMs+=clock()-started;
   return model;
  },
  prepare(units){
   if(ready.size){const live=new Set(units);
    for(const [unit,model] of ready)if(!live.has(unit)||unit.hp<=0)drop(unit,model);}
   if(frame.liveBuilt||frame.prebuilt||ready.size>=limit)return;
   const next=units.find(unit=>unit.arrivalPending&&!unit.arrivalVisible&&unit.hp>0&&!ready.has(unit));
   if(!next)return;
   const started=clock(),model=make(next);
   if(model){ready.set(next,model);frame.prebuilt++;frame.prebuildMs+=clock()-started;}
  },
  end(){
   summary.frames++;
   for(const k of ['prebuilt','liveBuilt','earlyHits'])summary[k]+=frame[k];
   summary.peakLiveBuilt=Math.max(summary.peakLiveBuilt,frame.liveBuilt);
   summary.peakLiveBuildMs=Math.max(summary.peakLiveBuildMs,frame.liveBuildMs);
   summary.peakPrebuildMs=Math.max(summary.peakPrebuildMs,frame.prebuildMs);
  },
  reset(){for(const [unit,model] of ready)drop(unit,model);},
  resetStats(){summary={frames:0,prebuilt:0,liveBuilt:0,earlyHits:0,peakLiveBuilt:0,peakLiveBuildMs:0,peakPrebuildMs:0};},
  stats(){return {...summary,ready:ready.size};}
 };
}
