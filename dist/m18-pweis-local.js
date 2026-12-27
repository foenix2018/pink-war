// Fictional HELIX lab authorization, only the local machine-defense circuit.
// This does not model real electric infrastructure or change vital/civil services.
export const SOURCE=Object.freeze({x:11.582,z:-126.10,y:1.04,yaw:.19});
export const SOURCE_STAND=Object.freeze({x:11.79,z:-125.02,y:0});
export const RELAY=Object.freeze({x:1.55,z:-153.92,y:1.32});
export const RELAY_STAND=Object.freeze({x:1.55,z:-153.28,y:0});
const close=(p,q,r)=>Math.abs(p.elevation)<1.25&&Math.hypot(p.x-q.x,p.z-q.z)<r;
const clamp=n=>Math.max(0,Math.min(1,n));
export function createLocalDefenseIsolation(enabled=false){
 let state=enabled?'seated':'off',started=0,progress=0,cascade=0;
 const api={
  get enabled(){return enabled;},
  reset(done){state=!enabled?'off':done.has('wave-b')?'inserted':done.has('s5-1')?'carried':'seated';started=0;progress=state==='inserted'?1:0;cascade=state==='inserted'?3:0;},
  prepare(){if(enabled&&state==='seated')state='ready';},
  canTake(p){return enabled&&state==='ready'&&close(p,SOURCE,1.8)&&p.z>SOURCE.z+.16;},
  take(p){if(!api.canTake(p))return false;state='carried';return true;},
  canInsert(p){return enabled&&state==='carried'&&close(p,RELAY_STAND,1.36)&&p.z>RELAY.z+.14;},
  insert(p,time){if(!api.canInsert(p))return false;state='inserting';started=time;progress=0;cascade=0;return true;},
  tick(p,time){
   if(state!=='inserting')return null;
   if(!close(p,RELAY_STAND,1.50)||p.z<=RELAY.z+.12){state='carried';progress=0;cascade=0;return 'interrupted';}
   const elapsed=Math.max(0,time-started);progress=clamp(elapsed/4.5);
   cascade=elapsed<1.6?0:elapsed<2.8?1:elapsed<4.2?2:3;
   if(elapsed>=4.5){state='inserted';progress=1;cascade=3;return 'complete';}
   return 'progress';
  },
  snapshot:()=>({enabled,state,cascade,progress,civilOnline:true,guide:state==='ready'?SOURCE_STAND:state==='carried'?RELAY_STAND:null})
 };
 return api;
}
