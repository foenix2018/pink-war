// A short original four-note recollection, not a quotation or sampled voice.
// Delay and amplitude remain bounded so it stays behind radio and subtitles.
export function createResonanceMemoryAudio(getContext){
 let active=null;
 const notes=[293.665,391.995,349.228,293.665];
 function stop(){
  if(!active)return;
  const {ctx,gain,tones}=active;active=null;
  try{
   gain.gain.cancelScheduledValues(ctx.currentTime);
   gain.gain.setTargetAtTime(.0001,ctx.currentTime,.025);
   for(const osc of tones)try{osc.stop(ctx.currentTime+.12);}catch{}
  }catch{}
 }
 function play(){
  const ctx=getContext();if(!ctx||ctx.state!=='running')return false;
  stop();
  try{
   const now=ctx.currentTime+.40,gain=ctx.createGain(),filter=ctx.createBiquadFilter(),tones=[];
   filter.type='lowpass';filter.frequency.value=1050;gain.gain.value=.18;
   filter.connect(gain);gain.connect(ctx.destination);
   const phrase=[0,.40,.84,1.32];
   for(let i=0;i<notes.length;i++){
    const at=now+phrase[i],o=ctx.createOscillator(),amp=ctx.createGain(),len=i===3?.90:.64;
    o.type=i%2?'sine':'triangle';o.frequency.value=notes[i];
    amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(.11,at+.08);
    amp.gain.exponentialRampToValueAtTime(.0001,at+len);
    o.connect(amp);amp.connect(filter);o.start(at);o.stop(at+len+.01);
    o.onended=()=>{o.disconnect();amp.disconnect();if(i===notes.length-1){filter.disconnect();gain.disconnect();if(active?.gain===gain)active=null;}};
    tones.push(o);
   }
   active={ctx,gain,tones};return true;
  }catch{return false;}
 }
 return {play,stop};
}
