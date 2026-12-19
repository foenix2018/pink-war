import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SALON_TRACKS,SALON_PAIR,inSalonApartment,salonSpeakerMix,createSalonStereo} from '../dist/planque-salon-stereo.js';
test('la paire suit les deux enceintes déjà dans la scène et la caméra',()=>{
 assert.deepEqual(SALON_PAIR.map(p=>[p.channel,p.x,p.z]),[[0,-4.295,-1.95],[1,4.295,-2.02]]);
 const p={x:0,z:-1.98,elevation:0};
 assert.ok(salonSpeakerMix(0,p,0).pan<-.8);assert.ok(salonSpeakerMix(1,p,0).pan>.8);
 assert.ok(salonSpeakerMix(0,p,Math.PI).pan>.8);assert.ok(salonSpeakerMix(1,p,Math.PI).pan<-.8);
 assert.ok(salonSpeakerMix(1,{...p,x:2},0).gain>salonSpeakerMix(0,{...p,x:2},0).gain);
});
test('les canaux ne sont ni combinés ni dédoublés, la piste continue jusqu’à la sortie de l’appartement',async()=>{
 const edges=[],parameters=()=>({value:0,setTargetAtTime(v){this.value=v;}});
 const node=(name)=>({name,connect(o,...args){edges.push([this.name,o.name,...args]);},disconnect(){},gain:parameters(),pan:parameters(),Q:parameters(),frequency:parameters()});
 let id=0;
 const ctx={state:'running',currentTime:0,destination:node('out'),createMediaElementSource:()=>node('media'),createChannelSplitter:()=>node('split'),createGain:()=>node('gain'+id++),createStereoPanner:()=>node('pan'+id++),createBiquadFilter:()=>node('filter')};
 const audio={paused:true,currentTime:0,play(){this.paused=false;return Promise.resolve();},pause(){this.paused=true;},removeAttribute(){},addEventListener(){},load(){}};
 const p={x:0,z:-2,elevation:0},speaker=createSalonStereo(ctx,{makeAudio:()=>audio});
 assert.deepEqual(edges.filter(e=>e[0]==='split').map(e=>e[2]),[0,1]);
 assert.ok(speaker.select(0));assert.equal(speaker.tick(p,0,true),true);
 await Promise.resolve();assert.equal(audio.paused,false);
 const room={x:-9,z:-8,elevation:0};audio.currentTime=47;
 assert.equal(speaker.tick(room,0,inSalonApartment(room)),true);assert.equal(audio.paused,false);assert.equal(audio.currentTime,47);
 assert.equal(speaker.tick({...room,z:15},0,inSalonApartment({...room,z:15})),false);assert.equal(audio.paused,true);
 assert.equal(speaker.tick(p,0,true),true);await Promise.resolve();assert.equal(audio.paused,false);assert.equal(audio.currentTime,47);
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

test('tout le plan de l’appartement est couvert ; rue, ailes et étages exclus',()=>{
 for(const [x,z] of [[-9.5,-8.5],[-9,-1],[-9,9],[9,-8],[9,-1],[9,9],[0,-9],[0,9],[-3.45,3.8],[3.75,-.4]]){
  assert.ok(inSalonApartment({x,z,elevation:0}),[x,z]); 
  assert.ok(salonSpeakerMix(0,{x,z,elevation:0},0).gain>.06);
  assert.ok(salonSpeakerMix(1,{x,z,elevation:0},0).gain>.06);
 }
 assert.equal(inSalonApartment({x:1,z:0,elevation:1.55}),true);
 for(const p of [{x:0,z:0,elevation:4},{x:0,z:13,elevation:0},{x:17,z:0,elevation:0},{x:0,z:2,elevation:-4.6},{x:0,z:2,elevation:-9.2}])assert.equal(inSalonApartment(p),false);
});
test('le volume baisse progressivement dans les couloirs sans coupure',()=>{
 const power=(z)=>Math.hypot(...SALON_PAIR.map((_,i)=>salonSpeakerMix(i,{x:0,z,elevation:0},0).gain));
 const v=[-2.0,0,3,7,10].map(power);
 assert.ok(v.every((x,i)=>i===0||x<v[i-1]));
 assert.ok(v[4]>.13&&v[4]<v[0]*.45,v);
});
test('la bande de circulation le long des canapés donne accès aux deux HomePod',async()=>{
 const {salonSpeakerTarget,salonSpeakerLineBlocked}=await import('../dist/planque-salon-stereo.js');
 const {segmentBox}=await import('../dist/world-collision.js');
 for(const q of SALON_PAIR){
  const pos={x:q.x*.77,z:q.z,elevation:0},yaw=-Math.sign(q.x)*Math.PI/2;
  assert.equal(salonSpeakerTarget(pos,yaw)?.channel,q.channel);
  assert.equal(salonSpeakerTarget(pos,0,q.channel)?.channel,q.channel);
  assert.equal(salonSpeakerTarget({...pos,x:q.x*1.17},yaw,q.channel),null);
  const wall={x:(pos.x+q.x)/2,z:q.z,hx:.12,hz:.55,y:0,height:2.4};
  assert.equal(salonSpeakerTarget(pos,yaw,null,q=>salonSpeakerLineBlocked(pos,q,[wall],segmentBox)),null);
 }
});
