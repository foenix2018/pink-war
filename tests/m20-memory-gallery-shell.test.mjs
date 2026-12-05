import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {BRIDGES,buildCollisions} from '../dist/m20-layout.js';
import {planM20MemoryGallery,attachM20MemoryGallery} from '../dist/m20-memory-gallery-shell.js';
test('six spans stay on the connector and preserve headroom and aisle',()=>{
 const p=planM20MemoryGallery(BRIDGES);
 assert.equal(p.link.id,'link-3');assert.equal(p.stations.length,6);
 assert.ok(p.stations.every(x=>x>p.link.x1+20&&x<p.link.x2-20));
 for(const [z,y] of [...p.outline,...p.inside])if(Math.abs(z)<p.half)assert.ok(y>3.75);
});
test('the gallery replaces overhead strips with bounded material groups without changing collisions',()=>{
 const root=new T.Group(),M={pink:new T.MeshBasicMaterial()};
 const c=JSON.stringify(buildCollisions()),p=attachM20MemoryGallery(T,root,BRIDGES,M);
 assert.equal(p.stats.portals,6);assert.ok(p.stats.batches<=5&&p.stats.triangles<700);
 for(const o of root.children)assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
