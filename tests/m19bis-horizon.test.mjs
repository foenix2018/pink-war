import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {attachCitadelDischarges,buildCitadelHorizon,N19_DISTANT_ANCHORS} from '../dist/m19bis-horizon.js';
import {GRID,height,START} from '../dist/m19bis-layout.js';

test('single N19 backdrop avoids invoking a shadowed identifier',()=>{
 const approach=readFileSync(new URL('../dist/m19bis-approach.js',import.meta.url),'utf8');
 assert.equal(approach.match(/attachCloudFallback\(T,scene,19/g)?.length,1);
 assert.doesNotMatch(approach,/clouds\(T,low\)|new T\.SphereGeometry\(470,32,16\)/);
 assert.match(approach,/discharges\.update\(t,!!reduced\?\.matches\)/);
});
test('horizon connects to the existing terrain from below and leaves all routes uncovered',()=>{
 const scene=new T.Scene(),h=buildCitadelHorizon(T,{grid:GRID,height,low:true});
 h.updateMatrixWorld(true);scene.add(h);
 const down=(x,z)=>new T.Raycaster(new T.Vector3(x,260,z),new T.Vector3(0,-1,0)).intersectObject(h);
 assert.equal(down(START.x,START.z).length,0);
 assert.ok(down(10,-405).length>0,'the valley continues underneath the citadel');
 assert.ok(down(10,-405).every(h=>h.point.y < -41),'citadel interiors do not get a cosmetic ceiling');
 assert.ok(down(GRID.max+3,32).length>0,'rock continues directly past the grid');
 assert.ok(down(GRID.max+138,20).length>0,'fog folds into terrain');
 let seen=0;
 const p=h.geometry.attributes.position,N=h.geometry.attributes.normal;
 for(let i=0;i<160;i++){
  const x=p.getX(i),z=p.getZ(i);
  if(z>=GRID.min&&z<=GRID.max&&x>=GRID.min&&x<=GRID.max)
   assert.ok(p.getY(i)<height(x,z)-2.4);
  if(N.getY(i)>.1)seen++;
 }
 assert.ok(seen>130);
 assert.ok(h.geometry.index.count/3<=2200);
 assert.equal(h.castShadow,false);
});
test('new N19 world bolts replace continuous streaks, never flash together and heed reduced motion',()=>{
 const scene=new T.Scene(),fx=attachCitadelDischarges(T,scene,{low:true});
 assert.equal(fx.group.children.length,N19_DISTANT_ANCHORS.length);
 assert.ok(fx.group.children.every(o=>o.isMesh&&!o.isLine&&!o.castShadow));
 fx.update(0);assert.ok(fx.group.children.every(e=>!e.visible));
 fx.update(3.83);assert.equal(fx.group.children.filter(e=>e.visible).length,1);
 fx.update(6.91);assert.equal(fx.group.children.filter(e=>e.visible).length,1);
 fx.update(6.91,true);assert.ok(fx.group.children.every(e=>!e.visible));
 fx.dispose();assert.equal(scene.children.length,0);
});
