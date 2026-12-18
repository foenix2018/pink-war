// One short, dry electric drive and rail detent, then room reverb. The
// sample is generated locally only once per AudioContext, with no fetch.
const RATE=24000,DURATION=.42,TAU=2*Math.PI;
function renderSlide(ctx){
 const buffer=ctx.createBuffer(1,Math.round(RATE*DURATION),RATE),data=buffer.getChannelData(0);
 let seed=0x9de875,bass=0,ripple=0;
 const click=(t,hz,decay)=>t<=0?0:Math.min(1,t/.004)*Math.exp(-t*decay)*Math.sin(TAU*hz*t);
 for(let i=0;i<data.length;i++){
  const t=i/RATE,u=t/DURATION;
  seed=(Math.imul(seed,1664525)+1013904223)|0;
  const noise=seed/2147483648;
  bass+=.23*(noise-bass);ripple+=.027*(noise-ripple);
  const ramp=Math.min(1,t/.036)*Math.max(0,Math.min(1,(.365-t)/.065));
  const phase=TAU*(142*t+95*t*t-140*t*t*t);
  const roll=(.13*Math.sin(phase)+.061*Math.sin(2.04*phase)+.020*Math.sin(3.12*phase))*(.91+.09*Math.sin(t*TAU*23));
  const friction=.29*(bass-ripple)+.054*noise;
  const start=.19*click(t-.007,395,56)+.067*click(t-.007,891,116);
  const end=.17*click(t-.328,237,63)+.104*click(t-.335,655,97);
  data[i]=(ramp*(roll+friction)+start+end)*Math.min(1,(1-u)*13);
 }
 return buffer;
}
export function createBedroomDoorAudio(ctx,destination=ctx.destination){
 const voices=new Set();let clips=0,sample=null,disposed=false;
 function play(d,{player,yaw=0,trace,obstacles=[]}={}){
  if(disposed||ctx.state!=='running'||!player||globalThis.document?.hidden)return false;
  const floor=player.elevation||0;
  if(Math.abs(floor-(d.y||0))>.9||voices.size>=2)return false;
  const ear={x:player.x,y:floor+1.55,z:player.z};
  const source={x:d.x,y:(d.y||0)+1.62,z:d.z};
  const dx=source.x-ear.x,dz=source.z-ear.z,r=Math.hypot(dx,dz),range=6.8;
  if(r>=range)return false;
  const occluded=r>2.7&&trace&&obstacles.some(o=>{
   if(o.noCollision||o.walkableSurface||o.height<.3)return false;
   const u=trace(ear,source,o);return u!==null&&u>.022&&u<.91;
  });
  const a=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
  a.buffer=sample??=renderSlide(ctx);f.type='lowpass';f.frequency.value=occluded?720:4200;
  g.gain.value=(occluded?.21:.50)*Math.max(0,1-r/range)**1.48;
  if(pan)pan.pan.value=Math.sin(Math.atan2(dx,-dz)+yaw)*.72;
  a.connect(f);f.connect(g);g.connect(pan||destination);pan?.connect(destination);
  const voice={a,g,f,pan};
  function release(){if(voices.delete(voice))[a,g,f,pan].forEach(n=>n?.disconnect());}
  voice.release=release;voices.add(voice);a.onended=release;
  a.start();clips++;return true;
 }
 function silence(){for(const voice of voices){try{voice.a.stop();}catch{}voice.release();}}
 return {play,silence,stats:()=>({clips,voices:voices.size,sampleSeconds:sample?.duration||0}),dispose(){disposed=true;silence();sample=null;}};
}
