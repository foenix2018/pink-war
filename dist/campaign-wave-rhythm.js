// Merge named squads only where the level author has checked they occupy the
// same accessible sector. Spawn points, objective ids and checkpoints stay put.
export const MAX_AUTHORED_WAVE = 8;

export function mergeCampaignSquads(raw, plans) {
 const result={...raw};
 for(const [lead,...followers] of plans){
  const packed=[...(result[lead]||[]),...followers.flatMap(id=>result[id]||[])];
  if(!packed.length||packed.length>MAX_AUTHORED_WAVE)continue;
  result[lead]=packed;
  for(const id of followers)result[id]=[];
 }
 return result;
}

// Timed defence: open compatible portals together. All named groups remain
// independently tracked for the authored gate logic and wave-specific audio.
// Enough time is retained between distinct, pre-authored defensive fronts.
export function groupDefenceWaves(schedule, encounters, max=MAX_AUTHORED_WAVE){
 const batches=[];
 for(const [offset,name] of schedule){
  const size=encounters[name]?.units?.length??0,last=batches.at(-1),entry=encounters[name];
  if(last&&!last.protected&&entry?.wave===last.wave&&offset-last.offset<=24&&size>0&&
     last.count+size<=max&&!entry.units.some(u=>u.n08||u.boss)){
   last.names.push(name);last.count+=size;
  }else batches.push({offset,names:[name],count:size,wave:entry?.wave,protected:!!entry?.units?.some(u=>u.n08||u.boss)});
 }
 // Avoid a lone leftover (e.g. the ninth Rampant at the pump): preserve
 // chronology, moving the preceding authored squad into its own second front.
 for(let i=1;i<batches.length;i++){
  const prev=batches[i-1],tail=batches[i],unit=prev.names.at(-1),count=encounters[unit]?.units?.length??0;
  if(tail.count<3&&prev.names.length>1&&!prev.protected&&!tail.protected&&prev.wave===tail.wave&&
     prev.count-count>=3&&tail.count+count<=max&&tail.offset-prev.offset<=39){
   prev.names.pop();prev.count-=count;tail.names.unshift(unit);tail.count+=count;
  }
 }
 // Retain original authored group ids; multiple groups now share one onset.
 return batches.flatMap(b=>b.names.map(name=>[b.offset,name]));
}

// Only selected combat-only stages consolidate their authored reserve into the
// opening assault. Timed scripted defences, boss reserves and the farewell
// keep their exact previous trigger and timer.
export function packCombatReserves(opening, reserve, ids){
 const encounters={...opening},reinforcements={...reserve};
 for(const id of ids){
  const next=reserve[id];
  if(!next?.length||next.some(u=>u.boss||u.n08))continue;
  const wave=[...(encounters[id]||[]),...next];
  if(wave.length>MAX_AUTHORED_WAVE)continue;
  encounters[id]=wave;
  delete reinforcements[id];
 }
 return {encounters,reinforcements};
}

// An arena with three compatible triggers can still have an intentional
// second act; compact the breathless middle trickle into the main front.
export function mergeReserveFront(opening,reserve,lead,follower,ids=[]){
 const merged=packCombatReserves(opening,reserve,ids);
 const joined=[...(merged.encounters[lead]||[]),...(merged.reinforcements[follower]||[])];
 if(joined.length<=MAX_AUTHORED_WAVE&&!joined.some(u=>u.boss||u.n08)){
  merged.encounters[lead]=joined;
  delete merged.reinforcements[follower];
 }
 return merged;
}

// Title 1's independent runtime does not use holds between field squads.
// A large group arrives at once, then never refills until the group is down.
export function fieldAttackSize(remaining,max=6){
 if(remaining<=0)return 0;
 const age=Math.ceil(remaining/max);
 return Math.ceil(remaining/age);
}
