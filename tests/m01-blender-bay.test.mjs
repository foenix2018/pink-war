import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {CampaignLevel1} from '../dist/campaign-level1.js';
import {createLevel1Obstacles} from '../dist/level1-layout.js';
import {DOORS,INTERACTIONS,extensionObstacles} from '../dist/m01-extension-layout.js';
import {installM01Extension} from '../dist/m01-extension.js';
import {bayPassageClear} from '../dist/m01-blender-bay.js';
const d=DOORS.find(o=>o.id==='portail');

test('the three Blender parts share one small asset and retain the authored aperture',()=>{
 const asset=readFileSync(new URL('../dist/assets/m01-workshop/bay-door.glb.gz',import.meta.url));
 assert.ok(asset.length<50_000);
 const glb=gunzipSync(asset),doc=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
 const named=Object.fromEntries(doc.nodes.filter(n=>n.mesh!==undefined).map(n=>[n.name,doc.meshes[n.mesh]]));
 assert.deepEqual(Object.keys(named).sort(),['Frame','Section','Sill']);
 assert.ok(!doc.images);
 const lintel=extensionObstacles({open:[d.id]}).find(o=>o.kind==='bay-lintel');
 assert.equal(lintel.y,d.height);assert.equal(lintel.hz,d.width*.5);
 assert.equal(lintel.height+lintel.y,7.6);
 for(const p of named.Section.primitives){
  const n=doc.accessors[p.attributes.POSITION];
  assert.ok(Math.max(Math.abs(n.min[0]),n.max[0])<2.57);
  assert.ok(Math.max(Math.abs(n.min[1]),n.max[1])<.24);
 }
});

test('the mission switch leaves the passage blocked until the physical panels lift above the player',()=>{
 const g=new CampaignLevel1(createLevel1Obstacles(),()=>.5,'ghju');
 const ext=installM01Extension(g,{syncBayMotion:true});ext.start();
 const gate=()=>g.obstacles.some(o=>o.door===d.id);
 const walk=()=>{
  Object.assign(g.player,{x:-82,z:86,elevation:0,grounded:true});g.invulnerable=1e9;
  for(let i=0;i<240;i++)g.step(1/60,{x:1,z:0,moveYaw:0,yaw:0});
  return g.player.x;
 };
 assert.ok(gate());assert.ok(walk()<-80.2);
 g.stage='x-remise';
 const control=INTERACTIONS.find(i=>i.id==='porte-remise');
 Object.assign(g.player,{x:control.x,z:control.z,elevation:0,grounded:true});
 assert.ok(g.interact());assert.ok(gate());g.enemies.length=0;
 assert.equal(ext.stage,'x-sortie');
 ext.syncDoorMotion(d,.35);assert.ok(gate());assert.ok(walk()<-80.2);
 assert.equal(bayPassageClear(d.height,.45),false);
 assert.equal(bayPassageClear(d.height,.55),true);
 ext.syncDoorMotion(d,.55);assert.ok(!gate());
 const far=walk();assert.ok(far>-77,JSON.stringify({far,player:g.player,solids:g.obstacles.filter(o=>Math.abs(o.x+80)<o.hx+1&&Math.abs(o.z-86)<o.hz+1)}));
 assert.ok(g.obstacles.some(o=>o.kind==='bay-lintel'));
});
