import test from 'node:test';
import assert from 'node:assert/strict';
import {APARTMENT_V3_DOORS,APARTMENT_V3_SUITE_DOORS} from '../dist/aegis-apartment-v3.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {createBedroomDoorAudio} from '../dist/aegis-bedroom-door-audio.js';
import {createRefugeAcoustics} from '../dist/aegis-refuge-acoustics.js';

const bedrooms=[...APARTMENT_V3_DOORS.filter(d=>d.bedroom),...APARTMENT_V3_SUITE_DOORS];
function frames(state,p,seconds,moving=false){for(let i=0;i<seconds*60;i++)state.update(1/60,p,{moving});}
const far={x:22,z:20,elevation:0};
test('8 bedroom doors, only 6 new pockets; approach, occupied hold, close and reverse without rising',()=>{
 assert.equal(bedrooms.length,8);
 assert.equal(bedrooms.filter(d=>d.retract==='pocket').length,6);
 assert.ok(APARTMENT_V3_DOORS.filter(d=>!d.id.startsWith('suite-')).every(d=>!d.retract&&!d.bedroom));
 for(const target of bedrooms){
  const sys=createHideoutDoorState({doors:[target]});const door=sys.states[0];
  const approach={x:door.x+1.57,z:door.z,elevation:0},at={...approach,x:door.x};
  frames(sys,approach,.18,true);
  assert.ok(door.open>.4&&door.open<.55);
  for(const leaf of door.leaves){assert.equal(leaf.y,door.y);assert.equal(leaf.height,2.6);assert.ok(Math.abs(leaf.z-door.z)>.25*door.width);}
  frames(sys,at,2.72,true);
  assert.equal(door.open,1);
  if(door.retract==='pocket')assert.ok(door.leaves.every(b=>b.noCollision&&b.hz===0));
  frames(sys,far,1.48);
  assert.ok(door.open>0&&door.open<1);
  const mid=door.open;
  frames(sys,approach,.13,true);assert.ok(door.open>mid);
  frames(sys,far,3.8);assert.equal(door.open,0);assert.ok(door.leaves.every(b=>!b.noCollision));
  frames(sys,{...approach,elevation:-4.6},1.5,true);assert.equal(door.open,0);
 }
});
function mockAudio(state='running'){
 const nodes=[];
 const audioParam=()=>({value:0,setTargetAtTime(v){this.value=v;}});
 const node=(type,extra={})=>{const n={type,connect(o){this.out=o;},disconnect(){this.out=null;},...extra};nodes.push(n);return n;};
 const ctx={state,currentTime:0,destination:{kind:'destination'},
  gainNodes:()=>nodes.filter(n=>n.type==='gain'),
  createGain:()=>node('gain',{gain:audioParam()}),
  createBiquadFilter:()=>node('filter',{frequency:audioParam()}),
  createStereoPanner:()=>node('pan',{pan:audioParam()}),
  createBufferSource:()=>node('source',{start(){this.started=true;},stop(){this.stopped=true;this.onended?.();}}),
  createBuffer(channels,n,sampleRate){assert.equal(channels,1);const pcm=new Float32Array(n);return {duration:n/sampleRate,getChannelData:()=>pcm};}
 };
 return {ctx,nodes};
}
test('audible rail sound is bounded, stereo, reverb-routed and ignores distant or wrong-floor listeners',()=>{
 const {ctx,nodes}=mockAudio(), reverb={kind:'reverb'};const a=createBedroomDoorAudio(ctx,reverb);
 const target=bedrooms[0],player={x:target.x+.8,z:target.z,elevation:0};
 assert.equal(a.play(target,{player:{...player,elevation:-4.6}}),false);
 assert.equal(a.play(target,{player:far}),false);
 assert.equal(a.play(target,{player,yaw:0}),true);
 assert.equal(a.play(target,{player,yaw:Math.PI}),true);
 assert.equal(a.play(target,{player}),false);
 const src=nodes.filter(n=>n.type==='source'),s=src[0].buffer.getChannelData(0);
 assert.equal(src[0].buffer,src[1].buffer);assert.equal(src[0].buffer.duration,.42);
 assert.equal(s[0],0);assert.ok(Math.abs(s.at(-1))<.003);
 const rms=Math.sqrt(s.reduce((a,x)=>a+x*x,0)/s.length);
 assert.ok(rms>.06&&rms<.22);assert.ok(Math.max(...s)<.995);
 const pan=nodes.filter(n=>n.type==='pan');assert.ok(pan[0].pan.value<-.6&&pan[1].pan.value>.6);
 assert.equal(pan[0].out,reverb);
 assert.ok(ctx.gainNodes()[0].gain.value>.38);
 src[0].onended();assert.equal(a.stats().voices,1);
 a.silence();assert.equal(a.stats().voices,0);a.dispose();
});
test('acoustics does not loop/replay while opening; starts on reversal and no upgrade to other doors',()=>{
 const {ctx,nodes}=mockAudio('suspended');
 const d=bedrooms[2],other=APARTMENT_V3_DOORS.find(d=>d.id==='gym');
 const a=createRefugeAcoustics(ctx,{doors:[d,other],apartmentV3:true});
 function tick(open,active=true){a.update(1/60,{active,player:{x:d.x+.72,z:d.z,elevation:0},yaw:0,doors:[{id:d.id,open},{id:other.id,open}]});}
 tick(0);tick(.12);assert.equal(a.stats().bedroomDoors.clips,0);
 ctx.state='running';tick(.30);tick(.6);tick(1);tick(1);
 assert.equal(a.stats().bedroomDoors.clips,1);
 nodes.find(n=>n.type==='source'&&n.started).onended();
 tick(.81);tick(.65);
 assert.equal(a.stats().bedroomDoors.clips,1);
 tick(.83);assert.equal(a.stats().bedroomDoors.clips,2);
 tick(1,false);assert.equal(a.stats().bedroomDoors.voices,0);
 a.dispose();
});
test('the real Blender kit remains full-height on its rails in desktop and compact render paths',async t=>{
 const oldDocument=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:(target,key)=>target[key]||(()=>{})})})};
 t.after(()=>{if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;});
 const [{createHideoutDoors},{loadAegisDoorKit},T,{readFileSync},{gunzipSync}]=await Promise.all([
  import('../dist/hideout-doors.js'),import('../dist/aegis-door-blender.js'),import('../dist/vendor/three.webgpu.min.js'),import('node:fs'),import('node:zlib')
 ]);
 const kit=gunzipSync(readFileSync(new URL('../dist/assets/aegis-blender/portes.glb.gz',import.meta.url)));
 const materials=new Map(['Verre dépoli des portes','Métal brossé','Cuir et joints'].map(n=>[n,new T.MeshStandardMaterial()]));
 const d=bedrooms.find(d=>d.retract==='pocket'),player={x:d.x+1.6,z:d.z,elevation:0};
 for(const low of [false,true]){
  const art=createHideoutDoors({doors:[d]},materials,{low,doorKit:await loadAegisDoorKit({read:async()=>new Uint8Array(kit)})});
  const m=new T.Matrix4(),p=new T.Vector3(),position=new T.Vector3(),scale=new T.Vector3(),q=new T.Quaternion(),pane=art.root.children[0];
  const rail=art.root.children.find(n=>n.name==='Rails latéraux / suites privées');
  assert.ok(rail?.isMesh);
  art.open(d.id);frames(art,player,.2);art.applyDoorCamera?.();
  assert.equal(pane.count,2);
  for(let i=0;i<2;i++){
   pane.getMatrixAt(i,m);m.decompose(position,q,scale);
   assert.ok(Math.abs(position.y-1.29)<1e-5);
   assert.equal(scale.y,1);
   assert.ok(Math.abs(position.z-d.z)>d.width/4&&scale.x<d.width/2);
   p.set(.507,0,0).applyMatrix4(m);
   assert.ok(Math.abs(p.z-d.z)<=d.width/2+.011);
  }
  frames(art,player,.36);art.applyDoorCamera?.();assert.equal(pane.count,0);
  assert.ok(rail.visible);
  frames(art,far,4.2);art.applyDoorCamera?.();assert.equal(pane.count,2);
  art.dispose();
 }
 for(const m of materials.values())m.dispose();
});
