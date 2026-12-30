import * as T from './vendor/three.webgpu.min.js';

// The same mixer drives the full Shadow Unit and LYLU’s mesh-free refuge rig.
export const ALLONGE_COU=Object.freeze({ghju:.034,lylu:.036});
// cou : allonge du cou (m), ajoutée à l'os de la tête après chaque pose ; casque, tête nue et visage suivent cet os.
export function createHeroMotionActor(data,{legacyIdle=null,label='Squelette de mouvement',cou=0}={}) {
  const root=new T.Group(),bones=data.bones.map(b=>{const bone=new T.Bone();bone.name=b.name;bone.position.fromArray(b.p);bone.quaternion.fromArray(b.q);return bone;});root.name=label;
  for(let i=0;i<bones.length;i++){const parent=data.bones[i].parent;(parent<0?root:bones[parent]).add(bones[i]);}
  root.updateMatrixWorld(true);
  const byName=new Map(bones.map(b=>[b.name,b])),bone=name=>byName.get('mixamorig'+name);
  const mixer=new T.AnimationMixer(root),actions=Object.fromEntries(data.clips.map(c=>{const a=mixer.clipAction(c.animation);a.play();a.enabled=true;a.setEffectiveWeight(c.name==='idle'?1:0);return [c.name,a];}));
  let state='idle';const weights=Object.fromEntries(Object.keys(actions).map(key=>[key,key==='idle'?1:0]));
  const cMoving=new Set(data.clips.filter(c=>c.mocap?.moving).map(c=>c.name));
  const tete=cou?bone('Head'):null,allonger=()=>{
    if(tete)tete.position.y+=cou;
    // Le remplacement est évalué sur les os fraîchement posés, avant les appuis et les prises.
    api.fitOutfit?.(cou);
  };
  const nativePose=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()}));
  const api={root,bones,bone,mixer,actions,data,allongerCou:allonger,
    animateNative(time,dt=.016,motion='idle',speed=1,gait=null){
      const authored=!!gait?.authored,next=actions[authored?gait.motion:motion]?(authored?gait.motion:motion):'idle';
      if(!authored&&next!==state&&['walk','walkRifle','run'].includes(next)){
        const previous=actions[state],oldStrike=api.gaitReference?.[state]?.strike||0,nextStrike=api.gaitReference?.[next]?.strike||0;
        actions[next].time=['walk','walkRifle','run'].includes(state)?((previous.time/previous.getClip().duration-oldStrike+nextStrike+1)%1)*actions[next].getClip().duration:nextStrike*actions[next].getClip().duration;
      }
      state=next;
      for(const [key,a] of Object.entries(actions)){const target=authored?(gait.weights[key]||0):Number(key===state);weights[key]+=(target-weights[key])*(gait?.snap?1:1-Math.exp(-dt*11));if(gait?.lockFlight&&cMoving.has(key))weights[key]=0;a.timeScale=key==='idle'||key==='rifle'?1:speed;}
      // A take-off may suppress a nearly full-weight walking clip. Normalize
      // the remaining authored pose instead of blending against bind pose.
      // No leg contact, physical state or root motion is changed here.
      if(gait?.lockFlight){let total=0;for(const w of Object.values(weights))total+=w;if(total<1e-8){const key=cMoving.has(next)?'idle':next;weights[key]=1;total=1;}for(const key of Object.keys(weights))weights[key]/=total;}
      for(const [key,a] of Object.entries(actions))a.setEffectiveWeight(weights[key]);
      if(authored)for(const c of data.clips){
        if(!c.mocap?.moving)continue;
        const a=actions[c.name],duration=c.duration,phase=gait.clock/c.mocap.cycles+c.mocap.offset;
        a.timeScale=gait.frequency*duration/c.mocap.cycles;a.time=(phase-Math.floor(phase))*duration-dt*a.timeScale;
      }
      else if(gait)for(const key of ['walk','walkRifle','run']){
        const a=actions[key],duration=a.getClip().duration,phase=gait.phase+(api.gaitReference?.[key]?.strike||0);
        a.timeScale=gait.frequency*duration;a.time=(phase-Math.floor(phase))*duration-dt*a.timeScale;
      }
      for(const v of nativePose){v.b.position.copy(v.p);v.b.quaternion.copy(v.q);}
      mixer.update(Math.max(0,dt));
      for(const v of nativePose){v.p.copy(v.b.position);v.q.copy(v.b.quaternion);}
      allonger();
    },
    get motion(){return state;},
    dispose(){mixer.stopAllAction();mixer.uncacheRoot(root);}
  };
  api.animateNative(0,.016);
  // Fit canonical armour and sole probes in the established neutral frame,
  // before any new source animation is allowed to pose the fitted character.
  if(legacyIdle){if(tete)tete.position.y-=cou;for(const track of legacyIdle.tracks){const [name,key]=track.name.split('.'),b=byName.get(name);if(b)b[key].fromArray(track.createInterpolant().evaluate(.016));}for(const v of nativePose){v.p.copy(v.b.position);v.q.copy(v.b.quaternion);}allonger();root.updateMatrixWorld(true);}
  return api;
}
