import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {PYLON_LOCATIONS,PYLON_LUGS,lineSpan,pylonPlacements} from '../dist/m06-horizon-pylons.js';
const root=new URL('../',import.meta.url),read=p=>file(new URL(p,root));
test('two actual Blender meshes carry the precise authored attachment pattern and distinct detail budgets',()=>{
 const source=JSON.parse(read('tools/blender/m06_pylon_layout.json'));
 assert.deepEqual(source.positions,PYLON_LOCATIONS);
 assert.deepEqual(source.lugs,PYLON_LUGS);
 const zip=read('dist/assets/m06/models/horizon-pylons.glb.gz'),b=gunzipSync(zip);
 const gltf=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(gltf.nodes.length,2);
 assert.equal(gltf.images,undefined);
 assert.ok(zip.length<70_000);
 const count=node=>gltf.meshes[node.mesh].primitives.reduce((n,p)=>n+gltf.accessors[p.indices].count/3,0);
 assert.ok(count(gltf.nodes[0])>count(gltf.nodes[1]));
 for(const n of gltf.nodes)assert.deepEqual(JSON.parse(n.extras.Lugs),PYLON_LUGS);
});
test('all twenty-four supports start below the supported sole plates on uneven terrain',()=>{
 const h=(x,z)=>15*Math.sin(x*.04)+9*Math.cos(z*.035)+(x+.5*z)*.031;
 for(const low of [true,false]){
  const p=pylonPlacements(h,low);
  assert.equal(p.length,6);
  assert.equal(p.reduce((a,b)=>a+b.feet.length,0),24);
  for(const t of p){
   assert.ok(t.feet.every(([x,z])=>t.y>h(x,z)));
   assert.ok(t.lugs.every((a,i)=>Math.abs(a[1]-t.y-PYLON_LUGS[i][0]*t.sy)<1e-9));
  }
 }
});
test('forty cables touch both endpoints, sag continuously, and reduce sampling at the same measured chord tolerance',()=>{
 const h=(x,z)=>13*Math.sin(x*.013)+8*Math.cos(z*.04);
 for(const low of [true,false]){
  const p=pylonPlacements(h,low);let count=0,n=0;
  for(let i=1;i<p.length;i++)for(let j=0;j<PYLON_LUGS.length;j++){
    const a=p[i-1].lugs[j],b=p[i].lugs[j],c=lineSpan(a,b,low);
    count++;n+=c.n;
    assert.ok(c.point(0).every((v,k)=>Math.abs(v-a[k])<1e-9));
    assert.ok(c.point(1).every((v,k)=>Math.abs(v-b[k])<1e-9));
    assert.ok(Math.abs((a[1]+b[1])/2-c.point(.5)[1]-c.sag)<1e-8);
    for(let k=0;k<c.n;k++){
     const l=c.point(k/c.n)[1],r=c.point((k+1)/c.n)[1];
     assert.ok(Math.abs((l+r)/2-c.point((k+.5)/c.n)[1])<c.tolerance);
    }
  }
  assert.equal(count,40);assert.ok(n<count*16,n);
 }
});
