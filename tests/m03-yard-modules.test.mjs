import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {makeM03YardModules} from '../dist/m03-yard-modules.js';

test('both facade kits leave the open bay and door sweeps unobstructed',()=>{
  let detailed=0;
  for(const compact of [false,true]){
    const root=makeM03YardModules(T,{compact});
    assert.equal(root.children.length,4);
    let tris=0;const p=new T.Vector3();
    for(const {geometry} of root.children){
      const a=geometry.getAttribute('position');
      tris+=(geometry.index?.count??a.count)/3;
      for(let i=0;i<a.count;i++){
        p.fromBufferAttribute(a,i);
        assert.ok(Number.isFinite(p.x+p.y+p.z));
        if(p.y>.145&&p.y<2.30) {
          const s=p.z>-19.4?1:-1,z=-19.4+s*3.25;
          assert.ok((p.z-z)*s>1.5);
        }
      }
    }
    if(compact) assert.ok(tris<detailed);else detailed=tris;
    assert.ok(tris<=700);
  }
});
test('authored red/green lenses and moving panels remain independent in the exported GLB',()=>{
  const glb=readFileSync(new URL('../dist/assets/m03-reconstruction/cour.glb',import.meta.url));
  assert.equal(glb.readUInt32LE(0),0x46546c67);
  const scene=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
  assert.ok(scene.extensionsUsed.includes('EXT_meshopt_compression'));
  for(const id of ['R-01','R-02']){
    const names=scene.nodes.filter(n=>n.name?.split('.')[0]==='PW_CellStatus_'+id);
    assert.equal(names.length,1);
    const subtree=n=>n.mesh!==undefined?[n]:n.children?.flatMap(i=>subtree(scene.nodes[i]))??[];
    assert.equal(subtree(names[0]).length,1);
    assert.ok(scene.nodes.some(n=>n.name?.startsWith('PW_Door_'+id+'_')));
  }
});
