import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {janusGuardPosts,guardGesture,guardDuty,janusBrace} from '../dist/m08-augmented-guards.js';
import {QUAY_WATCH_ACCESS,quayEnclosureColliders} from '../dist/m08-quay-enclosure.js';
const json=(path,compressed=false)=>{
 const f=readFileSync(new URL(path,import.meta.url)),b=compressed?gunzipSync(f):f;
 assert.equal(b.toString('ascii',0,4),'glTF');return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
};
test('real NOX hierarchy on each separate skinned human and wearable layer',()=>{
 const template=json('../dist/assets/nox/nox-1.glb');
 const model=json('../dist/assets/m08/models/janus_augmented_guards.glb.gz',true);
 assert.equal(model.skins.length,3);
 const hierarchy=(j,s)=>{
  const keep=new Set(s.joints);
  return Object.fromEntries(s.joints.map(i=>[j.nodes[i].name,
   (j.nodes[i].children??[]).filter(k=>keep.has(k)).map(k=>j.nodes[k].name).sort()]));
 };
 const original=hierarchy(template,template.skins[0]);
 for(const [i,s] of model.skins.entries()){
  assert.deepEqual(hierarchy(model,s),original);
  assert.equal(model.nodes.filter(n=>n.skin===i).length,2);
 }
 const count=model.meshes.flatMap(m=>m.primitives).reduce((a,p)=>a+model.accessors[p.indices].count/3,0);
 assert.ok(count<23000,count);
});
test('three posts, with feet on the cabin deck and away from ladder and consoles',()=>{
 const posts=janusGuardPosts(QUAY_WATCH_ACCESS);assert.equal(posts.length,3);
 assert.deepEqual([posts[0].x,posts[0].y,posts[0].z],[12.06,.26,63.41]);
 const cols=quayEnclosureColliders(),r=.25;
 posts.slice(1).forEach((post,i)=>{
  const a=QUAY_WATCH_ACCESS[i];
  assert.ok(a.floor.some(f=>post.x-r>f.x1&&post.x+r<f.x2&&post.z-r>f.z1&&post.z+r<f.z2&&post.y===f.height));
  assert.ok(cols.every(c=> c.y+c.height<=post.y+.001||c.y>post.y+1.85||
      Math.abs(c.x-post.x)>c.hx+r||Math.abs(c.z-post.z)>c.hz+r));
 });
});
test('guards do not animate in sync and acknowledge surveillance cutoff',()=>{
 const posts=janusGuardPosts(QUAY_WATCH_ACCESS),gesture=(p,offline)=>guardGesture(5,p.phase,p.role,offline);
 assert.equal(new Set(posts.map(p=>gesture(p,false).headYaw)).size,3);
 assert.ok(posts.every(p=>gesture(p,true).headPitch>gesture(p,false).headPitch+.13));
 for(let t=0;t<45;t+=.1)for(const p of posts)assert.ok(Math.abs(guardGesture(t,p.phase,p.role,false).headYaw)<=.27);
});

test('assigned equipment and distinctly timed actions do not alter patrols',()=>{
 const [badge,rifle,console]=janusGuardPosts(QUAY_WATCH_ACCESS);
 assert.deepEqual([badge.weapon,rifle.weapon,console.weapon],['NOD-2','VIGIE-8','NOD-2']);
 assert.deepEqual([badge.duty,rifle.duty,console.duty],['radio','veille','console']);
 assert.equal(guardDuty(4.27,badge,false).radio,1);
 assert.equal(guardDuty(1.9,badge,false).radio,0);
 assert.equal(guardDuty(2.1,console,false).console,1);
 assert.equal(guardDuty(4.27,rifle,false).radio,0);
 assert.equal(guardDuty(4.27,rifle,true).console,0);
 assert.ok(guardDuty(4.27,console,true).console>.7);
 for(let t=-1;t<95;t+=.08){
  const a=guardDuty(t,badge,false),b=guardDuty(t+.01,badge,false);
  assert.ok(Math.abs(a.radio-b.radio)<.03);
  assert.ok(Math.abs(a.shift)<.076);
 }
 const props=readFileSync(new URL('../dist/m08-guard-equipment.js',import.meta.url),'utf8');
 assert.doesNotMatch(props,/fireWeapon|projectile|spawnEnemy|setObstacles/);
});

test('guard alert pose lowers the hips continuously without adding combat',()=>{
 const [,p]=janusGuardPosts(QUAY_WATCH_ACCESS);
 for(let t=0;t<45;t+=.05){
  const n=janusBrace(t,p,false),a=janusBrace(t,p,true),b=janusBrace(t+.05,p,true);
  assert.ok(a.lower>n.lower && a.lean>n.lean);
  assert.ok(a.lower<.08 && Math.abs(a.shift)<.032);
  assert.ok(Math.abs(a.lower-b.lower)<.001);
 }
});

test('human hinge axes point to the next joint, not to the old NOX mechanical tails',async()=>{
 const {Vector3,Quaternion}=await import('../dist/vendor/three.webgpu.min.js');
 const m=json('../dist/assets/m08/models/janus_augmented_guards.glb.gz',true);
 const parents=new Map(m.nodes.flatMap((n,i)=>(n.children??[]).map(c=>[c,i]))),world=new Map();
 function tr(i){
  if(world.has(i))return world.get(i);
  const local=m.nodes[i],q=new Quaternion().fromArray(local.rotation??[0,0,0,1]),p=new Vector3().fromArray(local.translation??[0,0,0]);
  if(parents.has(i)){
   const a=tr(parents.get(i));p.applyQuaternion(a.q).add(a.p);q.premultiply(a.q);
  }
  world.set(i,{p,q});return {p,q};
 }
 for(const s of m.skins){
  const at=new Map(s.joints.map(i=>[m.nodes[i].name.split(':').at(-1),i]));
  for(const side of ['Left','Right'])for(const [a,b] of [['Arm','ForeArm'],['ForeArm','Hand'],['UpLeg','Leg'],['Leg','Foot'],['Foot','ToeBase']]){
   const u=tr(at.get(side+a)),v=tr(at.get(side+b));
   const along=v.p.clone().sub(u.p);
   assert.ok(along.length()>.075);
   const dot=along.normalize().dot(new Vector3(0,1,0).applyQuaternion(u.q));
   assert.ok(dot>.9999,side+a+': '+dot);
  }
 }
});

test('the first reaction uses Mixamo pain_back from the original NOX animation',async()=>{
 const source=json('../dist/assets/nox/nox-1.glb');
 const {PAIN_BACK}=await import('../dist/m08-guard-hit-clip.js');
 const {hitCaptureWeight}=await import('../dist/m08-guard-fall-motion.js');
 assert.ok(source.animations.some(x=>x.name==='nox_hit'));
 assert.ok(Object.keys(PAIN_BACK).length>=12);
 for(const frames of Object.values(PAIN_BACK)){
  assert.deepEqual(frames[0],[0,0,0,0,1]);
  assert.ok(frames.every(([t,a,b,c,d])=>t>=0&&Math.abs(Math.hypot(a,b,c,d)-1)<.000003));
  assert.ok(frames.at(-1)[0]>.4);
 }
 assert.equal(hitCaptureWeight(0,'torse'),0);
 assert.ok(hitCaptureWeight(.13,'torse')>.8);
 assert.ok(hitCaptureWeight(.13,'jambes')<.55);
 assert.equal(hitCaptureWeight(.42,'torse'),0);
});

test('Mixamo back fall is baked for each fitted human with a persistent grounded last pose',async()=>{
 const {JANUS_BACK_FALL}=await import('../dist/m08-guard-fall-clip.js');
 assert.equal(JANUS_BACK_FALL.length,3);
 for(const clip of JANUS_BACK_FALL){
  assert.equal(clip.joints.length,22);
  assert.equal(clip.frames.length,89);
  const first=clip.frames[0],last=clip.frames.at(-1);
  assert.deepEqual(first.slice(0,3),[0,0,0]);
  assert.ok(last[1]<-.65 && last[2]<-.68);
  for(let i=0;i<clip.frames.length;i++){
   const v=clip.frames[i];
   assert.equal(v.length,3+clip.joints.length*4);
   assert.ok(v.every(Number.isFinite));
   for(let j=3;j<v.length;j+=4){
    const q=v.slice(j,j+4);
    assert.ok(Math.abs(1-Math.hypot(...q))<.00003);
    if(i){const p=clip.frames[i-1];assert.ok(q.reduce((a,b,k)=>a+b*p[j+k],0)>.82);}
   }
  }
 }
 const meta=JSON.parse(readFileSync(new URL('../dist/assets/motion/janus-mixamo-sources.json',import.meta.url)));
 assert.match(meta.clips[1].path,/Standing React Death Backward/);
});
