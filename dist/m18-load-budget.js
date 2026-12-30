// Bounded initial decode queue. All authored zones still load completely,
// at their original resolution, before the existing per-zone render warmup.
export async function loadM18Zones(ids,load,{limit=3,clock=()=>performance.now(),canContinue=()=>true}={}){
 if(!Number.isInteger(limit)||limit<1)throw new RangeError('M18 load limit');
 const results=new Array(ids.length);let next=0,active=0,peak=0,completed=0,stopped=false;
 const start=clock();
 async function work(){
  while(!stopped&&next<ids.length){
   if(!canContinue()){stopped=true;throw Error('Démarrage N18 interrompu');}
   const index=next++;active++;peak=Math.max(peak,active);
   try{results[index]=await load(ids[index]);completed++;}
   catch(error){stopped=true;throw error;}
   finally{active--;}
  }
 }
 await Promise.all(Array.from({length:Math.min(limit,ids.length)},work));
 return {results,stats:{completed,peak,limit,ms:Math.round(clock()-start)}};
}

// Do not queue remaining GPU uploads after context loss. Only report completed warmups.
export async function prewarmM18Zones(ids,warm,{canContinue=()=>true,onStep}={}){
 for(let i=0;i<ids.length;i++){
  if(!canContinue())return false;
  const ok=await warm(ids[i]);
  if(!ok||!canContinue())return false;
  onStep?.(i+1,ids.length);
 }
 return true;
}
