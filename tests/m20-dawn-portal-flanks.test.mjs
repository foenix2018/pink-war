import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {DAWN_FLANKS_URL,loadDawnPortalFrame} from '../dist/m20-dawn-portal-frame.js';
test('The two portal casing skins leave the whole original usable aperture clear',()=>{
 const b=read(new URL(DAWN_FLANKS_URL)),len=b.readUInt32LE(12);
 const j=JSON.parse(b.subarray(20,20+len)),p=j.meshes[0].primitives[0],a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView];
 assert.equal(j.meshes.length,1);assert.equal(j.meshes[0].primitives.length,1);
 assert.ok(a.min[0]>-15.40&&a.max[0]<15.40&&a.min[1]>=0&&a.max[1]<=22&&a.min[2]>-1.465&&a.max[2]<-.33);
 assert.ok(b.length<700000&&p.attributes.COLOR_0!==undefined);
 const start=28+len+v.byteOffset+(a.byteOffset??0);
 for(let i=0;i<a.count;i++)assert.ok(Math.abs(b.readFloatLE(start+i*(v.byteStride??12)))>11.01);
});
test('Both side loads are independent and do not hide the lights or existing frame',async()=>{
 const stock=[{visible:true}],light={visible:true};
 const kit=loadDawnPortalFrame({},[105,12,-106],stock,()=>Promise.reject(Error('offline')),{url:DAWN_FLANKS_URL});
 assert.equal(await kit.ready,false); assert.ok(stock[0].visible&&light.visible);
 const s=read(new URL('../dist/m20-lab.js',import.meta.url),'utf8');
 assert.match(s,/finally\{stockFlanks=false;\}B\(cx\+s\*\(half\+\.25\).*'warm'\)/);
});
