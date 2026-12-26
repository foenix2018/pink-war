import test from 'node:test';
import assert from 'node:assert/strict';
import {SOURCES,mix,locate,FILES} from '../dist/m19bis-acoustics.js';
const p=(x,z,elevation)=>({x,z,elevation});
test('authored machinery sites and license-reused files',()=>{
 assert.equal(SOURCES.length,27);
 assert.equal(SOURCES.filter(s=>s.kind==='server').length,14);
 assert.equal(SOURCES.filter(s=>s.kind==='turbine').length,2);
 assert.equal(SOURCES.filter(s=>s.kind==='machine').length,8);
 assert.equal(SOURCES.filter(s=>s.kind==='vent').length,3);
 assert.equal(Object.keys(FILES).length,4);
});
test('physical audio follows player room, not just z and capped at two emitters',()=>{
 for(const [x,z,y,room,kind] of [[15,-214,-3.03,'forge','machine'],[27.6,-281,-3.07,'bassin','turbine'],[27.5,-320,-3.11,'galeries','vent'],[91,-355,46.89,'cathedrale','server'],[160,-340,46.89,'usine','machine']]){
  assert.equal(locate(x,z),room);
  const a=mix(p(x,z,y),0,{}); assert.ok(a.sources.length>0&&a.sources.length<=2,room);
  assert.ok(a.sources.every(s=>s.kind===kind),room);
 }
 assert.equal(mix(p(-2,23.5,7),0,{}).sources.length,0);
 assert.equal(mix(p(53,-342,46.89),0,{}).sources.length,0);
 assert.equal(mix(p(375,-344,46.89),0,{}).sources.length,0);
});
test('occlusion attenuates nearby recording without altering geometry',()=>{
 const player=p(27.5,-320,-3.11),a=mix(player,0,{}).sources[0];
 const b=mix(player,0,{trace:()=>.5,obstacles:[{height:3}]}).sources[0];
 assert.equal(b.id,a.id);assert.equal(b.level,a.level*.25);assert.equal(b.filter,850);
});
