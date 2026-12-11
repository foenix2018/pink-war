import test from 'node:test';
import assert from 'node:assert/strict';
import {CORRIDOR_SUPPORTS,addCorridorFixtures} from '../dist/m20-pixels-corridor.js';
const mats=Object.fromEntries(['black','slate','enamel','silver','bronze','rubber','olive'].map(k=>[k,k]));
test('corridor supports stay on the original envelope and do not enter the door sweep',()=>{
 const box=[],cables=[];
 const stats=addCorridorFixtures(null,mats,(_,...p)=>box.push(p),(_,...p)=>cables.push(p));
 const {wallInside,ceiling,openingZ,glassZ}=CORRIDOR_SUPPORTS;
 assert.equal(stats.panels,4);assert.equal(cables.length,8);
 assert.ok(stats.parts<135);
 assert.ok(box.every(p=>p.slice(1).every(Number.isFinite)));
 for(const [,pts,r] of cables)for(const [x,y,z] of pts){
  assert.ok(Math.abs(x)+r<wallInside&&Math.abs(x)-r>1.58);
  assert.ok(z-r>openingZ+.246&&y+r<ceiling);
 }
 for(const [,x,y,z,w,h,d] of box){
  assert.ok(Math.abs(z-openingZ)-d/2>.23);
  if(z<glassZ+.35&&y>0.3&&y<2.75)assert.ok(Math.abs(x)-w/2>1.21);
  if(z>openingZ+.2&&Math.abs(x)<.1)assert.ok(y+h/2<.036&&y-h/2<=0);
 }
 const top=box.filter(([,x,y,z,w,h])=>h===.087&&Math.abs(x)<.75);
 assert.equal(top.length,8);
 assert.ok(top.every(([,x,y,z,w,h])=>y+h/2>=ceiling));
});
