import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ridge06} from '../dist/campaign-massif-sculpt.js';
import {FOUNDRY_RAIL_HEAD,PLAY_HALF,gradeFreightTerrain} from '../dist/m06-horizon.js';
const root=new URL('../',import.meta.url),read=p=>file(new URL(p,root));
const source=read('dist/m06-horizon.js').toString();
const profile=JSON.parse(read('tools/blender/m06_horizon_rail.json'));
const zip=read('dist/assets/m06/models/horizon-rail.glb.gz'),data=gunzipSync(zip);
const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));

test('Blender exports four rail sections and two real masonry portals in six static units',()=>{
 assert.match(gltf.asset.generator,/Blender/);
 assert.equal(gltf.nodes.length,6);
 assert.deepEqual(gltf.nodes.map(n=>n.name),['Rail 0','Rail 1','Rail 2','Rail 3','Portal 0','Portal 1']);
 assert.equal(gltf.images,undefined);
 assert.ok(zip.length<660_000);
 assert.equal(profile.railHead,FOUNDRY_RAIL_HEAD);
 const n=gltf.meshes.flatMap(m=>m.primitives).reduce((a,p)=>a+gltf.accessors[p.indices].count/3,0);
 assert.ok(n>15000&&n<29500,n);
});
test('packed gravel, separate gravel chips and rooted grass leave the running gear clear',()=>{
 const mats=gltf.materials.map(m=>m.name);
 for(const role of ['railGravel','railShoulder','railSoil','railStone','railGrass'])assert.ok(mats.includes(role),role);
 for(const section of ['Rail 0','Rail 1','Rail 2','Rail 3']){
  const node=gltf.nodes.find(n=>n.name===section);
  const props=gltf.meshes[node.mesh].primitives;
  const grass=props.find(p=>mats[p.material]==='railGrass');
  const ballast=props.find(p=>mats[p.material]==='railGravel');
  assert.ok(grass.attributes.COLOR_0>=0);
  assert.ok(gltf.accessors[ballast.attributes.POSITION].max[1]<FOUNDRY_RAIL_HEAD-.2);
  assert.ok(gltf.accessors[grass.indices].count>1500);
 }
 for(const map of ['ballast-color.webp','ballast-normal.webp']){
  const data=read('dist/assets/m06/models/'+map);
  assert.equal(data.toString('ascii',8,12),'WEBP');
  assert.ok(data.length<85_000);
 }
});
test('all terrain toes are buried and both rails stay outside the playable contour',()=>{
 const terrain=Function('ridge06',source.slice(source.indexOf('const TAU'),source.indexOf('export function createFoundryHorizon')).replace('export const PLAY_HALF','const PLAY_HALF').replace(/export function /g,'function ')
 +'\nconst noise=makeNoise(606);\n'+source.slice(source.indexOf('  function height(x, z)'),source.indexOf('  const rings'))+'\nreturn height')(ridge06);
 let prev=null;
 for(const rows of Object.values(profile.blocks)){
   if(prev)assert.deepEqual(rows[0],prev);
   for(const [x,...v] of rows){
    for(const j of [0,v.length-1]){
     assert.ok(v[j][0]>PLAY_HALF);
     assert.ok(Math.abs(terrain(x,v[j][0])-v[j][1]-.5)<.004,x);
    }
    assert.equal(v[2][1],7.25);
    assert.equal(v[3][1],7.25);
   }
   prev=rows.at(-1);
 }
});
test('the approach is open before each portal and terrain resumes behind it',()=>{
 for(const x of [-187,-179,177,183,187])assert.ok(gradeFreightTerrain(x,150,15)<7.57,x);
 for(const x of [-217,222])assert.equal(gradeFreightTerrain(x,150,15),15);
 assert.equal(gradeFreightTerrain(-187,132,15),15);
});
test('freight wheel contact uses the railhead and the fallback remains available',()=>{
 assert.match(source,/train.position.y=FOUNDRY_RAIL_HEAD/);
 assert.match(source,/CylinderGeometry\(\.52,\.52/);
 assert.match(source,/origin\+dt\+a,\.52,z/);
 assert.match(source,/oldTrack.visible=false;/);
 assert.match(source,/Voie ferrée simplifiée/);
 assert.doesNotMatch(source,/animated.push[^\n]*setMatrixAt/);
});
