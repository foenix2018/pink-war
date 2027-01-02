import {preloadWorldControls,stopWorldControls} from './world-controls-audio.js';
import {createWeatherWorldAudio} from './weather-world-audio.js';
import {createEnemyFoley} from './enemy-foley.js';
import {enemyListener} from './enemy-audio-profiles.js';
import {stopEnemyShots,footfallReflection} from './laser-sound.js';
import {createFootfallCadence} from './player-footfall-cadence.js?v=allure-1';
import {createNatureAudio} from './nature-audio.js';
import {createSurfaceSteps} from './surface-steps.js';
import {loadRLHFootsteps,rlhStepClips} from './rlh-footsteps.js';
import {createMotorAudio} from './motor-sample-audio.js';
import {rangeVentMix} from './environment-machine-mix.js';
// Ruins reclaimed by vegetation: quiet wind, working power systems, distant metal fatigue.
// Wind and ventilation use CC0 recordings; legacy alarm synthesis remains for a later pass. A caller supplies a gesture-unlocked AudioContext;
// this module never constructs/resumes one, and never touches the independent music track.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;
function target(param,value,time,smooth=.14){
  if(param.setTargetAtTime)param.setTargetAtTime(value,time,smooth);
  else {param.cancelScheduledValues(time);param.setValueAtTime(value,time);}
}
function envelope(param,time,level,duration){
  param.setValueAtTime(.0001,time);param.linearRampToValueAtTime(level,time+.009);
  param.exponentialRampToValueAtTime(.0001,time+duration);
}

// Sound design per authored location. Reuse shared decoded recording loops
// and filters instead of adding voices or network audio on mobile.
export const AMBIENCE_PROFILES=Object.freeze({
 m01:{wind:.70,leaf:.75,hum:1.1,hz:53,filter:.83,creak:1.1},
 m02:{wind:.63,leaf:.35,hum:1.25,hz:61,filter:.9,creak:.85},
 m03:{wind:1.08,leaf:.30,hum:1.35,hz:65,filter:1.1,creak:.8},
 m04:{wind:.32,leaf:.05,hum:1.60,hz:48,filter:.64,creak:1.25},
 ligne9:{wind:.22,leaf:.03,hum:1.45,hz:43,filter:.48,creak:.7},
 m06:{wind:.42,leaf:.08,hum:1.75,hz:40,filter:.78,creak:.65},
 foret:{wind:1.0,leaf:1.6,hum:.08,hz:50,filter:1.3,creak:1.5},
 m08:{wind:.42,leaf:.12,hum:1.35,hz:72,filter:.8,creak:1.3},
 m09:{wind:1.15,leaf:1.4,hum:.38,hz:56,filter:1.2,creak:1.7},
 m10:{wind:.8,leaf:.16,hum:.85,hz:60,filter:1.05,creak:1.6},
 stand:{wind:0,leaf:0,hum:.67,hz:50,filter:.75,creak:0},
 hideout:{wind:.07,leaf:.02,hum:.4,hz:50,filter:.45,creak:2.6},
 m11:{wind:.70,leaf:.25,hum:.55,hz:50,filter:.75,creak:1.1},
 m12:{wind:.45,leaf:.20,hum:.40,hz:50,filter:.70,creak:1.8},
 m13:{wind:.28,leaf:.05,hum:0,hz:50,filter:.65,creak:2.1}, // dedicated positional ventilation in M13
 m14:{wind:1.10,leaf:.04,hum:.65,hz:50,filter:.75,creak:1.3},
 m15:{wind:1.30,leaf:.65,hum:.10,hz:50,filter:.80,creak:1.3},
 m16:{wind:.55,leaf:.12,hum:.65,hz:50,filter:.70,creak:1.4},
 m17:{wind:.85,leaf:.25,hum:.40,hz:50,filter:.80,creak:1.2},
 m18:{wind:.38,leaf:.06,hum:.90,hz:50,filter:.65,creak:1.5},
 m19:{wind:.30,leaf:.04,hum:.95,hz:50,filter:.55,creak:1.5},
 m20:{wind:.42,leaf:.06,hum:.65,hz:50,filter:.70,creak:1.2},
 arena:{wind:.9,leaf:.16,hum:1.1,hz:58,filter:1.1,creak:1.2}
});
export function ambienceChapter(path=''){
 const p=String(path).toLowerCase();
 if(/planque/.test(p))return 'hideout';
 if(/stand|training|range/.test(p))return 'stand';
 if(/vesper-level1|niveau1(?:bis)?\b|campaign-level1/.test(p))return 'm01';
 if(/level2|niveau2(?:bis)?\b/.test(p))return 'm02';
 if(/ligne9/.test(p))return 'ligne9';
 if(/foret/.test(p))return 'foret';
 const n=/niveau(20|1[0-9]|[1-9])\b/.exec(p);if(!n)return 'arena';return ({5:'ligne9',7:'foret'})[n[1]]||'m'+String(n[1]).padStart(2,'0');
}
export function createAmbience(ctx,{installations=[],footstepFetch=globalThis.fetch,footsteps=null,recordings=null,waterfall=null,localVentilation=false,movingLifts=false,destination=ctx.destination,chapter=ambienceChapter(globalThis.location?.pathname)}={}){
 const profile=AMBIENCE_PROFILES[chapter]||AMBIENCE_PROFILES.arena;
  const weatherAudio=createWeatherWorldAudio(ctx,{fetchFile:footstepFetch});
  if(footstepFetch===globalThis.fetch)void preloadWorldControls(ctx);
  const footstepReady=loadRLHFootsteps(ctx,footstepFetch);let recordedSteps=0,surfaceBank=footsteps||createSurfaceSteps(ctx,{fetchFile:footstepFetch});void surfaceBank.load?.();
  const enemyFoley=createEnemyFoley(ctx,{fetchFile:footstepFetch,stepBank:surfaceBank});
  const droneAudio=createMotorAudio(ctx,{fetchFile:footstepFetch,rotor:false,servo:chapter==='m14'||movingLifts});
  const nature=createNatureAudio(ctx,{fetchFile:footstepFetch,waterfall,ventilation:!localVentilation&&profile.hum>0&&chapter!=='foret'&&chapter!=='m13'});
  let enabled=true,active=false,disposed=false,graph=null,audible=false,elapsed=0,nextCreak=13,nextAlarm=0;
  const cadence=createFootfallCadence();let steps=0,landings=0,creaks=0,lastParameterUpdate=-1,gustStrength=0;
  const voices=new Set(),persistent=[];
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  let seed=14281;
  const ready=()=>!disposed&&enabled&&active&&ctx?.state==='running';
  function connectPan(source,pan){
    if(!ctx.createStereoPanner){source.connect(graph.master);return null;}
    const panner=ctx.createStereoPanner();panner.pan.value=clamp(pan,-.7,.7);
    source.connect(panner);panner.connect(graph.master);return panner;
  }
  function remember(source,nodes){
    const entry={source,nodes};voices.add(entry);
    source.onended=()=>{voices.delete(entry);for(const node of nodes)node.disconnect();};
    return entry;
  }
  function startGraph(){
    if(graph||!ready())return;
    const master=ctx.createGain();master.gain.value=0;master.connect(destination);
    // Real recordings are started lazily by the shared loop bank.
    graph={master,nodes:[master]};
    target(master.gain,.85,ctx.currentTime,.45);audible=true;
  }
  function mute(){
    if(graph&&audible)target(graph.master.gain,0,ctx.currentTime,.025);
    audible=false;
    for(const entry of [...voices])if(entry.footstep){try{entry.source.stop();}catch{}for(const node of entry.nodes)node.disconnect();voices.delete(entry);}
    surfaceBank?.pause?.();recordings?.pause();weatherAudio.mute();stopWorldControls(ctx);enemyFoley.mute();droneAudio.mute();nature.mute();cadence.reset();
  }
  function footstep(metal,{speed,crouched,foot,kind},surface,reflection){
    if(!ready()||voices.size>7)return;
    const landing=kind==='landing';
    if(surfaceBank){if(surfaceBank.play(surface||(metal?'metal':'concrete'),{destination:graph.master,speed,crouched,foot,reflection,landing})){steps++;recordedSteps++;if(landing)landings++;return;}}
    const recordings=rlhStepClips(ctx).filter(Boolean);
    if(recordings.length){
      const t=ctx.currentTime,source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
      source.buffer=recordings[steps%recordings.length];source.playbackRate.value=(landing?.90:1)+(random()-.5)*.045;
      filter.type='lowpass';filter.frequency.value=metal?4800:3300;filter.Q.value=.55;
      const duration=source.buffer.duration/source.playbackRate.value,volume=(landing?.20:crouched?.065:.14)*clamp(speed/5,.7,1.3);
      gain.gain.setValueAtTime(volume,t);gain.gain.setValueAtTime(volume,t+Math.max(.01,duration-.045));gain.gain.linearRampToValueAtTime(0,t+duration);
      source.connect(filter);filter.connect(gain);const pan=connectPan(gain,(foot%2?1:-1)*.14);if(reflection)gain.connect(reflection);
      remember(source,[source,filter,gain,...(pan?[pan]:[])]).footstep=true;source.start(t);source.stop(t+duration+.005);recordedSteps++;steps++;if(landing)landings++;return;
    }
    // Do not generate substitute footsteps if a recording is not ready.
  }
  function creak(){
    if(!ready()||voices.size>5)return;
    if(surfaceBank.play('creak',{destination:graph.master,volume:.035,panValue:(random()*2-1)*.6}))creaks++;
  }
  function update(dt,{active:nextActive=false,position=null,moving=false,elevation=0,onLift=position?.onLift,liftSource=null,stationPowered=false,grounded=position?.grounded??true,crouched=position?.crouched??false,yaw=0,shelter=0,probes=[],enemyContext=null,weather=null,indoorRange=false,surface=null,stepLength=0,installations:localInstallations=installations,alarm=false,footstepsOnly=false,acousticGame=null}={}){
    if(disposed)return;
    const wasReady=ready();active=!!nextActive;
    if(!ready()){if(wasReady||graph)mute();if(globalThis.document?.hidden)stopEnemyShots(ctx);return;}
    startGraph();if(!audible){target(graph.master.gain,.85,ctx.currentTime,.35);audible=true;}
    const contactDt=dt;dt=clamp(finite(dt),0,.1);elapsed+=dt;
    const reflection=acousticGame&&!footstepsOnly?footfallReflection(ctx,acousticGame,enemyContext?.head):null;
    // Control-rate updates (10 Hz) avoid creating automation events every XR frame.
    if(elapsed-lastParameterUpdate>=.075){
      lastParameterUpdate=elapsed;
      weatherAudio.update({active:!footstepsOnly,weather,destination:graph.master});
      if(!footstepsOnly)recordings?.update(graph.master,{position,yaw,stationPowered});
      else recordings?.pause(true);
      const gust=clamp(.46+.28*Math.sin(elapsed*.19)+.19*Math.sin(elapsed*.53+1.1)+.12*Math.sin(elapsed*1.07),0,1);
      gustStrength=gust;const exposure=1-Math.max(clamp(finite(shelter),0,1)*.74,clamp(finite(weather?.cover),0,1)*.88);
      const height=clamp(finite(elevation)/14,0,1),t=ctx.currentTime;
      let machinery=.12,sourceBearing=0;
      if(position)for(const source of localInstallations){
        const distance=Math.hypot(finite(position.x)-source.x,finite(position.z)-source.z);
        const proximity=clamp(1-distance/35,0,1);
        if(proximity>machinery){machinery=proximity;sourceBearing=Math.atan2(source.x-finite(position.x),-(source.z-finite(position.z)));}
      }
      // Ventilation recording, not an oscillator. Quiet diffuse bed only in
      // industrial/refuge profiles; stronger near actual installations.
      const rangeVent=indoorRange?rangeVentMix(position,yaw):null;
      const ventGain=rangeVent?rangeVent.gain:localVentilation||chapter==='foret'||chapter==='m13'?0:Math.min(.065,(.003+machinery*.023)*profile.hum);
      nature.update({destination:graph.master,enabled:!footstepsOnly,windGain:indoorRange?0:(.055+gust*.095+height*.025)*exposure*profile.wind,windPan:Math.sin(-.65+finite(yaw))*.3,ventGain,ventPan:rangeVent?.pan??Math.sin(sourceBearing+finite(yaw))*.65,position,yaw,shelter});
      droneAudio.update({active:!footstepsOnly,listener:position,listenerY:finite(elevation)+1.25,yaw:finite(yaw),lift:liftSource,destination:graph.master});
      if(!footstepsOnly&&position)enemyFoley.update({listener:enemyListener({...position,elevation,crouched},enemyContext?.head),
        yaw,actors:probes,extras:enemyContext?.extras,blocked:enemyContext?.blocked,surfaceAt:enemyContext?.surfaceAt,
        now:enemyContext?.time,destination:graph.master,reflection});
      else enemyFoley.mute();
      // Fictional servo sample only on an explicitly moving authored lift.
    }
    const velocity=acousticGame?.playerVelocity;const actuallyMoving=moving||Math.hypot(velocity?.x||0,velocity?.z||0)>.10;
    const contact=cadence.step(contactDt,position,{moving:actuallyMoving,grounded,crouched,onLift,stepLength});
    if(contact){const material=typeof surface==='function'?surface():surface;footstep(material?material==='metal':elevation>1.2,contact,material,reflection);}
    if(!footstepsOnly&&alarm&&elapsed>=nextAlarm&&voices.size<6){const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(490,t);osc.frequency.linearRampToValueAtTime(690,t+.22);envelope(gain.gain,t,.009,.46);osc.connect(gain);gain.connect(graph.master);remember(osc,[osc,gain]);osc.start(t);osc.stop(t+.49);nextAlarm=elapsed+1.1;}
    if(!footstepsOnly&&!indoorRange&&profile.creak>0&&elapsed>=nextCreak){creak();nextCreak=elapsed+(15+random()*14)*profile.creak;}
  }
  return {
    update,footstepReady,
    thunder(source,listener,yaw=0,cover=0){return ready()&&graph&&weatherAudio.rumble(source,enemyListener(listener),yaw,cover,graph.master);},
    print(position,yaw){return ready()&&!!recordings?.print(position,yaw);},
    setEnabled(value){enabled=!!value;if(!enabled)mute();else if(ready()&&graph&&!audible){target(graph.master.gain,.85,ctx.currentTime,.35);audible=true;}},
    pause(){active=false;mute();stopEnemyShots(ctx);},
    dispose(){
      if(disposed)return;disposed=true;active=false;
      for(const source of persistent)try{source.stop();}catch{}
      for(const entry of voices){try{entry.source.stop();}catch{}for(const node of entry.nodes)node.disconnect();}
      voices.clear();recordings?.pause(true);surfaceBank?.dispose?.();enemyFoley.dispose();weatherAudio.dispose();stopWorldControls(ctx);stopEnemyShots(ctx);droneAudio.dispose();nature.dispose();if(graph)for(const node of graph.nodes)node.disconnect();graph=null;
    },
    get enabled(){return enabled;},
    get playing(){return ready()&&!!graph;},
    get stats(){return {chapter,steps,landings,recordedSteps,footstepClips:rlhStepClips(ctx).filter(Boolean).length,creaks,voices:voices.size,persistentSources:graph?persistent.length:0,gustStrength,nature:nature.stats(),drone:droneAudio.stats,enemyAudio:enemyFoley.stats,weather:weatherAudio.stats};}
  };
}
