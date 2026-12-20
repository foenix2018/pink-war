import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createEnemyFactory} from '../dist/enemies.js';
import {createLaserFX} from '../dist/laser-fx.js';
import {rangedMuzzle} from '../dist/enemy-combat.js';
import {rpt17FootStep} from '../dist/rpt17-motion.js';
const mats=()=>Object.fromEntries(['monster','monsterFace','cyan','rose','violet','pale'].map(k=>[k,new T.MeshStandardMaterial()]));
test('tripodes décalés, retour arqué, six appuis à l’arrêt et jamais moins de trois en marche',()=>{
 const s=new Float64Array(4);let swing=false,offset=false;
 for(let f=0;f<360;f++){
  let supporting=0;let k=[];
  for(const side of [-1,1])for(const row of [0,1,2]){
   rpt17FootStep(f*Math.PI/180,1,side,row,s);supporting+=s[2];swing||=s[3]>.8;k.push(s[0]);
   rpt17FootStep(f*Math.PI/180,0,side,row,s);assert.equal(s[1],0);assert.equal(s[2],1);assert.equal(s[3],0);
  }
  offset||=Math.abs(k[0]-k[2])>.08;
  assert(supporting>=3);
 }
 assert(swing&&offset);
});
test('l’origine visible et la simulation coïncident à l’œil au repos et pendant le tir',()=>{
 for(const ranged of [false,true]){
  const o=createEnemyFactory(mats()).create(false,ranged,'scuttler');
  assert.equal(!!o.userData.rpt17Emitter,ranged);assert(!o.userData.rpt17Dorsal);
  if(!ranged)continue;
  const e={form:'scuttler',x:-95,z:68,elevation:14,yaw:.61,grounded:true,ranged};
  const move=(t,dx,shot)=>{e.x+=dx;e.yaw+=.012;o.position.set(e.x,e.elevation,e.z);o.rotation.y=e.yaw;
   Object.assign(e,{motionX:dx*30,motionZ:0,lastShotAt:shot?t:-60});o.userData.animate(t,.34,!!dx,e,t);o.updateMatrixWorld(true);};
  move(0,0,false);
  const check=()=>{const p=o.userData.rpt17Emitter.getWorldPosition(new T.Vector3()),m=rangedMuzzle(e);assert(p.distanceTo(new T.Vector3(m.x,m.y,m.z))<1e-6);};
  check();for(let j=1;j<12;j++)move(j/30,.040,false);
  move(12/30,.040,true);check();
 }
});
test('le rayon rouge reste attaché à l’œil pendant son départ sans ajouter de rendu instancié',()=>{
 const scene=new T.Scene(),fx=createLaserFX(T,scene),beam=scene.getObjectByName('Laser / cœur blanc');
 const from={x:0,y:.5,z:0},bullet={id:1,x:0,y:.5,z:-5,form:'scuttler',hostile:true,weapon:'enemy',discharge:'pulse'};
 fx.shot({type:'enemy-shot',bulletId:1,...bullet,...from});fx.update([bullet],.075);
 const matrix=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();beam.getMatrixAt(0,matrix);matrix.decompose(p,q,s);
 assert.equal(beam.count,1);assert(Math.abs(p.z+2.5)<.00001&&Math.abs(s.y-5)<.00001);
 fx.update([bullet],.1);beam.getMatrixAt(0,matrix);matrix.decompose(p,q,s);assert(s.y<3);
 fx.dispose();
});
test('le sélecteur de variante compacte ne modifie pas les autres robots et préserve N13',async()=>{
 const {ENCOUNTERS,REINFORCEMENTS}=await import('../dist/m13-layout.js');
 const {CAMPAIGN_LOCAL_PATROLS}=await import('../dist/campaign-local-patrols.js');
 const n13=[...Object.values(ENCOUNTERS).flat(),...Object.values(REINFORCEMENTS).flat(),...CAMPAIGN_LOCAL_PATROLS[13].units];
 assert(n13.length>0&&n13.every(e=>e.form!=='scuttler'));
 const model=createEnemyFactory(mats(),{detail:'low',chassisFinish:'m12'}),crawler=model.create(true,true,'scuttler');
 assert.equal(crawler.userData.legs.length,6);
 assert.equal(crawler.userData.carapaceRevision,'rpt17-blender-reference-147');
 const stalker=model.create(false,true,'stalker'),spectre=model.create(false,false,'spectre'),listener=model.create(false,true,'listener');
 assert.equal(stalker.userData.designRevision,'p07-infantry-1');
 assert.match(spectre.name,/OT.01/);
 assert.equal(listener.userData.armTool?.arms[0].side,-1);
 assert.equal(stalker.userData.rpt17Emitter,undefined);
 assert.equal(spectre.userData.rpt17Emitter,undefined);
 assert.equal(listener.userData.rpt17Emitter,undefined);
});
