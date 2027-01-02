// AEGIS compact startup: back-pressure on fetch + decompression + GLTF parse.
// A task remains counted until its complete parsed asset has settled.
const yieldTask=()=>new Promise(resolve=>setTimeout(resolve,0));
export async function runAssetTasks(tasks,{limit=tasks.length||1,settled=false,pause=yieldTask,onProgress=null}={}){
 const jobs=Array.from(tasks),result=new Array(jobs.length),cap=Math.min(jobs.length||1,Math.max(1,Math.floor(limit)||1));
 if(!jobs.length)return result;
 if(cap===jobs.length&&!onProgress){const all=jobs.map(task=>Promise.resolve().then(task));return settled?Promise.allSettled(all):Promise.all(all);}
 let next=0,active=0,peak=0,completed=0,failed=false,failure;
 async function worker(){
  while(next<jobs.length&&(settled||!failed)){
   const i=next++;active++;peak=Math.max(peak,active);
   try{const value=await jobs[i]();result[i]=settled?{status:'fulfilled',value}:value;}
   catch(reason){if(settled)result[i]={status:'rejected',reason};else if(!failed){failed=true;failure=reason;}}
   finally{active--;completed++;try{onProgress?.({completed,total:jobs.length,active,peak});}catch{}}
   if(next<jobs.length&&(settled||!failed))await pause();
  }
 }
 await Promise.all(Array.from({length:cap},worker));if(failed)throw failure;return result;
}
// Visibility-first ordering for resident loading; farther or inactive actors
// can remain animated baked silhouettes until the player actually approaches.
export function nearestResidentTask(tasks,pose,player,{radius=26,floorGap=6.2,now=0}={}){
 if(!player)return null;let best=null,distance=Infinity;
 const y=player.elevation??player.y??0;
 for(const task of tasks){if((task.retryAt??0)>now)continue;const p=pose(task);if(!p)continue;
  const dy=Math.abs((p.y??p.elevation??0)-y),d=Math.hypot(p.x-player.x,p.z-player.z);if(d>radius||dy>floorGap)continue;
  const score=Math.hypot(d,dy*2);if(score<distance){best=task;distance=score;}
 }
 return best;
}

// A persistent limiter is shared by the resident wardrobe's GLBs and textures.
// Dedupe still belongs to the caller's asset cache; this only bounds resources.
export function createAssetLimiter({limit=2,pause=yieldTask}={}){
 const cap=Math.max(1,Math.floor(limit)||1),queue=[];let active=0,peak=0,done=0,closed=false;
 function pump(){while(!closed&&active<cap&&queue.length){const {task,resolve,reject}=queue.shift();active++;peak=Math.max(peak,active);
   Promise.resolve().then(task).then(resolve,reject).finally(()=>{done++;Promise.resolve().then(pause).catch(()=>{}).finally(()=>{active--;pump();});});}}
 return{run(task){return new Promise((resolve,reject)=>{if(closed){reject(Error('Chargement arrêté'));return;}queue.push({task,resolve,reject});pump();});},close(){closed=true;while(queue.length)queue.shift().reject(Error('Chargement arrêté'));},stats:()=>({limit:cap,active,queued:queue.length,peak,done})};
}
