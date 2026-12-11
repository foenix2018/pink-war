import test from 'node:test';
import assert from 'node:assert/strict';
import {RECONSTRUCTION_SHELL,addReconstructionFixtures} from '../dist/m20-pixels-reconstruction.js';
import {pixelsCamera} from '../dist/m20-post-credits-rules.js';

const mats=Object.fromEntries(['black','slate','enamel','silver','bronze','rubber','olive','white'].map(k=>[k,k]));
test('rear furnishings leave the chamber, the arm sweep, and every original inspection camera clear',()=>{
 const box=[],cables=[];
 const stats=addReconstructionFixtures(null,mats,(_,...p)=>box.push(p),(_,...p)=>cables.push(p));
 const {centerZ,ringRadius,ringTop,ceiling,backWall}=RECONSTRUCTION_SHELL;
 assert.equal(stats.filterBanks,2);assert.equal(stats.serviceBenches,1);assert.equal(stats.ceilingCradles,1);
 assert.ok(stats.parts<90&&cables.length===4);
 for(const [,x,y,z,w,h,d] of box){
  assert.ok([x,y,z,w,h,d].every(Number.isFinite));
  assert.ok(Math.abs(x)+w/2<3.435&&z-d/2>=backWall-.03);
  if(y-h/2<2.8)assert.ok(Math.abs(x)-w/2>ringRadius+.30);
  for(let t=39.65;t<=55.8;t+=.10){
   const {eye:[cx,cy,cz]}=pixelsCamera(t);
   assert.ok(Math.abs(x-cx)>w/2+.1||Math.abs(y-cy)>h/2+.1||Math.abs(z-cz)>d/2+.1);
  }
  if(Math.abs(x)<.01){
   assert.ok(z===centerZ&&y-h/2<=ringTop&&y+h/2>=ceiling);
  }
 }
 for(const [,pts,r] of cables)for(const [x,y,z] of pts){
  assert.ok(y-r>3.59||Math.abs(x)-r>ringRadius+.30);
  assert.ok(z-r>=backWall-.03);
 }
});
