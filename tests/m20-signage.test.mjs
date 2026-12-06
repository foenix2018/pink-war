import test from 'node:test';
import assert from 'node:assert/strict';
import {M20_GATE_SIGNS,M20_GATE_PLATE,M20_MEMORIAL_TEXT,M20_MEMORIAL_PLATE} from '../dist/m20-signage.js';
import {GATES,STORY_PROPS} from '../dist/m20-layout.js';
import {armoredGateParts} from '../dist/armored-gate-parts.js';

test('only two frontal navigation plates, on actual fixed exit headers',()=>{
 assert.deepEqual(Object.keys(M20_GATE_SIGNS),['gate-refuge','gate-exit']);
 for(const id of Object.keys(M20_GATE_SIGNS)){
  assert.equal(GATES.find(g=>g.id===id).axis,'z');
  const p=M20_GATE_PLATE;
  const h=armoredGateParts().fixed.find(b=>b.x===0&&b.y===4.73&&b.z>0);
  assert.ok(p.y-p.height/2>h.y-h.h/2&&p.y+p.height/2<h.y+h.h/2);
  assert.ok(p.z-(h.z+h.d/2)<.024&&p.z>=h.z+h.d/2);
  assert.ok(p.width<h.w);
 }
});
test('the one narrative inscription is on the memorial crossbar',()=>{
 assert.match(M20_MEMORIAL_TEXT,/GABRIELLE.*CARLA/);
 assert.equal(STORY_PROPS.filter(x=>x.kind==='memorial').length,1);
 assert.ok(M20_MEMORIAL_PLATE.width<3.32&&M20_MEMORIAL_PLATE.height<.22);
});
