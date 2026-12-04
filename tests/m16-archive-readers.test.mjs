import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {MACHINES,INTERACTIONS} from '../dist/m16-layout.js';
import {MEMORY_READER_CASSETTES,MEMORY_READER_TABLE,createMemoryReaders} from '../dist/m16-archive-readers.js';

test('both archive carriers are attached to the original table with no approach change',()=>{
 const table=MACHINES.find(v=>v.material==='memory-table');
 assert.equal(table.x,MEMORY_READER_TABLE.x);assert.equal(table.y,MEMORY_READER_TABLE.y);assert.equal(table.z,MEMORY_READER_TABLE.z);
 for(const d of MEMORY_READER_CASSETTES){
  assert.ok(Math.abs(d.x-table.x)+.63<table.w/2);
  assert.ok(INTERACTIONS.find(s=>s.id===d.id));
 }
 const root=new T.Group(),steel=new T.MeshStandardMaterial(),reader=createMemoryReaders(T,root,{steel},{compact:true});
 const b=new T.Box3().setFromObject(root,true);
 assert.ok(b.min.x>=table.x-table.w/2&&b.max.x<=table.x+table.w/2);
 assert.ok(b.min.z>=table.z-table.d/2&&b.max.z<=table.z+table.d/2);
 assert.ok(b.min.y>=table.y+1.23&&b.max.y<table.y+1.69);
 assert.ok(reader.stats().triangles<2300&&reader.stats().batches===8);
 reader.setDone('car',true);
 assert.deepEqual(reader.stats().read,['car']);
 reader.setDone('gab',true);reader.setDone('car',false);
 assert.deepEqual(reader.stats().read,['gab']);
 reader.dispose();assert.equal(root.children.length,0);steel.dispose();
});
