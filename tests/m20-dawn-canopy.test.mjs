import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {DAWN_CANOPY_URL,loadDawnCanopy} from '../dist/m20-dawn-canopy.js';
const link={x:105,z:-87.5,height:12};
test('The detailed cover remains overhead and ends at the original clearance envelope',()=>{
 const b=read(new URL(DAWN_CANOPY_URL)),len=b.readUInt32LE(12);
 const j=JSON.parse(b.subarray(20,20+len)),p=j.meshes[0].primitives[0],a=j.accessors[p.attributes.POSITION];
 assert.equal(j.meshes.length,1);assert.equal(j.meshes[0].primitives.length,1);
 assert.ok(a.min[0]>-6.92&&a.max[0]<6.92&&a.min[1]>5.11&&a.max[1]<7.10);
 assert.ok(a.min[2]>-12.61&&a.max[2]<19.91);
 assert.ok(b.length<700000&&p.attributes.COLOR_0!==undefined&&j.materials[0].normalTexture);
});
test('Stock top and trim stay visible if the new roof is unavailable',async()=>{
 const stock=[{visible:true},{visible:true}];const kit=loadDawnCanopy({},link,stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.ok(stock.every(o=>o.visible));
});
test('The existing liner and amber ramp path are not isolated with the replaced roof',()=>{
 const s=read(new URL('../dist/m20-separation-vault.js',import.meta.url),'utf8');
 assert.match(s,/'dawnCap_'\+\(i%2\?'dark':'steel'\),'ceramic','dawnCap_steel'/);
 assert.match(s,/parts.find\(o=>o.name.endsWith\('\/ egressAmberRibs'\)\)/);
 assert.match(s,/light\(link.x,link.height\+4\.85,z,0xffbd76,16,12\)/);
});
