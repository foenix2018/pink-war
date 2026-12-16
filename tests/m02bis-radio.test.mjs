import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {BATTERY,RADIO,canOccupy,near,move,step} from '../dist/m02bis-world.js';
import {INTERACTIONS} from '../dist/m02-extension-layout.js';
test('radio entrance is physical, stage gated and walkable on both sides',()=>{
 for(const [id,p] of [['batterie',BATTERY],['radio',RADIO]]){
  const o=INTERACTIONS.find(i=>i.id===id);assert.deepEqual([o.x,o.z],[p.x,p.z]);
 }
 assert.ok(!canOccupy(34,90,.98,.27,false));assert.ok(canOccupy(34,90,true,.27,true));
 assert.ok(!canOccupy(37,90,true,.27,true));assert.ok(!canOccupy(30.23,87.42,true,.27,true));
 const p={x:22,z:84.43};
 const go=(x,z)=>{move(p,x-p.x,z-p.z,true,true);assert.ok(Math.hypot(p.x-x,p.z-z)<.03,JSON.stringify(p));};
 go(20,84.43);go(20,92);go(34,92);go(34,88.62);assert.equal(step(3,p),4);
 go(34,87.4);go(31.48,87.4);assert.ok(near(p,BATTERY));
 go(32,86.2);go(32,82.8);assert.ok(near(p,RADIO));assert.equal(step(6,p),6);
});
async function asset(name,max){
 const b=readFileSync(new URL('../dist/assets/m02bis/'+name+'.glb',import.meta.url));
 assert.ok(b.length<max,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
test('Blender threshold lines up with radio slab, cables and a kinematic plug',async()=>{
 const [arrive,radio]=await Promise.all([asset('arrivee-bas-niveaux',680000),asset('poste-radio',460000)]);
 const sash=arrive.children.filter(o=>o.name.startsWith('RadioSas_'));assert.ok(sash.length>=2);
 assert.ok(radio.children.some(o=>o.name.startsWith('Plug02_')));
 assert.ok(radio.children.some(o=>o.name.startsWith('RadioEcrans02_')));
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far);
 assert.ok(ray([34,1.3,91.06],[0,0,-1],2.42).intersectObjects(sash,true).length>0);
 for(const o of sash)o.position.y+=2.70;
 arrive.updateMatrixWorld(true);
 assert.equal(ray([34,1.3,91.06],[0,0,-1],2.42).intersectObjects([arrive,radio],true).length,0);
 for(const z of [91.0,90,89.7,87.7,81.85])assert.ok(ray([34,.32,z],[0,-1,0],.49).intersectObjects([arrive,radio],true).some(i=>Math.abs(i.point.y)<.04),z);
});

test('the bench illuminates before transmission, and the flex follows the moving connector',async()=>{
 const {m02bisRadioPower,radioPigtailPoints,attachRadioPigtail}=await import('../dist/m02bis-radio-detail.js');
 const room=await asset('poste-radio',430000);
 assert.ok(room.children.some(o=>o.name.startsWith('RadioSignal02_')));
 assert.ok(room.children.some(o=>o.name.startsWith('RadioTravail02_')));
 assert.deepEqual([4,5,6].map(n=>m02bisRadioPower(n).station),[false,false,true]);
 assert.deepEqual([4,5,6].map(n=>m02bisRadioPower(n).work),[0,.62,1]);
 assert.deepEqual(radioPigtailPoints(0)[0],radioPigtailPoints(1)[0]);
 assert.ok(Math.abs((radioPigtailPoints(0).at(-1)[0]-radioPigtailPoints(1).at(-1)[0])-.20)<1e-8);
 const flex=attachRadioPigtail(T,room),mat=new T.Matrix4(),v=new T.Vector3(),mesh=room.children.find(n=>n.name.includes('flexible solidaire'));
 flex.update(0);mesh.getMatrixAt(3,mat);v.setFromMatrixPosition(mat);const before=v.x;
 flex.update(1);mesh.getMatrixAt(3,mat);v.setFromMatrixPosition(mat);assert.ok(Math.abs(before-v.x-.20)<1e-5);
});

test('le berceau et le poste sont équipés sans encombrer le passage entre les commandes',async()=>{
 const room=await asset('poste-radio',430000);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(room,true);
 const charge=room.children.find(o=>o.name.startsWith('RadioCharge02_'));
 const lenses=[];charge?.traverse(o=>{if(o.isMesh)lenses.push(o);});
 assert.ok(lenses.some(l=>l.material.emissiveIntensity>0));
 assert.ok(ray([31.44,.852,87.85],[-1,0,0],.48).some(hit=>lenses.includes(hit.object)));
 for(const y of [.24,.8,1.58])assert.equal(ray([32.1,y,88.8],[0,0,-1],5.97).length,0);
 assert.ok(ray([32.15,1.36,80.8],[0,0,-1],.67).some(hit=>hit.object.material.name.includes('Feutre absorbant')));
});

test('le poste radio conserve une circulation libre sous ses cassettes et ses trappes',async()=>{
 const room=await asset('poste-radio',430000);
 const shot=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(room,true);
 const ceiling=shot([31.33,2.55,83.62],[0,1,0],.83);
 assert.ok(ceiling[0]?.point.y>2.99&&ceiling[0]?.point.y<3.12);
 const joint=shot([33.6,.15,84.33],[0,-1,0],.3)[0];
 assert.ok(joint.object.material.name.includes('joint graphite'));
 assert.ok(joint.point.y>.001&&joint.point.y<.006);
 const offJoint=shot([33.6,.15,84.44],[0,-1,0],.3)[0];
 assert.ok(offJoint.object.material.name.includes('dalle de service'));
 assert.ok(Math.abs(offJoint.point.y)<.003);
 const desk=shot([32,1.05,82.19],[0,-1,0],.3)[0];
 assert.ok(desk.object.material.name.includes('acier brossé établi'));
 assert.ok(desk.object.material.metalness>.55);
 for(const y of [.15,.85,1.6])assert.equal(shot([34.14,y,89.8],[0,0,-1],5.3).length,0);
});
