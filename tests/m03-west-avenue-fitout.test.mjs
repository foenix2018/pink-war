import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {makeM03WestAvenueFitout} from '../dist/m03-west-avenue-fitout.js';

test('les équipements de rue forment quatre lots et ne touchent pas la trajectoire',()=>{
 const g=makeM03WestAvenueFitout(T);g.updateMatrixWorld(true);
 assert.equal(g.children.length,4);
 assert.ok(g.children.reduce((n,m)=>n+m.geometry.index.count/3,0)<5000);
 const hit=(p,d,n)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,n).intersectObject(g,true);
 for(const x of [-9.0,-7.0,-4.3])for(const y of [.23,.90,1.66])
  assert.equal(hit([x,y,1],[0,0,-1],24.5).length,0,[x,y]);
 const drain=hit([-8.297,.3,-14.26],[0,-1,0],.25)[0];
 assert.ok(drain.point.y>.134&&drain.point.y<.144);
 const lid=hit([-10.35,1.94,-6.69],[-1,0,0],.7);
 assert.ok(lid.some(h=>h.object.name.endsWith('zinc')));
});
