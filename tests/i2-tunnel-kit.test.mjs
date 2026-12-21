import test from 'node:test';
import assert from 'node:assert/strict';
import {decorateTile,I2_MATERIALS} from '../dist/i2-dressing.js';
import {i2RailMouth,i2RailVisible} from '../dist/i2-tunnel-kit.js';
import {zones} from '../dist/signature-story.js';
test('il y a deux bouches sur la même voie, et les éléments bas laissent passer le convoi',()=>{
 const g=zones[0][3];
 for(const row of [0,g.length-1]){
  assert.equal(g[row][7],'#');
  const mouth=[];i2RailMouth((...p)=>mouth.push(p),21,row*3,row===0?1:-1);
  assert.ok(mouth.some(([m,x,y,z,w,h,d])=>m==='edge'&&d>14));
  for(const [m,x,y,z,w,h,d,_,yaw,r] of mouth){
   assert.ok(I2_MATERIALS[m]&&yaw===0);
   if(y+h/2<.10||Math.abs(z-row*3)>16)continue;
   const xr=(Math.abs(Math.cos(r))*w+Math.abs(Math.sin(r))*h)*.5;
   const yr=(Math.abs(Math.sin(r))*w+Math.abs(Math.cos(r))*h)*.5;
   assert.ok(Math.abs(x-21)-xr>1.367||y-yr>=2.91,JSON.stringify([m,x,y,z,w,h,d,r]));
  }
  const actual=[];decorateTile((...p)=>actual.push(p),g,0,7,row);
  assert.ok(actual.some(p=>p[0]==='amber'));
 }
});
test('le train est conservé pendant toute sa course visible et masqué seulement derrière le recul',()=>{
 for(let z=-28;z<=48;z++)assert.equal(i2RailVisible(z,42),true);
 assert.equal(i2RailVisible(-30,42),false);
 assert.equal(i2RailVisible(61,42),false);
});
