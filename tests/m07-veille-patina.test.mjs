import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {veilleSkirt,veilTone,paintVeilleFacade} from '../dist/m07-veille-patina.js';
import {veilleFlashing} from '../dist/m07-veille-flashing.js';
import {mergeIndexedM07} from '../dist/m07-indexed-static.js';

test('cassettes en pied du mur cannelées, jointées, sans barrer le portail principal',()=>{
 const opening={x:0,w:3.42};
 const runs=veilleSkirt(32,opening);
 assert.ok(runs.length>8);
 for(const [a,b] of runs){
  assert.ok(a>-16&&b<16&&b>a);
  assert.ok(b< -1.84||a>1.84);
 }
 for(let i=1;i<runs.length;i++)assert.ok(runs[i][0]-runs[i-1][1]>.027);
});
test('humidité nuancée en pied et proche d’une descente, sans aplats verts',()=>{
 const opts={width:32,top:7.8,seed:0},low=veilTone(0,0,opts),dry=veilTone(0,4,opts);
 assert.ok(low[0]<dry[0]-.12);
 assert.ok(veilTone(-11.35,7.35,opts)[0]<veilTone(0,7.35,opts)[0]-.08);
 assert.ok(veilTone(0,0,opts).every(v=>v>0&&v<1));
});
test('une baie reste ouverte même après subdivision de la couleur du béton',()=>{
 const wall=new T.Shape().moveTo(-4,-.4).lineTo(4,-.4).lineTo(4,4).lineTo(-4,4).closePath();
 wall.holes.push(new T.Path().moveTo(-1,1).lineTo(-1,2.4).lineTo(1,2.4).lineTo(1,1).closePath());
 const g=new T.ShapeGeometry(wall),p=paintVeilleFacade(T,g,{width:8,top:4,seed:1});
 assert.equal(p.index.count,g.index.count*4);
 const mesh=new T.Mesh(p,new T.MeshBasicMaterial());
 const ray=(x,y)=>new T.Raycaster(new T.Vector3(x,y,2),new T.Vector3(0,0,-1)).intersectObject(mesh);
 assert.equal(ray(0,1.8).length,0);
 assert.ok(ray(2,1.8).length);
});
test('bavette étroite avec larmier descendant, limitée à son côté du toit',()=>{
 const [v,f]=veilleFlashing;
 assert.equal(f.length,8);
 assert.ok(Math.max(...v.map(q=>q[2]))<.25);
 assert.ok(Math.min(...v.map(q=>q[1]))<-.1);
});
test('la fusion indexée conserve positions, ordre, matériaux et culling',()=>{
 const ma=new T.MeshStandardMaterial(),mb=new T.MeshStandardMaterial();
 const a=new T.Mesh(new T.BoxGeometry(1,2,3),ma);
 const b=new T.Mesh(new T.PlaneGeometry(2,2),ma);
 const c=new T.Mesh(new T.CircleGeometry(1,8).toNonIndexed(),mb);
 a.position.set(1,3,7);b.translateX(6);b.rotateY(.63);
 a.castShadow=true;
 const [part,flat]=mergeIndexedM07(T,[a,b,c]);
 assert.equal(part.material,ma);assert.equal(flat.material,mb);
 assert.equal(part.castShadow,true);assert.equal(flat.geometry.index,null);
 assert.ok(part.geometry.attributes.position.count<part.geometry.index.count);
 const p=part.geometry.toNonIndexed().attributes.position.array;
 const source=[a,b].flatMap(m=>Array.from(m.geometry.toNonIndexed().applyMatrix4(m.matrixWorld).attributes.position.array));
 assert.deepEqual(Array.from(p),source);
});
