import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createOperationsArt,CLINIC_PARTITIONS} from '../dist/aegis-operations-art.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {readFileSync} from 'node:fs';
test('the redesigned clinic has three fitted treatment stations and bounded furniture',()=>{
 const art=createOperationsArt(T,new Map(),{low:true}),m=art.snapshot();
 assert.equal(m.clinicalStations,3);assert.equal(m.privacyScreens,2);assert.equal(m.handwash,1);assert.ok(m.commandRelief);
 assert.ok(m.batches<22&&m.triangles<12500);
 const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));extendAegisLayout(l);
 for(const o of CLINIC_PARTITIONS){
  const c=l.colliders.find(x=>x.kind===o.id);
  assert.ok(c&&c.x===o.x&&c.z===o.z&&c.hx===o.w/2&&c.hz===o.d/2&&c.height===o.h);
  assert.ok(c.z+c.hz<-8.45,'clear front aisle');
 }
 const cli=new T.Box3().setFromObject(art.root.children.find(x=>x.name==='AEGIS / clinique'));
 assert.ok(cli.min.x>13.4&&cli.max.x<25.1&&cli.min.z>-11.5&&cli.max.z<-8.5&&cli.max.y<2.8);
 art.dispose();
});
