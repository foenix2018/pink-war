import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createPostActivity,postActivityCue} from '../dist/aegis-post-activity.js';

test('Mara reads, marks and explains while the tech reads, checks and inspects',()=>{
 const phases=role=>new Set(Array.from({length:121},(_,i)=>postActivityCue(role,i*.1).phase));
 assert.deepEqual(phases('briefing'),new Set(['relire','annoter','expliquer']));
 assert.deepEqual(phases('stock'),new Set(['lire','contrôler','inspecter']));
 for(const role of ['briefing','stock']){
  assert.deepEqual(postActivityCue(role,10,{reduced:true}),postActivityCue(role,7.3,{reduced:true}));
  assert.deepEqual(postActivityCue(role,0),postActivityCue(role,role==='briefing'?12:9));
  assert.ok(postActivityCue(role,0,{front:true}).tilt<postActivityCue(role,0).tilt);
 }
});
test('hands meet the station props, shoulder anchors and boots stay fixed, and idle does not drift',()=>{
 const pivot=new T.Group();pivot.position.set(13.45,-9.2,23.2);pivot.rotation.y=1.27;
 const scene=new T.Group();pivot.add(scene);
 const bone=(parent,name,x,y,z)=>{const b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);return b;};
 const ankle=bone(scene,'LeftFoot',.08,.08,0),head=bone(scene,'Head',0,1.53,0);
 const left=[],right=[];
 for(const [side,list,s] of [['Left',left,1],['Right',right,-1]]){
  const upper=bone(scene,side+'Arm',s*.19,1.38,0);
  const fore=bone(upper,side+'ForeArm',s*.06,-.245,0);
  list.push(upper,fore,bone(fore,side+'Hand',s*.04,-.245,.02));
 }
 const activity=createPostActivity(T,pivot,scene,'stock');
 const baseHead=head.quaternion.clone();
 assert.equal(activity.update(4,null,false),'contrôler');
 const cue=postActivityCue('stock',4);
 const local=v=>pivot.worldToLocal(v.getWorldPosition(new T.Vector3()));
 assert.ok(local(left[2]).distanceTo(new T.Vector3(...cue.left))<.015);
 assert.ok(local(right[2]).distanceTo(new T.Vector3(...cue.right))<.015);
 assert.ok(local(ankle).distanceTo(new T.Vector3(.08,.08,0))<1e-8);
 assert.ok(local(right[0]).distanceTo(new T.Vector3(-.19,1.38,0))<1e-8);
 const pose=head.quaternion.clone();
 for(let i=0;i<20;i++){activity.prepare();assert.ok(head.quaternion.angleTo(baseHead)<1e-7);activity.update(4,null,false);}
 assert.ok(head.quaternion.angleTo(pose)<1e-7);
 activity.dispose();
 assert.equal(pivot.getObjectByName('AEGIS / lecteur de stock'),undefined);
});
