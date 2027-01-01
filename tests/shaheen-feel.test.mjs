import {readFileSync} from 'node:fs';
import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {visualTilt,createShaheenDust,DUST_BUDGET,createShaheenSound,rotorMix,FEEL_FILES} from '../dist/shaheen-feel.js';
const keys=['rampe','cabine','latG','latD','trappeG','trappeD'];
const state=()=>({phase:'sol',mode:'pied',x:0,y:0,z:0,sol:0,yaw:0,vx:0,vz:0,vy:0,cibles:Object.fromEntries(keys.map(k=>[k,0])),ouvrants:Object.fromEntries(keys.map(k=>[k,0]))});
test('SHAHEEN: balancement borné, signé, mouvement seulement visuel; neutre au sol et si réduction de mouvement',()=>{let e=Object.freeze({...state(),phase:'vol',mode:'pilote',vx:7,vz:-6});const before=JSON.stringify(e);let pose={pitch:0,roll:0};for(let i=0;i<60;i++)pose=visualTilt(e,pose,1/60,true);assert(pose.pitch<-.03&&pose.roll<-.03);assert(Math.abs(pose.pitch)<.086&&Math.abs(pose.roll)<.097);assert.equal(JSON.stringify(e),before);assert.deepEqual(visualTilt(e,pose,.08,false),{pitch:0,roll:0});assert.deepEqual(visualTilt({...e,phase:'sol'},pose,.08,true),{pitch:0,roll:0});const back=visualTilt({...e,vz:6,vx:-7},{pitch:0,roll:0},.09,true);assert(back.pitch>0&&back.roll>0);});
test('SHAHEEN: un seul groupe de poussière borné, départ et pose indépendants de la logique de vol',()=>{const scene=new T.Scene(),d=createShaheenDust(T,scene,()=>0,{compact:true,random:()=>.42}),e=state(),cam={fov:68},render={domElement:{height:393}};d.sync(e);assert.equal(d.stats().drawCalls,0);e.phase='vol';e.y=.2;e.vy=2;for(let i=0;i<25;i++)d.step(e,1/60,cam,render);assert(d.stats().active>0);assert(d.stats().active<=DUST_BUDGET.mobile);assert.equal(d.stats().drawCalls,1);assert.equal(scene.children.length,1);const before=d.stats().emitted;e.y=12;e.vy=0;for(let i=0;i<180;i++)d.step(e,1/60,cam,render);assert.equal(d.stats().drawCalls,0);assert(d.stats().emitted>=before);e.y=.2;e.vy=-2;for(let i=0;i<20;i++)d.step(e,1/60,cam,render);assert(d.stats().active>0);e.phase='sol';e.y=0;e.vy=0;d.step(e,.1,cam,render);assert.equal(d.stats().events,2);assert(d.stats().active>0);d.step(e,.1,cam,render,false);assert.equal(d.stats().active,0);d.dispose();assert.equal(scene.children.length,0);});
function audioMock(){const c={state:'running',currentTime:0,sampleRate:24000,destination:{},starts:[],decodes:0};const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v}});const node=props=>({connect(o){this.out=o;return o},disconnect(){},...props});c.createGain=()=>node({gain:param()});c.createDynamicsCompressor=()=>node({threshold:param(),ratio:param()});c.createBiquadFilter=()=>node({frequency:param(),Q:param()});c.createStereoPanner=()=>node({pan:param()});c.createBuffer=(channels,length,rate)=>{const a=Array.from({length:channels},()=>new Float32Array(length));return{length,duration:length/rate,sampleRate:rate,numberOfChannels:channels,getChannelData:i=>a[i]}};c.decodeAudioData=async()=>{c.decodes++;return c.createBuffer(1,120000,24000)};c.resume=async()=>{};c.close=async()=>{};c.createBufferSource=()=>node({playbackRate:param(),start(){c.starts.push(this)},stop(){this.onended?.()}});return c;}
test('SHAHEEN: sons existants, ouverture/fermeture sur front d’état, boucle moteur bornée et mode muet',async()=>{let options={sound:true};const ctx=audioMock(),paths=[];const sound=createShaheenSound({settings:()=>options,fetchFile:async u=>{paths.push(u.pathname);return{ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}},makeContext:()=>ctx});sound.unlock();await sound.prepare();assert.equal(sound.stats().buffers,8);assert(paths.every(p=>!p.includes('music')));const e=state(),camera={position:{x:0,y:2,z:5},quaternion:{x:0,y:0,z:0,w:1}},positions={rotor:{x:0,y:1,z:0},rampe:{x:0,y:1,z:5}};sound.sync(e);e.cibles.rampe=1;sound.update(e,'third',camera,positions,.1);assert.equal(sound.stats().doorEvents,1);const n=ctx.starts.length;sound.update(e,'third',camera,positions,.1);assert.equal(ctx.starts.length,n);e.ouvrants.rampe=1;sound.update(e,'third',camera,positions,.1);assert.equal(sound.stats().doorLocks,1);e.cibles.rampe=0;sound.update(e,'third',camera,positions,.1);assert.equal(sound.stats().doorEvents,2);e.ouvrants.rampe=0;sound.update(e,'third',camera,positions,.1);e.phase='vol';e.mode='pilote';e.vx=2;e.vy=1;sound.update(e,'third',camera,positions,.1);assert(sound.stats().rotor);const initial=sound.stats().rate;e.vx=8;sound.update(e,'third',camera,positions,.1);assert(sound.stats().rate>initial);assert(sound.stats().oneshots<=4);e.phase='sol';sound.update(e,'third',camera,positions,.1);assert(!sound.stats().rotor);assert.equal(sound.stats().rotorStops,4);e.phase='vol';sound.update(e,'third',camera,positions,.1);sound.pause();assert(!sound.stats().rotor);assert.equal(sound.stats().oneshots,0);sound.resume();options={sound:false};for(let i=0;i<4;i++)sound.update(e,'third',camera,positions,.1);assert(!sound.stats().rotor);assert.equal(sound.stats().sound,false);sound.dispose();});
test('SHAHEEN: cockpit optique atténué, intensité de mouvement bornée',()=>{const e={...state(),phase:'vol',mode:'pilote',vx:8,vz:8,vy:3};const exterior=rotorMix(e,'third',4),interior=rotorMix(e,'fps',4);assert(exterior.gain>interior.gain&&interior.cutoff<exterior.cutoff&&exterior.rate<1.2);assert.equal(rotorMix({...e,phase:'sol'},'third').gain,0);assert(FEEL_FILES.rotor.endsWith('shaheen-idle-v3.mp3'));});

test('SHAHEEN: au large il file à plus de 200 km/h et conserve un balancement visuel adouci ; près du sol il reste lent et presque à plat',async()=>{
 const {creerShaheenArcade}=await import('../dist/shaheen-arcade.js');
 const vol=(y,vaste=true)=>{const t={solTerrain:()=>0,solRoulant:()=>0,bloque:()=>false,surface:()=>0,vaste:()=>vaste},c=creerShaheenArcade(t),e=c.e;Object.assign(e,{mode:'pilote',phase:'vol',y});let p={pitch:0,roll:0};
  const run=(s,i)=>{const r={pm:0,pM:0,rm:0,rM:0};for(let k=0;k<s*60;k++){c.avancer(1/60,{x:0,z:0,turn:0,climb:0,...i});p=visualTilt(e,p,1/60);r.pm=Math.min(r.pm,p.pitch);r.pM=Math.max(r.pM,p.pitch);r.rm=Math.min(r.rm,p.roll);r.rM=Math.max(r.rM,p.roll);}return {...r,v:Math.hypot(e.vx,e.vz)*3.6,fin:p};};return run;};
 const run=vol(80);run(2,{});const elan=run(6,{z:1});assert.ok(elan.v>200&&elan.v<235,'vitesse '+elan.v);assert.ok(elan.pm<-.10&&elan.pm>-.22&&elan.fin.pitch<-.035&&elan.fin.pitch>-.105,'nez bas puis croisière');
 const g=run(3,{z:1,turn:1});assert.ok(g.rM>.20&&g.rM<=.288,'gauche '+g.rM);const d=run(3,{z:1,turn:-1});assert.ok(d.rm<-.20&&d.rm>=-.288,'droite '+d.rm);
 run(2,{z:1});const frein=run(6,{});assert.ok(frein.pM>.07&&frein.pM<.162,'cabré '+frein.pM);assert.ok(Math.abs(frein.fin.pitch)<.02&&Math.abs(frein.fin.roll)<.02,'à plat à l’arrêt');
 for(const [y,vaste]of [[1.5,true],[3,false]]){const r=vol(y,vaste),a=r(3,{z:1,turn:1});assert.ok(a.v<32&&Math.max(-a.pm,a.pM,-a.rm,a.rM)<.12,'discret près du sol');}
});

test('SHAHEEN: une aile au-dessus d’un talus d’un mètre n’empêche pas de se poser ; un rocher sous le ventre, si, et le jeu le dit',async()=>{
 const {creerShaheenArcade}=await import('../dist/shaheen-arcade.js');
 const poser=surface=>{const t={solTerrain:()=>0,solRoulant:()=>0,bloque:()=>false,surface,vaste:()=>true},c=creerShaheenArcade(t);Object.assign(c.e,{x:0,z:0,yaw:0,mode:'pilote',phase:'vol',y:4,message:''});for(let i=0;i<360;i++)c.avancer(1/60,{x:0,z:0,turn:0,climb:-1});return c.e;};
 let e=poser(x=>x>3?1:0);assert.equal(e.phase,'sol');assert.ok(e.y<.1);e=poser((x,z)=>Math.hypot(x,z)<1?1.4:0);assert.equal(e.phase,'vol');assert.match(e.message,/Obstacle/);
});

test('allumage individuel : quatre événements, quatre sons spatialisés, aucune répétition et silence au mute',async()=>{
 let options={sound:true};const ctx=audioMock(),paths=[];
 const sound=createShaheenSound({settings:()=>options,fetchFile:async u=>{paths.push(u.pathname);return{ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}},makeContext:()=>ctx});sound.unlock();await sound.prepare();
 assert.ok(paths.some(p=>p.endsWith('shaheen-spool-v2.mp3')));
 const camera={position:{x:0,y:2,z:5},quaternion:{x:0,y:0,z:0,w:1}},e=state();sound.sync(e);
 const locations=[{x:-3,y:2,z:-3},{x:3,y:2,z:-3},{x:-3,y:2,z:4},{x:3,y:2,z:4}];
 for(let i=0;i<4;i++)assert.equal(sound.ignite(i,locations[i],camera,'third'),true);
 assert.equal(ctx.starts.length,4);assert.equal(sound.stats().motorIgnitions,4);
 assert.equal(new Set(ctx.starts.map(n=>n.playbackRate.value)).size,4);
 // The source is connected to gain -> filter -> stereo panner: left/right actually differ.
 const pan=ctx.starts.map(n=>n.out.out.out.pan.value);assert.ok(pan[0]<0&&pan[1]>0&&pan[2]<0&&pan[3]>0);
 for(let i=0;i<10;i++)sound.update(e,'third',camera,{},.1);assert.equal(ctx.starts.length,4);
 sound.pause();assert.equal(sound.ignite(0,locations[0],camera,'third'),false);sound.resume();options={sound:false};assert.equal(sound.ignite(0,locations[0],camera,'third'),false);assert.equal(sound.stats().motorIgnitions,4);
 assert.equal(sound.ignite(4,locations[0],camera,'third'),false);sound.dispose();
});

test('démarrage v2 complet : quatre moteurs indépendants, interruption ciblée, relais vers le ralenti',async()=>{
 const ctx=audioMock(),nodes=[],baseSource=ctx.createBufferSource;
 ctx.createBufferSource=()=>{const s=baseSource();s.stops=[];s.stop=(t)=>{s.stops.push(t??ctx.currentTime);if(t===undefined)s.onended?.();};nodes.push(s);return s;};
 ctx.decodeAudioData=async()=>ctx.createBuffer(1,153600,24000); // exactly 6.4 seconds
 const sound=createShaheenSound({makeContext:()=>ctx,fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}),settings:()=>({sound:true})});
 const e=state(),camera={position:{x:0,y:1,z:0}},positions={rotor:{x:0,y:1,z:0}};
 e.moteurs=[true,true,true,true];sound.unlock();await sound.prepare();sound.sync(e);
 for(let i=0;i<4;i++)sound.ignite(i,positions.rotor,camera,'third');
 const motors=nodes.slice();assert.equal(sound.stats().spooling,4);for(const n of motors)assert.ok(n.stops[0]>6&&n.stops[0]<6.8);
 sound.update(e,'third',camera,positions,.1);const floor=sound.stats().volume;ctx.currentTime=2.8;sound.update(e,'third',camera,positions,.1);assert.ok(sound.stats().volume>floor);
 e.moteurs[1]=false;sound.update(e,'third',camera,positions,.1);assert.equal(sound.stats().spooling,3);assert.ok(motors[1].stops.length>1);assert.equal(motors[0].stops.length,1);
 for(const n of motors)n.onended?.();assert.equal(sound.stats().spooling,0);assert.equal(sound.stats().rotor,true);assert.equal(sound.stats().rotorStarts,4);assert.equal(sound.stats().loops,3);
 sound.pause();assert.equal(sound.stats().oneshots,0);assert.equal(sound.stats().rotor,false);sound.dispose();
});

test('la banque de portes peut rester en chargement sans bloquer le son du moteur',async()=>{
 let release;const slow=new Promise(r=>release=r),ctx=audioMock(),sound=createShaheenSound({makeContext:()=>ctx,settings:()=>({sound:true}),fetchFile:async url=>{if(url.pathname.includes('heavy-open'))await slow;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(8)};}});
 const e=state(),camera={position:{x:0,y:1,z:0}};e.moteurs=[true,false,false,false];sound.unlock();sound.ignite(0,e,camera,'third');await new Promise(r=>setTimeout(r,0));sound.update(e,'third',camera,{},.1);assert.ok(ctx.starts.some(s=>!s.loop));release();await sound.prepare();sound.dispose();
});

test('quatre boucles localisées : puissance, retour au ralenti, coupe, reprise et muet',async()=>{
 let options={sound:true};const ctx=audioMock(),sound=createShaheenSound({makeContext:()=>ctx,fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}),settings:()=>options});
 const e=state(),c={position:{x:0,y:2,z:0}},p={motors:[{x:-3,y:2,z:-3},{x:3,y:2,z:-3},{x:-3,y:2,z:3},{x:3,y:2,z:3}]};
 const advance=(input={},n=12)=>{for(let i=0;i<n;i++){ctx.currentTime+=.1;sound.update(e,'third',c,p,.1,input);}return sound.stats();};
 e.moteurs=[true,true,true,true];sound.unlock();await sound.prepare();sound.sync(e);
 const idle=advance();assert.equal(idle.loops,4);assert.equal(idle.rotorStarts,4);assert(idle.volume>0.20);
 const sources=ctx.starts.filter(s=>s.loop);assert.equal(sources.length,4);assert.equal(new Set(sources.map(v=>v.buffer)).size,1);assert(sources[0].out.out.out.pan.value<0&&sources[1].out.out.out.pan.value>0);
 e.mode='pilote';e.phase='vol';let hover=advance();assert(hover.power>.2);
 const push=advance({z:1,climb:1});assert(push.rate>hover.rate+.2);assert(push.volume>hover.volume*1.35);assert.equal(push.rotorStarts,4);
 hover=advance({},25);assert(hover.rate<push.rate-.15);assert.equal(hover.rotorStarts,4);
 e.phase='sol';const ground=advance({},25);assert(ground.power<.01);assert(ground.volume<hover.volume);
 e.moteurs[2]=false;const three=advance();assert.equal(three.loops,3);assert(three.volume<ground.volume);assert.equal(three.rotorStarts,4);
 sound.pause();assert.equal(sound.stats().loops,0);sound.resume();assert.equal(advance().loops,3);assert.equal(sound.stats().motorIgnitions,0);
 options={sound:false};assert.equal(advance().loops,0);options={sound:true};assert.equal(advance().loops,3);assert.equal(sound.stats().motorIgnitions,0);
 e.moteurs.fill(false);assert.equal(advance().loops,0);assert.equal(sound.stats().volume,0);sound.dispose();
});
test('les deux modes Shaheen transmettent les commandes de vol au moteur audio',()=>{
 const source=readFileSync(new URL('../dist/shaheen-essai-play.js',import.meta.url),'utf8');
 assert.equal([...source.matchAll(/feel\?\.after\([^;]*,dt,inp\);/g)].length,2);
});
