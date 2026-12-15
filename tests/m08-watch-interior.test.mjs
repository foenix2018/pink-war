import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import {createWatchInteriorMaterials,paintWatchInterior} from '../dist/m08-watch-interior.js';

test('shaft concrete is matte and actually textured, while cabin cassettes reflect with a distinct microfinish',()=>{
 const env=new T.Texture(),s=createWatchInteriorMaterials(T,env);
 assert(s.form.roughness>.8&&s.form.metalness<.08&&s.form.map&&s.form.normalMap);
 assert(s.ceiling.metalness>.5&&s.ceiling.envMap===env&&s.ceiling.map!==s.form.map&&s.ceiling.normalMap!==s.form.normalMap);
 assert(new Set(s.form.map.image.data.filter((_,i)=>i%4===0)).size>40);
 s.dispose();env.dispose();
});

test('both towers keep doorway, floor hatch and glazing unpainted; only indoor panels get the finishes',()=>{
 const M=new Proxy({},{get:(_,key)=>key});
 for(const a of QUAY_WATCH_ACCESS){
  const Q=[],F=[],C=[],P=[];
  const stats=paintWatchInterior(M,a,{quad:(...x)=>Q.push(x),floorRect:(...x)=>F.push(x),ceilRect:(...x)=>C.push(x),piece:(...x)=>P.push(x),low:true});
  assert(stats.wallPanels>=32&&stats.deckPanels>=12&&stats.ceilingPanels>=6);
  assert(!Q.some(([,o,u,v])=>Math.abs(u[0])<.001&&Math.abs(o[0]-(a.p.x-1.36))<.035&&o[1]<a.door.h-.02
   &&Math.min(o[2],o[2]+u[2])<a.door.z+a.door.w/2-.02&&Math.max(o[2],o[2]+u[2])>a.door.z-a.door.w/2+.02));
  assert(!F.some(([,x1,x2,z1,z2,y])=>y>=a.Y&&x1<a.hole.x2-.002&&x2>a.hole.x1+.002&&z1<a.hole.z2-.002&&z2>a.hole.z1+.002));
  assert(Q.filter(([n])=>n==='liner').every(([,o,,v])=>o[1]+v[1]<a.Y+.95));
  assert(C.every(([,x1,x2,z1,z2,y])=>x1>=a.p.x-1.951&&x2<=a.p.x+1.951&&z1>=a.p.z-1.951&&z2<=a.p.z+1.951&&y<a.p.top-.185));
 }
});
