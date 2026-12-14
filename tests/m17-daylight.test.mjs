import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {M17_DAYLIGHT_BAYS} from '../dist/m17-daylight-bake.js';
import {M17_SUN} from '../dist/m17-daylight.js';
import {CLOUD_PROFILES} from '../dist/campaign-cloud-sky.js';

test('le ciel de jour et chaque puits de lumière utilisent un seul axe solaire',()=>{
 assert.ok(M17_SUN[1]>0);
 assert.ok(CLOUD_PROFILES[17].top===0x5d9bd6);
 assert.deepEqual([...new Set(M17_DAYLIGHT_BAYS.map(b=>b.zone))],[4,5,6]);
 assert.ok(M17_DAYLIGHT_BAYS.length>=12&&M17_DAYLIGHT_BAYS.length<=22);
 const m=Math.hypot(...M17_SUN),u=M17_SUN.map(v=>v/m);
 const names=new Set();
 for(const bay of M17_DAYLIGHT_BAYS){
  names.add(bay.receiver);
  assert.ok(bay.panes.length>=1&&bay.panes.length<=3);
  for(const p of bay.panes){
   assert.equal(p.source.length,4);assert.equal(p.footprint.length,4);
   for(let i=0;i<4;i++){
    const from=p.source[i],to=p.footprint[i],d=from.map((x,j)=>x-to[j]),l=Math.hypot(...d);
    assert.ok(l>1.5&&l<24&&d[1]>0);
    // Offset of 12 mm from first physical receiver avoids fighting its surface.
    assert.ok(Math.hypot(...d.map((x,j)=>x-u[j]*l))<.021,'solar orientation');
   }
  }
 }
 assert.ok([...names].some(n=>/Ardoise nef|Pavés du relais/.test(n)));
 assert.ok([...names].some(n=>/Garance atelier|Bois|Caisse|Métal/.test(n)));
 assert.ok([...names].some(n=>/Pierre/.test(n)));
});

test('la vieille lumière carrée de la nef ne se superpose plus et le budget mobile reste limité',()=>{
 const source=readFileSync(new URL('../dist/m17-zones.js',import.meta.url),'utf8');
 const art=readFileSync(new URL('../dist/m17-art.js',import.meta.url),'utf8');
 const day=readFileSync(new URL('../dist/m17-daylight.js',import.meta.url),'utf8');
 assert.match(source,/surface.name==='Jour poussiéreux refuge'/);
 assert.match(art,/sun.position.set\(\.\.\.M17_SUN\)/);
 assert.match(art,/light:M17_SUN/);
 assert.doesNotMatch(art,/ciel-couvert-paris\.webp/);
 assert.match(day,/maxActive:compact\?2:3/);
});
