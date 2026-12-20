import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildCreusetWorld} from '../dist/m01-creuset-director-world.js';
import {controlDesk} from '../dist/m01-creuset-control-desk-data.js';

test('shutdown desk uses the original collision and one shared live display',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const node=w.stations[4].controls[0];
 const [p,, ,tri,s]=controlDesk;
 assert.equal(Math.min(...p.filter((_,i)=>i%3===1)),0);
 assert.ok(tri.length/3<80);
 assert.equal(s.length,4);
 assert.ok(s.every(([,y])=>y>1.1&&y<1.38));
 const live=w.rooms[4].children.filter(x=>x.name==='Contrôle · consoles / affichage');
 assert.equal(live.length,1);
 const tex=live[0].material.map,pixels=tex.image.data.slice(),v=tex.version;
 assert.ok(w.solids.some(b=>Math.abs(b.x-node.x-.30)<1e-6&&Math.abs(b.z-node.z-.78)<1e-6&&b.height===1.02));
 w.update(1,4,{foundryActive:true});assert.equal(tex.version,v);
 w.update(2,5,{foundryActive:false});assert.equal(tex.version,v+1);assert.notDeepEqual(tex.image.data,pixels);
 w.update(3,5,{foundryActive:false});assert.equal(tex.version,v+1);
});
