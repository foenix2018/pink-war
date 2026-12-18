import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {CORE_ROOF,createTraversal,buildCollisions,CORE_WALLS,FLOORS} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
function asset(suffix){
 const gz=readFileSync(new URL('../dist/assets/m12/refit224/toiture-noyau-v224'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const p=j.meshes.flatMap(m=>m.primitives);
 return {j,p,tri:p.reduce((n,x)=>n+j.accessors[x.indices].count/3,0),size:gz.length,b,offset:28+n};
}
test('Both welded skins preserve the walkable slab height; drain fixed to the south wall',()=>{
 const top=CORE_ROOF.y+CORE_ROOF.height;
 const south=CORE_WALLS.reduce((a,b)=>a.z>b.z?a:b);
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.p.length,4);
  for(const p of a.p){
   const f=a.j.accessors[p.attributes.POSITION],v=a.j.bufferViews[f.bufferView];
   for(let i=0;i<f.count;i++){
    const o=a.offset+(v.byteOffset??0)+(f.byteOffset??0)+i*(v.byteStride??12);
    const x=a.b.readFloatLE(o),y=a.b.readFloatLE(o+4),z=a.b.readFloatLE(o+8);
    if(y>=top-.266&&z<=-26.987){
     assert.ok(Math.abs(x-CORE_ROOF.x)<=CORE_ROOF.hx+.012 && Math.abs(z-CORE_ROOF.z)<=CORE_ROOF.hz+.012 && y<=top+.047, String([x,y,z]));
     assert.ok(z>=-42.01||x<-39.01||x>-30.99,'keep annex intersection clear');
    }else{
     assert.ok(Math.abs(x+51.8)<.30&&z>=-27.32&&z<=-25.98&&y>=.015&&y<=top+.018,String([x,y,z]));
     assert.ok(z>=south.z-.85&&FLOORS.some(f=>f.id==='noyau'&&x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2));
    }
   }
  }
 }
 const full=asset(''),lite=asset('-compact');assert.equal(full.tri-lite.tri,142); assert.ok(lite.size<full.size*.8);
});
for(const hero of ['ghju','lylu']){
 test(hero+' traverses the roof and the open passage underneath at the original heights',()=>{
  for(const elevation of [0,5.1]){
   const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero);
   Object.assign(g.player,{x:-50,z:-36,elevation,grounded:true});g.nextWave=-1;g.toSpawn=0;
   for(const x of [-41,-29,-50]){
    for(let i=0;i<650;i++){
     if(Math.abs(x-g.player.x)<.12)break;
     g.step(1/30,{yaw:Math.sign(g.player.x-x)*Math.PI/2,z:-Math.min(1,Math.abs(x-g.player.x)*3)});
     assert.ok(Math.abs(g.player.elevation-elevation)<.2,'original walking height');
    }
    assert.ok(Math.abs(x-g.player.x)<.15,String([x,g.player.x,elevation]));
   }
  }
 });
}
