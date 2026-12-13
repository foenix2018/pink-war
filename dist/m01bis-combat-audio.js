import {enemyListener,enemySpatialMix} from './enemy-audio-profiles.js';
import {loadCombatSamples,playEnemyEvent,playLaserImpact,playLaserShot,setLaserAudioEnabled} from './laser-sound.js';
let audio=null,sound=true;
try{sound=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
export function wakeChapterAudio(context=null){
 if(!sound)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  if(!audio){audio=context||new Context();void loadCombatSamples(audio).catch(()=>{});}
  void audio.resume().catch(()=>{});
  setLaserAudioEnabled(audio,!document.hidden);
 }catch{}
}
document.addEventListener('visibilitychange',()=>{if(audio)setLaserAudioEnabled(audio,!document.hidden);});
// A descending hydraulic preload for a rush, a rising motor whine for a leap.
function playCerbereTell(ctx,event,game,yaw){
 const eye=enemyListener(game.player);
 const mix=enemySpatialMix(event,eye,-yaw,32,game.blocked?.(event,eye));
 if(!mix)return;
 const leap=event.cerbereAttack==='leap',start=ctx.currentTime+.006;
 const duration=Math.max(.18,Math.min(.66,Number(event.duration)||.50)),end=start+duration;
 const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
 osc.type=leap?'triangle':'sawtooth';
 osc.frequency.setValueAtTime(leap?142:191,start);
 osc.frequency.exponentialRampToValueAtTime(leap?425:92,end-.028);
 filter.type='lowpass';filter.frequency.value=Math.min(mix.cutoff,leap?1450:780);filter.Q.value=.75;
 const amount=Math.max(.0002,.095*mix.gain);
 gain.gain.setValueAtTime(.0001,start);
 gain.gain.exponentialRampToValueAtTime(amount,start+.045);
 gain.gain.exponentialRampToValueAtTime(amount*.72,end-.032);
 gain.gain.exponentialRampToValueAtTime(.0001,end);
 osc.connect(filter);filter.connect(gain);gain.connect(pan||ctx.destination);
 if(pan){pan.pan.value=mix.pan;pan.connect(ctx.destination);}
 osc.onended=()=>{osc.disconnect();filter.disconnect();gain.disconnect();pan?.disconnect();};
 osc.start(start);osc.stop(end+.008);
}
export function consumeChapterAudio(events,game,yaw){
 if(!audio||audio.state!=='running'||document.hidden)return;
 for(const e of events){
  if(e.type==='shot')playLaserShot(audio,e,e.power);
  else if(e.type==='impact'&&!e.splash&&!e.launcher)playLaserImpact(audio,{surface:e.surface,distance:Math.hypot(e.x-game.player.x,e.z-game.player.z),power:e.power});
  else if(e.type==='enemy-melee-windup'&&e.cerbereAttack)playCerbereTell(audio,e,game,yaw);
  else playEnemyEvent(audio,e.type==='enemy-melee'&&e.cerbereAttack?{...e,form:'brute'}:e,{game,yaw:-yaw});
 }
}
