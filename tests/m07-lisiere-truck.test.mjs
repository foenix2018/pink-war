import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {terrainHeight} from '../dist/foret.js';
import {lisiereTruckPose,createLisiereTruck} from '../dist/m07-lisiere-truck.js';
import {createFreightTruck} from '../dist/freight-truck-detail.js';

test('Blender truck stays in the roadside envelope, without floating tires',()=>{
 const {root}=createLisiereTruck(T,{ground:terrainHeight});
 assert.deepEqual(root.position.toArray(),[-72,terrainHeight(-72,90.5),90.5]);
 assert.equal(root.rotation.y,lisiereTruckPose.yaw);
 const box=new T.Box3();
 for(const child of root.children){child.geometry.computeBoundingBox();box.union(child.geometry.boundingBox);}
 assert.ok(box.min.x>=-3.90&&box.max.x<=3.83&&box.min.z>=-1.36&&box.max.z<=1.36);
 assert.ok(box.min.y>=-.025&&box.min.y<=.03&&box.max.y<=3.11);
});
test('windshield is physical transparent geometry with no opaque face painted over it',()=>{
 const {root}=createLisiereTruck(T,{ground:()=>0});root.position.set(0,0,0);root.rotation.y=0;root.updateMatrixWorld(true);
 const glass=root.children.find(c=>c.material.transparent);
 assert.ok(glass.material.opacity<.42&&!glass.material.depthWrite);
 const ray=new T.Raycaster(new T.Vector3(4,2.01,.35),new T.Vector3(-1,0,0));
 const hits=ray.intersectObjects(root.children);
 assert.equal(hits[0].object,glass);
 assert.ok(hits.some(h=>h.object!==glass&&h.point.x<2.1));
});
test('the replacement has fewer triangles and batches than the actual previous freight model',async()=>{
 const coat=new T.MeshStandardMaterial({color:0x68747b,roughness:.86,metalness:.25});
 const trim=new T.MeshStandardMaterial({color:0x8a3d6a,roughness:.8,metalness:.3});
 const old=createFreightTruck(T,{length:7.6,width:2.6,low:true,M:{paint:coat,red:trim}});
 const tex=new T.Texture(),next=createLisiereTruck(T,{ground:()=>0,mapReady:Promise.resolve(tex)});
 assert.ok(await next.ready);assert.equal(next.root.children[0].material.map,tex);
 let tris=0,bytes=0;old.traverse(o=>{if(o.isMesh){const g=o.geometry;tris+=(g.index?.count??g.attributes.position.count)/3;bytes+=(g.index?.array.byteLength??0)+Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0);}});
 assert.ok(next.stats.triangles<tris*.8&&next.stats.bytes<bytes*.8&&next.stats.draws<old.children.length);
 console.log('Camion AEGIS: précédent',tris,bytes,old.children.length,'nouveau',next.stats);
});
