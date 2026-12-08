// Short, fictional electronic discharge layers; no recordings or per-shot DSP.
const preset=(length,crack,crackDecay,bandLow,bandHigh,body,bodyDecay,from,to,wire,wireDecay,wireFrom,wireTo)=>Object.freeze({
 length,crack,crackDecay,bandLow,bandHigh,body,bodyDecay,from,to,wire,wireDecay,wireFrom,wireTo
});
export const LASER_PUNCH=Object.freeze({
 sidearm: preset(.086,.79,.011,820,5100,.52,.024,250,124,.28,.018,1300,520),
 burst:   preset(.067,.88,.008,990,6200,.46,.017,276,138,.24,.012,1950,780),
 rifle:   preset(.111,.79,.014,600,4900,.66,.033,205,97,.26,.026,1370,460),
 scatter: preset(.145,.73,.021,380,3600,.77,.046,163,76,.16,.020,1150,415),
 focus:   preset(.136,.72,.007,1250,6550,.61,.038,242,104,.59,.034,2670,970),
 rail:    preset(.201,.79,.010,940,6900,.78,.062,194,71,.71,.041,1490,3000),
 heavy:   preset(.219,.65,.028,390,3500,.93,.077,162,55,.38,.046,810,295),
 plasma:  preset(.255,.58,.033,470,3970,1.0,.085,185,59,.55,.050,1180,290),
 ion:     preset(.151,.41,.018,1100,5500,.57,.047,313,126,.81,.039,2660,610),
 probe:   preset(.093,.64,.010,1250,5700,.39,.021,347,163,.58,.023,2300,1020),
});
const PLAYER=Object.freeze({
 r9:'sidearm',duor9:'sidearm',bloom:'burst',vortex:'rifle',groza40:'rifle','groza40-launch':'heavy',
 lance:'focus',thorn:'rail',m12:'scatter',nova:'plasma',iem:'ion'
});
export function playerPunch(weapon){return PLAYER[weapon]||'sidearm';}
export function enemyPunch(discharge,form,weapon){
 if(discharge==='rail')return 'rail';
 if(discharge==='bastion'||discharge==='heavy')return weapon==='nova'?'plasma':'heavy';
 if(discharge==='rotor')return 'probe';
 if(discharge==='scout')return 'ion';
 if(discharge==='support')return 'focus';
 if(discharge==='sentry'||form==='synth')return 'rifle';
 if(discharge==='pulse')return form==='seer'?'focus':'sidearm';
 return 'burst';
}
const cache=new WeakMap(),TWO_PI=2*Math.PI;
function decay(t,seconds){return Math.exp(-t/seconds);}
export function createPunchSamples(key,rate){
 const p=LASER_PUNCH[key]||LASER_PUNCH.sidearm;
 const out=new Float32Array(Math.max(1,Math.ceil(rate*p.length)));
 let seed=0x9e3779b9;for(const c of key)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
 let low=0,high=0,pressurePhase=0,wirePhase=0;
 const lo=1-Math.exp(-TWO_PI*p.bandLow/rate),hi=1-Math.exp(-TWO_PI*p.bandHigh/rate);
 for(let i=0;i<out.length;i++){
   const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=seed/2147483648-1;low+=(noise-low)*lo;high+=(noise-high)*hi;
   const crack=(high-low)*decay(t,p.crackDecay)*p.crack;
   // Upper harmonics carry the pressure on phone speakers, not just sub-bass.
   pressurePhase+=TWO_PI*(p.to+(p.from-p.to)*decay(t,.027))/rate;
   const body=(Math.sin(pressurePhase)*.66+Math.sin(pressurePhase*2)*.24+Math.sin(pressurePhase*3)*.10)*p.body*decay(t,p.bodyDecay);
   const rises=key==='rail',wireTime=rises?Math.max(0,t-.004):t;
   const u=Math.min(1,wireTime/(rises?.016:.05));
   const sweep=rises&&u===1?p.wireTo*decay(wireTime-.016,.030):p.wireFrom+(p.wireTo-p.wireFrom)*u;
   wirePhase+=TWO_PI*Math.max(65,sweep)/rate;
   const wire=(Math.sin(wirePhase)*.82+Math.sin(wirePhase*2)*.18)*p.wire*decay(wireTime,p.wireDecay)
     *(rises?Math.min(1,t/.008):1);
   const attack=Math.min(1,t/.0007),fade=Math.max(0,Math.min(1,(p.length-t)/.016));
   out[i]=Math.tanh((crack+body+wire)*1.12)*attack*fade;
 }
 out[0]=out[out.length-1]=0;
 return out;
}
export function laserPunchBuffer(ctx,key){
 let bank=cache.get(ctx);if(!bank)cache.set(ctx,bank=new Map());
 if(bank.has(key))return bank.get(key);
 const samples=createPunchSamples(key,ctx.sampleRate);
 const buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);
 buffer.getChannelData(0).set(samples);bank.set(key,buffer);return buffer;
}
export function clearLaserPunch(ctx){if(ctx)cache.delete(ctx);}
// Normal shots pass unchanged; only simultaneous high peaks are rounded.
export function laserPeakCurve(){
 const curve=new Float32Array(2049),knee=.72,room=.245;
 for(let i=0;i<curve.length;i++){
   const x=i/1024-1,a=Math.abs(x);
   curve[i]=a<=knee?x:Math.sign(x)*(knee+room*Math.tanh((a-knee)/room));
 }
 return curve;
}
