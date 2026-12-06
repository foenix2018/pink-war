import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bodyOverlapsHeight,footprintContains,segmentBox} from '../dist/world-collision.js';
import {sectorObstacles,sectorTraversal} from '../dist/m03-sector.js';
import {resolveControl} from '../dist/world-controls-audio.js';

const chapters=[['03',6],['04',5],['05',9],['06',4],['07',4],['08',4],['10',2]];
const meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
for(const [chapter,count] of chapters){
 const layout=await import(chapter==='05'?'../dist/ligne9-layout.js':'../dist/m'+chapter+'-layout.js');
 const t=chapter==='03'?sectorTraversal(meta):layout.createTraversal();
 const o=chapter==='03'?sectorObstacles(meta,[...layout.extraObstacles(),...layout.CHECKPOINT_POSTS]):layout.buildCollisions();
 test('N'+chapter+' resited controls back onto scene hardware and can be approached without clipping',()=>{
  assert.equal(layout.OBJECTIVE_STATIONS.length,count);
  for(const s of layout.OBJECTIVE_STATIONS){
   const trigger=layout.INTERACTIONS.find(i=>i.id===s.id),tag='N'+chapter+' / '+s.id;
   const a=chapter==='05'?{...trigger,x:s.x+.95*Math.sin(s.yaw),z:s.z+.95*Math.cos(s.yaw)}:trigger;
   assert.ok(Math.hypot(trigger.x-a.x,trigger.z-a.z)<trigger.radius,tag+' use-zone reach');
   const nx=Math.sin(s.yaw),nz=Math.cos(s.yaw),dx=a.x-s.x,dz=a.z-s.z;
   assert.ok(a && a.radius>=Math.hypot(dx,dz),tag+' panel is within use radius');
   assert.ok(dx*nx+dz*nz>.6,tag+' player stands in front of panel');
   assert.ok(Math.abs(t.height(a.x,a.z,0,a.y+.3)-a.y)<.06,tag+' foot support');
   assert.ok(!o.some(b=>!b.walkableSurface&&bodyOverlapsHeight({x:a.x,z:a.z,elevation:a.y,bodyHeight:1.75},b)
    &&footprintContains(b,a.x,a.z,.55)),tag+' player capsule clearance');
   assert.ok(o.some(b=>!b.walkableSurface&&footprintContains(b,s.x-.095*nx,s.z-.095*nz)&&b.y+b.height>s.y+.8),
    tag+' panel touches an actual solid object');
   assert.ok(!o.some(b=>b.blocksInteraction&&segmentBox({x:a.x,y:a.y+1.35,z:a.z},{x:s.x,y:s.y+1.35,z:s.z},b)!==null),
    tag+' unobstructed access');
   const sound=resolveControl(a,layout);
   assert.ok(sound&&sound.x===s.x&&sound.z===s.z,tag+' sound comes from panel, not old trigger');
  }
 });
}
