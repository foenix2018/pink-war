import test from 'node:test';
import assert from 'node:assert/strict';
import {decorateTile,I2_MATERIALS} from '../dist/i2-dressing.js';
import {i2ServiceFrame,i2ServiceShutter,i2ServiceProgress} from '../dist/i2-service-kit.js';
import {zones} from '../dist/signature-story.js';
const get=(fn,...args)=>{const a=[];fn((...p)=>a.push(p),...args);return a;};
test('le sas remplace le parement du mur devant X, pas la case de jeu',()=>{
 const g=zones[4][3],i=g[1].indexOf('X');
 assert.equal(g[0][i],'#');
 const wall=get(decorateTile,g,4,i,0);
 assert.ok(wall.some(([k,,,z])=>k==='amber'&&z<0));
 for(const [k,x,y,z,w,h,d] of get(i2ServiceFrame)){
  assert.ok(I2_MATERIALS[k]);
  assert.ok(Math.abs(x)+w/2<=1.5&&z+d/2<=1.52,JSON.stringify([k,x,y,z,w,h,d]));
  assert.ok(wall.some(p=>p[0]===k&&p[1]===i*3+x&&p[2]===y&&p[3]===z));
 }
});
test('les deux vantaux ne sortent pas du mur, même à pleine ouverture',()=>{
 for(const s of [-1,1])for(const old of [0,.5,1])for(const [k,x,,z,w,,d] of get(i2ServiceShutter,s)){
  assert.ok(I2_MATERIALS[k]);
  assert.ok(Math.abs(x+s*(.409+.646*old))+w/2<=1.5);
  assert.ok(1.01+z+d/2<1.38);
 }
});
test('aucune ouverture anticipée et aucun saut d’animation à la reprise',()=>{
 assert.equal(i2ServiceProgress(.9,false,.2),0);
 assert.equal(i2ServiceProgress(0,true,-.1),0);
 assert.ok(i2ServiceProgress(0,true,12)<.13);
 let v=0;for(let i=0;i<60;i++)v=i2ServiceProgress(v,true,1/60);
 assert.equal(v,1);
});
