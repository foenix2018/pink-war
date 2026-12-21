import test from 'node:test';
import assert from 'node:assert/strict';
import {i2PlatformCanopy,I2_PLATFORM_ANCHORS} from '../dist/i2-platform-kit.js';
import {I2_MATERIALS} from '../dist/i2-dressing.js';
import {zones} from '../dist/signature-story.js';
const get=(g)=>{const a=[],lights=[];i2PlatformCanopy((...p)=>a.push(p),(...p)=>lights.push(p),g);return {a,lights};};
test('les ancrages restent dans les cellules pleines et le gabarit du convoi reste dégagé',()=>{
 const g=zones[0][3],{a}=get(g),tall=[];
 for(const [m,x,y,z,w,h,d,shape,turn,roll] of a){
  assert.ok(I2_MATERIALS[m]&&turn===0);
  const radiusX=Math.abs(Math.cos(roll))*w*.5+Math.abs(Math.sin(roll))*h*.5;
  assert.ok(Math.abs(x-21)-radiusX>1.39);
  const lowest=y-(Math.abs(Math.sin(roll))*w+Math.abs(Math.cos(roll))*h)*.5;
  if(lowest<2.8){
   assert.equal(g[Math.round(z/3)][Math.round(x/3)],'#');
   assert.ok(I2_PLATFORM_ANCHORS.includes(Math.round(z/3)));
   if(h===3.90)tall.push([x,z].join(','));
  }
 }
 assert.equal(tall.length,4);assert.equal(new Set(tall).size,4);
});
test('les LED sont sous l’abri et aucune structure n’est ajoutée si les ancrages sont absents',()=>{
 const g=zones[0][3],{a,lights}=get(g);
 assert.equal(lights.length,4);
 assert.equal(a.filter(p=>p[0]==='white').length,4);
 assert.deepEqual(get(['#']),{a:[],lights:[]});
});
