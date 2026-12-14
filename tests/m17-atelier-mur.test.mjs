import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ZONES} from '../dist/m17-zones-data.js';

const src=readFileSync(new URL('../art/m17/zones.py',import.meta.url),'utf8');
const specs=[...src.split('ATELIER_ARCS = ')[1].split('ATELIER_SPRING')[0]
  .matchAll(/\((-?\d+),(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(\d+\.\d+),\((-?\d+\.\d+),(\d*\.\d+)\)\)/g)]
  .map(row=>row.slice(1).map(Number));

test('trois seuils alignés, sans étagère ou établi devant les ouvrants',()=>{
 assert.equal(specs.length,3);
 assert.ok(ZONES[1].triangles<70000);
 for(const [side,,centre,radius,shelf,span] of specs){
  assert.ok(shelf-span/2>centre+radius+.068+.225);
  const z=45-centre;
  for(const x of [6.68,7.24,7.82].map(v=>-145+side*v)) for(const c of ZONES[1].colliders) assert.ok(
    c.kind==='immeuble'||Math.abs(c.x-x)>c.w*.5+.20||Math.abs(c.z-z)>=c.d*.5+radius-.04,
    `${side} / ${centre}: ${c.kind}`);
 }
});

test('la courbe est partagée par les claveaux et la menuiserie, prise dans le mur et en retrait',()=>{
 const kit=readFileSync(new URL('../art/m17/kit.py',import.meta.url),'utf8');
 assert.match(kit,/if reserved:[\s\S]*?continue\n        plane\(a,/);
 const joinery=src.split('def _atelier_arch_joinery')[1].split('def _ateliers_pierre_et_pignons')[0];
 const stone=src.split('def _ateliers_pierre_et_pignons')[1].split('def _ateliers_chausse')[0];
 assert.match(joinery,/_atelier_arch_point\(mid,width,k\)/);
 assert.match(stone,/_atelier_arch_point\(mid,r,j\)/);
 assert.match(joinery,/door=-\.255/);
 assert.match(src,/ground_arches=\{sd: \[\(c-r,c\+r\)/);
});
