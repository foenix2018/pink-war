// Pink Wars — cosmetic feel only, no authority over the arcade controller.
// This module never writes into e, the collision frame, camera, inputs or HUD.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
export const DUST_BUDGET=Object.freeze({mobile:32,desktop:56});
export const FEEL_FILES=Object.freeze({
 // Original game SFX from the existing authorized CC0 recordings; credits in the v2/v3 JSON manifests.
 ignition:'./audio/cc0-machinery/shaheen-spool-v2.mp3',rotor:'./audio/cc0-machinery/shaheen-idle-v3.mp3',rotorFallback:'./audio/cc0-machinery/enemy-rotor.m4a',
 // Existing authorized recordings Tomlija / themias, CC BY 3.0; mixes by Pink Wars.
 // See assets/audio/doors/CREDITS.md and manifest.json. Independent doors; no music.
 heavyOpen:'./assets/audio/doors/heavy-open.wav',heavyClose:'./assets/audio/doors/heavy-close.wav',
 lightOpen:'./assets/audio/doors/medical-open.wav',lightClose:'./assets/audio/doors/medical-close.wav',
 lock:'./audio/cc0-mechanical/contact-ferme-a.wav',stop:'./audio/cc0-mechanical/rotor-coupure.wav'
});
/** Assiette visible. Près du sol et dans le hangar : balancement discret. Dès qu'il a de l'espace (e.allure), l'appareil se penche comme
 * un engin à rotors : nez bas pour s'élancer, cabré pour freiner, bascule dans le virage selon l'accélération réellement subie. */
export function visualTilt(e,previous={pitch:0,roll:0},dt=0,enabled=true){
 if(!enabled||e.phase!=='vol')return {pitch:0,roll:0};
 const c=Math.cos(e.yaw||0),s=Math.sin(e.yaw||0),vx=e.vx||0,vz=e.vz||0,h=clamp(dt,0,.1);
 const avant=(x,z)=>-s*x-c*z,cote=(x,z)=>c*x-s*z,forward=avant(vx,vz),side=cote(vx,vz);
 let pitch=clamp(-forward*.0105,-.085,.085)*.55,roll=clamp(-side*.012,-.096,.096)*.55;
 const m=clamp((e.allure||0)*1.6,0,1);let gx=previous.gx||0,gz=previous.gz||0;
 if(h>0&&previous.vx!==undefined){const q=1-Math.exp(-h*7);gx=mix(gx,clamp((vx-previous.vx)/h,-45,45),q);gz=mix(gz,clamp((vz-previous.vz)/h,-45,45),q);}
 if(m>0){
  const p=clamp(-Math.atan(avant(gx,gz)*.052)*Math.cos(previous.roll||0)**3-forward*.0030+(e.vy||0)*.008,-.60,.46),r=clamp(-Math.atan(cote(gx,gz)*.060)-side*.0045,-.82,.82);
  // Réglage visuel uniquement : réduire l'amplitude de 65 %, sans changer le déplacement du véhicule.
  pitch=mix(pitch,clamp(p*.35,-.21,.161),m);roll=mix(roll,clamp(r*.35,-.287,.287),m);
 }
 const k=1-Math.exp(-h*(4.8-.9*m));
 return{pitch:mix(previous.pitch||0,pitch,k),roll:mix(previous.roll||0,roll,k),vx,vz,gx,gz};
}
const PIVOT=1.5;                                                                                     // il bascule autour de son centre, pas de ses patins
function incliner(visual,{pitch,roll}){visual.rotation.x=pitch;visual.rotation.z=roll;const a=Math.cos(pitch),b=Math.cos(roll);visual.position.set(PIVOT*Math.sin(roll),PIVOT*(1-a*b),-PIVOT*Math.sin(pitch)*b);}
function activeTurbines(e){return Array.isArray(e.moteurs)?e.moteurs:e.phase==='vol'?[true,true,true,true]:[false,false,false,false];}
// An arcade sound envelope: read player movement plus the intent to move,
// not real vehicle thrust or a weapon/flight system. This never writes e.
export function enginePower(e,input={}){
 if(e.phase!=='vol')return 0;
 const command=clamp(Math.max(Math.hypot(input.x||0,input.z||0),Math.max(0,input.climb||0),Math.abs(input.climb||0)*.48,Math.abs(input.turn||0)*.46),0,1);
 const motion=clamp(Math.max(Math.hypot(e.vx||0,e.vz||0)/25,Math.abs(e.vy||0)/5),0,1);
 return clamp(.27+.50*command+.23*motion,0,1);
}
export function rotorMix(e,view,cameraDistance=0,input={}){
 const n=activeTurbines(e).filter(Boolean).length,power=enginePower(e,input),inside=view==='fps'&&e.mode!=='pied';
 const att=1/(1+.075*Math.max(0,cameraDistance-1.6));
 // Per-engine gain, summed only for the existing telemetry interface. Actual
 // voices use their own emitter position and slightly different pitch/phase.
 return {gain:n*(.13+.145*power)*(inside?.72:1)*att,rate:.86+.52*power,cutoff:inside?mix(1550,3050,power):mix(4700,7800,power),power};
}
function readSettings(){try{return JSON.parse(localStorage.getItem('rosee-settings')||'{}')||{};}catch{return{};}}
const keys=['rampe','cabine','latG','latD','trappeG','trappeD'];
const copyTargets=e=>Object.fromEntries(keys.map(k=>[k,e.cibles?.[k]||0]));
function loopingBuffer(ctx,b){
 const n=Math.min(b.length,Math.round(5*b.sampleRate)),overlap=Math.min(Math.round(b.sampleRate*.10),Math.floor(n/5));
 if(n<100||overlap<2||!ctx.createBuffer)return b;
 const len=n-overlap,out=ctx.createBuffer(b.numberOfChannels,len,b.sampleRate);
 for(let ch=0;ch<b.numberOfChannels;ch++){const src=b.getChannelData(ch),dst=out.getChannelData(ch);for(let i=0;i<len;i++){if(i<len-overlap){dst[i]=src[i+overlap];continue;}const j=i-(len-overlap),q=j/(overlap-1);dst[i]=src[i+overlap]*(1-q)+src[j]*q;}}
 return out;
}
export function createShaheenSound({settings=readSettings,fetchFile=globalThis.fetch,makeContext=()=>{
 const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return null;return globalThis.__PINKWAR_BOOT_AUDIO||new A();
 },now=()=>performance.now()}={}){
 const bytes=new Map(),buffers=new Map(),voices=new Set(),tails=new Set(),doorMotion=new Map();let ctx=null,graph=null,load=null,loadingBytes=null,owns=false,paused=false,disposed=false,prev=null,phase=null,mute=false,time=0,pitch=.86,volume=0,power=0,events=0,locks=0,rotorStarts=0,rotorStops=0,motorIgnitions=0,unlocked=false,opts=settings(),nextPoll=0;
 const pending=[],starts=new Map(),rotors=new Map(); // at most four independently cancellable turbine transients
 const enabled=()=>!paused&&!disposed&&opts.sound!==false;
 function queueTail(v){while(tails.size>=8){const old=tails.values().next().value;try{old.s.stop();}catch{}old.dispose();}tails.add(v);}
 function prefetch(){if(loadingBytes||disposed||opts.sound===false||!fetchFile)return loadingBytes;
  // Each response is independent: a slow door sample must not delay the first motor.
  for(const [k,path] of Object.entries(FEEL_FILES))if(k!=='rotorFallback')bytes.set(k,(async()=>{try{const r=await fetchFile(new URL(path,import.meta.url));return r.ok?await r.arrayBuffer():null;}catch{return null;}})());
  loadingBytes=Promise.all(bytes.values()).then(()=>undefined);return loadingBytes;}
 function parameter(p,v,k=.09){if(!p||!ctx)return;try{p.setTargetAtTime(v,ctx.currentTime,k);}catch{p.value=v;}}
 function bus(){if(graph||!ctx)return graph;const compressor=ctx.createDynamicsCompressor(),master=ctx.createGain();compressor.threshold.value=-16;compressor.ratio.value=4;master.gain.value=.78;master.connect(compressor);compressor.connect(ctx.destination);return graph={compressor,master};}
 async function prepare(){if(load||!ctx||disposed)return load;load=(async()=>{prefetch();await Promise.all([...bytes].map(async([k,response])=>{try{const b=await response;if(!b||disposed)return;const a=await ctx.decodeAudioData(b.slice(0));if(!disposed)buffers.set(k,k==='rotor'?loopingBuffer(ctx,a):a);}catch{}}));if(!buffers.has('rotor')&&fetchFile&&!disposed){try{const r=await fetchFile(new URL(FEEL_FILES.rotorFallback,import.meta.url));if(r.ok)buffers.set('rotor',loopingBuffer(ctx,await ctx.decodeAudioData(await r.arrayBuffer())));}catch{}}bytes.clear();})();return load;}
 function unlock(){opts=settings();if(disposed||opts.sound===false)return;try{if(!ctx){ctx=makeContext();owns=!!ctx&&ctx!==globalThis.__PINKWAR_BOOT_AUDIO;}if(!ctx)return;unlocked=true;if(ctx.state!=='running')void ctx.resume?.().catch(()=>{});bus();void prepare();}catch{}}
 function voice(buffer,{gain,pan=0,cutoff=5000,rate=1,loop=false,duration=null,motor=null,offset=0}={}){
  if(!ctx||ctx.state!=='running'||!buffer||!enabled())return null;
  const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),p=ctx.createStereoPanner?.(),t=ctx.currentTime,root=bus().master;
  s.buffer=buffer;s.loop=loop;s.playbackRate.value=rate;f.type='lowpass';f.frequency.value=cutoff;f.Q.value=.4;g.gain.value=loop?0:gain;s.connect(f);f.connect(g);g.connect(p||root);if(p){p.pan.value=pan;p.connect(root);}
  const v={s,g,f,p,dead:false,loop};
  const dispose=()=>{if(v.dead)return;v.dead=true;voices.delete(v);tails.delete(v);if(motor!==null&&starts.get(motor)?.v===v)starts.delete(motor);for(const n of [s,g,f,p])try{n?.disconnect();}catch{}};s.onended=dispose;v.dispose=dispose;
  if(!loop){if(motor!==null){starts.set(motor,{v,start:t});}else{while(voices.size>=4){const old=voices.values().next().value;try{old.s.stop();}catch{}old.dispose();}voices.add(v);}const dur=Math.min(buffer.duration/Math.max(.5,rate),duration||99),end=t+dur;if(dur>.06){g.gain.setValueAtTime(gain,t);g.gain.setValueAtTime(gain,Math.max(t,end-.06));g.gain.linearRampToValueAtTime(0,end);}s.start(t);s.stop(end);}else s.start(t,offset%buffer.duration);return v;
 }
 function stopRotor(i,soft=true){const v=rotors.get(i);if(!v)return;rotors.delete(i);rotorStops++;if(soft&&ctx){queueTail(v);parameter(v.g.gain,0,.20);parameter(v.s.playbackRate,.66,.27);try{v.s.stop(ctx.currentTime+.85);}catch{v.dispose();}}else{try{v.s.stop();}catch{}v.dispose();}}
 function cancelMotor(i,hard=false){
  for(let n=pending.length-1;n>=0;n--)if(pending[n].motor===i)pending.splice(n,1);
  const old=starts.get(i);if(!old)return;starts.delete(i);const v=old.v;
  if(hard){try{v.s.stop();}catch{}v.dispose();return;}
  queueTail(v);try{const t=ctx.currentTime,p=v.g.gain;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);}
   p.linearRampToValueAtTime(0,t+.075);v.s.stop(t+.08);}catch{try{v.s.stop();}catch{}v.dispose();}
 }
 function silence(){for(const i of [...starts.keys()])cancelMotor(i,true);for(const i of [...rotors.keys()])stopRotor(i,false);for(const v of [...voices,...tails]){try{v.s.stop();}catch{}v.dispose();}pending.length=0;volume=0;power=0;}
 function delta(anchor,camera){if(!anchor||!camera)return {pan:0,scale:1};const dx=anchor.x-camera.position.x,dy=anchor.y-camera.position.y,dz=anchor.z-camera.position.z,d=Math.hypot(dx,dy,dz),q=camera.quaternion;
  const rx=q?1-2*(q.y*q.y+q.z*q.z):1,ry=q?2*(q.x*q.y+q.w*q.z):0,rz=q?2*(q.x*q.z-q.w*q.y):0;
  return {pan:clamp((dx*rx+dy*ry+dz*rz)/Math.max(3,d)*.78,-.75,.75),scale:1/(1+.075*Math.max(0,d-1.6))};}
 function dispatch(name,key,positions,camera,inside,rate=1,motor=null){const m=delta(positions?.[key],camera);const heavy=name.startsWith('heavy');const g=(name==='ignition'?.54:name==='lock'?.20:name==='stop'?.27:heavy?.38:.30)*m.scale*(inside?.72:1),duration=name==='ignition'?null:(name==='lock'||name==='stop')?.72:heavy?1.66:1.13;
  if(!ctx||!enabled())return;
  const b=buffers.get(name);if(!b||ctx.state!=='running'){if(pending.length<7)pending.push({name,key,pan:m.pan,g,cutoff:inside?2500:6500,duration,rate,motor,at:now()});return;}
  voice(b,{gain:g,pan:m.pan,cutoff:inside?2500:6500,duration,rate,motor});
 }
 function ignite(i,position,camera,view){if(!Number.isInteger(i)||i<0||i>3||disposed||paused)return false;unlock();if(!enabled()||!ctx)return false;motorIgnitions++;cancelMotor(i);dispatch('ignition','motor',{motor:position},camera,view==='fps',[.98,1.02,.96,1.04][i],i);return true;}
 function sync(e){prev=copyTargets(e);phase=e.phase;doorMotion.clear();for(const k of keys)if(Math.abs((e.ouvrants?.[k]||0)-prev[k])>.04)doorMotion.set(k,prev[k]);}
 function update(e,view,camera,positions,dt,input={}){if(disposed)return;time+=clamp(dt||0,0,.15);if(time>=nextPoll){nextPoll=time+.3;opts=settings();}
  const on=enabled();if(!on){if(!mute)silence();mute=true;sync(e);return;}mute=false;
  if(Array.isArray(e.moteurs))for(let i=0;i<4;i++)if(!e.moteurs[i]&&(starts.has(i)||pending.some(a=>a.motor===i)))cancelMotor(i);
  if(!prev){sync(e);}const targets=copyTargets(e),inside=view==='fps'&&(e.mode==='pilote'||e.mode==='soute'||e.mode==='transition');
  for(const k of keys){if(targets[k]!==prev[k]){events++;doorMotion.set(k,targets[k]);dispatch((k==='rampe'?'heavy':'light')+(targets[k]?'Open':'Close'),k,positions,camera,inside);}}
  for(const [k,target]of [...doorMotion])if(Math.abs((e.ouvrants?.[k]||0)-target)<.018){doorMotion.delete(k);locks++;dispatch('lock',k,positions,camera,inside);}
  prev=targets;
  if(phase==='vol'&&e.phase==='sol'&&!(e.moteurs?.some(Boolean))){dispatch('stop','rotor',positions,camera,inside);}phase=e.phase;
  if(ctx?.state!=='running'){if(ctx&&ctx.state!=='closed'&&unlocked)try{void ctx.resume?.().catch(()=>{});}catch{}return;}
  for(let i=pending.length-1;i>=0;i--){const a=pending[i],buffer=buffers.get(a.name);if(now()-a.at>(a.name==='ignition'?4000:750)){pending.splice(i,1);continue;}if(buffer){pending.splice(i,1);voice(buffer,{gain:a.g,pan:a.pan,cutoff:a.cutoff,duration:a.duration,rate:a.rate||1,motor:a.motor});}}
  // Four independent loops sharing a single tiny decoded PCM buffer. Keep
  // each running until its own switch is cut; changing power never restarts it.
  const active=activeTurbines(e);let sum=0,count=0,rateSum=0;
  const target=enginePower(e,input);power=mix(power,target,1-Math.exp(-clamp(dt||0,0,.2)*(target>power?4:2.4)));
  for(let i=0;i<4;i++){
   if(!active[i]){stopRotor(i,true);continue;}
   const anchor=positions?.motors?.[i]||positions?.rotor||e,sp=delta(anchor,camera),
    rate=(.86+.52*power)*[.987,1.014,.996,1.023][i];
   let v=rotors.get(i);if(!v&&buffers.has('rotor')){
    v=voice(buffers.get('rotor'),{loop:true,gain:0,rate,pan:sp.pan,offset:i*.71});
    if(v){rotors.set(i,v);rotorStarts++;}
   }
   if(!v)continue;
   const start=starts.get(i),u=start?clamp((ctx.currentTime-start.start-1.8)/3.2,0,1):1,
    waiting=pending.some(a=>a.motor===i),
    fade=waiting?.02:.025+.975*u*u*(3-2*u);
   const gain=(.13+.145*power)*(inside?.72:1)*sp.scale*fade,
    cutoff=inside?mix(1550,3050,power):mix(4700,7800,power);
   parameter(v.g.gain,gain,.12);parameter(v.s.playbackRate,rate,.15);parameter(v.f.frequency,cutoff,.13);parameter(v.p?.pan,sp.pan,.12);
   sum+=gain;rateSum+=rate;count++;
  }
  volume=sum;pitch=count?rateSum/count:.86;

 }
 prefetch();
 return{unlock,prepare,update,sync,ignite,pause(){paused=true;silence();},resume(){paused=false;unlock();},dispose(){disposed=true;silence();if(owns)try{void ctx?.close?.().catch(()=>{});}catch{}try{graph?.master.disconnect();graph?.compressor.disconnect();}catch{}},stats(){return{unlocked,state:ctx?.state||'inactive',buffers:buffers.size,rotor:rotors.size>0,loops:rotors.size,volume,power,rate:pitch,doorEvents:events,doorLocks:locks,rotorStarts,rotorStops,motorIgnitions,oneshots:voices.size+starts.size,spooling:starts.size,sound:opts.sound!==false};}}
}
export function createShaheenDust(T,scene,ground,{compact=false,enabled=true,random=Math.random}={}){
 const count=compact?DUST_BUDGET.mobile:DUST_BUDGET.desktop,position=new Float32Array(count*3),alpha=new Float32Array(count),size=new Float32Array(count),geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('aAlpha',new T.BufferAttribute(alpha,1).setUsage(T.DynamicDrawUsage));geometry.setAttribute('aSize',new T.BufferAttribute(size,1).setUsage(T.DynamicDrawUsage));
 const uniforms={uPixels:{value:230},uTint:{value:new T.Color().setRGB(.72,.60,.44)}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:true,vertexShader:`attribute float aAlpha; attribute float aSize; uniform float uPixels; varying float vAlpha; void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*uPixels/max(1.0,-mv.z),1.0,78.0);vAlpha=aAlpha;}`,fragmentShader:`uniform vec3 uTint; varying float vAlpha; void main(){vec2 q=gl_PointCoord*2.0-1.0;float r=dot(q,q);float a=max(0.0,1.0-r);float soft=a*a;float grain=.84+.16*fract(sin(dot(gl_PointCoord,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(uTint,vAlpha*soft*grain);}`});
 const object=new T.Points(geometry,mat);object.name='SHAHEEN • poussière décorative';object.frustumCulled=false;object.visible=false;object.renderOrder=3;scene.add(object);
 const particles=Array.from({length:count},()=>({age:1,life:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:0,a:0}));let phase=null,cursor=0,burst=0,emitCredit=0,emitted=0,active=0,events=0;
 function puff(e){const a=random()*Math.PI*2,r=2.0+random()*3.5,x=e.x+Math.cos(a)*r,z=e.z+Math.sin(a)*r,g=ground(x,z);if(!Number.isFinite(g))return;
  const p=particles[cursor];cursor=(cursor+1)%count;const out=1.05+random()*2.0;
  Object.assign(p,{age:0,life:1.0+random()*.85,x,y:g+.08+random()*.10,z,vx:Math.cos(a)*out,vy:.10+random()*.18,vz:Math.sin(a)*out,s:1.35+random()*1.10,a:.27+random()*.18});emitted++;
 }
 function clear(){for(const p of particles){p.age=1;p.life=0;}alpha.fill(0);geometry.attributes.aAlpha.needsUpdate=true;object.visible=false;burst=emitCredit=active=0;}
 function sync(e){clear();phase=e.phase;}
 function step(e,dt,camera,renderer,allow=true){dt=clamp(dt||0,0,.1);if(!enabled||!allow){if(active||burst||phase!==e.phase)sync(e);return;}
  if(phase===null){phase=e.phase;}else if(phase!==e.phase){events++;burst=e.phase==='vol'?1.0:1.35;phase=e.phase;for(let i=0;i<(compact?6:9);i++)puff(e);}
  const alt=Math.max(0,e.y-e.sol),near=e.phase==='vol'&&alt<2.8&&Math.abs(e.vy||0)>.10;
  if(burst>0||near){const rate=(compact?26:42)*Math.max(.18,1-alt/3.3);emitCredit+=dt*rate;const n=Math.min(3,Math.floor(emitCredit));emitCredit-=n;for(let i=0;i<n;i++)puff(e);}else emitCredit=0;
  burst=Math.max(0,burst-dt);active=0;
  for(let i=0;i<count;i++){const p=particles[i];if(p.age>=p.life){alpha[i]=0;continue;}p.age+=dt;if(p.age>=p.life){alpha[i]=0;continue;}const q=p.age/p.life,drag=Math.exp(-dt*.7);p.vx*=drag;p.vz*=drag;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;const g=ground(p.x,p.z);if(Number.isFinite(g))p.y=Math.max(g+.05,p.y);p.vy*=drag;position[i*3]=p.x;position[i*3+1]=p.y;position[i*3+2]=p.z;size[i]=p.s*(.65+q*1.7);alpha[i]=p.a*Math.min(1,q*8)*Math.pow(1-q,1.35);active++;}
  object.visible=active>0;
  if(active){uniforms.uPixels.value=Math.min(950,renderer?.domElement?.height||450)*.5/Math.tan(((camera?.fov||68)*Math.PI/180)*.5);geometry.attributes.position.needsUpdate=true;geometry.attributes.aSize.needsUpdate=true;geometry.attributes.aAlpha.needsUpdate=true;}
 }
 return {object,step,sync,clear,dispose(){clear();scene.remove(object);geometry.dispose();mat.dispose();},stats(){return{capacity:count,active,emitted,events,drawCalls:object.visible?1:0};}};
}
export function createShaheenFeel(T,{scene,craft,ground,renderer,compact=false,settings=readSettings,enabled=true}={}){
 const dust=createShaheenDust(T,scene,ground,{compact,enabled}),sound=createShaheenSound({settings});const world={rotor:new T.Vector3(),motors:Array.from({length:4},()=>new T.Vector3()),rampe:new T.Vector3(),cabine:new T.Vector3(),latG:new T.Vector3(),latD:new T.Vector3(),trappeG:new T.Vector3(),trappeD:new T.Vector3()};let tilt={pitch:0,roll:0},opts=settings(),clock=0,next=0,audioElapsed=.1;
 function before(e,dt){clock+=dt;if(clock>=next){next=clock+.3;opts=settings();}tilt=visualTilt(e,tilt,dt,enabled&&opts.reduceMotion!==true);incliner(craft.visual,tilt);}
 function after(e,view,camera,dt,input={}){dust.step(e,dt,camera,renderer,enabled&&opts.reduceMotion!==true);audioElapsed+=dt;if(audioElapsed<1/15)return;const audioDt=audioElapsed;audioElapsed=0;craft.frame.updateWorldMatrix(true,false);craft.frame.getWorldPosition(world.rotor);world.rotor.y+=1.3;for(let i=0;i<4;i++)craft.rig.rotors[i].getWorldPosition(world.motors[i]);
  // Hinge locations are from the existing Blender model, only needed for audio.
  craft.rig.ramp.getWorldPosition(world.rampe);craft.anchors.seuil.getWorldPosition(world.cabine);if(!e.chasse)for(const k of ['latG','latD','trappeG','trappeD'])craft.leaves[k][0].getWorldPosition(world[k]);sound.update(e,view,camera,world,audioDt,input);}
 return {before,after,ignite(i,view,camera){const rotor=craft.rig.rotors[i];if(!rotor)return false;return sound.ignite(i,rotor.getWorldPosition(new T.Vector3()),camera,view);},prewarm(v){dust.object.visible=!!v&&enabled;},unlock:sound.unlock,pause(){sound.pause();dust.clear();},resume(){sound.resume();audioElapsed=.1;},reset(e){audioElapsed=.1;tilt={pitch:0,roll:0};incliner(craft.visual,tilt);dust.sync(e);sound.sync(e);},dispose(){dust.dispose();sound.dispose();},stats(){return {tilt:{pitch:tilt.pitch,roll:tilt.roll},dust:dust.stats(),audio:sound.stats(),enabled:enabled&&opts.reduceMotion!==true};}};
}
