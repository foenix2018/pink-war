import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {buildCollisions,createTraversal,walkSurfaces,ROAD_DECKS} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
function asset(s){
 const gz=readFileSync(new URL('../dist/assets/m12/refit231/seuil-defense-v231'+s+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n)),raw=28+n;
 const p=j.meshes.flatMap(m=>m.primitives);
 return {j,p,b,raw,tri:p.reduce((a,t)=>a+j.accessors[t.indices].count/3,0),bytes:gz.length};
}
test('Both sill kits follow the existing deck with no new raised obstruction',()=>{
 assert.deepEqual(ROAD_DECKS[23].b,ROAD_DECKS[24].a);
 const collide=buildCollisions().filter(c=>c.x>20&&c.x<26&&c.z>-43&&c.z<-37&&c.y>=16&&c.y<18);
 assert.equal(collide.length,0);
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.p.length,4);let left=false,right=false;
  for(const p of a.p){
   const f=a.j.accessors[p.attributes.POSITION],v=a.j.bufferViews[f.bufferView];
   for(let i=0;i<f.count;i++){
    const o=a.raw+(v.byteOffset??0)+(f.byteOffset??0)+i*(v.byteStride??12);
    const x=a.b.readFloatLE(o),y=a.b.readFloatLE(o+4),z=a.b.readFloatLE(o+8);
    assert.ok(x>20.9&&x<25.7&&z>-42.51&&z<-37.50&&y>16.01&&y<16.035,[x,y,z]);
    assert.ok(walkSurfaces(x,z).some(s=>s.height===16&&(s.id==='resonance'||s.id==='assaut')));
    left ||= x<22.7;right ||= x>23.3;
   }
  }
  assert.ok(left&&right);
 }
 const full=asset(''),lite=asset('-compact');assert.equal(full.tri-lite.tri,40);assert.ok(lite.bytes<full.bytes);
});
for(const hero of ['ghju','lylu']){
 test(hero+' crosses the dome/courtyard junction in both directions without climbing or jumping',()=>{
  const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero);
  Object.assign(g.player,{x:18.4,z:-40,elevation:16,grounded:true});g.nextWave=-1;g.toSpawn=0;
  for(const [x,z] of [[22.5,-39.2],[26.5,-39.2],[23.3,-40.7],[19.1,-40.7]]){
   for(let i=0;i<600;i++){
    const dx=x-g.player.x,dz=z-g.player.z;
    if(Math.hypot(dx,dz)<.14)break;
    g.step(1/30,{yaw:Math.atan2(-dx,-dz),z:-Math.min(1,Math.hypot(dx,dz)*3)});
    assert.ok(Math.abs(g.player.elevation-16)<.16);
   }
   assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.15,String([x,z,g.player.x,g.player.z]));
  }
 });
}
