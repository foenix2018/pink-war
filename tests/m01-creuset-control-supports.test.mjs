import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MACHINE_LINKS,CONTROL_TRUSS} from '../dist/m01-creuset-machine-links.js';
import {buildCreusetWorld} from '../dist/m01-creuset-director-world.js';
const S=350/1505,p=([u,v,y])=>new T.Vector3((420-v)*S,y,(u-15)*S);
const spine=MACHINE_LINKS.control[0].points.map(p);
for(const low of [true,false]){
 test(`Control: double roof anchorage and cable seats in ${low?'compact':'standard'}`,()=>{
  const w=buildCreusetWorld(T,new T.Scene(),{low});w.setGates(4);w.root.updateMatrixWorld(true);
  const bay=w.rooms[4],mesh=bay.getObjectByName('Contrôle · armoires et grilles');
  const g=mesh.geometry,footroof=bay.getObjectByName('Fermeture de la coupe technique / 5'),r=new T.Raycaster();
  const supports=mesh.userData.machineSupports;
  assert.equal(w.stats.collisionBoxes,68);assert.equal(w.stats.pointLights,8);
  assert.equal(supports.length,8);assert.ok(g.index.array instanceof Uint16Array);
  assert.equal(mesh.userData.indexBytesAvoided,g.index.count*4);
  const climbs=spine.map((q,i)=>i===0?0:q.distanceTo(spine[i-1]));
  let last=0;
  for(let i=0;i<supports.length;i++){
   const h=supports[i],[s,t]=CONTROL_TRUSS[i];
   const dist=climbs.slice(0,s).reduce((a,v)=>a+v,0)+climbs[s]*t;
   assert.ok(dist-last<5.4);last=dist;
   const includes=new Set();
   for(let j=h.start;j<h.end;j++){
    const vi=g.index.array[j];includes.add(vi);
    assert.ok(g.attributes.position.getY(vi)>4.62,'braced steel never enters traversable volume');
   }
   assert.ok(includes.size>100);
   const main=spine[s-1].clone().lerp(spine[s],t);
   assert.ok(main.distanceTo(new T.Vector3(...h.clamps[0]))<1e-4);
   const data=main.clone().add(new T.Vector3(-.25*S,-.32,0));
   assert.ok(data.distanceTo(new T.Vector3(...h.clamps[1]))<1e-4);
   for(const anchor of h.feet){
    const q=new T.Vector3(...anchor);
    r.set(q.clone().add(new T.Vector3(0,-.55,0)),new T.Vector3(0,1,0));r.far=1.1;
    const field=r.intersectObject(footroof);
    assert.ok(field.some(f=>Math.abs(f.point.y-q.y)<.064),JSON.stringify({low,anchor,field:field.map(x=>x.point.y)}));
   }
  }
  assert.ok(climbs.reduce((a,v)=>a+v,0)-last<2);
 });
}
