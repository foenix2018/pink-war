import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCivilPosture,postureWeight,POSTURE} from '../dist/lylu-civil-posture.js';

function rig(){
 const root=new T.Group(),mk=(name,parent,x,y)=>{const b=new T.Bone();b.name=name;b.position.set(x,y,0);parent.add(b);return b;};
 const hips=mk('Pelvis',root,0,1),spine=mk('Spine',hips,0,.1),chest=mk('Chest',spine,0,.15),neck=mk('Neck',chest,0,.3),head=mk('Head',neck,0,.1);
 const shoulders=[mk('LeftShoulder',chest,.03,.25),mk('RightShoulder',chest,-.03,.25)],arm=mk('UpperArm_L',shoulders[0],.15,0),leg=mk('Thigh_L',hips,.1,0),foot=mk('Foot_L',leg,0,-.8);
 return {root,hips,spine,chest,neck,head,shoulders,arm,foot};
}
test('LYLU : redressement anatomique du thorax et du cou, sans dérive, ni changement du regard ou des jambes',()=>{
 const {root,spine,chest,neck,head,arm,foot}=rig();spine.rotation.x=.15;chest.rotation.x=.19;neck.rotation.x=.22;head.rotation.x=-.48;
 root.rotation.y=Math.PI*.7;root.position.set(6,.4,-8);root.updateMatrixWorld(true);
 const p=createCivilPosture(T,root),q0=head.getWorldQuaternion(new T.Quaternion()),head0=root.worldToLocal(head.getWorldPosition(new T.Vector3())),f0=foot.getWorldPosition(new T.Vector3()),arm0=arm.quaternion.clone();
 let settled;
 for(let i=0;i<600;i++){
  p.restore();p.apply(1,1/60,{clip:'civil_idle'});
  if(i===540)settled=root.worldToLocal(head.getWorldPosition(new T.Vector3()));
 }
 const q=head.getWorldQuaternion(new T.Quaternion()),h=root.worldToLocal(head.getWorldPosition(new T.Vector3()));
 assert.ok(q.angleTo(q0)<1e-6,'le regard d’origine est inchangé');
 assert.ok(Math.abs(h.z)<Math.abs(head0.z)*.65,'la tête revient au-dessus du thorax');
 assert.ok(h.distanceTo(settled)<1e-6,'pas de dérive progressive');
 assert.ok(foot.getWorldPosition(new T.Vector3()).distanceTo(f0)<1e-8,'aucun changement aux appuis');
 assert.ok(arm.quaternion.angleTo(arm0)<1e-6,'le mouvement local du bras est intact');
 p.restore();root.updateMatrixWorld(true);
 assert.ok(head.getWorldQuaternion(new T.Quaternion()).angleTo(q0)<1e-6);
 assert.ok(root.worldToLocal(head.getWorldPosition(new T.Vector3())).distanceTo(head0)<1e-8,'pose de la capture rendue intacte');
 assert.equal(p.joints.length,new Set(POSTURE.map(([n])=>n)).size);
});
test('LYLU : posture réservée au port debout, atténuée en mouvement et exclue du sport et des poses particulières',()=>{
 assert.equal(postureWeight('civil_idle'),1);
 assert.ok(postureWeight('civil_walk',{moving:true})<1&&postureWeight('civil_run',{moving:true,sprint:true})<.5);
 for(const n of ['civilSit','civil_crouchIdle','civil_crouchWalk','fitnessCurl','fitnessSquat','fitnessMat','fitnessRow','fitnessBag','civilCombo',undefined])assert.equal(postureWeight(n,{moving:true}),0);
 const src=readFileSync(new URL('../dist/lylu-civil-hideout.js',import.meta.url),'utf8');
 assert.match(src,/const posture=ghju\?null:createCivilPosture/);
 assert.match(src,/posture\?\.restore\(\);mixer\.update\(step\);posture\?\.apply/);
 assert.match(src,/spot\|\|fitnessPreview\|\|interact\|\|blow\|\|campaignBlend>\.5\?0/);
 assert.match(src,/playFitness\(id=null\)\{posture\?\.reset\(\);fitnessPreview=!!id/);
 const {root,spine,head}=rig(),p=createCivilPosture(T,root);spine.rotation.x=.45;const before=head.getWorldPosition(new T.Vector3());
 p.apply(1,.8,{clip:'civil_idle'});p.reset();p.apply(0,1/60,{clip:'civilSit'});
 assert.ok(head.getWorldPosition(new T.Vector3()).distanceTo(before)<1e-8,'le passage en activité restitue la pose brute');
});
