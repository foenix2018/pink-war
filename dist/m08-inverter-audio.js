// Original sound design, not an external recording. A mechanically cyclic
// fan, an electrical fundamental and restrained winding buzz make one loop.
export const INVERTER_SECONDS=4;
const tau=Math.PI*2;
export function writeInverterPCM(samples,sampleRate){
 const wave=(f,t,phase=0)=>Math.sin(tau*f*t+phase);
 for(let i=0;i<samples.length;i++){
  const t=i/sampleRate,burden=.82+.13*wave(.5,t)+.047*wave(1.25,t,.8);
  const hum=.54*wave(50,t)+.25*wave(100,t,.9)+.125*wave(150,t,.12)+.070*wave(200,t,.56);
  const teeth=(.56+.44*wave(100,t,1.3))*(.09*wave(470,t)+.046*wave(620,t,.6)+.026*wave(920,t,.33));
  const blades=(.65+.25*wave(12.5,t))*(.033*wave(76.75,t,1.15)+.025*wave(139,t));
  samples[i]=.74*(hum*burden+teeth+blades);
 }
 return samples;
}
export function inverterMix(player,inRoom){
 if(!inRoom||!player)return {gain:0,pan:0};
 const dx=20-player.x,dz=-player.z,dist=Math.hypot(dx,dz);
 const u=1-Math.max(0,Math.min(1,(dist-4.3)/14.7));
 const gain=.145*u*u*(3-2*u);
 const yaw=player.yaw??0;
 return {gain,pan:dist>0?Math.max(-1,Math.min(1,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/dist*.66)):0};
}
export function createJanusInverterAudio(ctx){
 let source=null,level=null,pan=null,last=0,lastPan=0;
 function start(){
  const sr=Math.min(ctx.sampleRate||22050,22050),buffer=ctx.createBuffer(1,INVERTER_SECONDS*sr,sr);
  writeInverterPCM(buffer.getChannelData(0),sr);
  source=ctx.createBufferSource();level=ctx.createGain();pan=ctx.createStereoPanner?.();
  level.gain.setValueAtTime(0,ctx.currentTime);source.buffer=buffer;source.loop=true;source.connect(level);
  if(pan){level.connect(pan);pan.connect(ctx.destination);}else level.connect(ctx.destination);
  source.start();
 }
 return {
  update(player,active){
   const {gain,pan:p}=inverterMix(player,active);
   if(!source){
    if(!gain||ctx.state!=='running')return;
    start();
   }
   if(Math.abs(gain-last)>.002||(!gain&&last)){
    level.gain.setTargetAtTime(gain,ctx.currentTime,gain ? .105 : .055);last=gain;
   }
   if(pan&&gain&&Math.abs(p-lastPan)>.045){pan.pan.setTargetAtTime(p,ctx.currentTime,.11);lastPan=p;}
  },
  mute(){
   if(last&&level){level.gain.setTargetAtTime(0,ctx.currentTime,.035);last=0;}
  },
  stats:()=>({playing:!!last,gain:last}),
  dispose(){
   source?.stop();source?.disconnect();level?.disconnect();pan?.disconnect();
   source=level=pan=null;last=0;lastPan=0;
  }
 };
}
