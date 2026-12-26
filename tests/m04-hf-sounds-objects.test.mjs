import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {SOURCES,FILES,M04_METAL_STEPS,createAcoustics,createM04Footsteps,janusStepFetch,mix} from '../dist/m04-acoustics.js';
import {areaAt,buildCollisions,DOORS} from '../dist/m04bis-layout.js';
import {segmentBox} from '../dist/world-collision.js';
const loc=file=>new URL('../dist/'+file,import.meta.url),read=file=>readFileSync(loc(file)),source=file=>read(file).toString('utf8');
const enabled=['relais-ouest','relais-est'];
const pos=s=>({x:s.x,z:s.z,elevation:0});
const byId=id=>SOURCES.find(s=>s.id===id);
test('9 sources match actual authored JANUS room, outside solid equipment, audible with real collision trace',()=>{
 const coll=buildCollisions({open:DOORS.map(d=>d.id)});
 assert.equal(SOURCES.length,9);assert.equal(new Set(SOURCES.map(s=>s.id)).size,9);
 for(const s of SOURCES){
  assert.equal(areaAt(s.x,s.z),s.room,s.id);
  assert.ok(!coll.some(o=>!o.noCollision&&!o.walkableSurface&&Math.abs(o.x-s.x)<=o.hx&&Math.abs(o.z-s.z)<=o.hz&&s.y>=(o.y??0)&&s.y<=(o.y??0)+o.height),s.id+' in solid collider');
  const heard=mix(pos(s),0,{done:enabled,obstacles:coll,trace:segmentBox}).sources.find(q=>q.id===s.id);
  assert.ok(heard?.level>0.04,s.id+' inaudible at anchor');assert.equal(heard.filter,7500);
  assert.ok(FILES[s.kind]);
 }
});
test('relays energize the correct machines; stabilizers stop the coolant; two loudest voices only',()=>{
 for(const id of ['hangar-vent','server-vent-sud','server-vent-nord','east-relay-vent']){
  const s=byId(id);assert.ok(!mix(pos(s),0,{done:[]}).sources.some(x=>x.id===id));
  assert.ok(mix(pos(s),0,{done:enabled}).sources.some(x=>x.id===id));
 }
 for(const id of ['north-coolant-main','reactor-cooling-west','reactor-cooling-east']){
  const s=byId(id);assert.ok(mix(pos(s),0,{done:enabled}).sources.some(x=>x.id===id));
  assert.ok(!mix(pos(s),0,{done:[...enabled,'stab-1','stab-2','stab-3']}).sources.some(x=>x.id===id));
 }
 for(let x=-90;x<=90;x+=4)for(let z=-96;z<=96;z+=4)assert.ok(mix({x,z,elevation:0},1.2,{done:enabled}).sources.length<=2);
});
test('sound remains occluded by walls and stereo tracks listener yaw',()=>{
 const s=byId('cour-generator'),p={x:s.x-5,z:s.z,elevation:0};
 const plain=mix(p,0,{done:enabled}).sources.find(q=>q.id===s.id);
 const blocked=mix(p,0,{done:enabled,obstacles:[{x:0,z:0,height:2}],trace:()=>.4}).sources.find(q=>q.id===s.id);
 assert.ok(plain.pan>0.7);assert.equal(plain.filter,7500);assert.equal(blocked.filter,850);
 assert.ok(Math.abs(blocked.level-plain.level*.25)<1e-8);
 assert.ok(mix(p,Math.PI,{done:enabled}).sources.find(q=>q.id===s.id).pan<-.7);
});
function mockCtx(){
 const ctx={state:'running',currentTime:0,destination:{},starts:0,stops:0,live:0};
 const param=()=>({value:0,setTargetAtTime(v){this.value=v;}});
 const node=()=>({connect(){},disconnect(){}});
 ctx.createGain=()=>({...node(),gain:param()});ctx.createBiquadFilter=()=>({...node(),frequency:param()});
 ctx.createStereoPanner=()=>({...node(),pan:param()});
 ctx.createBuffer=(channels,length,rate)=>{const a=Array.from({length:channels},()=>new Float32Array(length));return {numberOfChannels:channels,length,sampleRate:rate,duration:length/rate,getChannelData:i=>a[i]};};
 ctx.decodeAudioData=async()=>ctx.createBuffer(1,22050*4,22050);
 ctx.createBufferSource=()=>({...node(),playbackRate:param(),start(){ctx.starts++;ctx.live++;},stop(){ctx.stops++;ctx.live=Math.max(0,ctx.live-1);}});
 return ctx;
}
test('real zone audio loads all four tiny records, respects caps and cleanup',async()=>{
 const ctx=mockCtx(),seen=[];const a=createAcoustics(ctx,{fetchFile:async u=>{seen.push(u.pathname);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)};}});
 await a.ready;assert.equal(a.stats().files,4);
 assert.ok(seen.every(p=>p.includes('/audio/cc0-janus/')));
 for(const s of SOURCES){ctx.currentTime+=.3;a.update(.3,{active:true,player:pos(s),yaw:0,done:enabled});assert.ok(a.stats().voices>=1&&a.stats().voices<=2);assert.ok(ctx.live<=2);}
 a.update(.3,{active:false,player:pos(SOURCES[0]),yaw:0,done:enabled});
 a.dispose();assert.equal(a.stats().voices,0);assert.equal(ctx.live,0);
});
test('metal takes replace only existing variants with graceful fallback, all other paths unchanged',async()=>{
 const called=[],f=janusStepFetch(async u=>{called.push(String(u));return {ok:!String(u).includes('metal-step-1')};});
 await f(new URL('./audio/footsteps/metal-0.wav',loc('surface-steps.js')));
 assert.match(called.at(-1),/cc0-janus\/metal-step-0.wav$/);
 await f(new URL('./audio/footsteps/metal-1.wav',loc('surface-steps.js')));
 assert.match(called.at(-2),/cc0-janus\/metal-step-1.wav$/);assert.match(called.at(-1),/footsteps\/metal-1.wav$/);
 await f(new URL('./audio/footsteps/tarmac-2.wav',loc('surface-steps.js')));assert.match(called.at(-1),/footsteps\/tarmac-2.wav$/);
 const ctx=mockCtx(),bank=createM04Footsteps(ctx,{fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})});
 await bank.load();assert.ok(bank.stats().loaded>20);
 assert.ok(bank.play('metal',{destination:ctx.destination}));assert.ok(bank.play('metal',{destination:ctx.destination}));
 bank.dispose();assert.equal(bank.stats().voices,0);
});
test('CC0 individual Freesound provenance is explicit, all runtime assets match hashes and audio transfer shrinks',()=>{
 const m=JSON.parse(source('audio/cc0-janus/manifest.json'));assert.equal(m.clips.length,7);
 assert.equal(m.clips.filter(c=>c.file.endsWith('.mp3')).length,4);
 for(const c of m.clips){const b=read('audio/cc0-janus/'+c.file);
  assert.equal(c.license,'CC0-1.0');assert.ok(c.hfSource.includes(m.revision));assert.equal(b.length,c.bytes);
  assert.equal(createHash('sha256').update(b).digest('hex'),c.sha256);
  if(c.file.endsWith('.wav')){assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.readUInt16LE(22),1);assert.equal(b.readUInt32LE(24),18000);}
 }
 const loops=m.clips.filter(c=>c.file.endsWith('.mp3')).reduce((n,c)=>n+c.bytes,0);
 const steps=m.clips.filter(c=>c.file.endsWith('.wav')).reduce((n,c)=>n+c.bytes,0);
 assert.ok(loops<61563+114774);assert.ok(steps<10206+15284+10052);
 for(const p of M04_METAL_STEPS)assert.ok(read(p.replace(/^\.\//,'')).length>1000);
});
test('actual N4 entry loads new acoustics and existing shapes, display reuses existing face and texture only',()=>{
 const entry=source('niveau4.js'),art=source('m04bis-art.js'),html=source('niveau4.html');
 assert.match(entry,/createAmbience\(audioCtx,\{chapter:'m04',localVentilation:true,footsteps:createM04Footsteps\(audioCtx\)\}\)/);
 assert.match(entry,/cityBed=createAcoustics\(audioCtx\)/);
 assert.match(entry,/active:running&&enableAudio&&!document.hidden,player:game.player,yaw,done:/);
 assert.match(html,/optique-1-hf-audio-objects-1/);
 assert.match(art,/hf-materials|janusPhotoMaps/);assert.match(art,/b\(monitorFace,x,y\+\.45,z\+\.068,\.648,\.39,\.018\)/);
 assert.match(art,/if\(\(mat.map\|\|mat.normalMap\)&&mat!==monitorFace\)/);
 assert.ok(read('assets/m04bis/diagnostic-ecran.webp').length<10000);
 assert.match(entry,/combatHud/);assert.match(entry,/playerCover/);assert.match(entry,/updateHUD\(/);
});
