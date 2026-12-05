import test from 'node:test';
import assert from 'node:assert/strict';
import {courtEntryProfiles,attachM04CourtEntryProfiles} from '../dist/m04-court-entry-profiles.js';
import {buildCollisions} from '../dist/m04-layout.js';
const walls=buildCollisions();
test('the hall roofs stay under the old wall cap and above the existing doors and cable trays',()=>{
 const shapes=courtEntryProfiles(walls);
 assert.deepEqual(shapes.map(x=>x.faces.length),[23,20]);
 for(const [i,s] of shapes.entries())for(const {pts} of s.faces)for(const [x,y,z] of pts){
  assert.ok(y>=5.05&&y<7.7);
  assert.ok(z>22.7&&z<33.3);
  assert.ok(i===0?x>-40&&x<-38.2:x<40&&x>38.4);
 }
 assert.deepEqual(courtEntryProfiles([]),[]);
});
test('both continuous forms enter the existing material batches with finite faces',()=>{
 const M={steel:1,plate:2,blue:3,dark:4},calls=[];
 assert.deepEqual(attachM04CourtEntryProfiles(walls,M,(...q)=>calls.push(q)),{entries:2,triangles:86});
 for(const [m,o,u,v,tri] of calls){
  assert.ok(Object.values(M).includes(m));assert.equal(tri,true);
  assert.ok([...o,...u,...v].every(Number.isFinite));
  assert.ok(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-5);
 }
});
