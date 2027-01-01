// AEGIS acoustic space: two short, bounded convolution tails. These are
// calculated room responses, not fabricated recordings of people or equipment.
export const ROOM_RESPONSES=Object.freeze({
 apartment:[.10,.015],dortoir:[.09,.012],salon:[.13,.025],bain:[.25,.12],archives:[.12,.025],
 bibliotheque:[.10,.02],briefing:[.14,.11],cour:[.06,.22],'district-street':[.025,.16],lounge:[.09,.015],canteen:[.21,.09],
 'stand-access':[.19,.14],arsenal:[.20,.12],equipement:[.13,.045],logistique:[.16,.11],depart:[.20,.16],
 'resistance-school':[.09,.025],'resistance-office':[.09,.025],'resistance-archives':[.08,.015],'resistance-maintenance':[.18,.13],
 'rd-passerelle':[.09,.235],'rd-grotte':[.055,.31],'rd-hall':[.09,.30],'rd-b03':[.09,.30],'rd-labo':[.18,.13],
 'aegis-command':[.12,.04],'aegis-intel':[.11,.025],'aegis-medical':[.23,.09],'aegis-engineering':[.21,.14],
 atelier:[.17,.09],gym:[.20,.12],stairs:[.17,.19],circulation:[.15,.095],armurerie:[.16,.08],tenues:[.12,.03],recharge:[.14,.07]
});
export const roomResponse=id=>ROOM_RESPONSES[id]||ROOM_RESPONSES.circulation;
export function createRefugeReverb(ctx){
 const input=ctx.createGain(),master=ctx.createGain();master.gain.value=0;input.connect(master);master.connect(ctx.destination);
 let disposed=false,last=null;
 const nodes=[];
 function tail(seconds,decay){
  if(!ctx.createConvolver||!ctx.createBuffer)return null;
  const c=ctx.createConvolver(),gain=ctx.createGain(),length=Math.floor(ctx.sampleRate*seconds),buffer=ctx.createBuffer(2,length,ctx.sampleRate);
  let seed=65721;
  for(let ch=0;ch<2;ch++){
   const data=buffer.getChannelData(ch);
   for(let i=0;i<length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const t=i/ctx.sampleRate;data[i]=t<.012?0:(seed/4294967296*2-1)*Math.pow(1-i/length,decay)*Math.min(1,t/.04);}
  }
  c.buffer=buffer;c.normalize=true;gain.gain.value=0;input.connect(c);c.connect(gain);gain.connect(master);nodes.push(c,gain);return gain;
 }
 const short=tail(.38,3),long=tail(1.25,4);
 function update(room,active=true){
  if(disposed)return;const key=active?room:null;if(last===key)return;last=key;
  const t=ctx.currentTime,[a,b]=roomResponse(room);master.gain.setTargetAtTime(active?1:0,t,.08);short?.gain.setTargetAtTime(active?a:0,t,.25);long?.gain.setTargetAtTime(active?b:0,t,.32);
 }
 return{input,update,stats:()=>({room:last,convolvers:nodes.length/2,wet:last?roomResponse(last):[0,0]}),dispose(){if(disposed)return;disposed=true;input.disconnect();master.disconnect();for(const n of nodes)n.disconnect();}};
}
