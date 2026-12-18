import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {BIO_POSTS_266,postStatus266} from '../dist/m13-postes-v266.js';
import {DETAIL_PROPS,buildCollisions,walkSurfaces} from '../dist/m13-layout.js';

test('both desks still occupy the exact original gameplay footprint',()=>{
 for(const [i,p] of BIO_POSTS_266.entries()){
  const authored=DETAIL_PROPS.find(s=>s.id===(i?'bio-console-east':'bio-console'));
  for(const [k,v] of Object.entries(p))assert.equal(authored[k],v);
  assert.ok(buildCollisions().some(c=>c.kind===authored.id&&c.x===p.x&&c.z===p.z&&c.hx===p.w/2&&c.hz===p.d/2));
  assert.ok(walkSurfaces(p.x,p.z+1.12).some(s=>s.height===p.y));
 }
});
test('all Blender geometry lies in the authored desk volumes and the two displays are independent',()=>{
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m13/refit266/postes-biolab-v266'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<33000);
  const glb=gunzipSync(buf);const n=glb.readUInt32LE(12);const model=JSON.parse(glb.toString('utf8',20,20+n));
  const screens=[];
  for(const part of model.meshes.flatMap(m=>m.primitives)){
   const a=model.accessors[part.attributes.POSITION],v=model.bufferViews[a.bufferView];
   const mat=model.materials[part.material].name;
   if(/Ecran/.test(mat)){screens.push(mat);assert.ok(part.attributes.TEXCOORD_0!==undefined);}
   for(let j=0;j<a.count;j++){
    const p=28+n+(v.byteOffset||0)+(a.byteOffset||0)+j*(v.byteStride||12);
    const x=glb.readFloatLE(p),y=glb.readFloatLE(p+4),z=glb.readFloatLE(p+8);
    assert.ok(BIO_POSTS_266.some(s=>Math.abs(x-s.x)<=s.w/2+.001&&Math.abs(z-s.z)<=s.d/2+.001&&y>=s.y-.001&&y<=s.y+s.h+.001),[x,y,z,mat]);
   }
  }
  assert.deepEqual(screens.sort(),['Ecran Est','Ecran Ouest']);
 }
 assert.notEqual(postStatus266(false),postStatus266(true));
});
