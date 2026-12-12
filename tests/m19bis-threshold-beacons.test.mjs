import test from 'node:test';
import assert from 'node:assert/strict';
import {THRESHOLD,thresholdWalk,createThresholdGate} from '../dist/m19bis-threshold-plan.js';
import {THRESHOLD_BEACON_MESH} from '../dist/m19bis-threshold-beacon-mesh.js';
import {thresholdBeaconSites} from '../dist/m19bis-threshold-beacons.js';
import {thresholdConsoleSignal} from '../dist/m19bis-threshold-control.js';

test('Blender beacons stay at the guard rails and before the gate in both profiles',()=>{
 const p=THRESHOLD;
 for(const low of [false,true]){
  const sites=thresholdBeaconSites(p,low);
  assert.equal(sites.length,low?16:24);
  for(const s of sites){
   assert.ok(s.x>p.start+15&&s.x<p.gate-2);
   assert.ok(Math.abs(s.z-p.z)>4.4&&s.y>p.y+.4);
   assert.equal(thresholdWalk(s.x,p.z).height,p.y);
  }
  assert.ok(sites.filter(s=>s.side===-1).every(s=>sites.some(v=>v.x===s.x&&v.side===1)));
 }
 const faces=Object.values(THRESHOLD_BEACON_MESH).reduce((n,[v,t])=>{
  assert.ok(t.every(i=>i>=0&&i<v.length/3));return n+t.length/3;
 },0);
 assert.ok(faces<500&&faces>300);
});

test('scenery lights do not replace the real console signal or alter shutter clearance',()=>{
 const g=createThresholdGate();
 assert.equal(thresholdConsoleSignal(g).key,'locked');
 g.open();g.step(.1);assert.equal(thresholdConsoleSignal(g).key,'moving');
 for(let i=0;i<8;i++)g.step(.1);
 assert.equal(thresholdConsoleSignal(g).key,'clear');
 for(let i=0;i<25;i++)g.step(.1);
 assert.equal(thresholdConsoleSignal(g).key,'open');
 assert.equal(g.panel.y,THRESHOLD.y+THRESHOLD.travel);
});
