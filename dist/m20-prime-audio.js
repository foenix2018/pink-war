// Short in-universe electric warnings. No soundtrack, no recording of real armament.
const cues=Object.freeze({
 encounter:{dur:.74,scale:[134,201,268],to:1.04,type:'triangle',gain:.13},
 ray:{dur:.58,scale:[201,351],to:1.53,type:'sine',gain:.10},
 pulse:{dur:.81,scale:[83,111,164],to:.77,type:'triangle',gain:.17},
 charge:{dur:.65,scale:[104,157,223],to:1.61,type:'triangle',gain:.12},
 'decoy-ray':{dur:.54,scale:[218,226,344],to:1.29,type:'sine',gain:.092},
 phase:{dur:.67,scale:[109,291,403],to:.69,type:'triangle',gain:.13},
 defeated:{dur:1.04,scale:[112,167,241],to:.40,type:'triangle',gain:.12},
});
export function playPrimeCue(ctx,type,{player,source=player,yaw=0}={}){
 const c=cues[type];if(!c||!ctx||ctx.state!=='running'||!player)return;
 const t=ctx.currentTime,dx=(source?.x??player.x)-player.x,dz=(source?.z??player.z)-player.z;
 const distance=Math.hypot(dx,dz),pan=Math.max(-.8,Math.min(.8,(Math.cos(yaw)*dx-Math.sin(yaw)*dz)/(distance||1)));
 const envelope=ctx.createGain(),panner=ctx.createStereoPanner?.();
 if(panner){panner.pan.value=pan;envelope.connect(panner);panner.connect(ctx.destination);}
 else envelope.connect(ctx.destination);
 envelope.gain.setValueAtTime(.0001,t);
 envelope.gain.linearRampToValueAtTime(c.gain/(1+distance*.062),t+.075);
 envelope.gain.exponentialRampToValueAtTime(.0001,t+c.dur);
 for(const [i,hz] of c.scale.entries()){
  const osc=ctx.createOscillator(),weight=ctx.createGain();
  weight.gain.value=(1/(i+1))*.39;osc.type=c.type;
  osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*c.to,t+c.dur);
  osc.connect(weight);weight.connect(envelope);
  osc.start(t);osc.stop(t+c.dur+.025);
  osc.onended=()=>{osc.disconnect();weight.disconnect();if(i===c.scale.length-1){envelope.disconnect();panner?.disconnect();}};
 }
}
