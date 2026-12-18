import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SALON_TRACKS,SALON_PAIR,salonSpeakerMix,createSalonStereo} from '../dist/planque-salon-stereo.js';
test('la paire suit les deux enceintes déjà dans la scène et la caméra',()=>{
 assert.deepEqual(SALON_PAIR.map(p=>[p.channel,p.x,p.z]),[[0,-4.295,-1.95],[1,4.295,-2.02]]);
 const p={x:0,z:-1.98,elevation:0};
 assert.ok(salonSpeakerMix(0,p,0).pan<-.8);assert.ok(salonSpeakerMix(1,p,0).pan>.8);
 assert.ok(salonSpeakerMix(0,p,Math.PI).pan>.8);assert.ok(salonSpeakerMix(1,p,Math.PI).pan<-.8);
 assert.ok(salonSpeakerMix(1,{...p,x:2},0).gain>salonSpeakerMix(0,{...p,x:2},0).gain);
});
test('les canaux ne sont ni combinés ni dédoublés, hors du salon le lecteur s’arrête',async()=>{
 const edges=[],parameters=()=>({value:0,setTargetAtTime(v){this.value=v;}});
 const node=(name)=>({name,connect(o,...args){edges.push([this.name,o.name,...args]);},disconnect(){},gain:parameters(),pan:parameters()});
 let id=0;
 const ctx={state:'running',currentTime:0,destination:node('out'),createMediaElementSource:()=>node('media'),createChannelSplitter:()=>node('split'),createGain:()=>node('gain'+id++),createStereoPanner:()=>node('pan'+id++)};
 const audio={paused:true,currentTime:0,play(){this.paused=false;return Promise.resolve();},pause(){this.paused=true;},removeAttribute(){},addEventListener(){},load(){}};
 const p={x:0,z:-2,elevation:0},speaker=createSalonStereo(ctx,{makeAudio:()=>audio});
 assert.deepEqual(edges.filter(e=>e[0]==='split').map(e=>e[2]),[0,1]);
 assert.ok(speaker.select(0));assert.equal(speaker.tick(p,0,true),true);
 await Promise.resolve();assert.equal(audio.paused,false);
 assert.equal(speaker.tick(p,0,false),false);assert.equal(audio.paused,true);
 assert.equal(speaker.tick(p,0,true),true);await Promise.resolve();assert.equal(audio.paused,false);
 speaker.stop();assert.equal(audio.paused,true);speaker.dispose();
 assert.ok(SALON_TRACKS.length>=5);
});
test('le bouton apparaît près d’une enceinte regardée, jamais à distance ou de dos',async()=>{
 const {salonSpeakerTarget}=await import('../dist/planque-salon-stereo.js');
 assert.equal(salonSpeakerTarget({x:2.55,z:-2.02,elevation:0},-Math.PI/2)?.channel,1);
 assert.equal(salonSpeakerTarget({x:-2.55,z:-1.95,elevation:0},Math.PI/2)?.channel,0);
 assert.equal(salonSpeakerTarget({x:2.55,z:-2.02,elevation:0},Math.PI/2),null);
 assert.equal(salonSpeakerTarget({x:0,z:-2,elevation:0},0),null);
 assert.equal(salonSpeakerTarget({x:2.55,z:-2.02,elevation:-4.6},-Math.PI/2),null);
});
test('chaque cycle joue toutes les pistes une seule fois sans rebond',async()=>{
 const {createShuffleBag}=await import('../dist/planque-salon-stereo.js');
 const pile=createShuffleBag(SALON_TRACKS.length,()=>0.44);
 let last=-1;
 for(let pass=0;pass<6;pass++){
  const played=new Set();
  for(let i=0;i<SALON_TRACKS.length;i++){
   const k=pile.next(last);assert.notEqual(k,last);assert.ok(!played.has(k));played.add(k);last=k;
  }
  assert.equal(played.size,SALON_TRACKS.length);
 }
});
