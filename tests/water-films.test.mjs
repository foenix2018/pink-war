import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {filmOutline,attachWaterFilms} from '../dist/water-films.js';
import {createNeriticSurface} from '../dist/neritic-surface.js';

test('les films minces sont groupés, restent plats et se désallouent avec la scène',()=>{
 const g=new T.Group();
 const a=attachWaterFilms(T,g,{sites:[{x:3,z:-2,y:.04,rx:1,rz:.7},{x:4,z:-7,y:-.04,rx:3,rz:2},{x:7,z:-7,y:.03,rx:1,rz:2}]});
 assert.equal(a.parts.length,2);
 assert.equal(a.parts.reduce((n,x)=>n+x.count,0),3);
 assert.equal(a.surface.material.uniforms.swell.value,0);
 assert.equal(a.surface.material.depthWrite,false);
 assert.equal(a.surface.material.transparent,true);
 a.update(2.4);assert.equal(a.surface.clock.value,2.4);
 const p=new T.Matrix4();a.parts[0].getMatrixAt(0,p);const o=new T.Vector3().setFromMatrixPosition(p);
 assert.ok(o.distanceTo(new T.Vector3(3,.04,-2))<1e-5);
 for(const coords of [filmOutline(1),filmOutline(2,25)])for(const [x,y] of coords)assert.ok(Math.hypot(x,y)>.72&&Math.hypot(x,y)<1.07);
 a.dispose();assert.equal(g.children.length,0);
});
test('les plans d’eau et les flaques n’ont pas la même élévation de vague',()=>{
 const a=createNeriticSurface(T,{swell:.60,exposure:.55,opacity:1});
 const b=createNeriticSurface(T,{swell:.60,exposure:.28,puddle:true});
 const c=createNeriticSurface(T,{webgpu:true,swell:.70,refraction:false});
 const d=createNeriticSurface(T,{webgpu:true,puddle:true,refraction:false});
 assert.equal(a.material.uniforms.swell.value,.60);assert.equal(b.material.uniforms.swell.value,0);
 assert.ok(c.material.positionNode);assert.equal(d.material.positionNode,null);
 for(const kit of [a,b,c,d])kit.dispose();
});
