import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {basinPlane,buildGreenhouseBasin,greenhouseBasinProfile} from '../dist/m01-greenhouse-basin.js';
import {extensionObstacles,roomAt} from '../dist/m01-extension-layout.js';
const o=extensionObstacles().find(e=>e.kind==='basin');
const profile=greenhouseBasinProfile(o);
const eps=1e-4;

test('the greenhouse water fits below the coping and within the sloped liner',()=>{
  const {bed,inner,tileY,innerY,water,waterY}=profile;
  const f=(waterY-tileY)/(innerY-tileY);
  assert.ok(f>0&&f<1);
  assert.equal(water.length,8);
  for(let i=0;i<water.length;i++)for(let j=0;j<2;j++){
    const wallAt=bed[i][j]+f*(inner[i][j]-bed[i][j]);
    assert.ok(Math.abs(water[i][j])<Math.abs(wallAt));
  }
  assert.ok(profile.nozzleX-o.x>Math.min(...water.map(p=>p[0])));
  assert.ok(profile.nozzleY>o.height);
  const g=basinPlane(T,water,waterY);
  const normals=g.attributes.normal;
  for(let i=0;i<normals.count;i++)assert.ok(normals.getY(i)>.99);
  g.dispose();
});

for (const low of [true,false])test(`stonework and tap keep the original aisle clear (low=${low})`,()=>{
  const M=Object.fromEntries(['stone','dirtyTile','steel','rust','red','black'].map(k=>[k,new T.MeshStandardMaterial({name:k})]));
  const root=new T.Group();
  const meshes=buildGreenhouseBasin(T,root,o,{M,low});
  assert.equal(meshes.length,6,'static parts are batched by material');
  const box=new T.Box3().setFromObject(root);
  for(const [a,th,g] of [['x',o.hx,o.x],['z',o.hz,o.z]]){
    assert.ok(box.min[a]>=g-th-eps);
    assert.ok(box.max[a]<=g+th+eps);
  }
  assert.ok(box.max.y<1);
  let faces=0;
  for(const msh of meshes){
    assert.ok(msh.geometry.attributes.position.array.every(Number.isFinite));
    faces+=msh.geometry.attributes.position.count/3;
  }
  assert.ok(faces<2200);
  assert.equal(roomAt(o.x,o.z),'serre');
});
