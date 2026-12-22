import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCivilPosture,postureWeight,POSTURE} from '../dist/lylu-civil-posture.js';

function rig(){
 const root=new T.Group(),mk=(name,parent,x,y)=>{const b=new T.Bone();b.name=name;b.position.set(x,y,0);parent.add(b);return b;};
 const hips=mk('Pelvis',root,0,1),spine=mk('Spine',hips,0,.1),chest=mk('Chest',spine,0,.15),neck=mk('Neck',chest,0,.3),head=mk('Head',neck,0,.1);
 mk('LeftShoulder',chest,.03,.25);mk('RightShoulder',chest,-.03,.25);return {root,hips,chest,head};
}
test('LYLU : la posture redresse le buste sans changer la direction du regard ni dériver dans le temps',()=>{
 const {root,head}=rig(),p=createCivilPosture(T,root),q=new T.Quaternion();
 for(let i=0;i<600;i++){p.restore();p.apply(1,1/60);}
 root.updateMatrixWorld(true);head.getWorldQuaternion(q);
 assert.ok(2*Math.acos(Math.min(1,Math.abs(q.w)))<3*Math.PI/180,'regard horizontal');
 const z=head.getWorldPosition(new T.Vector3()).z;assert.ok(z>.01&&z<.07,'tête ramenée au-dessus du bassin : '+z);
 p.restore();root.updateMatrixWorld(true);head.getWorldQuaternion(q);assert.ok(Math.abs(q.w)>.999999,'pose de la capture rendue intacte');
 assert.equal(p.joints.length,new Set(POSTURE.map(([n])=>n)).size);
});
test('LYLU : posture seulement debout, atténuée en marche et en course',()=>{
 assert.equal(postureWeight('civil_idle'),1);
 assert.ok(postureWeight('civil_walk',{moving:true})<1&&postureWeight('civil_run',{moving:true,sprint:true})<.5);
 for(const n of ['civilSit','civil_crouchIdle','civil_crouchWalk',undefined])assert.equal(postureWeight(n,{moving:true}),0);
 assert.match(readFileSync(new URL('../dist/lylu-civil-hideout.js',import.meta.url),'utf8'),/posture\?\.restore\(\);mixer\.update\(step\);posture\?\.apply/);
});
