import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {midChapterSpaces,buildCollisions,createTraversal,walkSurfaces} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
function asset(s){
 const gz=readFileSync(new URL('../dist/assets/m12/refit232/poste-defense-v232'+s+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 return {j,ps,b,d:28+n,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),bytes:gz.length};
}
const plan=midChapterSpaces(),post=plan.shelters.find(s=>s.id==='s12-assaut-0');
const door=plan.doors.find(s=>s.id==='s12-assaut-0-door');
const back=plan.walls.find(s=>s.id==='s12-assaut-0-back'),north=plan.walls.find(s=>s.id==='s12-assaut-0-side-a');
test('Both retouches stay against the two existing closed outer walls and off the doorway',()=>{
 assert.equal(door.gap,2.8);
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.ps.length,3);let westCount=0,northCount=0;
  for(const p of a.ps){
   const f=a.j.accessors[p.attributes.POSITION],v=a.j.bufferViews[f.bufferView];
   for(let i=0;i<f.count;i++){
    const o=a.d+(v.byteOffset??0)+(f.byteOffset??0)+i*(v.byteStride??12);
    const x=a.b.readFloatLE(o),y=a.b.readFloatLE(o+4),z=a.b.readFloatLE(o+8);
    assert.ok(y>=15.99&&y<19.52&&x<door.x-1,String([x,y,z]));
    const W=Math.abs(x-(back.x-back.w*.5))<.153&&Math.abs(z-post.z)<post.d*.5,
     N=Math.abs(z-(north.z-north.d*.5))<.15&&Math.abs(x-post.x)<post.w*.5;
    assert.ok(W||N,String([x,y,z]));
    assert.ok(walkSurfaces(x,z).some(s=>s.id==='assaut'&&s.height===16));
    westCount+=+W;northCount+=+N;
   }
  }
  assert.ok(westCount>50&&northCount>30);
 }
 const full=asset(''),lite=asset('-compact');assert.equal(full.tri-lite.tri,320);assert.ok(lite.bytes<full.bytes*.70);
});
for(const hero of ['ghju','lylu']){
 test(hero+' approaches, enters and leaves the original defense post',()=>{
  const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero);
  Object.assign(g.player,{x:34.79,z:door.z,elevation:16,grounded:true});g.nextWave=-1;g.toSpawn=0;
  for(const x of [31.39,34.8]){
   for(let i=0;i<600;i++){
    const dx=x-g.player.x,dz=door.z-g.player.z;
    if(Math.hypot(dx,dz)<.14)break;
    g.step(1/30,{yaw:Math.atan2(-dx,-dz),z:-Math.min(1,Math.hypot(dx,dz)*3)});
    assert.ok(Math.abs(g.player.elevation-16)<.16);
   }
   assert.ok(Math.hypot(x-g.player.x,door.z-g.player.z)<.15,String([x,door.z,g.player.x,g.player.z]));
  }
 });
}
