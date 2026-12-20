import test from 'node:test';
import assert from 'node:assert/strict';
import {zones,topics,evidence} from '../dist/signature-story.js';
for(const [name,,,grid] of zones)test('I2 · '+name,()=>{
 const w=grid[0].length,s=grid.join('');
 assert.equal(w,15);
 assert.ok(grid[0]===grid.at(-1)&&/^#+$/.test(grid[0]));
 for(const r of grid)assert.ok(r.length===w&&r[0]==='#'&&r.at(-1)==='#');
 for(const k of 'SABX')assert.equal(s.split(k).length,2);
 const path=new Set([s.indexOf('S')]);
 for(const i of path)for(const d of [1,-1,w,-w])if(s[i+d]!=='#')path.add(i+d);
 assert.equal(path.size,s.replaceAll('#','').length);
 if(name===zones[0][0])assert.ok(grid.slice(1,-1).every(row=>row[7]==='.'));
});
test('I2 · deux pièces et quatre thèmes',()=>{
 assert.equal(evidence.length,2);assert.equal(topics.length,4);
 for(const [,lines] of topics)for(const line of lines)assert.equal(line.length,4);
});
