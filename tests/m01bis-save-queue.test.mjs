import test from 'node:test';
import assert from 'node:assert/strict';
import {createM01SaveQueue} from '../dist/m01bis-save.js';

function setup(){
 let id=0,kit=12;
 const pending=new Map(),written=[];
 const q=createM01SaveQueue(()=>written.push(kit),{
  schedule(fn){pending.set(++id,fn);return id;},
  cancel(key){pending.delete(key);}
 });
 return {pending,written,q,shot(){--kit;q.queue();},tick(){const [key,fn]=pending.entries().next().value;pending.delete(key);fn();}};
}

test('multiple shots only persist the newest ammo once per burst window',()=>{
 const f=setup();
 f.shot();f.shot();f.shot();
 assert.equal(f.pending.size,1);
 assert.deepEqual(f.written,[]);
 f.tick();
 assert.deepEqual(f.written,[9]);
 f.shot();f.tick();
 assert.deepEqual(f.written,[9,8]);
});

test('a checkpoint commits immediately, cancelling a redundant queued snapshot',()=>{
 const f=setup();
 f.shot();f.q.flush();
 assert.deepEqual(f.written,[11]);
 assert.equal(f.pending.size,0);
 f.q.flushPending();
 assert.deepEqual(f.written,[11]);
});

test('leaving or hiding the game preserves the latest in-flight snapshot',()=>{
 const f=setup();
 f.shot();f.shot();f.q.flushPending();f.q.flushPending();
 assert.deepEqual(f.written,[10]);
 assert.equal(f.pending.size,0);
});
