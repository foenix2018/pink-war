import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {westPadUV} from '../dist/m03-inter-surfaces.js';

test('ten refinements have real geometry, with solid props kept outside the convoy lane',()=>{
 const src=readFileSync(new URL('../art/m03-reconstruction/build_interchange.py',import.meta.url),'utf8');
 for(let i=1;i<=10;i++)assert.ok(src.includes('# '+String(i).padStart(2,'0')+' ·'),i);
 const file=new URL('../dist/assets/m03-reconstruction/',import.meta.url);
 const m=JSON.parse(readFileSync(new URL('terminus.json',file)));
 const asset=readFileSync(new URL('echangeur.glb',file));
 const g=JSON.parse(asset.subarray(20,20+asset.readUInt32LE(12)));
 assert.equal(asset.length,m.bundles.echangeur.bytes);
 const local=m.bundles.echangeur.colliders.filter(c=>c.kind.startsWith('Abords ·'));
 assert.equal(local.length,6);
 assert.ok(local.every(c=>c.x+c.hx < -19));
 const names=new Set(g.materials.map(a=>a.name));
 for(const name of ['Abords / dalle de service grise','Abords / acier peint ardoise','Abords / zinc à grain fin','Abords / vasque diffuse'])
  assert.ok(names.has(name),name);
 assert.equal(m.lights.filter(l=>l.id==='Abords / entretien ouest').length,1);
 assert.ok(Math.hypot(...westPadUV(-33.045,-146.095))<1e-8);
 assert.ok(Math.abs(westPadUV(-19.115,-132.425)[1]-1)<1e-8);
});
