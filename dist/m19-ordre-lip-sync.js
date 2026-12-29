import {ORDRE_LIP_TRACKS} from './m19-ordre-lip-data.js';
// The authored projection has an opening morph, not a full phoneme rig.
// Drive that morph from the final recording's speech envelope, including
// consonant attenuation and silence, at the exact decoded playback time.
export function ordreLipAt(beat,elapsed,tracks=ORDRE_LIP_TRACKS){
 if(beat?.speaker!=='ORDRE'||!Number.isFinite(elapsed)||elapsed<0)return 0;
 const track=tracks[beat.id];if(!track||!track.values?.length||!(track.hz>0))return 0;
 const frame=elapsed*track.hz,i=Math.floor(frame);
 if(i>=track.values.length)return 0;
 const a=track.values[i]||0,b=track.values[i+1]||0;
 return Math.max(0,Math.min(1,(a+(b-a)*(frame-i))/255));
}
export function syncOrdreCue(cue,playback,{soundEnabled=true,paused=false,reduced=false,tracks=ORDRE_LIP_TRACKS}={}){
 const beat=cue?.beat;if(!cue)return cue;
 if(paused||reduced||beat?.speaker!=='ORDRE')return {...cue,lip:0};
 if(!soundEnabled)return {...cue,lip:ordreLipAt(beat,cue.age-beat.at,tracks)};
 const track=tracks[beat.id];
 // Loading, muted, stopped, skipped or a different clip: mouth remains at rest.
 const lip=track&&playback?.id===track.clipId?ordreLipAt(beat,playback.elapsed,tracks):0;
 return {...cue,lip};
}
