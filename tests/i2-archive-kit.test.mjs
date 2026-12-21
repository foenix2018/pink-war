import test from 'node:test';
import assert from 'node:assert/strict';
import {decorateTile,I2_MATERIALS} from '../dist/i2-dressing.js';
import {i2ArchiveRack} from '../dist/i2-archive-kit.js';
import {zones} from '../dist/signature-story.js';
const get=(fn,...args)=>{const a=[];fn((...p)=>a.push(p),...args);return a;};
test('les rayonnages restent intégralement dans les cellules occupées et utilisent les matériaux partagés',()=>{
 const g=zones[3][3];
 let count=0;
 for(let j=1;j<g.length-1;j++)for(let i=1;i<g[j].length-1;i++){
  if(g[j][i]!=='#')continue;
  const actual=get(decorateTile,g,3,i,j);
  for(const [m,x,y,z,w,h,d] of get(i2ArchiveRack,g,i,j)){
   assert.ok(I2_MATERIALS[m]&&Math.abs(x)+w/2<=1.50001&&Math.abs(z)+d/2<=1.50001&&y-h/2>=0);
   assert.ok(actual.some(p=>p[0]===m&&p[1]===i*3+x&&p[2]===y&&p[3]===j*3+z));
  }
  count++;
 }
 assert.ok(count>25);
});
test('les étagères et les dossiers sont présents quelle que soit l’orientation du couloir',()=>{
 const alongZ=['###','#.#','###','#.#','###'],alongX=['###','###','.#.','###','###'];
 const a=get(i2ArchiveRack,alongZ,1,2),b=get(i2ArchiveRack,alongX,1,2);
 assert.ok(a.some(([m,x,y,z])=>m==='offwhite'&&Math.abs(z)>1.42));
 assert.ok(b.some(([m,x,y,z])=>m==='offwhite'&&Math.abs(x)>1.42));
 assert.equal(a.length,b.length);
});
