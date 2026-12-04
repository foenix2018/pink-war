import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m03ServiceEnvelopePlans,m03EnvelopeFaces,buildM03ServiceEnvelopes} from '../dist/m03-service-envelopes.js';

test('canopies attach to solid existing piers and keep both street-level openings clear',()=>{
 const meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
 for(const p of m03ServiceEnvelopePlans()){
  assert.ok(p.anchors[0]<p.opening[0]&&p.anchors[1]>p.opening[1]);
  assert.ok(p.skin[0][0]<p.anchors[0]&&p.skin.at(-1)[0]>p.anchors[1]);
  for(const z of p.anchors){
   assert.ok(meta.colliders.some(o=>o.label==='structure'&&(p.side>0?o.x2:o.x1)===p.wall&&z>o.z1&&z<o.z2&&o.y2>6));
  }
  for(const {points} of m03EnvelopeFaces(p))for(const [x,y,z] of points){
   assert.ok(p.side*(x-p.wall)>=-.00001&&p.side*(x-p.wall)<=p.projection+.00001);
   assert.ok(y>4.6&&z>=p.skin[0][0]&&z<=p.skin.at(-1)[0]);
   if(p.id==='annexe')assert.ok(y>6.52, 'keep the baked 6.52 m service deck clear');
  }
 }
});

test('both different profiles have solid top, underside and rim, in four reused material batches',()=>{
 const root=new T.Group();
 const M={paint:new T.MeshStandardMaterial(),container:[new T.MeshStandardMaterial()],dark:new T.MeshStandardMaterial(),galva:new T.MeshStandardMaterial()};
 const r=buildM03ServiceEnvelopes(T,root,{M,low:true});
 assert.equal(r.buildings,2);assert.equal(r.batches,4);assert.equal(r.panels,74);
 assert.ok(r.triangles<=300&&r.triangles>r.panels);
 root.traverse(m=>{if(m.isMesh){
  assert.equal(m.castShadow,false);
  const n=m.geometry.attributes.normal;
  for(let i=0;i<n.count;i++)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.95);
  m.geometry.dispose();
 }});
 for(const m of Object.values(M).flat())m.dispose();
});
