export function m01bisStorage(backend){
  const prefix='pink-wars-edition-1bis:';
  const storage=()=>backend||globalThis.localStorage;
  return {getItem:key=>storage().getItem(prefix+key),setItem:(key,value)=>storage().setItem(prefix+key,value),
    removeItem:key=>storage().removeItem(prefix+key)};
}

// Ammo updates can happen many times a second outside combat. Keep the latest
// snapshot pending instead of synchronously serializing on every shot.
export function createM01SaveQueue(write,{delay=450,schedule=setTimeout,cancel=clearTimeout}={}){
 let timer=null;
 function flush(){
  if(timer!==null){cancel(timer);timer=null;}
  write();
 }
 return {
  queue(){if(timer===null)timer=schedule(()=>{timer=null;write();},delay);},
  flush,
  flushPending(){if(timer!==null)flush();}
 };
}
