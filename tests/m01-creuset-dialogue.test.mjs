import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCreusetRadio} from '../dist/m01-creuset-dialogue.js';

test('Gaby and Carla voice their fear distinctly and only once per encounter',()=>{
 const runs=['ghju','lylu'].map(hero=>{
  const lines=[],moods=[],r=createCreusetRadio(hero,(who,text)=>lines.push([who,text]),mood=>moods.push(mood));
  assert.equal(r.launch('cerbere',12),true);assert.equal(r.launch('cerbere',13),false);
  r.tick(16.99);assert.equal(lines.length,1);assert.deepEqual(moods,['inquiet']);
  r.tick(17);assert.equal(lines.length,2);assert.equal(r.protecting(18),true);assert.equal(r.protecting(21),false);
  assert.match(lines[0][1],/peur/);
  r.launch('passerelles',22);r.interrupt();r.tick(30);assert.equal(lines.length,3);
  assert.equal(r.launch('passerelles',31),false);
  return lines;
 });
 assert.equal(runs[0][0][0],'Gaby');assert.equal(runs[0][1][0],'GHJU');
 assert.equal(runs[1][0][0],'Carla');assert.equal(runs[1][1][0],'LYLU');
 assert.notEqual(runs[0][0][1],runs[1][0][1]);
});
