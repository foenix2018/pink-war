// Applied to the unpacked V32/V50 entry only; the embedded narrative and all other modules stay unchanged.
// Exact unique anchors; if a future version changes them, fail closed (loader keeps the original entry).
export function patchM20Entry(code){
 const replace=(from,to)=>{
  const at=code.indexOf(from);
  if(at<0||code.indexOf(from,at+from.length)>=0)throw Error('Convergence V50: ancre audio absente ou ambiguë');
  code=code.slice(0,at)+to+code.slice(at+from.length);
 };
 const traceImport="import {ArenaGame,WEAPONS,traceEnemyHit} from 'pw/game-logic.js';";
 replace(traceImport,traceImport.replace('traceEnemyHit','traceEnemyHit,segmentBox'));
 const anchor='const initAudio=()=>{';
 replace(anchor,`let ambience20=null,ambience20Load=null,ambience20Api=null,ambience20Poll=0,ambience20Allowed=true;
 const ambience20Sound=()=>{try{return JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{return true;}};
 const ambience20Boot=()=>{
  if(!campaign||!audioCtx||ambience20Load||!ambience20Sound())return;
  ambience20Load=hostImport('m20-v50-ambiences.mjs?v=hf-transformer-1').then(m=>{ambience20Api=m;ambience20=m.createM20NativeAmbience(audioCtx);}).catch(e=>{console.warn('Convergence: ambiance indisponible',e);ambience20Load=null;});
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ambience20?.mute();});
 addEventListener('pagehide',()=>ambience20?.mute());
 const initAudio=()=>{`);
 const fire="if(e.type==='shot')soundKit.playLaserShot(audioCtx,e,e.power||1,game.weapon.id);";
 replace(fire,"soundKit.updateLaserRoomAudio?.(audioCtx,game);"+fire);
 const load='if(audioCtx&&soundKit)void soundKit.loadCombatSamples(audioCtx).catch(()=>{});';
 replace(load,load+'ambience20Boot();');
 const frame=' if(!renderer||!game||loading){suitLock.clear();playerControl?.clearCover?.();return;}';
 replace(frame,` if(ambience20){
  ambience20Poll-=dt;if(ambience20Poll<=0){ambience20Allowed=ambience20Sound();ambience20Poll=.5;}
  const phase=mission?.phase,playing=ambience20Api.audible20({active:active()&&!hud?.isOpen,hidden:document.hidden,valley:valley?.active,film:!!film||filmOpening,phase,sound:ambience20Allowed});
  ambience20.update(dt,{active:playing,player:game?.player,yaw,obstacles:game?.obstacles||[],trace:segmentBox});
 }
`+frame);
 return code;
}
