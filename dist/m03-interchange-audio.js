// Short original ambience of a fictional scene, independent of gameplay.
// No downloaded sample, voice, or real-world event audio is reproduced.
export function createInterchangeAudio(getAudio){
 let running=null;
 function stop(){
  if(!running)return;
  const {source,gain,ctx}=running;running=null;
  try{gain.gain.setTargetAtTime(.0001,ctx.currentTime,.018);source.stop(ctx.currentTime+.09);}catch{}
 }
 function play(){
  const ctx=getAudio();if(!ctx||ctx.state!=='running')return false;
  stop();
  try{
   const width=2.62,buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*width),ctx.sampleRate),v=buffer.getChannelData(0);
   let seed=341,lo=0,rough=0;
   for(let i=0;i<v.length;i++){
    const t=i/ctx.sampleRate;seed=Math.imul(seed,1664525)+1013904223>>>0;
    const n=(seed/2147483648-1);lo=.923*lo+.077*n;rough=.43*rough+.57*n;
    const swell=Math.min(1,t/.09)*Math.exp(-t*1.52);
    const second=Math.max(0,t-.86);
    const wake=t>.86?Math.min(1,second/.14)*Math.exp(-second*1.96):0;
    v[i]=lo*(.62*swell+.73*wake)+rough*.043*(swell+wake)+.054*Math.sin(t*271.10)*(swell+.7*wake);
   }
   const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();source.buffer=buffer;
   filter.type='lowpass';filter.frequency.value=1260;
   const pan=ctx.createStereoPanner?.();
   gain.gain.value=.29;
   source.connect(filter);filter.connect(gain);gain.connect(pan||ctx.destination);
   if(pan){pan.pan.value=.34;pan.connect(ctx.destination);}
   source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();pan?.disconnect();if(running?.source===source)running=null;};
   running={source,gain,ctx};source.start();
   return true;
  }catch{return false;}
 }
 return {play,stop};
}
