import {acousticRoomAt,setAcousticTaps} from './room-acoustics.js';
import {mechanicalTravelProfile} from './enemy-mechanical.js';
import {registerCompanionFlightContext,clearCompanionFlightContext} from './companion-flight-audio.js';
import {LASER_PUNCH,playerPunch,enemyPunch,laserPunchBuffer,clearLaserPunch,laserPeakCurve} from './laser-punch.js';
import {enemySignature,MELEE_VOICES,REC03_ALERT} from './enemy-signatures.js';
import {enemyDischargeKind} from './enemy-discharge.js';
import {enemyAudioProfile,enemyWeaponAudioProfile,enemySpatialMix,enemyListener} from './enemy-audio-profiles.js';
import {duckScreenMusic} from './menu-music.js';
// Pink War — local procedural weapon sound, with an optional bundled CC0 recording layer.
// Layered filtered plasma transient, pitched coil discharge and restrained low-frequency tail.
// Audio nodes are created only on an actual shot; a single 0.18s noise sample is cached per context.
export const LASER_PROFILES=Object.freeze({
  duor9:Object.freeze({pitch:1050,end:223,duration:.095,body:231,thump:118,noise:.28,volume:.133,decay:.102,mechanism:2100,weight:.91}),
  groza40:Object.freeze({pitch:625,end:103,duration:.135,body:180,thump:79,noise:.43,volume:.147,decay:.171,mechanism:1220,weight:1.21}),
  'groza40-launch':Object.freeze({pitch:315,end:55,duration:.235,body:112,thump:48,noise:.52,volume:.153,decay:.264,mechanism:760,weight:1.50}),
  r9:Object.freeze({pitch:970,end:205,duration:.115,body:260,thump:130,noise:.25,volume:.14,decay:.14,mechanism:1850,weight:1}),
  bloom:Object.freeze({pitch:740,end:162,duration:.092,body:155,thump:96,noise:.33,volume:.115,decay:.115,mechanism:2240,weight:.85}),
  iem:Object.freeze({pitch:1900,end:110,duration:.24,body:180,thump:65,noise:.36,volume:.145,decay:.3,mechanism:2400,weight:1.05}),
  vortex:Object.freeze({pitch:830,end:143,duration:.11,body:190,thump:108,noise:.38,volume:.135,decay:.16,mechanism:1750,weight:1.1}),
  lance:Object.freeze({pitch:2600,end:680,duration:.19,body:860,thump:135,noise:.20,volume:.14,decay:.38,mechanism:1640,weight:1.45}),
  thorn:Object.freeze({pitch:1220,end:110,duration:.31,body:155,thump:55,noise:.42,volume:.155,decay:.34,mechanism:980,weight:1.55}),
  m12:Object.freeze({pitch:380,end:75,duration:.20,body:120,thump:48,noise:.78,volume:.17,decay:.32,mechanism:1150,weight:1.7}),
  nova:Object.freeze({pitch:930,end:62,duration:.51,body:100,thump:37,noise:.58,volume:.165,decay:.56,mechanism:640,weight:1.8})
});

// Independently credited CC0 recordings; mono PCM WAV also decodes on iPhone.
// Synthesized layers retain mechanical transients, bass and an offline fallback.
const liveSamples=new WeakMap(),decodedSamples=new WeakMap();
export const COMBAT_SAMPLES=Object.freeze(Object.fromEntries(
  ['metal-light','metal-medium','metal-heavy','rifle-mechanism','shotgun-body','pistol-shot','automatic-shot','sniper-shot','enemy-shot'].map(id=>[id,`audio/combat/${id}.wav${id==='shotgun-body'?'?v=3.63.12':''}`])
));
const HOSTILE_RECORDINGS=Object.freeze(Object.fromEntries(
 ['hostile-light','hostile-medium','hostile-heavy','hostile-rail','mech-massive','mech-joint'].flatMap(kind=>['a','b'].map(take=>{
  const id=kind+'-'+take;return [id,'audio/hostile-recorded/'+id+'.wav'];
 }))
));
const combatLoads=new WeakMap(),combatBuffers=new WeakMap();
// Third-party recordings (licences and sources: audio/cc0-guns, audio/cc0-impacts manifest.json). They load after
// the core set and only with the default fetch; a missing file keeps the previous synthesized sound.
const GUN_TAKES=Object.freeze({cz52:2,mosin:2,sks:2,shotgun:1,p22:2,m22:2});
export const REAL_GUN_SAMPLES=Object.freeze(Object.fromEntries(Object.entries(GUN_TAKES).flatMap(([gun,n])=>
  Array.from({length:n},(_,i)=>[`gun-${gun}-${i}`,`audio/cc0-guns/${gun}-${i}.wav`]))));
const takes=(name,n=2)=>Array.from({length:n},(_,i)=>`${name}-${i}`);
export const IMPACT_GROUPS=Object.freeze({
  wood:{light:takes('wood-light'),medium:[...takes('wood-medium'),...takes('plank-medium')],heavy:takes('wood-heavy')},
  glass:{light:takes('glass-light'),medium:takes('glass-medium'),heavy:takes('glass-heavy')},
  stone:{light:takes('stone-mining'),medium:takes('stone-mining'),heavy:takes('stone-mining')},
  plaster:{light:takes('plaster-light'),medium:takes('plaster-light'),heavy:takes('plaster-light')},
  soft:{light:takes('soft-medium'),medium:takes('soft-medium'),heavy:takes('soft-heavy')},
  water:{light:takes('water',2),medium:takes('water',2),heavy:takes('water',2)}
});
// Level data names more materials than there are recordings; each material plays its closest real impact.
export const IMPACT_SURFACE_GROUP=Object.freeze({wood:'wood',plank:'wood',glass:'glass',concrete:'stone',tarmac:'stone',stone:'stone',rock:'stone',tile:'stone',gravel:'stone',plaster:'plaster',plant:'soft',fabric:'soft',water:'water'});
const impactLoads=new WeakMap();
function loadRealGroup(ctx,key,entries){
  let loads=impactLoads.get(ctx);if(!loads){loads=new Map();impactLoads.set(ctx,loads);}
  if(loads.has(key))return loads.get(key);
  const load=globalThis.fetch;if(!load||!ctx.decodeAudioData)return null;
  let buffers=combatBuffers.get(ctx);if(!buffers){buffers=new Map();combatBuffers.set(ctx,buffers);}
  const pending=Promise.allSettled(entries.map(async([id,url])=>{
    if(buffers.has(id))return;
    const response=await load(url);if(!response.ok)throw Error('Real sample missing: '+id);
    buffers.set(id,await ctx.decodeAudioData(await response.arrayBuffer()));
  }));
  loads.set(key,pending);return pending;
}
const impactIds=group=>[...new Set(Object.values(IMPACT_GROUPS[group]).flat())];
const loadImpactGroup=(ctx,group)=>loadRealGroup(ctx,'impact:'+group,impactIds(group).map(id=>[id,`audio/cc0-impacts/${id}.wav`]));
const loadGunBank=ctx=>loadRealGroup(ctx,'guns',Object.entries(REAL_GUN_SAMPLES));
export async function loadCombatSamples(ctx,load=globalThis.fetch){
  if(!ctx||!load)return false;
  registerCompanionFlightContext(ctx);
  if(combatLoads.has(ctx))return combatLoads.get(ctx);
  const buffers=combatBuffers.get(ctx)||new Map();combatBuffers.set(ctx,buffers);
  const pending=Promise.allSettled(Object.entries({...COMBAT_SAMPLES,...HOSTILE_RECORDINGS}).map(async([id,url])=>{
    if(buffers.has(id))return;
    const response=await load(url);if(!response.ok)throw Error('Combat sample missing: '+id);
    buffers.set(id,await ctx.decodeAudioData(await response.arrayBuffer()));
  })).then(results=>{const ok=results.every(r=>r.status==='fulfilled');if(!ok)combatLoads.delete(ctx);
    if(ok&&load===globalThis.fetch){loadGunBank(ctx);for(const group of Object.keys(IMPACT_GROUPS))loadImpactGroup(ctx,group);}
    return ok;});
  combatLoads.set(ctx,pending);return pending;
}
// Short recorded transients, bounded and released through the shared effects bus.
function recorded(ctx,space,id,output,volume,{at=ctx.currentTime,rate=1,limit=.75,enemy=false}={}){
  const buffer=combatBuffers.get(ctx)?.get(id);
  if(!buffer||space.voices.size>=96)return false;
  const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.playbackRate.value=rate;
  const duration=Math.min(limit,buffer.duration/rate);
  gain.gain.setValueAtTime(volume,at);gain.gain.setValueAtTime(volume,at+Math.max(.001,duration-.035));
  gain.gain.linearRampToValueAtTime(0,at+duration);
  source.connect(gain);gain.connect(output);remember(space,source,[source,gain]).enemy=enemy;source.start(at);source.stop(at+duration+.005);return true;
}
// One real take per call, in turn, so rapid fire never repeats the same recording twice in a row.
function realGun(ctx,space,gun,output,volume,options){
  const count=GUN_TAKES[gun];if(!count)return false;
  space.takes??=new Map();
  const take=((space.takes.get(gun)??-1)+1)%count;space.takes.set(gun,take);
  const id=`gun-${gun}-${take}`;
  return combatBuffers.get(ctx)?.has(id)?recorded(ctx,space,id,output,volume,options):false;
}
// Each campaign voice has its own real firearm under the shared energy-weapon sound.
const HERO_GUN=Object.freeze({ghju:{gun:'cz52',volume:.19,limit:.2},lylu:{gun:'sks',volume:.19,limit:.24}});
export function playHeroSignature(ctx,event,hero){
  const voice=HERO_GUN[hero];if(!voice||!ctx||ctx.state!=='running')return false;
  const weapon=playerShotSoundId(event);if(['aurora','arc','eclipse'].includes(weapon))return false;
  const space=spaceFor(ctx);if(!space.enabled)return false;
  const p=LASER_PROFILES[weapon]||LASER_PROFILES.r9,power=Math.max(.3,Math.min(1,Number(event.power)||1));
  return realGun(ctx,space,voice.gun,space.master,voice.volume*Math.min(1.25,.75+p.weight*.25)*power,
    {rate:1+.025*Math.sin(ctx.currentTime*91),limit:voice.limit*(p.weight>1.3?1.5:1)});
}
// Companion spheres fire small-calibre pops, one recording set each; they used to be silent in the campaign.
const COMPANION_GUN=Object.freeze({Gaby:{gun:'p22',volume:.6},Cara:{gun:'m22',volume:.66}});
export function playCompanionShot(ctx,event,{game,yaw=0,head}={}){
  const voice=COMPANION_GUN[event?.name];if(!voice||!ctx||ctx.state!=='running'||!game?.player)return false;
  const space=spaceFor(ctx);if(!space.enabled||space.voices.size>=80)return false;
  const mix=enemySpatialMix(event.origin||{},enemyListener(game.player,head),yaw,70,event.origin&&game.blocked?.(event.origin,enemyListener(game.player,head)));if(!mix)return false;
  const now=ctx.currentTime,gain=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
  filter.type='lowpass';filter.frequency.value=mix.cutoff;filter.Q.value=.4;filter.connect(gain);
  gain.gain.value=voice.volume*mix.gain;gain.connect(pan||space.master);if(space.reflections)gain.connect(space.reflections);if(pan){pan.pan.value=mix.pan;pan.connect(space.master);}
  if(!realGun(ctx,space,voice.gun,filter,1,{rate:1+.03*Math.sin(now*57),limit:.42})){filter.disconnect();gain.disconnect();pan?.disconnect();return false;}
  const end=ctx.createOscillator(),silent=ctx.createGain();silent.gain.value=0;end.connect(silent);silent.connect(gain);end.start(now+.5);end.stop(now+.51);
  remember(space,end,[end,silent,filter,gain,...(pan?[pan]:[])]);return true;
}
// A shared, quiet pair of early reflections suggests the surrounding ruined city.
// No feedback loop: rapid fire cannot accumulate into an increasingly loud reverb tail.
const spaces=new WeakMap();
function spaceFor(ctx){
  if(spaces.has(ctx))return spaces.get(ctx);
  const master=ctx.createGain();master.gain.value=1;
  const guard=ctx.createWaveShaper?.();
  if(guard){guard.curve=laserPeakCurve();master.connect(guard);guard.connect(ctx.destination);}
  else master.connect(ctx.destination);
  const state={master,enabled:true,nodes:guard?[master,guard]:[master],reflections:null,acousticTaps:null,room:'outdoor',roomAt:-Infinity,roomGame:null,roomEye:null,impactTime:-1,impactVoices:0,voices:new Set(),actionTimes:new Map(),charge:null};
  if(ctx.createDelay){
    const send=ctx.createGain(),filter=ctx.createBiquadFilter();send.gain.value=1;
    filter.type='lowpass';filter.frequency.value=2300;filter.Q.value=.35;send.connect(filter);
    const lines=[];
    for(const [seconds,volume] of [[.05,.032],[.105,.016]]){
      const delay=ctx.createDelay(.3),gain=ctx.createGain();delay.delayTime.value=seconds;gain.gain.value=volume;
      filter.connect(delay);delay.connect(gain);gain.connect(master);state.nodes.push(delay,gain);lines.push({line:delay,level:gain});
    }
    state.nodes.push(send,filter);state.reflections=send;state.acousticTaps={filter,lines};
  }
  spaces.set(ctx,state);return state;
}
export function updateLaserRoomAudio(ctx,game,head=null){
  if(!ctx||ctx.state!=='running'||!game?.player)return;
  const space=spaceFor(ctx),now=ctx.currentTime,eye=enemyListener(game.player,head);
  if(!space.acousticTaps)return;
  const last=space.roomEye,changed=space.roomGame!==game||!last||Math.hypot(eye.x-last.x,eye.y-last.y,eye.z-last.z)>4||now<space.roomAt;
  if(!changed&&now-space.roomAt<.35)return;
  space.roomAt=now;space.roomGame=game;space.roomEye=eye;
  const room=acousticRoomAt(game,eye);
  if(room!==space.room){space.room=room;setAcousticTaps(space.acousticTaps,room,now);}
}
// A low-volume, feedback-free shared send for recorded contacts.
export function laserRoomState(ctx){const s=ctx&&spaces.get(ctx);return s?{room:s.room,taps:s.acousticTaps?.lines.length??0}:null;}
export function footfallReflection(ctx,game,head=null){
 if(!ctx||ctx.state!=='running'||!game?.player)return null;
 updateLaserRoomAudio(ctx,game,head);const space=spaces.get(ctx);return space?.enabled?space.reflections:null;
}
export function setLaserAudioEnabled(ctx,enabled){
  if(!ctx)return;
  registerCompanionFlightContext(ctx,!!enabled);
  const state=spaceFor(ctx),time=ctx.currentTime,nextEnabled=!!enabled;
  if(state.enabled===nextEnabled)return;
  state.enabled=nextEnabled;
  if(!nextEnabled){
    stopCharge(state,time);
    // Re-enabling effects cannot revive a charge or the remainder of an old sample.
    for(const entry of [...state.voices]){try{entry.source.stop();}catch{}entry.cleanup();}
  }
  state.master.gain.cancelScheduledValues(time);
  state.master.gain.setValueAtTime(state.master.gain.value,time);
  state.master.gain.linearRampToValueAtTime(enabled?1:0,time+.02);
}
export function disposeLaserAudio(ctx){
  clearCompanionFlightContext(ctx);  const state=spaces.get(ctx);if(!state)return;
  for(const entry of [...state.voices]){try{entry.source.stop();}catch{}entry.cleanup();}
  state.voices.clear();state.charge=null;
  for(const node of state.nodes)node.disconnect();spaces.delete(ctx);clearLaserPunch(ctx);
}
export const LASER_SAMPLES=Object.freeze(Object.fromEntries(
  ['r9','bloom','vortex','lance','thorn','nova'].map(id=>[id,globalThis.__PINKWAR_AUDIO_SAMPLES?.[id]||`audio/kenney/${id}.wav`])
));
export const ATELIER_LASER_SAMPLES=Object.freeze({
 iem:'audio/kenney/atelier-iem.wav',groza40:'audio/kenney/atelier-groza40.wav',
 'groza40-launch':'audio/kenney/atelier-groza40-launch.wav',m12:'audio/kenney/atelier-m12.wav'
});
const CC0_VOICES=Object.freeze({
 duor9:{sample:'r9',rate:1.04,peak:.29,limit:.21},r9:{sample:'r9',rate:1,peak:.38,limit:.27},
 bloom:{sample:'bloom',rate:1.12,peak:.38,limit:.12},vortex:{sample:'vortex',rate:.94,peak:.32,limit:.22},
 lance:{sample:'lance',rate:1.15,peak:.41,limit:.62},thorn:{sample:'thorn',rate:.90,peak:.41,limit:.56},
 nova:{sample:'nova',rate:.80,peak:.44,limit:.75},iem:{sample:'iem',rate:1,peak:.43,limit:.28},
 groza40:{sample:'groza40',rate:1,peak:.35,limit:.235},'groza40-launch':{sample:'groza40-launch',rate:1,peak:.42,limit:.42},
 m12:{sample:'m12',rate:1,peak:.38,limit:.27}
});
export const REAL_LASER_SAMPLE=LASER_SAMPLES.r9;
export async function loadRealLaserSample(ctx,load=globalThis.fetch){
 if(!ctx||!load)return false;
 registerCompanionFlightContext(ctx);
 let item=liveSamples.get(ctx);
 if(item)return item.then(()=>true).catch(()=>false);
 const buffers=decodedSamples.get(ctx)||new Map();decodedSamples.set(ctx,buffers);
 item=Promise.all(Object.entries({...LASER_SAMPLES,...ATELIER_LASER_SAMPLES}).map(async([id,url])=>{
   if(buffers.has(id))return true;
   const response=await load(url);if(!response.ok)throw Error('Laser sample missing: '+id);
   const buffer=await ctx.decodeAudioData(await response.arrayBuffer());buffers.set(id,buffer);return true;
 })).catch(error=>{liveSamples.delete(ctx);throw error;});
 liveSamples.set(ctx,item);
 return item.then(()=>true).catch(()=>false);
}

const noiseCache=new WeakMap();
function noiseBuffer(ctx){
  if(noiseCache.has(ctx))return noiseCache.get(ctx);
  const count=Math.ceil(ctx.sampleRate*.18),buffer=ctx.createBuffer(1,count,ctx.sampleRate),data=buffer.getChannelData(0);
  let seed=21339;
  for(let i=0;i<count;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const envelope=Math.pow(1-i/count,1.45);
    data[i]=((seed/4294967296)*2-1)*envelope;
  }
  noiseCache.set(ctx,buffer);return buffer;
}
const env=(gain,time,peak,duration)=>{
  gain.gain.cancelScheduledValues(time);
  gain.gain.setValueAtTime(.0001,time);
  gain.gain.linearRampToValueAtTime(peak,time+.003);
  gain.gain.exponentialRampToValueAtTime(.0001,time+Math.max(.012,duration));
};
function remember(space,source,nodes,after=()=>{}){
  let cleaned=false;
  const entry={source,cleanup:()=>{if(cleaned)return;cleaned=true;space?.voices.delete(entry);for(const node of nodes)node.disconnect();after();}};
  space?.voices.add(entry);source.onended=entry.cleanup;return entry;
}
function oscillator(ctx,output,time,wave,start,end,length,amp,space,enemy=false){
  const osc=ctx.createOscillator(),v=ctx.createGain();
  osc.type=wave;osc.frequency.setValueAtTime(Math.max(30,start),time);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30,end),time+length);
  env(v,time,amp,length);
  osc.connect(v);v.connect(output);osc.start(time);osc.stop(time+length+.015);
  remember(space,osc,[osc,v]).enemy=enemy;
}
const PLAYER_SHOT_SAMPLE=Object.freeze({
  r9:['pistol-shot',.55,1,.55],duor9:['pistol-shot',.48,1.14,.20],
  bloom:['automatic-shot',.43,1.20,.105],vortex:['automatic-shot',.41,.84,.19],
  groza40:['automatic-shot',.45,.94,.18],'groza40-launch':['shotgun-body',.45,1.07,.20],
  lance:['sniper-shot',.64,1,.72],thorn:['shotgun-body',.33,.76,.32],
  nova:['sniper-shot',.31,.70,.42]
});
export function playerShotSoundId(shot,fallback='r9'){
  if(typeof shot==='string')return shot;
  return shot?.launcher&&shot.weapon==='groza40'?'groza40-launch':shot?.weapon||fallback;
}
export function playLaserShot(ctx,shot='r9',power=1,fallback='r9'){
  const weapon=playerShotSoundId(shot,fallback);
  if(weapon==='aurora'||weapon==='arc')return false; // action-specific audio modules own these sounds
  if(!ctx||ctx.state!=='running')return false;
  const space=spaceFor(ctx);if(!space.enabled)return false;
  duckScreenMusic(.18);
  stopCharge(space,ctx.currentTime);
  const hand=typeof shot==='object'?shot?.hand:null;
  const stereo=weapon==='duor9'&&['left','right'].includes(hand)?ctx.createStereoPanner?.():null;
  if(stereo){stereo.pan.value=hand==='left'?-.34:.34;stereo.connect(space.master);}
  const destination=stereo||space.master;
  const shotSample=PLAYER_SHOT_SAMPLE[weapon];
  const physical=shotSample?recorded(ctx,space,shotSample[0],destination,shotSample[1],{rate:shotSample[2],limit:shotSample[3]}):weapon==='m12'&&combatBuffers.get(ctx)?.has('shotgun-body');
  if(weapon==='groza40')recorded(ctx,space,'rifle-mechanism',destination,.19,{at:ctx.currentTime+.029,rate:1.22,limit:.10});
  if(weapon==='iem')recorded(ctx,space,'rifle-mechanism',destination,.12,{at:ctx.currentTime+.035,rate:.73,limit:.14});
  if(weapon==='m12'){
    recorded(ctx,space,'shotgun-body',space.master,.68,{limit:1.05});
    recorded(ctx,space,'rifle-mechanism',space.master,.20,{at:ctx.currentTime+.24,rate:.92});
  }
  const p=LASER_PROFILES[weapon]||LASER_PROFILES.r9;
  // The downloaded CC0 sample is played immediately, not deferred to a promise after the shot.
  const voice=CC0_VOICES[weapon];
  const real=voice&&decodedSamples.get(ctx)?.get(voice.sample);
  if(real&&space.voices.size<96){
    const sample=ctx.createBufferSource(),gain=ctx.createGain();
    sample.buffer=real;
    sample.playbackRate.value=voice.rate*(1+.015*Math.sin(ctx.currentTime*97));
    const peak=voice.peak*(physical?(weapon==='vortex'?.85:.43):1)*Math.max(.3,Math.min(1,Number(power)||1));
    sample.connect(gain);gain.connect(destination);
    if(space.reflections)gain.connect(space.reflections);
    const playLength=Math.min(real.duration/sample.playbackRate.value,voice.limit);
    gain.gain.setValueAtTime(peak,ctx.currentTime);
    gain.gain.setValueAtTime(peak,ctx.currentTime+Math.max(.005,playLength-.035));
    gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+playLength);
    sample.start(ctx.currentTime);sample.stop(ctx.currentTime+playLength+.005);
    remember(space,sample,[sample,gain]);
  }
  const strength=Math.max(.25,Math.min(1,Number(power)||1));
  const t=ctx.currentTime+.003;
  const output=ctx.createGain(),filter=ctx.createBiquadFilter(),compress=ctx.createDynamicsCompressor();
  output.gain.value=physical?.12:real?.32:.65;
  filter.type='lowpass';filter.frequency.setValueAtTime(9000,t);
  filter.frequency.exponentialRampToValueAtTime(1350,t+p.decay);
  compress.threshold.value=-18;compress.knee.value=12;compress.ratio.value=3;
  compress.attack.value=.003;compress.release.value=.09;
  output.connect(filter);filter.connect(compress);compress.connect(destination);
  if(space.reflections)compress.connect(space.reflections);
  const stop=t+Math.max(p.duration,p.decay,weapon==='m12'?.60:stereo ? .24:0)+.06;
  const tail=ctx.createGain();
  tail.gain.setValueAtTime(1,t);tail.gain.setValueAtTime(1,t+p.duration*.55);
  tail.gain.exponentialRampToValueAtTime(.0001,stop);
  tail.connect(output);
  const detune=1+Math.sin(t*4217)*.009;
  oscillator(ctx,tail,t,'sawtooth',p.pitch*detune,p.end,p.duration,p.volume*strength*.34,space);
  oscillator(ctx,tail,t+.008,'sine',p.body*2.35,p.body*.83,p.duration*.83,p.volume*strength*.9,space);
  oscillator(ctx,tail,t,'triangle',p.thump*2.8,p.thump,p.duration*.72,p.volume*strength*.86,space);
  // A short, physical recoil pulse under the upper-frequency laser discharge.
  oscillator(ctx,tail,t,'sine',160,48,Math.min(.145,p.duration*.75),p.volume*strength*p.weight*1.06,space);
  if(weapon==='iem'){
    oscillator(ctx,tail,t+.016,'square',1660,140,.20,.035*strength,space);
    oscillator(ctx,tail,t+.09,'triangle',1460,620,.16,.022*strength,space);
  }
  if(weapon==='thorn')oscillator(ctx,tail,t+.004,'triangle',2460,455,.105,.094*strength,space);
  if(weapon==='lance'||weapon==='nova')oscillator(ctx,tail,t+.018,'sine',p.pitch*.64,p.end*.58,p.decay*.8,p.volume*strength*.34,space);
  if(weapon==='m12'){
    oscillator(ctx,tail,t+.20,'triangle',1120,370,.055,.022*strength,space);
    oscillator(ctx,output,t+.43,'triangle',1350,510,.065,.028*strength,space);
  }
  const punch=playerPunch(weapon),bodyGain=punch==='sidearm'?.42:punch==='burst'?.50:punch==='rail'?.65:
    punch==='heavy'||punch==='plasma'?.68:punch==='scatter'?.58:.52;
  // The actual shot mixes its cached signature through the local weapon
  // listener lane, so the DUO keeps left/right placement, even without WAVs.
  playPunch(ctx,space,destination,punch,bodyGain*strength,t);
  // A quiet 'capacitor' click gives the start of each shot definition in a busy battle mix.
  oscillator(ctx,tail,t,'triangle',p.mechanism*2.1,p.mechanism,.016,p.volume*.38,space);
  // Receiver/chamber returns after discharge; the timings make automatic fire tangible.
  oscillator(ctx,tail,t+.042,'triangle',p.mechanism*.55,p.mechanism*.29,.034,p.volume*.17,space);
  // End-of-voice cleanup happens on the longest oscillator, without timers.
  const cleanup=ctx.createOscillator();cleanup.frequency.value=20;const silent=ctx.createGain();silent.gain.value=0;
  cleanup.connect(silent);silent.connect(output);cleanup.start(stop);cleanup.stop(stop+.01);
  remember(space,cleanup,[cleanup,silent,tail,output,filter,compress,...(stereo?[stereo]:[])]);
  return true;
}


// A single short mono voice per shot uses a reused computed buffer, not
// a new oscillator graph or downloads on the firing frame.
function playPunch(ctx,space,output,key,gain,t,enemy=false){
 if(space.voices.size>=96)return false;
 const source=ctx.createBufferSource(),level=ctx.createGain();
 source.buffer=laserPunchBuffer(ctx,key);level.gain.value=gain;
 source.connect(level);level.connect(output);
 remember(space,source,[source,level]).enemy=enemy;
 source.start(t);source.stop(t+LASER_PUNCH[key].length+.006);return true;
}

// A source-bound, low-cost stereo projection with height, distance and cover.
// Chassis that fire a real weapon type get a recorded layer of it: rifles, a bolt rifle for the long guns, a shotgun for the heavy ones.
const ENEMY_GUN_LAYER=Object.freeze({sp09:'mosin',spectre:'mosin',listener:'mosin',sentinel:'shotgun',bulwark:'shotgun',brute:'shotgun',bastion:'shotgun',se04:'sks',stalker:'sks',turret:'sks'});
export function playEnemyShot(ctx,{form='stalker',source={},listener={},yaw=0,occluded=false,cue='shot',weapon,discharge=enemyDischargeKind(form,weapon)}={}){
 if(cue==='shot')return playRecordedEnemyShot(ctx,{form,source,listener,yaw,occluded,weapon,discharge});
 if(!ctx||ctx.state!=='running')return false;
 const space=spaceFor(ctx);if(!space.enabled||space.voices.size>=90||(space.enemyLive??0)>=14)return false;
 const eye=enemyListener(listener,Number.isFinite(listener.y)?listener:null);
 const mix=enemySpatialMix(source,eye,yaw,cue==='shot'?82:36,occluded);if(!mix)return false;
 const now=ctx.currentTime,profile=cue==='shot'?enemyWeaponAudioProfile(form,weapon):enemyAudioProfile(form);
 const gain=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
 const heavy=cue==='shot'&&profile.weight>=1.15;
 gain.gain.value=(cue==='shot'?(heavy?.76:.59):.13)*mix.gain;
 filter.type='lowpass';filter.frequency.value=Math.min(mix.cutoff,profile.tone+1900);filter.Q.value=.5;
 filter.connect(gain);gain.connect(space.master);
 if(pan){pan.pan.value=mix.pan;pan.connect(filter);}
 const output=pan||filter;
 const pulse=cue==='shot',windup=cue==='windup',rate=profile.rate*(1+.035*Math.sin((Number(source.id)||0)+now*18));
 const rail=pulse&&discharge==='rail',burst=pulse&&(discharge==='burst'||discharge==='sentry');
 const melee=cue==='melee',voice=pulse?enemySignature(form,weapon,discharge)?.voice:
  melee||windup?MELEE_VOICES[form]:form==='rec03'?REC03_ALERT:null;
 const length=pulse?(rail?Math.max(.26,profile.tail):burst?Math.min(.135,profile.tail):profile.tail):
  melee?Math.max(.12,voice?.seconds??0):windup?.115:.23;
 const pitch=pulse?profile.pitch:melee?profile.pitch*.52:profile.pitch*1.35;
 // Keep existing spatial filtering: the stronger attack is no louder
 // through walls or behind the closed acoustic range cutoff.
 if(pulse){
   const attack=enemyPunch(discharge,form,weapon);
   const accent=attack==='heavy'||attack==='plasma'?.79:attack==='rail'?.77:attack==='probe'?.50:.65;
   playPunch(ctx,space,output,attack,accent,now,true);
 }
 const sample=rail?'sniper-shot':pulse?profile.sample:melee?(profile.step==='heavy'?'metal-heavy':profile.step==='light'?'metal-light':'metal-medium'):'rifle-mechanism';
 const real=recorded(ctx,space,sample,output,pulse?(rail?.51:burst?.67:.73):windup?.31:.44,{rate,limit:length+(burst?.014:.07),enemy:true});
 const gunLayer=pulse&&(space.enemyLive??0)<6&&ENEMY_GUN_LAYER[form];
 if(gunLayer)realGun(ctx,space,gunLayer,output,gunLayer==='shotgun'?.2:.24,{rate:Math.max(.72,Math.min(1.2,profile.rate*.95)),limit:length+.06,enemy:true});
 if(!windup)oscillator(ctx,output,now,pulse?'triangle':'sine',pitch,pulse?pitch*.27:pitch*.66,length,real?(pulse?.065:.12):.20,space,true);
 if(pulse&&heavy&&(space.enemyLive??0)<8)oscillator(ctx,output,now,'sine',profile.pitch*.60,49,length*.9,.09,space,true);
 // Secondary tones identify the chassis. They travel through the same walls
 // and distance filter as the main layer, and do not simulate extra shots.
 if(voice&&(space.enemyLive??0)<8){
   if(windup)oscillator(ctx,output,now,'triangle',voice.end*.8,voice.start*.64,length,.105,space,true);
   else oscillator(ctx,output,now+voice.delay,voice.wave,voice.start,voice.end,voice.seconds,voice.gain,space,true);
 }
 if(rail)oscillator(ctx,output,now+.017,'sine',176,61,length*.94,.11,space,true);
 if(pulse&&discharge==='sentry')oscillator(ctx,output,now,'triangle',1350,320,.055,.10,space,true);

 const end=ctx.createOscillator(),silent=ctx.createGain();silent.gain.value=0;
 end.connect(silent);silent.connect(output);end.start(now+length+.105);end.stop(now+length+.115);
 space.enemyLive=(space.enemyLive??0)+1;
 remember(space,end,[end,silent,...(pan?[pan]:[]),filter,gain],()=>{space.enemyLive--;}).enemy=true;
 return true;
}
export function stopEnemyShots(ctx){
 const state=ctx&&spaces.get(ctx);
 if(state)for(const e of [...state.voices])if(e.enemy){try{e.source.stop();}catch{}e.cleanup();}
}
// CC0 recorded-source signatures. Each event is a single cached sample,
// with the same spatial filter and bus as the rest of the game.
function hostileRecordingFamily(form,discharge){
 if(discharge==='heavy'||discharge==='bastion')return 'hostile-heavy';
 if(discharge==='rail')return 'hostile-rail';
 if(discharge==='rotor'||discharge==='scout')return 'hostile-light';
 return form==='stalker'||form==='scuttler'?'hostile-light':'hostile-medium';
}
function recordedHostileVoice(ctx,space,{bank,fallback,mix,volume,counter,limit,rate=1,cutoff=12000}){
 if(!space.enabled||space.voices.size>=80||(space[counter]??0)>=limit)return false;
 const buffers=combatBuffers.get(ctx);if(!buffers){void loadCombatSamples(ctx).catch(()=>{});return false;}
 space.takes??=new Map();
 const take=((space.takes.get(bank)??-1)+1)%2;space.takes.set(bank,take);
 const buffer=buffers.get(bank+'-'+(take?'b':'a'))||buffers.get(bank+'-'+(take?'a':'b'))||buffers.get(fallback);
 if(!buffer)return false;
 const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
 source.buffer=buffer;source.playbackRate.value=rate*(take?1.025:.985);
 filter.type='lowpass';filter.frequency.value=Math.min(mix.cutoff,cutoff);filter.Q.value=.4;
 gain.gain.value=mix.gain*volume;source.connect(filter);filter.connect(gain);gain.connect(pan||space.master);
 if(space.reflections)gain.connect(space.reflections);
 if(pan){pan.pan.value=mix.pan;pan.connect(space.master);}
 space[counter]=(space[counter]??0)+1;
 remember(space,source,[source,gain,filter,...(pan?[pan]:[])],()=>{space[counter]=Math.max(0,(space[counter]??1)-1);}).enemy=true;
 source.start(ctx.currentTime);return true;
}
export function playRecordedEnemyShot(ctx,{form='stalker',source={},listener={},yaw=0,occluded=false,weapon,discharge=enemyDischargeKind(form,weapon)}={}){
 if(!ctx||ctx.state!=='running')return false;
 const space=spaceFor(ctx),eye=enemyListener(listener,Number.isFinite(listener.y)?listener:null),mix=enemySpatialMix(source,eye,yaw,82,occluded);
 if(!mix||!space.enabled)return false;
 const bank=hostileRecordingFamily(form,discharge),profile=enemyWeaponAudioProfile(form,weapon);
 return recordedHostileVoice(ctx,space,{bank,fallback:profile.sample,mix,volume:bank==='hostile-heavy'?.90:bank==='hostile-rail'?.85:.78,counter:'enemyLive',limit:14,cutoff:Math.max(6500,profile.tone+4000)});
}
export function playMechanicalTravel(ctx,event,{game,yaw=0,head}={}){
 if(!ctx||ctx.state!=='running'||!game?.player)return false;
 const space=spaceFor(ctx),p=mechanicalTravelProfile(event.form);if(!p||!space.enabled)return false;
 const eye=enemyListener(game.player,head),mix=enemySpatialMix(event,eye,yaw,42,game.blocked?.(event,eye));
 if(!mix)return false;
 return recordedHostileVoice(ctx,space,{bank:p.kind==='massive'?'mech-massive':'mech-joint',fallback:'metal-heavy',mix,
  volume:p.gain*(.72+.28*Math.max(0,Math.min(1,event.effort||0))),counter:'motionLive',limit:5,rate:.96+.085*Math.max(0,Math.min(1,event.effort||0)),cutoff:Math.max(5200,p.cutoff)});
}
export function playEnemyEvent(ctx,event,{game,yaw=0,head}={}){
 updateLaserRoomAudio(ctx,game,head);
 if(event?.type==='enemy-mechanical-travel')return playMechanicalTravel(ctx,event,{game,yaw,head});
 if(event?.type==='shot'&&!event.hostile&&game?.characterId)try{playHeroSignature(ctx,event,game.characterId);}catch{}
 if(event?.type==='companion-shot')try{return playCompanionShot(ctx,event,{game,yaw,head});}catch{return false;}
 const cue= event.type==='enemy-shot'||event.type==='turret-shot'?'shot':
  event.type==='enemy-melee'?'melee':event.type==='enemy-melee-windup'?'windup':
  ['probe-charge','turret-lock','sensor-alert'].includes(event.type)?'alert':null;
 if(!cue||!game?.player)return false;
 const eye=enemyListener(game.player,head);
 const form=event.form||(event.type.startsWith('turret')?'turret':event.type==='probe-charge'?'probe':'sensor');
 return playEnemyShot(ctx,{form,source:event,listener:eye,yaw,cue,weapon:event.weapon,discharge:event.discharge,occluded:game.blocked?.(event,eye)});
}

// Contact sound follows the material hit, at the actual impact distance. Robots spark,
// masonry breaks up into a short dusty crack. Blasts have a separate sampled mix.
export function playLaserImpact(ctx,{surface='concrete',distance=0,power=1,pan=0}={}){
  if(!ctx||ctx.state!=='running')return false;
  const space=spaceFor(ctx),now=ctx.currentTime;
  if(!space.enabled||space.impactVoices>=10||now-space.impactTime<.038)return false;
  const attenuation=1/(1+Math.max(0,Number(distance)||0)*.095);
  if(attenuation<.095)return false;
  space.impactTime=now;space.impactVoices++;
  const metal=surface==='metal'||surface==='robot';
  const strength=Math.max(.25,Math.min(1,Number(power)||1))*attenuation;
  const duration=metal?.34:.15,t=now+.002;
  const bus=ctx.createGain();bus.gain.value=.68;bus.connect(space.master);
  if(space.reflections)bus.connect(space.reflections);
  const panner=ctx.createStereoPanner?.();
  if(panner){panner.pan.value=Math.max(-.8,Math.min(.8,Number(pan)||0));panner.connect(bus);}
  const output=panner||bus,noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  const group=metal?null:IMPACT_SURFACE_GROUP[surface];
  let realImpact=false;
  if(group){
    loadImpactGroup(ctx,group);
    const weight=strength>.7?'heavy':strength>.4?'medium':'light',list=IMPACT_GROUPS[group][weight];
    space.impactTakes??=new Map();const turn=(space.impactTakes.get(group+weight)??-1)+1;space.impactTakes.set(group+weight,turn);
    const id=list[turn%list.length];
    realImpact=combatBuffers.get(ctx)?.has(id)?recorded(ctx,space,id,output,.62*Math.max(.35,strength),{at:t,rate:.97+.06*Math.sin(now*43),limit:group==='water'?.5:.4}):false;
  }
  let realMetal=false;
  if(metal){
    space.metalIndex=((space.metalIndex??-1)+1)%3;
    const id=['metal-heavy','metal-medium','metal-light'][space.metalIndex];
    realMetal=recorded(ctx,space,id,output,.65*strength,{at:t,rate:.96+.06*Math.sin(now*31),limit:.3});
  }
  noise.buffer=noiseBuffer(ctx);filter.type=metal?'bandpass':'lowpass';filter.Q.value=metal?1.3:.65;
  filter.frequency.setValueAtTime(metal?3100:1700,t);
  filter.frequency.exponentialRampToValueAtTime(metal?800:320,t+duration);
  env(gain,t,(metal?(realMetal?.025:.12):(realImpact?.025:.09))*strength,Math.min(.17,duration));
  noise.connect(filter);filter.connect(gain);gain.connect(output);noise.start(t);noise.stop(t+.18);
  remember(space,noise,[noise,filter,gain]);
  oscillator(ctx,output,t,'sine',metal?520:145,metal?210:65,duration,(realMetal||realImpact?.018:.075)*strength,space);
  if(metal&&!realMetal)oscillator(ctx,output,t+.006,'triangle',1900,720,.105,.017*strength,space);
  const cleanup=ctx.createOscillator(),silent=ctx.createGain();silent.gain.value=0;cleanup.connect(silent);silent.connect(bus);
  cleanup.start(t+duration+.03);cleanup.stop(t+duration+.04);
  remember(space,cleanup,[cleanup,silent,...(panner?[panner]:[]),bus],()=>{space.impactVoices=Math.max(0,space.impactVoices-1);});
  return true;
}

// Mechanics accompany simulation events, once per stage (not per render frame).
export function playWeaponAction(ctx,weapon='r9',action='empty'){
  if(!ctx||ctx.state!=='running')return false;
  const space=spaceFor(ctx),p=LASER_PROFILES[weapon]||LASER_PROFILES.r9,now=ctx.currentTime;
  if(!space.enabled||!['empty','reload-out','reload-in','reload-ready'].includes(action))return false;
  const key=weapon+':'+action,last=space.actionTimes.get(key)??-10;
  if(now-last<(action==='empty'?.28:.14))return false;
  space.actionTimes.set(key,now);
  if(action!=='empty')stopCharge(space,now);
  const t=now+.002,bus=ctx.createGain();bus.gain.value=.7;bus.connect(space.master);
  const empty=action==='empty',insert=action==='reload-in',ready=action==='reload-ready';
  const duration=empty?.06:insert?.19:ready?.20:.14;
  if(ready)recorded(ctx,space,'rifle-mechanism',space.master,.154,{at:t,rate:weapon==='m12'?.94:1.12,limit:.4});
  const level=empty?.029:insert?.05:ready?.032:.035;
  oscillator(ctx,bus,t,'triangle',p.mechanism*(insert?.65:1.1),p.mechanism*.32,duration*.5,level,space);
  oscillator(ctx,bus,t+(insert?.065:.01),'sine',insert?160:ready?280:430,insert?75:ready?580:210,duration,level*p.weight*.7,space);
  if(!empty){
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    noise.buffer=noiseBuffer(ctx);filter.type='bandpass';filter.frequency.value=insert?1600:ready?3100:2300;filter.Q.value=.8;
    env(gain,t,level*.65,duration*.8);noise.connect(filter);filter.connect(gain);gain.connect(bus);
    remember(space,noise,[noise,filter,gain]);noise.start(t);noise.stop(t+Math.min(duration,.18));
  }
  const cleanup=ctx.createOscillator(),silent=ctx.createGain();silent.gain.value=0;
  cleanup.connect(silent);silent.connect(bus);remember(space,cleanup,[cleanup,silent,bus]);
  cleanup.start(t+duration+.01);cleanup.stop(t+duration+.02);return true;
}
function stopCharge(space,time){
  const charge=space?.charge;if(!charge)return;
  space.charge=null;
  charge.gain.gain.cancelScheduledValues(time);
  charge.gain.gain.setTargetAtTime(0,time,.018);
  try{charge.source.stop(time+.11);}catch{}
}
// One sustained capacitor tone follows the actual trigger charge. Safety expiry also
// silences it if a controller disconnects before the next frame arrives.
export function setWeaponCharge(ctx,weapon='thorn',progress=0,active=false){
  if(!ctx)return false;
  const space=spaces.get(ctx)||((active&&ctx.state==='running')?spaceFor(ctx):null);
  if(!space)return false;
  const time=ctx.currentTime;
  if(!active||!space.enabled||ctx.state!=='running'){stopCharge(space,time);return false;}
  progress=Math.max(0,Math.min(1,Number(progress)||0));
  if(space.charge?.weapon!==weapon)stopCharge(space,time);
  if(!space.charge){
    const source=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
    source.type='triangle';source.frequency.value=weapon==='nova'?82:126;
    filter.type='lowpass';filter.frequency.value=1400;filter.Q.value=.4;
    gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(space.master);
    const charge={source,gain,weapon,lastUpdate:-1};space.charge=charge;
    remember(space,source,[source,filter,gain],()=>{if(space.charge===charge)space.charge=null;});
    source.start(time);source.stop(time+1.5);
  }
  const charge=space.charge;
  if(time-charge.lastUpdate>=.07){
    charge.lastUpdate=time;
    charge.source.frequency.setTargetAtTime((weapon==='nova'?82:126)+progress*(weapon==='nova'?225:350),time,.06);
    charge.gain.gain.setTargetAtTime(.009+progress*.018,time,.055);
    charge.source.stop(time+1.5);
  }
  return true;
}
