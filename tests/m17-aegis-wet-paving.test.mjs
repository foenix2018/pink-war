import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ZONES} from '../dist/m17-zones-data.js';

const asset=name=>readFileSync(new URL('../dist/assets/m17/'+name,import.meta.url));
test('place AEGIS : aucun polygone de flaque artificielle sur les pavés',()=>{
 const raw=gunzipSync(asset('zone-3.glb.gz'));
 assert.equal(raw.length,ZONES[2].bytes);
 const g=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 assert.equal(g.materials.filter(m=>m.name==='Filigrane de pluie').length,0);
 assert.equal(g.materials.filter(m=>m.name==='Pavés continus Vesper est').length,1);
});
test('place AEGIS : la carte de rugosité reste locale, diélectrique et légère sur mobile',()=>{
 const loader=readFileSync(new URL('../dist/m17-zones.js',import.meta.url),'utf8');
 assert.match(loader,/chart.key==='est'.*roughness=1;.*roughnessMap=texture\('rugosite'\)/);
 assert.match(loader,/color:0xf2f1f0,roughness:\.72,metalness:0/);
 for(const [preset,limit] of [['compact',26],['hd',55]]){
  const b=asset('vesper-paves-est-rugosite-'+preset+'.webp');
  assert.equal(b.toString('ascii',8,12),'WEBP');
  assert.ok(b.length<limit*1024);
 }
});
