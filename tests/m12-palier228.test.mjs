import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {DOME_EMITTERS,buildCollisions,createTraversal,walkSurfaces,ROUTE} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import * as T from '../dist/vendor/three.module.min.js';
function asset(s){
 const gz=readFileSync(new URL('../dist/assets/m12/refit228/palier-resonance-v228'+s+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 return {j,ps,b,d:28+n,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),bytes:gz.length};
}
test('Both new profiles remain on the existing floor, away from center path and emitters',()=>{
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.ps.length,3);
  for(const p of a.ps){
   const f=a.j.accessors[p.attributes.POSITION],v=a.j.bufferViews[f.bufferView];
   for(let i=0;i<f.count;i++){
    const o=a.d+(v.byteOffset??0)+(f.byteOffset??0)+i*(v.byteStride??12);
    const x=a.b.readFloatLE(o),y=a.b.readFloatLE(o+4),z=a.b.readFloatLE(o+8);
    assert.ok(x>=2.78&&x<=7.22&&Math.abs(x-5)>=1.73&&z>=-51.71&&z<=-40.64&&y>16.01&&y<16.03,[x,y,z]);
    assert.ok(walkSurfaces(x,z).some(s=>s.id==='resonance'&&s.height===16));
    assert.ok(DOME_EMITTERS.every(([ex,ez])=>Math.hypot(x-ex,z-ez)>1.70));
   }
  }
 }
 const base=6*new T.BoxGeometry(1,1,1).index.count/3+12*new T.CylinderGeometry(1,1,1,10).index.count/3;
 const full=asset(''),lite=asset('-compact');
 assert.equal(base,552);
 assert.equal(base-lite.tri,384);
 assert.equal(full.tri-lite.tri,56);
 assert.ok(lite.bytes<full.bytes);
});
for(const hero of ['ghju','lylu']){
 test(hero+' walks through the dome from the arrival to the objective and back',()=>{
  const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero);
  const [x,y,z]=ROUTE[22];Object.assign(g.player,{x,z,elevation:y,grounded:true});g.nextWave=-1;g.toSpawn=0;
  for(const i of [23,22]){
   let arrived=false;const [x,y,z]=ROUTE[i];
   for(let n=0;n<550;n++){
    const p=g.player,dx=x-p.x,dz=z-p.z;
    if(Math.hypot(dx,dz)<.14&&Math.abs(p.elevation-y)<.20){arrived=true;break;}
    assert.ok(Math.abs(p.elevation-16)<.2);
    g.step(1/30,{yaw:Math.atan2(-dx,-dz),z:-Math.min(1,Math.hypot(dx,dz)*3)});
   }
   assert.ok(arrived,'point '+i);
  }
 });
}
