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
export function consumeChapterAudio(events,game,yaw){
 if(!audio||audio.state!=='running'||document.hidden)return;
 for(const e of events){
  if(e.type==='shot')playLaserShot(audio,e,e.power);
  else if(e.type==='impact')playLaserImpact(audio,{surface:e.surface,distance:Math.hypot(e.x-game.player.x,e.z-game.player.z),power:e.power});
  else playEnemyEvent(audio,e,{game,yaw:-yaw});
 }
}
