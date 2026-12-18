import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {BUILDINGS,LOCKED_BUILDINGS,buildCollisions,walkSurfaces,ROUTE} from '../dist/m12-layout.js';
import {planM12Buildings} from '../dist/m12-refuge-buildings.js';
import {refugeFacadePlates} from '../dist/m12-refuge-plates.js';
const signs=refugeFacadePlates(BUILDINGS);
const sign=signs.find(s=>s.id==='breche');
const face=planM12Buildings(LOCKED_BUILDINGS,signs).find(f=>f.x===-104&&f.side===0);
function asset(suffix){
 const gz=readFileSync(new URL('../dist/assets/m12/refit222/facade-breche-v222'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const p=j.meshes.flatMap(m=>m.primitives);
 return {j,p,tri:p.reduce((n,x)=>n+j.accessors[x.indices].count/3,0),size:gz.length,b,offset:28+n};
}
test('Both facade refinements stay by the south wall, clear of the windows, sign and mission path',()=>{
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.p.length,3);
  assert.equal(face.doors.length,1);
  for(const p of a.p){
   const f=a.j.accessors[p.attributes.POSITION],v=a.j.bufferViews[f.bufferView],points=[];
   for(let i=0;i<f.count;i++){
    const o=a.offset+(v.byteOffset??0)+(f.byteOffset??0)+i*(v.byteStride??12);
    const x=a.b.readFloatLE(o),y=a.b.readFloatLE(o+4),z=a.b.readFloatLE(o+8),u=x-face.x,h=y-face.y;
    assert.ok(Math.abs(u)<3.50&&h>.03&&h<3.231&&z>=-28.40&&z<=-27.61,[x,y,z]);
    assert.ok(walkSurfaces(x,z).some(s=>s.id==='breche'&&s.height===face.y));
    assert.ok(y<sign.y-sign.h/2-.055,'sign remains unobstructed');
    for(let i=10;i<13;i++){
     const A=ROUTE[i],B=ROUTE[i+1],dx=B[0]-A[0],dz=B[2]-A[2],t=Math.max(0,Math.min(1,((x-A[0])*dx+(z-A[2])*dz)/(dx*dx+dz*dz)));
     assert.ok(Math.hypot(x-A[0]-t*dx,z-A[2]-t*dz)>2.0);
    }
    points.push([u,h]);
   }
   const index=a.j.accessors[p.indices],iv=a.j.bufferViews[index.bufferView],read=index.componentType===5125?'readUInt32LE':index.componentType===5123?'readUInt16LE':'readUInt8',size=index.componentType===5125?4:index.componentType===5123?2:1;
   for(let i=0;i<index.count;i+=3){
    const tri=[0,1,2].map(j=>points[a.b[read](a.offset+(iv.byteOffset??0)+(index.byteOffset??0)+(i+j)*size)]);
    const [xs,ys]=[0,1].map(j=>tri.map(p=>p[j]));
    for(const s of face.slots)assert.ok(Math.max(...xs)<s.u-s.w/2||Math.min(...xs)>s.u+s.w/2||Math.max(...ys)<s.lo||Math.min(...ys)>s.hi,'no clipping with window');
   }
  }
 }
 assert.ok(buildCollisions().some(c=>c.x===-104&&c.z===-32&&c.hx===4&&c.hz===4),'existing closed building');
 assert.ok(asset('-compact').tri<=asset('').tri*.7);
 assert.ok(asset('-compact').size<asset('').size);
});
