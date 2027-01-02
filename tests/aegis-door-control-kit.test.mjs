import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {createDoorControlGeometry,createDoorControlKit,DOOR_CONTROL_STATS,DOOR_CONTROL_DISPLAY} from '../dist/aegis-door-control-kit.js';
const T=await import(pathToFileURL(resolve(process.env.PINK_WARS_THREE||'dist/vendor/three.webgpu.min.js')));
const near=(x,y,n=.0002)=>assert.ok(Math.abs(x-y)<=n,`expected ${x} ~ ${y}`);
const basic=new T.MeshBasicMaterial({side:T.FrontSide});
const ray=new T.Raycaster();
test('native Blender compact body is in original jamb and keeps legacy canvas display',()=>{
 const g=createDoorControlGeometry(T);const b=g.boundingBox;near(b.min.x,-.168);near(b.max.x,.168);assert.ok(b.min.y>=1.028);assert.ok(b.max.y<=1.551);assert.ok(b.max.z<=.146);near(b.min.z,.003);assert.equal(DOOR_CONTROL_DISPLAY.width,.255);assert.equal(DOOR_CONTROL_DISPLAY.height,.163);assert.equal(DOOR_CONTROL_DISPLAY.y,1.386);assert.equal(DOOR_CONTROL_DISPLAY.z,.118);
 let hits=0;const m=new T.Mesh(g,basic);m.updateMatrixWorld();for (let x of [-.125,-.1,-.075,-.04,0,.04,.075,.1,.125])for(let y of [1.306,1.32,1.345,1.38,1.41,1.45,1.466]){ray.set(new T.Vector3(x,y,.6),new T.Vector3(0,0,-1));const i=ray.intersectObject(m)[0];assert.ok(i&&i.point.z<.1181,`${x},${y}: ${i?.point.z}`);hits++;}assert.equal(hits,63);g.dispose();
});
test('normal/color/index buffers are valid and no extra materials or draws required',()=>{
 const total=Object.values(DOOR_CONTROL_STATS).reduce((a,r)=>a+r.triangles,0);assert.ok(total<=1600,`triangles=${total}`);
 for(let r of [...Object.keys(DOOR_CONTROL_STATS),'panel']) {const g=createDoorControlGeometry(T,r);assert.ok(g.index);assert.ok(g.attributes.normal);for(const v of g.attributes.position.array)assert.ok(Number.isFinite(v));if(r!=='led') {assert.ok(g.attributes.color);for(const c of g.attributes.color.array)assert.ok(c>=0&&c<=1);}else assert.equal(g.attributes.color,undefined);for(let i of g.index.array)assert.ok(i<g.attributes.position.count);assert.equal(g.index.count%3,0);g.dispose();}
});
test('mirrored cable route stays on safe side and remains front-wound',()=>{
 const a=createDoorControlGeometry(T,'wiring',{toward:1}),b=createDoorControlGeometry(T,'wiring',{toward:-1});near(a.boundingBox.max.x,-b.boundingBox.min.x);near(a.boundingBox.min.x,-b.boundingBox.max.x);near(a.boundingBox.max.y,2.805,.004);assert.ok(a.boundingBox.min.y>1.5);
 const V=new T.Vector3(),N=new T.Vector3(),W=new T.Vector3(),Z=new T.Vector3();for(const g of [a,b]){let valid=0;for(let i=0;i<g.index.count;i+=3){const p=g.attributes.position,n=g.attributes.normal;const i0=g.index.getX(i),i1=g.index.getX(i+1),i2=g.index.getX(i+2);V.fromBufferAttribute(p,i0);W.fromBufferAttribute(p,i1).sub(V);Z.fromBufferAttribute(p,i2).sub(V);N.fromBufferAttribute(n,i0);if(W.cross(Z).lengthSq()>1e-16){assert.ok(W.normalize().dot(N)>-.04);valid++;}}assert.ok(valid>250);g.dispose();}
});
test('renderer-facing kit uses three only and LED static local coordinates preserve door-panel transform',()=>{
 const kit=createDoorControlKit(T,{toward:-1});const g=kit.led;assert.ok(g.boundingBox.min.y>1.07&&g.boundingBox.max.y<1.265);assert.ok(g.boundingBox.max.z<.135);assert.equal(g.attributes.color,undefined);
 for (const yaw of [0,Math.PI,Math.PI/2,-Math.PI/2]){const obj=new T.Object3D();obj.rotation.y=yaw;obj.position.set(1,2,3);obj.updateMatrix();const p=new T.Vector3(0,DOOR_CONTROL_DISPLAY.y,DOOR_CONTROL_DISPLAY.z).applyMatrix4(obj.matrix);near(p.y,3.386);const m=new T.Mesh(kit.panel,basic);m.matrixAutoUpdate=false;m.matrix.copy(obj.matrix);m.updateMatrixWorld(true);const o=new T.Vector3(0,1.386,.7).applyMatrix4(obj.matrix),d=new T.Vector3(0,0,-1).transformDirection(obj.matrix);ray.set(o,d);assert.ok(ray.intersectObject(m)[0].distance>(.7-.1181));}
 kit.dispose();
});
