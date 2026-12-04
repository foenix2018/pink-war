import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createArchiveFurniture} from '../dist/m01-archive-furniture.js';
import {extensionObstacles} from '../dist/m01-extension-layout.js';

const materials=()=>Object.fromEntries(['dark','woodDark','wood','stone','steel','paper','fabric','cyan'].map(k=>[k,new T.MeshStandardMaterial({name:k})]));

for(const kind of ['reception','desk']) for(const low of [true,false]) {
  test(`M01 ${kind} stays inside its collision footprint (${low?'Performance':'Normal'})`,()=>{
    const object=extensionObstacles().find(o=>o.kind===kind);
    assert.ok(object);
    const root=new T.Group();
    const art=createArchiveFurniture(T,root,materials(),low);
    art[kind](object);
    const meshes=art.finish();
    assert.ok(meshes.length>=5&&meshes.length<=7,'one merged mesh per used material');
    const eps=1e-4;
    for(const mesh of meshes) {
      assert.equal(mesh.castShadow,!low);
      const positions=mesh.geometry.attributes.position;
      for(let i=0;i<positions.count;i++){
        const [x,y,z]=[positions.getX(i),positions.getY(i),positions.getZ(i)];
        assert.ok(x>=object.x-object.hx-eps&&x<=object.x+object.hx+eps);
        assert.ok(z>=object.z-object.hz-eps&&z<=object.z+object.hz+eps);
        assert.ok(y>=-eps&&y<=object.height+.09);
      }
    }
    const bounds=new T.Box3().setFromObject(root);
    assert.ok(Math.abs(bounds.max.x-bounds.min.x-object.hx*2)<eps);
    assert.ok(Math.abs(bounds.max.z-bounds.min.z-object.hz*2)<eps);
  });
}
