import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {midChapterSpaces,buildCollisions,createTraversal,walkSurfaces} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
const door=midChapterSpaces().doors.find(p=>p.id==='s12-assaut-0-door');
function read(s){
 const gz=readFileSync(new URL('../dist/assets/m12/refit233/entree-defense-v233'+s+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 const vertices=ps.flatMap(p=>{const a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView];return Array.from({length:a.count},(_,i)=>{const o=28+n+(v.byteOffset??0)+(a.byteOffset??0)+i*(v.byteStride??12);return [0,4,8].map(t=>b.readFloatLE(o+t));});});
 return {ps,vertices,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),bytes:gz.length};
}
test('Both entry profiles stay flush where walked on and clear of playable door and cover volumes',()=>{
 assert.equal(door.gap,2.8);
 for(const a of [read(''),read('-compact')]){
  assert.equal(a.ps.length,4);let floor=0,sign=0,guard=0,cover=0;
  for(const [x,y,z] of a.vertices){
    assert.ok(x>=32.82&&x<36.01&&z>=-32.21&&z<=-27.80&&y>=16&&y<19.30,String([x,y,z]));
    assert.ok(walkSurfaces(x,z).some(s=>s.id==='assaut'&&s.height===16),String([x,y,z]));
    if(y<16.021){assert.ok(Math.abs(z-door.z)<1.399); floor++;continue;}
    if(x>33.45){assert.ok(y<17.10&&y>17.05&&Math.abs(z+32)<.14);cover++;continue;}
    if(y>18.8){assert.ok(x>=33.176&&x<33.24);sign++;continue;}
    assert.ok(Math.abs(z-door.z)>1.49&&x>=33.175);guard++;
  }
  assert.ok(floor>20&&guard>20&&cover>10&&sign>20);
 }
 const full=read(''),lite=read('-compact');assert.equal(full.tri-lite.tri,504);assert.ok(lite.bytes<.5*full.bytes);
});
for(const hero of ['ghju','lylu']){
 test(hero+' approaches from the east aisle, crosses sill, and returns',()=>{
  const game=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero);
  Object.assign(game.player,{x:39.2,z:door.z,elevation:16,grounded:true});game.nextWave=-1;game.toSpawn=0;
  for(const x of [31.25,39.2]){
   for(let i=0;i<600;i++){
    const dx=x-game.player.x,dz=door.z-game.player.z, d=Math.hypot(dx,dz);
    if(d<.14)break;
    game.step(1/30,{yaw:Math.atan2(-dx,-dz),z:-Math.min(1,d*3)});
    assert.ok(Math.abs(game.player.elevation-16)<.16);
   }
   assert.ok(Math.hypot(x-game.player.x,door.z-game.player.z)<.15,String([x,door.z,game.player.x,game.player.z]));
  }
 });
}
