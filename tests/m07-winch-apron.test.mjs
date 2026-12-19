import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {terrainHeight} from '../dist/foret.js';
import {attachM07WinchApron,m07WinchApronClear} from '../dist/m07-winch-apron.js';
import {N07_FORD_TREADS} from '../dist/m07-ford.js';
import {INTERACTIONS,M07_CONTROL_MACHINES} from '../dist/m07-layout.js';

test('apron shares the ground plane without extending into the ford treads',()=>{
 for(const t of N07_FORD_TREADS) assert.equal(m07WinchApronClear(t.x,t.z),false);
 const [winch]=M07_CONTROL_MACHINES;
 assert.ok(m07WinchApronClear(winch.x,winch.z));
 assert.ok(m07WinchApronClear(-14,9));
 assert.equal(m07WinchApronClear(-14,10),false);
 assert.equal(m07WinchApronClear(-12.7,8),false);
 const interaction=INTERACTIONS.find(i=>i.id==='treuil');
 assert.deepEqual([interaction.x,interaction.z,interaction.radius],[-14,9,2.6]);
});
function model(low=true){
 const s=new T.Group();
 const a=attachM07WinchApron(T,s,terrainHeight,{low,map:new T.Texture()});
 return {s,a,g:a.mesh.geometry};
}
test('profile is a single indexed draw, within 5 cm of the actual bank',async()=>{
 const {s,a,g}=model();
 assert.equal(await a.ready,true);
 assert.equal(s.children.length,1);
 assert.ok(g.index);
 assert.ok(g.index.count/3<=150);
 let top=-Infinity,bottom=Infinity;
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const h=p.getY(i)-terrainHeight(p.getX(i),p.getZ(i));
  top=Math.max(h,top);bottom=Math.min(h,bottom);
 }
 assert.ok(top>=.042&&top<=.05,top);
 assert.ok(bottom<-.03&&bottom>-.11,bottom);
});
test('both render profiles share geometry, and the station stays grounded',()=>{
 const {g}=model(false),low=model();
 assert.deepEqual(low.g.attributes.position.array,g.attributes.position.array);
 assert.deepEqual(low.g.index.array,g.index.array);
 const [winch]=M07_CONTROL_MACHINES;
 assert.ok(Math.abs(winch.y-terrainHeight(winch.x,winch.z))<.04);
 const down=new T.Raycaster(new T.Vector3(-14,3,9.3),new T.Vector3(0,-1,0));
 assert.ok(down.intersectObject(low.a.mesh).length>0,'apron faces the player');
});
