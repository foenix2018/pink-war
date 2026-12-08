import test from 'node:test';
import assert from 'node:assert/strict';
import {LASER_PUNCH,createPunchSamples,laserPunchBuffer,clearLaserPunch,laserPeakCurve,playerPunch,enemyPunch} from '../dist/laser-punch.js';
import {playLaserShot,playEnemyEvent,stopEnemyShots,setLaserAudioEnabled,disposeLaserAudio} from '../dist/laser-sound.js';
import {audioMock} from './audio-mock.mjs';

const rms=x=>Math.sqrt(x.reduce((val,s)=>val+s*s,0)/x.length);
test('fictional discharges have strong, different attacks and taper to silence with no clipping',()=>{
 const fingerprints=[];
 for(const id of Object.keys(LASER_PUNCH)){
  const s=createPunchSamples(id,48000);
  assert.equal(s[0],0);assert.equal(s.at(-1),0);
  assert.ok(s.every(a=>Number.isFinite(a)&&Math.abs(a)<1),id);
  assert.ok(rms(s.slice(0,2400))>.085,id);
  assert.ok(rms(s.slice(-250))<.035,id);
  fingerprints.push(s.slice(0,150).join());
 }
 assert.equal(new Set(fingerprints).size,fingerprints.length);
 assert.ok(createPunchSamples('burst',48000).length<createPunchSamples('rail',48000).length);
 assert.ok(createPunchSamples('rail',48000).length<createPunchSamples('plasma',48000).length);
 assert.equal(playerPunch('bloom'),'burst');assert.equal(playerPunch('thorn'),'rail');
 assert.equal(playerPunch('groza40-launch'),'heavy');assert.equal(playerPunch('iem'),'ion');
 assert.equal(enemyPunch('scout','rec04','rec04-ion'),'ion');assert.equal(enemyPunch('heavy','se04','nova'),'plasma');
 assert.ok(Math.max(...Object.keys(LASER_PUNCH).map(key=>createPunchSamples(key,48000).byteLength))<50000);
});
test('repeated shots share existing buffers within their context; flush only frees that mix',()=>{
 const a=audioMock().ctx,b=audioMock().ctx;
 const first=laserPunchBuffer(a,'burst'),second=laserPunchBuffer(b,'burst');
 assert.equal(laserPunchBuffer(a,'burst'),first);assert.notEqual(first,second);
 assert.notEqual(first,laserPunchBuffer(a,'rail'));
 clearLaserPunch(a);assert.notEqual(laserPunchBuffer(a,'burst'),first);
 assert.equal(laserPunchBuffer(b,'burst'),second);
});
test('the single stereo peak guard leaves normal dynamics unchanged and rounds overlapping peaks',()=>{
 const curve=laserPeakCurve();
 for(let i=0;i<curve.length;i++){
  const x=i/1024-1;
  if(Math.abs(x)<.72)assert.equal(curve[i],x);
  assert.ok(Math.abs(curve[i])<.94);
  if(i)assert.ok(curve[i]>=curve[i-1]);
  assert.ok(Math.abs(curve[i]+curve.at(-1-i))<1e-6);
 }
 const f=audioMock();let node;
 f.ctx.createWaveShaper=()=>node={curve:null,next:null,connect(next){this.next=next;},disconnect(){this.next=null;}};
 assert.ok(playLaserShot(f.ctx,'bloom'));
 assert.ok(playLaserShot(f.ctx,'thorn'));
 assert.deepEqual(node?.curve,curve);
 assert.equal(node.next,f.ctx.destination);
 disposeLaserAudio(f.ctx);assert.equal(node.next,null);
});
test('new enemy body layers stay behind the spatial filter and stop on mute without waking on a warning',()=>{
 const {ctx,nodes}=audioMock(),game={player:{x:0,z:0,elevation:0},blocked:()=>true};
 const e={type:'enemy-shot',form:'listener',weapon:'enemy',x:3,y:1.55,z:0,id:9,discharge:'rail'};
 assert.ok(playEnemyEvent(ctx,e,{game}));
 const body=nodes.find(x=>x.kind==='buffer');
 assert.equal(body.buffer,laserPunchBuffer(ctx,'rail'));
 const [gain]=body.connections,[pan]=gain.connections,[wallFilter]=pan.connections;
 assert.equal(wallFilter.frequency.value,780);
 stopEnemyShots(ctx);assert.equal(body.disconnected,true);
 const v=nodes.length;
 assert.equal(playEnemyEvent(ctx,{...e,type:'turret-lock'},{game}),true);
 assert.equal(nodes.slice(v).some(n=>n.kind==='buffer'&&n.buffer===laserPunchBuffer(ctx,'rail')),false);
 setLaserAudioEnabled(ctx,false);assert.equal(playEnemyEvent(ctx,e,{game}),false);
});
