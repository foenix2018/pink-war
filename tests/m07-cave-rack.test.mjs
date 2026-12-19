import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createFunctionalProp} from '../dist/functional-props.js';
import {buildM07CaveRack} from '../dist/m07-cave-rack.js';

const make=()=>{const scene=new T.Scene();return buildM07CaveRack(T,scene,{x:55.5,z:-91},4);};
const cost=list=>list.reduce((o,a)=>{
 const g=a.geometry;
 return {bytes:o.bytes+(g.index?.array.byteLength??0)+Object.values(g.attributes).reduce((n,x)=>n+x.array.byteLength,0),tris:o.tris+(g.index?.count??g.attributes.position.count)/3};
},{bytes:0,tris:0});
test('existing position, compact envelope and mounting feet are preserved',()=>{
 const rack=make();assert.deepEqual(rack.position.toArray(),[57.9,4,-93.6]);
 const b=new T.Box3().setFromObject(rack);
 const local=[b.min.clone().sub(rack.position),b.max.clone().sub(rack.position)];
 assert.ok(local[0].y>=0&&local[0].y<.02&&local[1].y<2.41);
 assert.ok(local[0].x>=-.91&&local[1].x<.95&&local[0].z>=-.47&&local[1].z<.48);
});
test('visible working lights, material variation and filtered grain are present',()=>{
 const rack=make();
 const [body,insert,signal]=rack.children;
 const tex=body.material.map;
 assert.equal(tex.image.width,128);
 assert.equal(tex.generateMipmaps,true);
 assert.ok(new Set(tex.image.data.filter((_,i)=>i%4===0)).size>40);
 assert.ok(body.geometry.attributes.color.count&&insert.geometry.attributes.color.count);
 assert.ok(signal.material.isMeshBasicMaterial&&signal.geometry.index.count>90);
});
test('single rack uses fewer draws, triangles and geometry bytes than the previous prop',()=>{
 const old=createFunctionalProp(T,'servers',{w:1.8,d:.8,h:2.4,low:true,M:{steel:new T.MeshStandardMaterial(),paintedMetal:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial(),cyan:new T.MeshBasicMaterial()}});
 const list=[];old.traverse(o=>{if(o.isMesh)list.push(o);});
 const rack=make(),prev=cost(list),next=cost(rack.children);
 assert.equal(rack.children.length,3); assert.ok(rack.children.length<list.length&&next.tris<prev.tris&&next.bytes<prev.bytes);
 console.log('Baie (ancienne / nouvelle)',list.length,prev,rack.children.length,next);
});
