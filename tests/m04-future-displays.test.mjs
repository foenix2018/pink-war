import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JANUS_DISPLAY_PANELS,JANUS_SLATE,janusDisplayState,janusDisplayMounts} from '../dist/m04-future-displays.js';
import * as L from '../dist/m04bis-layout.js';
import {segmentBox} from '../dist/world-collision.js';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('all panoramic displays sit on brackets in front of one solid backing without occupying a doorway',()=>{
 const blockers=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 assert.equal(JANUS_DISPLAY_PANELS.length,3);
 for(const p of JANUS_DISPLAY_PANELS){
  const n=[Math.sin(p.yaw),Math.cos(p.yaw)],a=[Math.cos(p.yaw),-Math.sin(p.yaw)];
  for(const s of [-1,1]){
   const u=s*(p.w*.5-.03),x=p.x+a[0]*u,z=p.z+a[1]*u;
   const back={x:x-n[0]*(p.depth*.5+p.gap+.04),y:p.y,z:z-n[1]*(p.depth*.5+p.gap+.04)};
   const front={x:x+n[0]*.05,y:p.y,z:z+n[1]*.05};
   const wall=blockers.find(o=>['wall','archive-vault'].includes(o.kind)&&segmentBox(front,back,o)!==null);
   assert.ok(wall,p.id+' belongs to a continuous wall');
   assert.equal(segmentBox(front,{x:x-n[0]*p.depth*.5,y:p.y,z:z-n[1]*p.depth*.5},wall),null,'glass clear of backing');
  }
  assert.ok(janusDisplayMounts().some(o=>o.screen===p.id));
 }
 assert.ok(JANUS_SLATE.y-JANUS_SLATE.h/2>1.0);
});

test('screen states derive from the existing relay and journal interactions only',()=>{
 const done=new Set();
 assert.equal(janusDisplayState('archive',done),'MÉMOIRE LOCALE');
 assert.equal(janusDisplayState('atelier',done),'0:0');
 assert.equal(janusDisplayState('relais',done),'RELAIS ISOLÉ');
 done.add('relais-ouest');assert.equal(janusDisplayState('atelier',done),'1:0');
 done.add('relais-est');assert.equal(janusDisplayState('relais',done),'LIAISON RÉTABLIE');
 done.add('console');assert.equal(janusDisplayState('archive',done),'LECTURE EFFECTUÉE');
 for(const id of done)assert.ok(L.INTERACTIONS.some(o=>o.id===id));
});

test('new panels replace the old CRT and plaques instead of stacking a second face over them',()=>{
 const art=source('m04bis-art.js'),f=source('m04-station-fabric.js');
 assert.doesNotMatch(art,/terminal-pink\.glb|archive-display\.webp/);
 assert.doesNotMatch(f,/plate\('(archive|atelier|relais-est)'/);
 assert.match(art,/futureDisplays\?\.remember\(id,v\)/);
 assert.match(art,/futureDisplays=createJanusDisplays/);
});
