import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ROUTE,walkSurfaces,createTraversal,buildCollisions} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
function asset(suffix){
 const gz=readFileSync(new URL('../dist/assets/m12/refit220/breche-rampe-v220'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const p=j.meshes.flatMap(m=>m.primitives);
 return {j,p,tri:p.reduce((n,x)=>n+j.accessors[x.indices].count/3,0),size:gz.length,b,offset:28+n};
}
test('Blender meshes hug the real north climb surfaces and stay out of the lane',()=>{
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.p.length,4);
  for(const p of a.p){
   const f=a.j.accessors[p.attributes.POSITION],v=a.j.bufferViews[f.bufferView];
   for(let i=0;i<f.count;i++){
    const o=a.offset+(v.byteOffset??0)+(f.byteOffset??0)+i*(v.byteStride??12);
    const x=a.b.readFloatLE(o),y=a.b.readFloatLE(o+4),z=a.b.readFloatLE(o+8);
    assert.ok(Math.abs(x+108)>2.70&&Math.abs(x+108)<3.19);
    assert.ok(walkSurfaces(x,z).some(s=>['route-8','route-9'].includes(s.id)&&y-s.height<.067&&y-s.height>-.18),String([x,y,z]));
   }
  }
 }
 const full=asset(''),lite=asset('-compact');assert.equal(full.tri-lite.tri,24);assert.ok(lite.size<full.size);
});
for(const hero of ['ghju','lylu']){
 test(hero+' walks up and down the Breche rise without jumping',()=>{
  const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero);
  const [x,y,z]=ROUTE[8];Object.assign(g.player,{x,z,elevation:y,grounded:true});
  g.nextWave=-1;g.toSpawn=0;
  for(const i of [9,10,9,8]){
   let arrived=false;const [x,y,z]=ROUTE[i];
   for(let n=0;n<550;n++){
    const p=g.player,dx=x-p.x,dz=z-p.z;
    if(Math.hypot(dx,dz)<.14&&Math.abs(p.elevation-y)<.20){arrived=true;break;}
    assert.ok(p.elevation>=3.75);
    g.step(1/30,{yaw:Math.atan2(-dx,-dz),z:-Math.min(1,Math.hypot(dx,dz)*3)});
   }
   assert.ok(arrived,'point '+i);
  }
 });
}
