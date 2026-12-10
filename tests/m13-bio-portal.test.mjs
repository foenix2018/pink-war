import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,START,Y,walkSurfaces,buildCollisions} from '../dist/m13-layout.js';
import {roomThreshold} from '../dist/m13-mounted-signs.js';
import {createM13BioPortal,BIO_PORTAL_URL} from '../dist/m13-bio-portal.js';

const room=ROOMS.find(r=>r.id==='bio'), z=room.z+room.d/2;
const materials=()=>Object.fromEntries(['steel','dark','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));

test('BIO-LAB threshold keeps the actual south opening and the original signage',()=>{
 assert.deepEqual(roomThreshold(room,Y).signs.map(s=>s.title),['BIO-LAB / PINK','SORTIE']);
 assert.equal(START.y,Y);
 for(let x=room.x-3.5;x<=room.x+3.5;x+=.5){
  assert.ok(walkSurfaces(x,z).some(s=>s.height===Y));
  assert.ok(!buildCollisions().some(c=>Math.abs(x-c.x)<c.hx&&Math.abs(z-c.z)<c.hz&&c.y<=Y+.1&&c.y+c.height>Y+.1));
 }
});

test('Blender threshold fits the opening, reaches the roof and adds no obstruction at head height',async()=>{
 const root=new T.Group(),bytes=readFileSync(BIO_PORTAL_URL),p=createM13BioPortal(T,root,materials(),room,Y,{fetchImpl:async()=>new Response(bytes)});
 assert.equal(await p.ready,true);
 assert.deepEqual(p.stats(),{mode:'blender',triangles:1048,bytes:bytes.length,batches:6});
 const g=root.children[0];assert.deepEqual(g.position.toArray(),[room.x,Y,z]);
 let roof=0;
 for(const mesh of g.children){
  const a=mesh.geometry.attributes.position;
  for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
   assert.ok(Math.abs(x)<5.55&&Math.abs(z)<.84&&y>=-.001&&y<=9.03);
   // The backing seats 25 mm into the 9 m canopy to avoid a rendered seam.
   if(y<3.56)assert.ok(Math.abs(x)>=3.99,'eight metre opening must remain clear');
   roof=Math.max(roof,y);
  }
 }
 assert.ok(roof>=9);
 p.dispose();assert.equal(root.children.length,0);
 const fallback=createM13BioPortal(T,root,materials(),room,Y,{fetchImpl:async()=>new Response(null,{status:404})});
 assert.equal(await fallback.ready,false);assert.equal(fallback.stats().mode,'native');fallback.dispose();
});
