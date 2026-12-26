// Bounded initial decode queue. All authored zones still load completely,
// at their original resolution, before the existing per-zone render warmup.
export async function loadM18Zones(ids,load,{limit=3,clock=()=>performance.now()}={}){
 if(!Number.isInteger(limit)||limit<1)throw new RangeError('M18 load limit');
 const results=new Array(ids.length);let next=0,active=0,peak=0,completed=0,stopped=false;
 const start=clock();
 async function work(){
  while(!stopped&&next<ids.length){
   const index=next++;active++;peak=Math.max(peak,active);
   try{results[index]=await load(ids[index]);completed++;}
   catch(error){stopped=true;throw error;}
   finally{active--;}
  }
 }
 await Promise.all(Array.from({length:Math.min(limit,ids.length)},work));
 return {results,stats:{completed,peak,limit,ms:Math.round(clock()-start)}};
}
