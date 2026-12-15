import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
import {JANUS_FLOOR_PALETTE,JANUS_FLOOR_SOURCE,janusFloorPractical} from '../dist/m08-floor-palette.js';
const rgb=h=>[h>>16&255,h>>8&255,h&255];
test('all JANUS walking finishes use mineral grays, not warm cream or brown',()=>{
 assert.equal(Object.keys(JANUS_FLOOR_PALETTE).length,18);
 for(const [role,[hex,family,rough,metal,meters]] of Object.entries(JANUS_FLOOR_PALETTE)){
  const [r,g,b]=rgb(hex);
  assert(r<=g&&g<=b&&b-r<=30&&r<155,role);
  assert(Object.hasOwn(JANUS_FLOOR_SOURCE,family)&&rough>.3&&metal>=0&&meters>=1.5);
 }
 const dir=new URL('../dist/assets/m08/sols/',import.meta.url);
 let bytes=0;
 for(const tag of Object.keys(JANUS_FLOOR_SOURCE)){
  const f=new URL(tag+'-neutre.webp',dir);assert(existsSync(f));bytes+=statSync(f).size;
 }
 assert(bytes<150000,'shared textures stay compact');
});
test('functional lighting cannot swing floor albedo to sepia; cool white is unchanged',()=>{
 for(const old of [0xe4d2b4,0xffd0a1,0xf0d1a2,0xe3d3bb,0xffd5a5,0xe4deca,0x080000]){
  const h=janusFloorPractical(old),[r,g,b]=rgb(h);
  assert(r<=g&&g<=b&&b-r<=10);
 }
 for(const cool of [0xdbeaf2,0xdde8f3,0xc3d7dc,0xffffff])assert.equal(janusFloorPractical(cool),cool);
});
