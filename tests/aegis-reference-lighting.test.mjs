import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createAegisReferenceLighting,AEGIS_REFERENCE_ZONES as Z} from '../dist/aegis-reference-lighting.js';
import {COURTYARD_SHAFT,REFUGE_SUN_DIRECTION} from '../dist/aegis-resistance-layout.js';
import {REFUGE_DECKS} from '../dist/aegis-refuge-layout.js';
test('les trois parements restent sur leurs plateformes et n’ajoutent aucune marche',()=>{
 assert.deepEqual(Z.map(p=>p.id),['cour','galerie','foyer']);
 for(const p of Z){
  const d=REFUGE_DECKS.find(x=>p.x1>=x.x1&&p.x2<=x.x2&&p.z1>=x.z1&&p.z2<=x.z2&&p.y-x.y>0&&p.y-x.y<.08);
  assert.ok(d,p.id);
 }
});
test('la collerette laisse libre le rayon du puits et le faisceau se cache en vue écorchée',()=>{
 for(const low of [false,true]){
  const root=new T.Group(),m=new T.MeshStandardMaterial(),lamps=[],solids=[];
  const lit=createAegisReferenceLighting(T,root,{low,steel:m,metal:m,dark:m,pink:m,warm:m,neutralWork:m,box:(...x)=>solids.push(x),beam:()=>{},fixture:()=>{},lamps});
  const {x,z,throat,treeFloor}=COURTYARD_SHAFT,air=root.children[1],rings=air.children.filter(o=>o.isMesh&&!o.material.transparent);
  assert.equal(rings.length,3);
  for(const o of rings){
   assert.ok(o.geometry.parameters.radius-o.geometry.parameters.tube>2.97);
   assert.ok(Math.abs(o.position.y-throat)<.4);
  }
  lit.update({x,z,elevation:treeFloor});
  const spot=air.children.find(o=>o.isSpotLight&&o.intensity>0);
  assert.ok(spot);
  const tilt=spot.position.clone().sub(spot.target.position).normalize();
  assert.ok(tilt.distanceTo(new T.Vector3(...REFUGE_SUN_DIRECTION).normalize())<1e-10);
  lit.setCutaway(true);lit.update({x,z,elevation:treeFloor});
  assert.ok(!air.visible&&air.children.every(o=>!o.isSpotLight||o.intensity===0));
  assert.equal(lit.stats().rayPlanes,0);assert.ok(lit.stats().volume);assert.equal(lit.stats().galleryBays,7);
  assert.ok(solids.filter(o=>o[6]>3).every(o=>o[2]>=3.45||o[2]<.1));
  lit.dispose();assert.equal(root.children.length,0);m.dispose();
 }
});
test('the decorative canopy and its fixtures never cross the upper apartment stair opening',async()=>{
 const {HOME_STAIR_CLEARANCE:c}=await import('../dist/aegis-upper-gallery-layout.js');
 for(const low of [false,true]){
  const root=new T.Group(),m=new T.MeshStandardMaterial(),lamps=[],solid=[];
  const lit=createAegisReferenceLighting(T,root,{low,steel:m,metal:m,dark:m,pink:m,warm:m,neutralWork:m,
   box:(_,x,y,z,w,h,d)=>solid.push({x,y,z,w,h,d}),
   beam:()=>{},fixture:(x,y,z,w)=>solid.push({x,y,z,w:w+.20,h:.17,d:.22}),lamps});
  for(const s of solid.filter(s=>s.z+s.d/2>12.55&&s.z-s.d/2<14.45&&s.y>2.475&&s.y<5))
   assert.ok(s.x+s.w/2<=c.x1+.001||s.x-s.w/2>=c.x2-.001,JSON.stringify(s));
  lit.dispose();m.dispose();
 }
});
