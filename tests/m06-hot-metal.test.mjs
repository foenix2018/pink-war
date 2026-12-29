import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AREAS,buildCollisions,DOORS,INTERACTIONS} from '../dist/m06-layout.js';
import {M06_FURNACE_RINGS,M06_TAP,m06HotMetalVertex} from '../dist/m06-hot-metal.js';
const objects=buildCollisions({open:DOORS.map(d=>d.id)});
const o=objects.find(o=>o.kind==='furnace'),c=objects.find(o=>o.kind==='molten-trough');
test('the casting silhouette stays over its original footprint and below the hall roof',()=>{
  const shell=AREAS.find(a=>a.id==='coulee');
  let last=-Infinity;
  for(const [y,x,z] of M06_FURNACE_RINGS){
    assert.ok(y>last&&y<shell.roof);
    assert.ok(x<o.hx&&z<o.hz);last=y;
  }
  assert.ok(M06_FURNACE_RINGS[4][1]-M06_FURNACE_RINGS.at(-1)[1]>2);
  assert.ok(INTERACTIONS.every(i=>Math.abs(i.x-o.x)>o.hx||Math.abs(i.z-o.z)>o.hz));
});
test('the pour starts at the furnace cut-out and lands within the receiving channel',()=>{
  for(const v of [-1,0,1]){
    let lastY=Infinity,lastZ=-Infinity;
    for(let i=0;i<=100;i++){
      const [x,y,z]=m06HotMetalVertex(i/100,v);
      assert.ok(Math.abs(x)<M06_TAP.mouthHalf);
      assert.ok(y<=lastY+1e-8&&z>=lastZ);
      if(y<1.17){
        assert.ok(Math.abs(x+o.x-c.x)<c.hx-.30);
        assert.ok(Math.abs(z+o.z-c.z)<c.hz-.08);
      }
      lastY=y;lastZ=z;
    }
  }
  const entry=readFileSync(new URL('../dist/niveau6.js',import.meta.url),'utf8');
  const art=readFileSync(new URL('../dist/m06-art.js',import.meta.url),'utf8');
  assert.match(entry,/m06-art\.js\?v=[^']*braise-1/);
  assert.match(art,/revision:'m06-casting-shell-v3'/);
  assert.match(art,/stats\.castingShell=buildM06CastingShell/);
  assert.match(art,/m06HotMetalVertex\(t,/);
});
