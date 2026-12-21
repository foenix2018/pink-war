import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {DAWN_PORTAL_URL,loadDawnPortalFrame} from '../dist/m20-dawn-portal-frame.js';
test('The detailed frame stays inside the stock steel envelope and has one textured batch',()=>{
 const b=read(new URL(DAWN_PORTAL_URL));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),p=j.meshes[0].primitives[0],a=j.accessors[p.attributes.POSITION];
 assert.equal(j.meshes.length,1);assert.equal(j.meshes[0].primitives.length,1);assert.ok(b.length<700000);
 assert.ok(a.min[0]>-11.60&&a.max[0]<11.60&&a.min[1]>=0&&a.max[1]<22.60);
 assert.ok(a.min[2]>-.15&&a.max[2]<1.301);
 assert.ok(p.attributes.COLOR_0!==undefined&&j.materials[0].normalTexture);
});
test('Only the cladding is swapped once ready; the old pieces remain if offline',async()=>{
 const stock=[{visible:true}];const kit=loadDawnPortalFrame({},[105,12,-106],stock,()=>Promise.reject(Error('offline')));
 assert.equal(await kit.ready,false); assert.ok(stock[0].visible);
});
test('The steel frame is isolated but LED paths, sill and lens state are not replaced',()=>{
 const s=read(new URL('../dist/m20-lab.js',import.meta.url),'utf8');
 assert.match(s,/try\{R\(\[cx\+a\[0\],a\[1\],zi\+\.6\],\[cx\+b\[0\],b\[1\],zi\+\.6\],1\.2,'steelDark','box',1\.4\);\}finally\{stockPortal=false;\}/);
 assert.match(s,/zi\+1\.32\],\.16,'edgePink'\)/);
 assert.match(s,/loadDawnPortalFrame\(group,\[\(P.x0\+P.x1\)\/2,12,z0\],portalFallback\)/);
});
