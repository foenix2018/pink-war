import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import * as T from '../dist/vendor/three.module.min.js';
import {fitM03RelayGlass} from '../dist/m03-booth-glass.js';

test('five separated panes export as genuine glass, with an alpha fallback only on portable quality',()=>{
  const b=readFileSync(new URL('../dist/assets/m03-reconstruction/relais.glb',import.meta.url));
  const d=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
  const names=d.nodes.filter(n=>/^PW_RelayGlass(?:[._]\d+)?$/.test(n.name||''));
  const allMeshes=(n)=>n.mesh!==undefined?[n]:n.children?.flatMap(i=>allMeshes(d.nodes[i]))??[];
  assert.equal(names.length,5);
  for(const n of names)assert.ok(allMeshes(n).some(m=>d.meshes[m.mesh].primitives.some(p=>d.materials[p.material].extensions?.KHR_materials_transmission?.transmissionFactor>.8)));
  for(const compact of [false,true]){
    const a=new T.Group(),p=new T.Group();
    p.name='PW_RelayGlass.003';
    const pane=new T.MeshPhysicalMaterial({transmission:.92}),screen=new T.MeshPhysicalMaterial({transmission:.3});
    p.add(new T.Mesh(new T.PlaneGeometry(),pane));a.add(p,new T.Mesh(new T.PlaneGeometry(),screen));
    assert.equal(fitM03RelayGlass(a,{compact}),1);
    assert.equal(pane.transmission,compact?0:.92);
    assert.equal(pane.depthWrite,!compact);
    assert.equal(screen.transmission,.3);
  }
});
test('ceiling, wall, deck and controls have their own construction details and retain the current mission anchors',()=>{
  const src=readFileSync(new URL('../art/m03-reconstruction/build_relay.py',import.meta.url),'utf8');
  for(const entry of ['cassette de plafond','parement de cabine en tôle','plaque de plancher acier sablé','télémétrie affichée','gaine vers le mur'])assert.ok(src.includes(entry),entry);
  const a=JSON.parse(readFileSync(new URL('../dist/assets/m03-reconstruction/relais.json',import.meta.url)));
  assert.equal(a.bundles.relais.colliders.length,2);
  assert.ok(a.landmarks.relais&&a.landmarks.balise);
  assert.ok(a.lights.some(l=>l.id==='A3 lumière du poste'));
});
