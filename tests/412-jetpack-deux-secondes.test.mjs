import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {JETPACK_RULES,jetpackFuel} from '../dist/locomotion.js';
import {createJetpackFX,JETPACK_MOUNT} from '../dist/jetpack-fx.js';
import {createJetpackAudio} from '../dist/jetpack-audio.js';
import {applyNanoLoadout,setRefugeSuitWorn} from '../dist/nano-forge.js';

const sandbox=id=>{const g=new ArenaGame([]);g.reset(id);g.nextWave=999;g.toSpawn=0;g.enemies=[];return g;};
const tick=(g,dt,held=false)=>g.step(dt,{jump:held});

for(const id of ['ghju','lylu'])for(const hz of [30,60,120])
test(`${id} ${hz}Hz: holding the second press hovers for two seconds, no longer`,()=>{
 const g=sandbox(id),dt=1/hz;
 for(let i=0;i<Math.round(.28*hz);i++)tick(g,dt,i===0);
 tick(g,dt,true);assert.equal(g.player.jetpackActive,true);
 let elapsed=0,lastActive=0;
 for(let i=0;i<Math.round(3.5*hz);i++){tick(g,dt,true);elapsed+=dt;if(g.player.jetpackActive)lastActive=elapsed;}
 assert.ok(lastActive>=1.9&&lastActive<=2.1,`thrusters ran ${lastActive.toFixed(2)} s`);
 assert.equal(g.player.grounded,true,'back on the floor once the fuel is gone');
});
test('the fuel gauge reads full on the ground, drains linearly in the air and is spent once released',()=>{
 const g=sandbox('ghju'),dt=1/60;assert.equal(jetpackFuel(g.player),0,'not armed on the ground');
 for(let i=0;i<17;i++)tick(g,dt,i===0);tick(g,dt,true);
 assert.ok(jetpackFuel(g.player)>.95,'full at ignition');
 for(let i=0;i<60;i++)tick(g,dt,true);
 assert.ok(Math.abs(jetpackFuel(g.player)-.5)<.05,'half after a second: '+jetpackFuel(g.player));
 tick(g,dt,false);assert.equal(jetpackFuel(g.player),0,'released: spent, it does not recharge in the air');
});

function pack(){const root=new T.Group(),bone=new T.Bone();root.add(bone);return createJetpackFX(root,bone);}
test('the pack hangs between the shoulder blades and faces away from the torso even if the bone is turned',()=>{
 const root=new T.Group(),bone=new T.Bone();bone.rotation.y=Math.PI;root.add(bone);
 const fx=createJetpackFX(root,bone);fx.setStage(3);root.updateMatrixWorld(true);
 const back=new T.Vector3(0,0,1).applyQuaternion(fx.root.getWorldQuaternion(new T.Quaternion()));
 assert.ok(back.z>.99);
 const at=fx.root.getWorldPosition(new T.Vector3());assert.ok(Math.abs(at.y-JETPACK_MOUNT.y)<1e-6&&at.z>0&&JETPACK_MOUNT.y>1.35&&JETPACK_MOUNT.y<1.55);
 fx.dispose();
});
test('NPS-03 has a distinct pneumatic impulse and two nozzles that steer with their exhaust',()=>{
 const fx=pack();assert.equal(fx.root.visible,false);
 fx.setStage(2);assert.equal(fx.root.visible,true);
 const capsule=fx.root.getObjectByName('NPS-03 / capsule pneumatique');
 const drive=fx.root.getObjectByName('NPS-03 / réacteurs nano');
 const burst=fx.root.getObjectByName('NPS-03 / impulsion pneumatique');
 assert.ok(capsule.visible&&!drive.visible);
 fx.update(1/60,false,1,{pulse:.5});assert.equal(burst.visible,true);
 fx.update(1/60,false,1);assert.equal(burst.visible,false);
 fx.setStage(3);assert.ok(drive.visible&&!capsule.visible);
 const nozzles=drive.children.filter(o=>o.name==='NPS-03 / tuyère orientable');
 assert.equal(nozzles.length,2);
 const smoke=fx.root.getObjectByName('Jetpack / smoke particles'),gauge=fx.root.getObjectByName('NPS-03 / jauges des réserves');
 for(let i=0;i<30;i++)fx.update(1/60,true,1,{lateral:1,forward:2});
 for(const n of nozzles){
  assert.ok(n.rotation.x<-.09&&n.rotation.z<-.06);
  assert.ok(n.children.some(o=>o.visible&&o.children.some(m=>m.name==='Jetpack / flame')));
 }
 assert.equal(smoke.count,56);assert.ok(smoke.instanceColor);
 const color=new T.Color();gauge.getColorAt(0,color);const full=color.getHex();
 for(let i=0;i<150;i++)fx.update(1/60,true,.10);
 gauge.getColorAt(0,color);assert.notEqual(color.getHex(),full);assert.ok(color.r>color.b*2);
 for(let i=0;i<90;i++)fx.update(1/60,false,0);
 assert.equal(smoke.count,0);assert.ok(nozzles.every(n=>Math.abs(n.rotation.x)+Math.abs(n.rotation.z)<.001));
 fx.setStage(1);assert.equal(fx.root.visible,false);
 fx.dispose();
});

test('equipped campaign suits gate impulse and directional hover, including the suit worn in the Refuge',()=>{
 const dt=1/60;
 function flightAt(stage){
  const g=sandbox('lylu');g.configureWeaponAccess({mode:'campaign',level:18}); // pas le 19 : largage, tenue 3 au moins
  Object.assign(g.nano.profile,{discovered:['tenue-2','tenue-3','tenue-4','tenue-5','tenue-6'],suitStage:6,equippedSuit:stage});
  g.nano.profile.revision++;applyNanoLoadout(g);
  for(let i=0;i<18;i++)tick(g,dt,i===0);
  g.step(dt,{jump:true,jumpPressed:true});return g;
 }
 const base=flightAt(1);assert.equal(base.player.airJumps,0);assert.equal(base.player.nps03Pulse,0);
 const ceramic=flightAt(2);assert.equal(ceramic.player.airJumps,1);assert.ok(ceramic.player.nps03Pulse>0);assert.equal(ceramic.player.jetpackActive,false);
 const titanium=flightAt(3),x=titanium.player.x;
 for(let i=0;i<54;i++)titanium.step(dt,{jump:true,x:1});
 assert.ok(titanium.player.jetpackActive&&titanium.player.elevation>1&&titanium.player.x>x+.65);
 assert.equal(titanium.player.nps03Pulse,0);
 titanium.inHideout=true;setRefugeSuitWorn(titanium,false);
 assert.equal(titanium.player.jetpackEnabled,false);assert.equal(titanium.player.jetpackActive,false);
 const carbon=flightAt(6);
 for(let i=0;i<150;i++)tick(carbon,dt,true);
 assert.ok(carbon.player.jetpackActive,'Ultimate Carbon still has fuel at 2.5 seconds');
 for(let i=0;i<34;i++)tick(carbon,dt,true);
 assert.equal(carbon.player.jetpackActive,false);
});
test('no default rifle hangs on the back any more: the back carries only selected equipment',async()=>{
 const gear=await import('../dist/hero-gear.js');
 assert.equal(gear.RIFLE_MOUNT,undefined,'the outfit no longer carries its own rifle (5 December 2026)');
 assert.ok(JETPACK_MOUNT.y>=1.35,'on the upper back');
});

// A tiny Web Audio stand-in: records what the sputter does to the gain.
function fakeAudio(){
 const param=()=>({v:0,history:[],setValueAtTime(v){this.v=v;},setTargetAtTime(v,t){this.v=v;this.history.push([t,v]);},cancelScheduledValues(){},value:0});
 const node=()=>{const n={connect(x){return x;},start(){},stop(){n.stopped=true;},frequency:param(),gain:param(),Q:{value:0},buffer:null,loop:false,type:''};return n;};
 const ctx={state:'running',currentTime:0,sampleRate:8000,destination:{},createBufferSource:()=>node(),createBiquadFilter:()=>node(),createGain:()=>node(),createOscillator:()=>node(),
  createBuffer:(c,n)=>({sampleRate:8000,getChannelData:()=>new Float32Array(n)}),decodeAudioData:async()=>null};
 return ctx;
}
test('the exhaust sound sputters in the last fifth of the fuel, and stops cleanly',()=>{
 globalThis.fetch=async()=>({ok:false});
 const ctx=fakeAudio(),audio=createJetpackAudio(()=>ctx);
 const gains=[];let last=null;const orig=ctx.createGain;ctx.createGain=()=>{const n=orig();last=last||n;return n;};
 ctx.currentTime=0;audio.update(true,1);
 const levels=(fuel)=>{const out=[];for(let i=0;i<60;i++){ctx.currentTime=1+i/120;audio.update(true,fuel);out.push(last.gain.v);}return out;};
 const steady=levels(.9),sputter=levels(.05);
 const spread=a=>Math.max(...a)-Math.min(...a);
 assert.ok(spread(sputter)>spread(steady)*3,'the level stutters near the end: '+spread(sputter)+' vs '+spread(steady));
 audio.update(false);assert.ok(last.gain.history.at(-1)[1]===0,'faded out when the thrusters stop');
});
