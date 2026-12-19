export const SALON_TRACKS=Object.freeze([["the-keeper-of-the-ruins", "The Keeper of the Ruins"], ["beyond-the-perimeter", "Beyond the Perimeter"], ["titanium-hearts-at-dawn", "Titanium Hearts at Dawn"], ["reactor-heart", "Reactor Heart"], ["beneath-the-station-floor", "Beneath the Station Floor"], ["foundry-rites", "Foundry Rites"], ["where-the-children-slept", "Where the Children Slept"]].map(([id,title])=>Object.freeze({id,title,url:new URL('./assets/music/salon/'+id+'.m4a',import.meta.url).href})));
export const SALON_PAIR=Object.freeze([
 Object.freeze({channel:0,x:-4.295,y:1.55,z:-1.95}),
 Object.freeze({channel:1,x:4.295,y:1.55,z:-2.02})
]);
// Private ground-floor apartment: includes the transverse corridors and
// archives, but not the adjacent AEGIS wings, street or lower decks.
export function inSalonApartment(p){
 const y=p?.elevation??0;
 return !!p&&y>=-.65&&y<3.40&&Math.abs(p.x)<=10.84&&p.z>=-11.45&&p.z<=11.55;
}
const cap=(x)=>Math.max(-1,Math.min(1,x));
export function salonSpeakerMix(index,p,yaw){
 const q=SALON_PAIR[index],dx=q.x-p.x,dz=q.z-p.z,dy=q.y-((p.elevation||0)+1.55);
 const d=Math.hypot(dx,dy,dz),side=dx*Math.cos(yaw)-dz*Math.sin(yaw);
 const pan=cap(side/Math.max(1,d))*.92;
 return {pan,gain:Math.min(.49,.43/(.89+.017*d*d))};
}
export function salonSpeakerTarget(p,yaw=0,channel=null,blocked=()=>false){
 if(!inSalonApartment(p)||Math.abs(p.elevation??0)>.55)return null;
 const direction={x:-Math.sin(yaw),z:-Math.cos(yaw)};
 return SALON_PAIR.map((q)=>{
  const dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz);
  return {...q,dist,dot:dist<.001?1:(dx*direction.x+dz*direction.z)/dist};
 }).filter(q=>Math.abs(p.x)<Math.abs(q.x)+.05&&q.dist<=2.28&&(channel===null?q.dot>=.44:q.channel===channel)&&!blocked(q)).sort((a,b)=>a.dist-b.dist)[0]??null;
}
// The player may stand in the strip between a sofa and a wall: that strip
// is outside the "salon" floor finish, but on the correct side of the mount.
export function salonSpeakerLineBlocked(p,q,obstacles,trace){
 const y=Math.max(1.34,Math.min(1.62,(p.elevation??0)+1.55));
 return obstacles.some(o=>{
  const base=o.y??0;
  if((o.height??3)<=1.25||base>Math.max(q.y,y)||base+(o.height??3)<Math.min(q.y,y))return false;
  const hit=trace({x:p.x,y,z:p.z},{x:q.x,y:q.y,z:q.z},o);
  return hit!==null&&hit!==undefined&&hit<.98;
 });
}
export function createShuffleBag(size,random=Math.random){
 let pending=[];
 function next(last=-1){
  if(!pending.length){
   pending=Array.from({length:size},(_,i)=>i);
   for(let i=size-1;i>0;i--){const j=Math.floor(random()*(i+1));[pending[i],pending[j]]=[pending[j],pending[i]];}
  }
  if(pending.length>1&&pending[0]===last)[pending[0],pending[1]]=[pending[1],pending[0]];
  return pending.shift()??-1;
 }
 return {next,skip(i){pending=pending.filter(j=>j!==i);}};
}
export function createSalonStereo(ctx,{onChange=()=>{},makeAudio=()=>new Audio(),random=Math.random}={}){
 const audio=makeAudio();audio.preload='none';
 const source=ctx.createMediaElementSource(audio),splitter=ctx.createChannelSplitter(2);
 source.connect(splitter);
 const master=ctx.createGain();master.gain.value=0;const roomFilter=ctx.createBiquadFilter();roomFilter.type='lowpass';roomFilter.Q.value=.15;
 roomFilter.frequency.value=4000;master.connect(roomFilter);roomFilter.connect(ctx.destination);
 const voices=SALON_PAIR.map((q)=>{
  const gain=ctx.createGain(),pan=ctx.createStereoPanner();
  gain.gain.value=0;splitter.connect(gain,q.channel);gain.connect(pan);pan.connect(master);
  return {gain,pan};
 });
 let selected=-1,active=false,wanted=false,request=0,broken=false,dead=false;
 const queue=createShuffleBag(SALON_TRACKS.length,random);
 const snapshot=()=>({selected,wanted,active,error:broken,time:audio.currentTime,playing:!audio.paused});
 const notify=()=>onChange(snapshot());
 const lastValue=new WeakMap();
 const fade=(param,value,seconds,tolerance=.003)=>{if(Math.abs((lastValue.get(param)??-10)-value)<tolerance)return;lastValue.set(param,value);param.setTargetAtTime(value,ctx.currentTime,seconds);};
 async function begin(){
  if(!wanted||!active||dead)return;
  const stamp=++request;
  try{
   if(ctx.state==='suspended')void ctx.resume().catch(()=>{});
   if(stamp!==request||!active||!wanted||dead)return;
   await audio.play();
  }catch{if(stamp===request&&!dead){broken=true;notify();}}
 }
 function select(index){
  if(!SALON_TRACKS[index]||dead)return false;
  if(index!==selected||!wanted){selected=index;audio.src=SALON_TRACKS[index].url;}
  queue.skip(index);active=true;broken=false;wanted=true;notify();void begin();return true;
 }
 function stop(){
  wanted=false;broken=false;++request;fade(master.gain,0,.033);audio.pause();
  try{audio.currentTime=0;}catch{}
  notify();
 }
 function tick(p,yaw,inside){
  const next=!!inside&&wanted;
  if(next!==active){active=next;if(next){broken=false;void begin();}else{++request;audio.pause();}notify();}
  if(!next){if(master.gain.value!==0)fade(master.gain,0,.04);return false;}
  fade(master.gain,1,.055);
  // One stereo filter for both channels; soften the upper frequencies through
  // adjacent rooms, continuously rather than cutting off at a doorway.
  const range=Math.hypot(p.x,p.z+1.985,(p.elevation||0));
  fade(roomFilter.frequency,4000/(1+.012*range*range),.14,18);
  for(const [i,node] of voices.entries()){
   const {gain,pan}=salonSpeakerMix(i,p,yaw);
   fade(node.gain.gain,gain,.072);fade(node.pan.pan,pan,.072);
  }
  return !broken;
 }
 audio.addEventListener('ended',()=>{if(wanted)select(queue.next(selected));});
 audio.addEventListener('error',()=>{if(wanted&&!dead){broken=true;notify();}});
 return {select,playRandom:()=>select(queue.next(selected)),stop,tick,snapshot,dispose(){
  dead=true;wanted=false;++request;audio.pause();audio.removeAttribute('src');audio.load();
  source.disconnect();splitter.disconnect();
  for(const a of voices){a.gain.disconnect();a.pan.disconnect();}master.disconnect();roomFilter.disconnect();
 }};
}
