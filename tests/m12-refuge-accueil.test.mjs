import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m12ReceptionPlan,attachM12Reception,M12_RECEPTION_RAIN_ROOF} from '../dist/m12-refuge-accueil.js';
import {rainCoverHeight} from '../dist/weather-world-audio.js';
import {SOUTH_PORTAL as P} from '../dist/m12-refuge-shell-plan.js';

test('the reception cantilever preserves the full original clearance, using the existing two lights',()=>{
 for(const compact of [false,true]){
  const {blocks,lamps,attachments,outcrops}=m12ReceptionPlan({compact});
  for(const {at:[x,y],w,t} of blocks){
   const clearance=y-t*.5-P.y, distance=Math.abs(x-P.x)-w*.5;
   assert.ok(clearance>=6.72||distance>5.91||t<=.022&&clearance>=0);
  }
  assert.equal(lamps.length,2);
  assert.equal(blocks.filter(b=>b.material==='ivory'&&b.at[1]>10).length,6);
  assert.ok(blocks.filter(b=>b.material==='signal').every(b=>b.w<.055));
  assert.ok(attachments.every(([a,b])=>Math.abs(a[2]-P.z)<P.depth*.5&&b[2]-a[2]>2));
  assert.ok(outcrops.every(o=>Math.abs(o.origin[0]-P.x)>8.9));
 }
 assert.ok(m12ReceptionPlan({compact:true}).blocks.length<m12ReceptionPlan().blocks.length);
});

test('outcrops emerge from below the deck, maintain the open silhouette and add under 160 triangles',()=>{
 const mats={steel:new T.MeshStandardMaterial(),concrete:new T.MeshStandardMaterial(),rock:new T.MeshStandardMaterial()};
 const group=new T.Group();
 const a=attachM12Reception(T,group,{box(){},beam(){},light(){},mats},{compact:true});
 assert.equal(a.outcrops,2);
 let tris=0;
 for(const object of group.children){
  const g=object.geometry,p=g.attributes.position;
  g.computeBoundingBox();const {min,max}=g.boundingBox;
  assert.ok(min.y<P.y-4&&max.y>P.y+3&&max.y<P.y+4.7);
  assert.ok(min.x>P.x+5.91||max.x<P.x-5.91);
  assert.ok(p.array.every(Number.isFinite));
  tris+=g.index.count/3;
 }
 assert.equal(tris,144);
 a.dispose();assert.equal(group.children.length,0);
 mats.steel.dispose();mats.concrete.dispose();mats.rock.dispose();
});

test('only the new canopy footprint shelters rain particles',()=>{
 const r=M12_RECEPTION_RAIN_ROOF;
 assert.equal(rainCoverHeight(r.x,r.z,P.y+1.6,[r]),r.y);
 assert.equal(rainCoverHeight(r.x,r.z+r.hz+.1,P.y+1.6,[r]),Infinity);
});
