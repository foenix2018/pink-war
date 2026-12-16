import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {fitM03FreightGlass} from '../dist/m03-booth-glass.js';

test('true panes export independently; only their portable render uses an alpha fallback',()=>{
 const base=new URL('../dist/assets/m03-reconstruction/',import.meta.url);
 const manifest=JSON.parse(readFileSync(new URL('terminus.json',base)));
 const binary=readFileSync(new URL('gare.glb',base));
 const g=JSON.parse(binary.subarray(20,20+binary.readUInt32LE(12)));
 assert.equal(manifest.bundles.gare.bytes,binary.length);
 const names=g.nodes.map(o=>o.name||'');
 assert.equal(names.filter(n=>/^PW_RailCabGlass(?:[._]\d+)?$/.test(n)).length,2);
 assert.ok(names.some(n=>n.startsWith('PW_Train_')&&n.includes('vitrage feuilleté bleuté')));
 assert.ok(names.includes('PW_GareDalleFret')&&names.includes('PW_GareVoieAcces'));
 assert.ok(names.some(n=>n.startsWith('PW_Rampe_')));
 assert.ok(g.materials.some(m=>m.name==='Gare / vitre de régulation'&&m.extensions.KHR_materials_transmission.transmissionFactor>.8));
 assert.ok(g.materials.some(m=>m.name==='Gare / vitrage feuilleté bleuté'&&m.extensions.KHR_materials_transmission.transmissionFactor>.8));
 const root=new T.Group();
 const a=new T.MeshPhysicalMaterial({transmission:.92}),b=a.clone(),opaque=a.clone();
 for(const [name,m] of [['PW_RailCabGlass.001',a],['PW_Train_Gare / vitrage feuilleté bleuté',b],['PW_Train_Gare / glace fumée de locomotive',opaque]]){
  const node=new T.Mesh(new T.PlaneGeometry(),m);node.name=name;root.add(node);
 }
 assert.equal(fitM03FreightGlass(root,{compact:true}),2);
 assert.equal(a.opacity,.21);assert.equal(b.opacity,.21);assert.equal(opaque.opacity,1);
});
test('ten details preserve the loading ramp envelope and 45-second tie-down',()=>{
 const src=readFileSync(new URL('../art/m03-reconstruction/build_rail.py',import.meta.url),'utf8');
 for(let i=1;i<=10;i++)assert.ok(src.includes('# '+String(i).padStart(2,'0')+' ·'),i);
 assert.ok(src.includes("S['gare_arrimage_secondes']=45"));
 assert.ok(src.includes('ramp_start=164.0;ramp_end=172.89;gz=.016;roofz=decktop'));
 assert.ok(src.includes('(-14.02')||src.includes('xg=-14.02'));
});
