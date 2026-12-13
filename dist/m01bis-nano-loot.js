import {secureNanoSalvage,gatherNanoSalvage,retryNanoSalvageSave,nanoYield,NANO_PICKUP_DWELL} from './nano-forge.js';
import {nanoSalvageForm,NANO_SALVAGE_FORMS} from './nano-salvage-art.js';

// N1bis swaps combat runtimes at sector boundaries. Loot belongs to the map,
// not the briefly active defense game, and each authored spawn has a stable key.
const keyOK=key=>typeof key==='string'&&/^[a-z0-9:-]{1,48}$/.test(key);
const LIMIT=64, TTL=180;
const newRun=()=>globalThis.crypto?.randomUUID?.()??(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const receiptKey=run=>keyOK(run);
export function createM01NanoLoot(){
 const claimed=new Set(),drops=[],plans=[];let serial=0,time=0,run=newRun();
 let gameNano=null;
 function bind(game){
  const n=game?.nano;if(!n)return null;
  if(gameNano?.hero===n.hero&&gameNano.creator===n.creator){
   if(gameNano!==n&&gameNano.profile.revision>=n.profile.revision){
    if(n.profile!==gameNano.profile)n.revisionApplied=-1;
    n.profile=gameNano.profile;
    if(gameNano.pendingSalvage){n.pendingSalvage+=gameNano.pendingSalvage;gameNano.pendingSalvage=0;}
    if(gameNano.salvageDirty){n.salvageDirty=true;gameNano.salvageDirty=false;}
   }
  }
  gameNano=n;return n;
 }
 function spawn(game,enemy,groundAt,canPlace){
  const key=enemy.m01NanoKey;
  if(!keyOK(key)||claimed.has(key)||drops.some(d=>d.key===key)||!bind(game))return null;
  const value=nanoYield(enemy,{wave:game.wave,bonus:game.nanoStats?.salvage});
  const award=secureNanoSalvage(game,value,{x:enemy.x,y:enemy.elevation||0,z:enemy.z},run+'/'+key);
  if(!award){claimed.add(key);return null;}
  // Combat and exploration use separate collider sets. A kill close to a prop
  // (or a large doorway) must not silently lose its loot if the footprints differ.
  for(let i=0;i<=96;i++){
   const r=i===0?0:Math.ceil(i/12)*.30,a=(i-1)*Math.PI/6;
   const x=enemy.x+Math.sin(a)*r,z=enemy.z+Math.cos(a)*r,y=groundAt(x,z);
   if(!Number.isFinite(y)||!canPlace(x,z))continue;
   if(drops.length>=LIMIT)drops.shift();
   const d={key,id:++serial,x,y,z,value,landed:true,secured:true,visualForm:nanoSalvageForm(enemy),visualSpawnAt:time,readyAt:time+NANO_PICKUP_DWELL,until:time+TTL};
   drops.push(d);return d;
  }
  claimed.add(key);return award;
 }
 function update(game,player,dt,canReach){
  time+=dt;bind(game);retryNanoSalvageSave(game);
  let last=null,migrated=null;
  for(let i=drops.length-1;i>=0;i--){
   const d=drops[i];
   if(game?.nano&&(!d.secured||!game.nano.profile.salvageReceipts?.includes(run+'/'+d.key))){
    // Leftover objects from the old manual-only version still pay once.
    migrated=secureNanoSalvage(game,d.value,d,run+'/'+d.key)||migrated;
    d.secured=true;
   }
   if(time>d.until){if(d.secured)claimed.add(d.key);drops.splice(i,1);continue;}
   if(!game?.nano||time<d.readyAt||Math.hypot(player.x-d.x,player.z-d.z)>1.6||Math.abs(player.elevation-d.y)>=1.1||!canReach(player,d))continue;
   last=d;claimed.add(d.key);drops.splice(i,1);
  }
  return last?gatherNanoSalvage(game,last):migrated;
 }
 function restore(saved){
  if(receiptKey(saved?.run))run=saved.run;
  if(Array.isArray(saved?.claimed))for(const key of saved.claimed.slice(0,512))if(keyOK(key))claimed.add(key);
  if(Array.isArray(saved?.drops))for(const d of saved.drops.slice(0,LIMIT)){
   if(!keyOK(d?.key)||claimed.has(d.key)||drops.some(e=>e.key===d.key)||![d.x,d.y,d.z,d.remaining].every(Number.isFinite)||d.remaining<=0||!Number.isSafeInteger(d.value)||d.value<1||d.value>100000)continue;
   drops.push({key:d.key,id:++serial,x:d.x,y:d.y,z:d.z,value:d.value,visualForm:NANO_SALVAGE_FORMS.includes(d.visualForm)?d.visualForm:undefined,landed:true,secured:d.secured===true,readyAt:time+.36,until:time+Math.min(TTL,d.remaining)});
  }
 }
 return{bind,spawn,update,restore,save:()=>({run,claimed:[...claimed],drops:drops.map(({key,x,y,z,value,visualForm,secured,until})=>({key,x,y,z,value,visualForm,secured,remaining:Math.max(0,until-time)}))}),visual:(player,active=true)=>({state:active?'playing':'paused',time,player,nano:{plans,drops}}),stats:()=>({drops:drops.length,claimed:claimed.size})};
}
