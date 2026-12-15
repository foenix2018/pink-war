import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planSasCassettes,sasCablePaths,SAS_HD_LIGHTS,SAS_EDGE_BAYS} from '../dist/m08-sas-hd.js';
import {JANUS_SAS_SHELL} from '../dist/m08-centre-passage.js';
import {DOORS,buildCollisions} from '../dist/m08-layout.js';
const d=DOORS.find(q=>q.id==='sas');
test('the ceiling fittings respect the two existing covers and their central diffusers',()=>{
 const p=planSasCassettes();
 assert.equal(p.length,12);
 assert(p.every(r=>r.y>=JANUS_SAS_SHELL.clear&&r.y<JANUS_SAS_SHELL.top));
 assert(p.every(r=>JANUS_SAS_SHELL.wings.some(w=>r.x1>w.x1&&r.x2<w.x2)));
 for(const r of p)assert(SAS_EDGE_BAYS.some(([a,b])=>r.z1>=a&&r.z2<=b));
 for(const l of SAS_HD_LIGHTS)assert(Math.abs(l.x-d.fixed)>2&&l.aim[1]<l.y&&l.y>5.3);
});
test('four cable paths stay against the old supports below the cover and clear of the tracks',()=>{
 const paths=sasCablePaths();
 assert.equal(paths.length,4);
 for(const q of paths)for(const [x,y,z] of q.points){
  assert(Math.abs(z-d.centre)-q.r>d.width/2-.15&&y>3.7&&y+q.r<5.49);
  assert(JANUS_SAS_SHELL.wings.some(w=>x-q.r>w.x1&&x+q.r<w.x2));
 }
 assert.equal(buildCollisions().filter(o=>o.door==='sas').length,1);
 assert.equal(buildCollisions({open:['sas']}).filter(o=>o.door==='sas').length,0);
});
test('the inset attaches to the existing moving door and is only selected for the sas',()=>{
 const art=readFileSync(new URL('../dist/m08-art.js',import.meta.url),'utf8');
 const door=readFileSync(new URL('../dist/industrial-door.js',import.meta.url),'utf8');
 assert.match(art,/leafInset:d\.id==='sas'\?M\.commandDark:null/);
 assert.match(door,/plate\(a,lw\*\.72.*materials\.leafInset\|\|paint/);
 assert.match(door,/leaf\.pivot\.position\.x=leaf\.base\+leaf\.dir\*leaf\.slide\*p/);
});
