import test from 'node:test';
import assert from 'node:assert/strict';
import {i2Conveyor} from '../dist/i2-conveyor-kit.js';
import {I2_MATERIALS,decorateTile} from '../dist/i2-dressing.js';
import {zones} from '../dist/signature-story.js';
const pieces=(kind,seed)=>{const a=[];i2Conveyor((...x)=>a.push(x),kind,seed);return a;};
test('scanner has 11 rollers, individual LEDs and three protected cable feeds per side',()=>{
 const p=pieces('scanner',2);
 assert.equal(p.filter(x=>x[7]==='roller'&&x[4]>2).length,11);
 assert.equal(p.filter(x=>x[0]==='teal').length,10);
 assert.ok(p.length<=130);assert.ok(new Set(p.map(x=>x[0]+'/'+(x[7]??'box'))).size<=18);
 assert.ok(p.every(([m,x,y,z,w,h,d])=>Object.hasOwn(I2_MATERIALS,m)&&[x,y,z,w,h,d].every(Number.isFinite)&&Math.abs(x)+w/2<=1.5&&Math.abs(z)+d/2<=1.5));
});
test('repeat scanners keep all rollers and reduce geometry by more than half',()=>{
 const p=pieces('scanner-lite',2);
 assert.equal(p.filter(x=>x[7]==='roller'&&x[4]>2).length,11);
 assert.ok(p.length<=pieces('scanner',2).length*.5);
});
test('suspended conveyor stays entirely above the existing crawl clearance',()=>{
 const p=pieces('overhead',0);assert.ok(p.length<=120);
 assert.ok(p.every(([,x,y,z,w,h,d])=>y-h/2>=1.12&&Math.abs(x)+w/2<=1.5&&Math.abs(z)+d/2<=1.5));
 assert.equal(p.filter(x=>x[7]==='roller'&&x[4]>2).length,11);
});
test('existing conveyor tiles use the revised kit without adding geometry to safe passages',()=>{
 let scanned=0,crawl=0;
 for(const [s,zone] of zones.entries())for(const [j,row] of zone[3].entries())for(const [i,tile] of [...row].entries()){
  const p=[];decorateTile((...x)=>p.push(x),zone[3],s,i,j);
  const conveyor=p.some(x=>x[7]==='roller'&&x[4]>2);
  if(tile==='T'){assert.ok(conveyor);++crawl;}
  else if(conveyor){assert.equal(s,1);assert.equal(tile,'#');++scanned;}
 }
 assert.ok(scanned>0&&crawl>0);
});
