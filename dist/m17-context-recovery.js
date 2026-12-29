// N17 only: a restored WebGL context is not a request to restart the mission.
// Keep the original in-memory state until the player explicitly chooses resume.
export function createM17ContextRecovery({delayMs=6000,setTimer=setTimeout,clearTimer=clearTimeout,onState=()=>{}}={}){
 let state='idle',timer=null,epoch=0,hardFailure=false;
 function clear(){epoch++;if(timer!==null)clearTimer(timer);timer=null;}
 function set(next){state=next;onState(next);}
 function expire(){clear();set('checkpoint');}
 return {
  get state(){return state;},
  lost(){if(hardFailure||state==='waiting')return false;hardFailure=false;clear();set('waiting');const token=epoch;timer=setTimer(()=>{if(token===epoch&&state==='waiting')expire();},delayMs);return true;},
  restored(available=true){if(!available||hardFailure||!['waiting','checkpoint'].includes(state))return false;clear();set('restored');return true;},
  failed(){hardFailure=true;expire();},
  take(available=true){
   if(state==='restored'&&!available){expire();return null;}
   if(state!=='restored'&&state!=='checkpoint')return null;
   const choice=state==='restored'?'live':'checkpoint';clear();state='idle';hardFailure=false;return choice;
  },
  cancel(){clear();state='idle';hardFailure=false;}
 };
}
// A cancelled callback that races context restoration must not create a
// second simulation/render loop. XR still supplies its own frames.
export function createM17FlatFrameLoop({draw,request=fn=>requestAnimationFrame(fn),cancel=id=>cancelAnimationFrame(id)}={}){
 let id=null,epoch=0;
 return {
  schedule(){if(id!==null)return false;const token=epoch;id=request(t=>{if(token!==epoch)return;id=null;draw(t);});return true;},
  stop(){epoch++;if(id!==null)cancel(id);id=null;},
  get pending(){return id!==null;}
 };
}
export function m17ContextAvailable(renderer){
 try{const gl=renderer?.getContext?.();return !!gl&&typeof gl.isContextLost==='function'&&!gl.isContextLost();}catch{return false;}
}
export function m17ContextCheckpointURL(href,{checkpointStarted=false,quality='auto'}={}){
 const u=new URL(href);u.searchParams.set('renderer','webgl');
 if(checkpointStarted)u.searchParams.set('resume','1');
 // Only the explicit lightweight checkpoint action changes this launch's
 // quality. The existing preference in localStorage is untouched.
 if(quality!=='low')u.searchParams.set('quality','low');
 return u.href;
}
