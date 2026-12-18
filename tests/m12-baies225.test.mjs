import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {CORE_ROOF,CORE_RACKS,CORE_WALLS,LOCKED_BUILDINGS,buildCollisions,createTraversal} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
function asset(suffix){
 const gz=readFileSync(new URL('../dist/assets/m12/refit225/baies-noyau-v225'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const p=j.meshes.flatMap(m=>m.primitives);
 return {j,p,tri:p.reduce((n,x)=>n+j.accessors[x.indices].count/3,0),size:gz.length,b,offset:28+n};
}
test('Power routes reach visible racks on both sides of the annex without crossing it or the drawer',()=>{
 const annex=LOCKED_BUILDINGS.find(b=>b[0]===-35&&b[1]===-44);
 const floor=CORE_ROOF.y,wall=CORE_WALLS.find(w=>w.z< -40);
 const served=CORE_RACKS.filter(r=>r.x< -39||r.x> -31);
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.p.length,4);const contact=new Set();let fixings=0,wallBacks=0;
  for(const p of a.p){
   const f=a.j.accessors[p.attributes.POSITION],v=a.j.bufferViews[f.bufferView];
   for(let i=0;i<f.count;i++){
    const o=a.offset+(v.byteOffset??0)+(f.byteOffset??0)+i*(v.byteStride??12);
    const x=a.b.readFloatLE(o),y=a.b.readFloatLE(o+4),z=a.b.readFloatLE(o+8),point=[x,y,z];
    assert.ok(x>=-52&&x<=-27.55&&y>=1.55&&y<=floor+.08&&z>=-45.43&&z<=-42.84, String(point));
    assert.ok(Math.abs(x-annex[0])>annex[3]/2+.2,'clear of annex '+point);
    if(y>=floor)fixings++;
    if(z<wall.z+wall.hz)wallBacks++;
    if(y>=2.34&&y<=2.395&&z>=-43.08&&z<=-42.85){
     const rack=served.find(r=>Math.abs(x-r.x)<.27);
     if(rack)contact.add(rack.x);
    }
   }
  }
  assert.equal(contact.size,served.length);assert.ok(fixings>0&&wallBacks>0);
 }
 const full=asset(''),lite=asset('-compact');assert.equal(full.tri-lite.tri,468);assert.ok(lite.size<full.size*.70);
});
for(const hero of ['ghju','lylu']){
 test(hero+' reaches the diagnostic from the main aisle and can continue',()=>{
  const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero);
  Object.assign(g.player,{x:-51,z:-38.0,elevation:0,grounded:true});g.nextWave=-1;g.toSpawn=0;
  for(const [x,z] of [[-50,-41.20],[-50,-38.10],[-29,-38.10]]){
   for(let i=0;i<600;i++){
    const dx=x-g.player.x,dz=z-g.player.z;
    if(Math.hypot(dx,dz)<.14)break;
    g.step(1/30,{yaw:Math.atan2(-dx,-dz),z:-Math.min(1,Math.hypot(dx,dz)*3)});
    assert.ok(Math.abs(g.player.elevation)<.2);
   }
   assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.15,String([x,z,g.player.x,g.player.z]));
  }
 });
}
