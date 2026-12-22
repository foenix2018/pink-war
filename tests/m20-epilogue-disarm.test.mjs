import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {epilogueSpeech,disarmAt,disarmWalk,DISARM_CUT} from '../dist/m20-disarm.js';
import {PerspectiveCamera,Vector3} from '../dist/vendor/three.core.min.js';
import {morningStoryTime,ROOF_WALK_EXTENSION,HELMET_REMOVAL_EXTENSION,ROOF_TOTAL_EXTENSION,dialogueCamera,dialogueFacing,STATIC_POSE_AT,walkthroughCamera,WALKTHROUGH_START,ROOF_STORYBOARD,ghjuProfileCamera,FIRST_HELMET_GROUND_INSERT,MORNING_LINES,morningShotAt,morningAt,MORNING_DURATION,MORNING_CREDITS_END} from '../dist/m20-first-morning.js';
test('each hero releases, lands, reaches the helmet, lifts it and sets it on the ground before the dialogue',()=>{
 for(const i of [0,1]){
  const offset=i*.26;
  for(const [t,released,landed,off] of [[1.8,false,false,false],[2.43,true,false,false],[2.92,true,true,false],[3.85,true,true,false],[4.66,true,true,true]]){
   const f=disarmAt(t+offset,i);assert.deepEqual([f.released,f.landed,f.off],[released,landed,off]);
  }
  assert.equal(disarmAt(4.40+i*.13,i).reach,1);
  assert.equal(disarmAt(4.40+i*.13,i).off,false);
  assert.equal(disarmAt(5.10+i*.13,i).lift,1);
  assert.equal(disarmAt(5.72+offset,i).grounded,false);
  assert.equal(disarmAt(FIRST_HELMET_GROUND_INSERT,i).grounded,true);
 }
 assert.equal(morningAt(5.9).dialogue,null);
 assert.equal(morningAt(8).dialogue?.who,'LYLU');
 assert.equal(morningAt(MORNING_DURATION).credit,true);
 assert.equal(morningAt(MORNING_CREDITS_END).done,true);
});
test('both heads are compact static meshes, not a second civilian rig',()=>{
 for(const [id,n] of [['ghju',2250932],['lylu',2887248]]){
  const asset=new URL('../dist/assets/m20-epilogue/'+id+(id==='lylu'?'-epilogue-speech-v2.glb.gz':'-epilogue-speech.glb.gz'),import.meta.url);
  const bytes=gunzipSync(readFileSync(asset));
  assert.equal(bytes.length,n);assert.equal(bytes.subarray(0,4).toString(),'glTF');
  const end=20+bytes.readUInt32LE(12),doc=JSON.parse(bytes.subarray(20,end).toString());
  assert.equal(doc.meshes.length,1);assert.equal(doc.skins,undefined);assert.equal(doc.animations,undefined);
  assert.ok(doc.meshes[0].primitives.length>=6);assert.ok(doc.meshes[0].extras.targetNames.includes('jawOpen'));
 }
});

test('both releases happen while walking and the hard cut follows the impacts',()=>{
 for(const i of [0,1]){
  const t=2.40+i*.26;assert.ok(disarmWalk(t,i).moving);
  assert.ok(disarmWalk(t+.18,i).z<disarmWalk(t-.18,i).z);
  assert.ok(disarmAt(DISARM_CUT-.01,i).landed);
  assert.equal(disarmAt(DISARM_CUT-.01,i).off,false);
  assert.equal(disarmWalk(3.41,i).moving,false);
 }
 assert.equal(disarmWalk(DISARM_CUT-.001).shot,'boots');
 assert.equal(disarmWalk(DISARM_CUT).shot,'horizon');
});

test('editing order holds both impacts, the helmet lift, city insert and final blackout',async()=>{
 const order=['boots','weapon-insert','helmet-grip','helmet-lift','helmet-floor','dialogue','ghju-profile','city-aerial','rear-tracking'];
 assert.deepEqual(ROOF_STORYBOARD.map((p)=>p[1]),order);
 assert.deepEqual([1.2,3.04,4.2,5.1,6.42,12,22,30,40].map(morningShotAt),order);
 const {pixelsAt}=await import('../dist/m20-post-credits-rules.js');
 assert.equal(pixelsAt(53.84).hand,false);
 assert.equal(pixelsAt(54.35).hand,true);
 assert.equal(pixelsAt(55.8).hand,false);
 assert.equal(pixelsAt(55.8).black,1);
});

test('alternating dialogue articulates only the current character',()=>{
 for(const line of MORNING_LINES){
  const me=line.who.toLowerCase(),other=me==='lylu'?'ghju':'lylu';
  assert.ok(Array.from({length:35},(_,i)=>epilogueSpeech(line.at+i*.035,line,me)).some(s=>s.jawOpen>.12));
  assert.equal(epilogueSpeech(line.at+.48,line,other).jawOpen,0);
  assert.equal(epilogueSpeech(line.to,line,me).jawOpen,0);
 }
});

test('both actors face the horizon and settle before the dialogue',()=>{
 for(let i=0;i<2;i++){
  assert.equal(disarmAt(STATIC_POSE_AT,i).carry,1);
  assert.equal(disarmWalk(STATIC_POSE_AT,i).moving,false);
 }
 for(const t of [4,7,10,20,45])assert.equal(dialogueFacing(t),0);
 assert.ok(MORNING_LINES[0].at>STATIC_POSE_AT);
 assert.deepEqual(dialogueCamera(8,16/9),dialogueCamera(39,16/9));
});
test('right-hand tight dialogue camera includes both face centers on desktop and phone aspect',()=>{
 for(const a of [16/9,4/3,9/16]){
  const c=new PerspectiveCamera(12,a,.038,470);
  for(const time of [7.03,12,22.4,30.6,34,40.5]){
   const shot=dialogueCamera(time,a);
   assert.ok(shot.eye[0]>.49&&shot.eye[2]<-1.69);
   c.position.fromArray(shot.eye);c.fov=shot.fov;c.lookAt(...shot.target);c.updateProjectionMatrix();c.updateMatrixWorld(true);
   const p=[new Vector3(-.49,1.66,-1.69),new Vector3(.49,1.74,-1.66)].map(v=>v.project(c));
   assert.ok(p.every(v=>Math.abs(v.x)<.8&&Math.abs(v.y)<.8));
   assert.ok(Math.abs(p[0].x-p[1].x)>.40);
  }
 }
});
test('GHJU profile fits a head-and-shoulders insert before the one aerial view',()=>{
 for(const a of [16/9,4/3,9/16]){
  const pose=ghjuProfileCamera(19,a,false,[-.49,1.66,-1.7]);
  const c=new PerspectiveCamera(pose.fov,a,.038,470);
  c.position.fromArray(pose.eye);c.lookAt(...pose.target);c.updateProjectionMatrix();c.updateMatrixWorld(true);
  assert.ok(new Vector3(-.49,1.66,-1.7).project(c).length()<1.1);
  assert.ok(c.position.x>.62);
 }
 assert.equal(morningAt(22).dialogue?.who,'GHJU');
 assert.equal(morningShotAt(28),'city-aerial');
});
test('final shot keeps both heads from behind instead of flying past',()=>{
 for(const a of [16/9,4/3,9/16]){
  let f=walkthroughCamera(31,a);
  assert.ok(f.eye[2]>-.2&&f.target[2]<-1.68);
  for(let t=32;t<45;t+=1/24){
   const next=walkthroughCamera(t,a);assert.ok(next.eye[2]<=f.eye[2]&&next.eye[2]>-.2);f=next;
  }
  assert.deepEqual(walkthroughCamera(37,a,true),walkthroughCamera(44,a,true));
 }
 assert.equal(WALKTHROUGH_START,35.05);
});
test('the approach and helmet removal are separately stretched, with the original choreography intact',()=>{
 const turn=1.61+ROOF_WALK_EXTENSION;
 assert.equal(ROOF_WALK_EXTENSION,1.25);
 assert.equal(HELMET_REMOVAL_EXTENSION,2.50);
 assert.equal(ROOF_TOTAL_EXTENSION,3.75);
 assert.ok(morningStoryTime(1.0)>.46);
 assert.ok(Math.abs(morningStoryTime(turn)-1.61)<1e-8);
 assert.ok(Math.abs(morningStoryTime(3.38+ROOF_WALK_EXTENSION)-3.38)<1e-8);
 assert.ok(Math.abs(morningStoryTime(FIRST_HELMET_GROUND_INSERT+ROOF_TOTAL_EXTENSION)-FIRST_HELMET_GROUND_INSERT)<1e-8);
 assert.ok(Math.abs(morningStoryTime(22)-18.25)<1e-8);
 assert.ok(disarmWalk(0).z-disarmWalk(3.35).z>2.88);
 assert.ok(disarmWalk(0).speed>.24);
 const timing=Array.from({length:324},(_,i)=>morningStoryTime(i/24));
 assert.ok(timing.slice(1).every((t,i)=>t>timing[i]));
});

test('both helmets lift together briefly, before either hand starts lowering the shell',()=>{
 const both=[disarmAt(5.08,0),disarmAt(5.08,1)];
 assert.ok(both.every(x=>x.off&&x.reach===1&&x.lift>.65&&x.releaseHelmet===0));
});
test('The actors listen in silence between lines, and the signal never stacks over dialogue',()=>{
 for(const a of [1,2,3,5]){
  const before=MORNING_LINES[a-1],after=MORNING_LINES[a];
  assert.ok(after.at-before.to>=1.5);
  const mid=(after.at+before.to)/2,state=morningAt(mid);
  assert.equal(state.dialogue,null);
  for(const id of ['ghju','lylu'])assert.equal(epilogueSpeech(mid,state.dialogue,id).jawOpen,0);
 }
 for(const l of MORNING_LINES)assert.equal(morningAt(l.at).signal,false);
});
