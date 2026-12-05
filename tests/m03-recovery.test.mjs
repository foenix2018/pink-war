import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {M03_RECOVERY as D,m03TrailerPose,m03TrailerHitch} from '../dist/m03-recovery.js';
import {MOVABLE,extraObstacles,VAN_PATH,VAN,INTERACTIONS} from '../dist/m03-layout.js';
import {sectorObstacles} from '../dist/m03-sector.js';

const o=MOVABLE.remorque;
const near=(a,b)=>Math.abs(a-b)<1e-8;
const within=(b,x,y,z,pad=0)=>Math.abs(x-b.x)<b.hx+pad&&Math.abs(z-b.z)<b.hz+pad&&y>b.y&&y<b.y+b.height;
test('M03 recovery reels the visible cable continuously along the unchanged trailer arc',()=>{
 let last=Infinity;
 for(let i=0;i<=100;i++){
  const u=i/100,p=m03TrailerPose(o,u),h=m03TrailerHitch(p),b=D.cableOutlet;
  assert.ok(near(p.x,o.x+u*9)&&near(p.z,o.z-u*9));
  assert.ok(near(p.yaw,.1+u*(Math.PI/2-.1)));
  assert.ok(near(Math.hypot(h.x-p.x,h.z-p.z),D.hitch[0]));
  const length=Math.hypot(h.x-b.x,h.y-b.y,h.z-b.z);
  assert.ok(length<last&&length>2);
  last=length;
 }
 assert.deepEqual(m03TrailerPose(o,1),{x:89,z:-60,yaw:Math.PI/2});
 assert.deepEqual(m03TrailerPose(o,4),m03TrailerPose(o,1));
});
test('M03 recovery cable clears all hard level geometry and the ambulance lane',()=>{
 const meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
 const extra=extraObstacles(),unit=extra.find(b=>b.kind==='recovery-capstan');
 const fixed=sectorObstacles(meta,extra.filter(b=>!['trailer','recovery-capstan'].includes(b.kind)));
 assert.ok(unit&&near(unit.x,D.x)&&near(unit.hx,D.hx)&&near(unit.height,D.height));
 assert.ok(!fixed.some(b=>within(b,unit.x,.12,unit.z,unit.hx)));
 assert.ok(VAN_PATH.every(p=>Math.hypot(p.x-unit.x,p.z-unit.z)>VAN.halfLength+unit.hx));
 const path=INTERACTIONS.find(i=>i.id==='treuil');
 assert.deepEqual([path.x,path.z],[70,-44.4]);
 for(let i=0;i<=100;i+=2){
  const h=m03TrailerHitch(m03TrailerPose(o,i/100)),e=D.cableOutlet;
  for(let j=1;j<100;j++){
   const k=j/100,x=h.x+(e.x-h.x)*k,y=h.y+(e.y-h.y)*k,z=h.z+(e.z-h.z)*k;
   assert.ok(x>80+VAN.halfWidth+.5);
   const hit=fixed.find(b=>within(b,x,y,z,.026));
   assert.ok(!hit,`${i}%: ${hit?.kind} ${hit?.x}, ${hit?.z}`);
  }
 }
});
