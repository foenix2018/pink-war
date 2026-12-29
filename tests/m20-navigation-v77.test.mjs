import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import {patchM20Navigation} from '../dist/m20-v77-navigation-patch.js';
const html=readFileSync(new URL('../dist/niveau20.html',import.meta.url),'utf8');
const compressed=JSON.parse(html.match(/<script type="application\/json" id="pw-modules">([\s\S]*?)<\/script>/)[1]);
const packed=JSON.parse(gunzipSync(Buffer.from(compressed.__gzip__,'base64')));
const patched=patchM20Navigation(packed);
test('N20 overlay is applied to the live V50 module graph and fails closed on unknown source',()=>{
 assert.deepEqual(Object.keys(patched),Object.keys(packed));
 assert.deepEqual(Object.keys(patched).filter(k=>patched[k]!==packed[k]),['m20-plan-reference.mjs']);
 assert.match(html,/import\('\.\/m20-v77-navigation-patch\.js\?v=1'\)/);
 assert.ok(html.indexOf('files=patchM20Navigation(files)')<html.indexOf("const imports=Object.fromEntries"));
 assert.throws(()=>patchM20Navigation({...packed,'m20-plan-reference.mjs':'different future module'}));
});
test('N20 packed engine preserves the exact 168100-cell navigation raster at sas and lift states',async()=>{
 const root=mkdtempSync(path.join(os.tmpdir(),'pw-v77-packed-'));
 try{
  // Resolve the original browser import map with equivalent Node package imports.
  writeFileSync(path.join(root,'package.json'),JSON.stringify({type:'module',imports:{'#pw/*':'./*','#three':'./vendor/three.module.min.js'}}));
  for(const [name,source] of Object.entries(patched)){
   assert.equal(path.normalize(name),name);assert.ok(!path.isAbsolute(name)&&!name.startsWith('..'));
   const file=path.join(root,name);mkdirSync(path.dirname(file),{recursive:true});
   const code=source.replace(/(['"])pw\//g,'$1#pw/').replace(/(['"])three\1/g,'$1#three$1');
   writeFileSync(file,code);
  }
  // Production importmap explicitly overrides this browser-independent module.
  for(const name of ['projectile-contact.js','armor-contact.js','melee-body-contact.js','enemy-optical-vfx.js','vendor/three.webgpu.min.js','vendor/three.core.min.js']){const f=path.join(root,name);mkdirSync(path.dirname(f),{recursive:true});writeFileSync(f,readFileSync(new URL('../dist/'+name,import.meta.url)));}
  writeFileSync(path.join(root,'legacy-plan.mjs'),packed['m20-plan-reference.mjs'].replace(/(['"])pw\//g,'$1#pw/'));
  const load=n=>import(pathToFileURL(path.join(root,n)).href);
  const [L,old,G,wall,prime,lifts,align]=await Promise.all(['m20-plan-reference.mjs','legacy-plan.mjs','game-logic.js','m20-brief-walls-v13.mjs','m20-prime-reference.mjs','m20-lifts-brief.mjs','m20-v4-collision.mjs'].map(load));
  const lift=lifts.createConvergenceLifts();
  const prior=lifts.wrapConvergenceTraversal(old.createTraversal(),lift);
  const current=lifts.wrapConvergenceTraversal(L.createTraversal(),lift);
  assert.equal(typeof current.navigation.rasterizeSolid,'function');
  const cols=(opened,locked)=>[...align.alignProps(wall.briefWalls({opened})),...lift.collisions(),...prime.primeArenaObstacles(locked?'locked':'entry').filter(b=>!b.id.endsWith('-roof')&&!b.id.match(/capacitor/)),...prime.primeColliders()];
  const first=cols(false,false);
  let a=performance.now();const slow=new G.ArenaGame(first,()=>.5,prior),slowMs=performance.now()-a;
  a=performance.now();const fast=new G.ArenaGame(first,()=>.5,current),fastMs=performance.now()-a;
  assert.equal(fast.navigation.solid.length,410*410);
  assert.deepEqual(fast.navigation.solid,slow.navigation.solid);
  console.log('N20 packed navigation initial',JSON.stringify({slowMs,fastMs,cells:410*410,colliders:first.length}));
  for(const [opened,locked,bottom] of [[true,false,false],[true,true,true],[true,false,true]]){
   lift.reset(bottom);const c=cols(opened,locked);
   a=performance.now();slow.replaceObstacles(c);const before=performance.now()-a;
   a=performance.now();fast.replaceObstacles(c);const after=performance.now()-a;
   assert.deepEqual(fast.navigation.solid,slow.navigation.solid);
   console.log('N20 packed navigation state',JSON.stringify({opened,locked,bottom,before,after,colliders:c.length}));
  }
 }finally{rmSync(root,{recursive:true,force:true});}
});
