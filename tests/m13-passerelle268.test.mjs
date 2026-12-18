import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {FLOORS,BRIDGES,RAILS,walkSurfaces,buildCollisions} from '../dist/m13-layout.js';
import {partitionM13Floors} from '../dist/m13-floor-spec.js';
import {railDetail} from '../dist/infrastructure-detail.js';
import {cutJanusRect} from '../dist/m08-junctions.js';
import {ARCHIVES_BRIDGE_268 as B,isBridgeRailDetail268,archiveSteelMap268} from '../dist/m13-passerelle-archives-v268.js';

test('28m deck replacement uses only the native bridge surface; no slab or collision overlay',()=>{
 const {cells}=partitionM13Floors(FLOORS,BRIDGES);
 const size=f=>(f.x2-f.x1)*(f.z2-f.z1);
 const area=cells.reduce((a,f)=>a+size(f)-(f.material==='serviceFloor'?cutJanusRect(f,B):[f]).reduce((a,p)=>a+size(p),0),0);
 assert.equal(area,196);
 for(const z of [9.25,12,14.75])for(let x=-15.3;x<13.4;x+=.31){
  assert.ok(walkSurfaces(x,z).some(s=>s.height===8),[x,z]);
  assert.ok(!buildCollisions().some(c=>c.hx&&c.hz&&c.y<9.5&&c.y+c.h>8&&Math.abs(x-c.x)<c.hx&&Math.abs(z-c.z)<c.hz),[x,z]);
 }
});
test('lightweight cylinders replace only existing post columns and collars along this bridge',()=>{
 const local=RAILS.filter(([x,z,a,b])=>(z===B.z1||z===B.z2)&&b===z&&Math.min(x,a)<B.x2&&Math.max(x,a)>B.x1);
 assert.equal(local.length,2);
 const posts=local.flatMap(([x,z,a,b])=>railDetail([x,8,z],[a,8,b],{compact:true}));
 const filtered=posts.filter(isBridgeRailDetail268);
 assert.ok(filtered.length>=38&&filtered.length<posts.length);
 assert.ok(filtered.every(p=>p.a[0]===p.b[0]&&p.a[2]===p.b[2]));
 assert.ok(posts.filter(p=>p.kind==='beam'&&p.a[0]!==p.b[0]).every(p=>!isBridgeRailDetail268(p)));
});
test('Blender planking, edges and lights stay within the existing deck envelope',()=>{
 for(const profile of ['compact','standard']){
  const gz=readFileSync(new URL('../dist/assets/m13/refit268/'+profile+'.glb.gz',import.meta.url));
  assert.ok(gz.length<8500);
  const bytes=gunzipSync(gz),n=bytes.readUInt32LE(12),g=JSON.parse(bytes.toString('utf8',20,20+n));
  const parts=g.meshes.flatMap(m=>m.primitives);
  assert.equal(parts.length,4);
  for(const p of parts){
   const mat=g.materials[p.material].name,a=g.accessors[p.attributes.POSITION],v=g.bufferViews[a.bufferView];
   for(let i=0;i<a.count;i++){
    const j=n+28+(v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||12);
    const [x,y,z]=[0,4,8].map(o=>bytes.readFloatLE(j+o));
    assert.ok(x>=-15.001&&x<=13.001&&y>=7.4&&y<=8.29&&z>=8.41&&z<=15.59,[x,y,z,mat]);
    if(y>=8.025)assert.ok(z<8.9||z>15.1,[x,y,z,mat]);
   }
  }
 }
});
test('anti-slip diffuse remains neutral gray with tileable grain on both profiles',()=>{
 const T={DataTexture:class{constructor(bytes){this.bytes=bytes}}};
 const t=archiveSteelMap268(T),b=t.bytes;
 assert.equal(b.length,128*128*4);
 const values=new Set();
 for(let i=0;i<b.length;i+=4){assert.equal(b[i],b[i+1]);assert.equal(b[i],b[i+2]);values.add(b[i]);}
 assert.ok(values.size>26);
 assert.deepEqual(b,archiveSteelMap268(T).bytes);
});
