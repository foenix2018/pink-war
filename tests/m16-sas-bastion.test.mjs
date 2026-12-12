import test from 'node:test';
import assert from 'node:assert/strict';
import {GATE} from '../dist/m16-objectives.js';
import {bastionModules,sasBastionColliders} from '../dist/m16-sas-bastion-plan.js';
import {glintPoint,sasGlintSources} from '../dist/m16-sas-bastion-art.js';
import {gateMotionEnvelope} from '../dist/m16-refuge-shell.js';
import {buildCollisions,groundSample,objectiveStations,GUIDES} from '../dist/m16-layout.js';

test('le bâti réel reste hors du vantail, de la commande et du virage des Archives',()=>{
 const modules=bastionModules(),e=gateMotionEnvelope(GATE),fixed=buildCollisions();
 for(const [i,p] of modules.entries()){
  const bounds=sasBastionColliders()[i];assert.deepEqual(fixed.find(c=>c.id===p.id),bounds);
  const x0=p.x-p.w/2,x1=p.x+p.w/2;
  if(p.overhead){assert.ok(p.y>=e.yTop+.10);continue;}
  assert.ok(x1<e.minX-.42||x0>e.maxX+.42);
  assert.ok(p.z-p.d/2>77);
  assert.ok([-1,1].every(q=>groundSample(p.x+q*p.w/2,p.z)>p.y+.4));
 }
 const station=objectiveStations().find(p=>p.id==='gate');
 assert.ok(Math.abs(station.x-GATE.x)<2.1&&station.z>82.8);
 assert.deepEqual(GUIDES[2].slice(1).map(({x,y,z})=>[x,y,z]),[[-150,12,70],[-105,12,70]]);
 assert.ok(buildCollisions({gateOpen:false}).some(c=>c.id===GATE.id));
 assert.ok(!fixed.some(c=>c.id===GATE.id));
});

test('la lueur apparaît entre le joueur et la lumière, reste sur le parvis et suit son point de vue',()=>{
 const yy=GATE.y+.074,eye={x:GATE.x,y:GATE.y+1.67,z:GATE.z+23.4};
 for(const s of sasGlintSources(GATE)){
  const a=glintPoint(eye,s,yy),b=glintPoint({...eye,x:eye.x+1},s,yy);
  assert.ok(a.t>0&&a.t<1&&a.z>s.z&&a.z<eye.z);
  assert.ok(a.z>GATE.z+1.53&&a.z<GATE.z+20);
  assert.ok(b.x>a.x);
 }
 assert.equal(glintPoint({...eye,y:yy},sasGlintSources(GATE)[0],yy),null);
});
