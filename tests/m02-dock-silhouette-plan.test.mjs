import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MARKET_SKYLIGHT,DOORS,INTERACTIONS} from '../dist/m02-extension-layout.js';
import {m02DockSilhouettePlan,attachM02DockSilhouette} from '../dist/m02-dock-silhouette-plan.js';

test('the continuous loading-hall roof runs only over the original dock, above the ceiling and openings',()=>{
 const p=m02DockSilhouettePlan(),d=p.dock;
 assert.ok(p.x1>d.x1&&p.x2<d.x2&&p.base<d.ceiling+.3&&p.base>d.ceiling+.2);
 assert.ok(p.section.every(([z,y])=>z>d.z1&&z<d.z2&&y>p.base));
 assert.ok(p.section.at(-1)[0]<MARKET_SKYLIGHT.z1);
 assert.ok(DOORS.filter(d=>d.id==='quai').every(d=>d.height<p.base));
 const command=INTERACTIONS.find(i=>i.id==='commande-quai');
 assert.ok(command.x>p.x1&&command.x<p.x2&&command.z>p.section[0][0]&&command.z<p.section.at(-1)[0]);
});

test('the shell and four interior ribs reuse materials and stay below 390 triangles',()=>{
 const M={plate:new T.MeshStandardMaterial(),corrugated:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()};
 const meshes=[],s=attachM02DockSilhouette(T,{M,add:o=>meshes.push(o)});
 assert.equal(s.roofs,1);assert.equal(s.facets,8);assert.equal(s.ribs,4);assert.ok(s.triangles<390);
 assert.equal(meshes[0].material.length,2);
 const n=meshes[0].geometry.attributes.normal.array;
 for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99);
 assert.ok([...meshes[1].geometry.attributes.position.array].filter((v,i)=>i%3===1).every(y=>y>7.95&&y<10.1));
 meshes.forEach(mesh=>mesh.geometry.dispose());
});
