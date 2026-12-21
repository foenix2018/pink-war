import test from 'node:test';
import assert from 'node:assert/strict';
import {decorateTile,I2_MATERIALS} from '../dist/i2-dressing.js';
import {I2_SORT_BINS,i2SortingBin} from '../dist/i2-sorting-bins.js';
import {zones} from '../dist/signature-story.js';
const get=(fn,...args)=>{const a=[];fn((...p)=>a.push(p),...args);return a;};
test('les casiers remplacent les armoires, jamais un convoyeur ni un accès',()=>{
 const g=zones[1][3],ds={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0]};
 for(const [key,[side,lite]] of Object.entries(I2_SORT_BINS)){
  const [i,j]=key.split(',').map(Number),[u,v]=ds[side];
  assert.equal(g[j][i],'#');
  assert.equal(g[j+v][i+u],'.');
  assert.ok(((13*j+17*i)%7)%3!==0);
  const a=get(decorateTile,g,1,i,j);
  for(const [m,x,y,z,w,h,d] of get(i2SortingBin,side,lite)){
   assert.ok(I2_MATERIALS[m]&&Math.abs(x)+w/2<=1.50001&&Math.abs(z)+d/2<=1.50001&&y-h/2>=0);
   assert.ok(a.some(p=>p[0]===m&&p[1]===i*3+x&&p[2]===y&&p[3]===j*3+z));
  }
 }
});
test('les casiers répétés combinent moins de pièces, sans perdre les voyants et trappes du bas',()=>{
 const a=get(i2SortingBin,'south',0),b=get(i2SortingBin,'south',1);
 assert.ok(b.length<a.length*.8);
 assert.equal(a.filter(p=>p[0]==='amber').length,3);
 assert.equal(b.filter(p=>p[0]==='amber').length,3);
});
