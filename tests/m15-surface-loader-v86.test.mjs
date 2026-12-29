import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {preloadM15SurfaceBake} from '../dist/m15-surface-bake.js';
import {preloadM15SurfaceBake as baseline} from '../proof/m15-surface-bake-v84.js';
const T={RepeatWrapping:'repeat',SRGBColorSpace:'srgb',Texture:class{constructor(image){this.image=image;}dispose(){this.disposed=true;}}};
const basename=url=>String(url).split('/').at(-1);
function harness({fail=null,stall=false,delay=()=>3}={}){
 let active=0,peak=0,starts=0,completed=0,cancelled=0;const images=[];
 class MockImage {
  constructor(){this.width=512;this.height=512;this._src='';this._pending=false;this._timer=null;images.push(this);}
  set src(value){
   if(!value){this.removeAttribute('src');return;}
   this._src=value;starts++;active++;peak=Math.max(peak,active);this._pending=true;
   const file=basename(value);
   if(stall)return;
   this._timer=setTimeout(()=>{if(!this._pending)return;this._pending=false;active--;completed++;
    if(file===fail)this.onerror?.();else this.onload?.();
   },delay(file));
  }
  get src(){return this._src;}
  removeAttribute(){if(this._pending){this._pending=false;active--;cancelled++;clearTimeout(this._timer);}this._src='';}
 }
 globalThis.Image=MockImage;
 return {stats:()=>({active,peak,starts,completed,cancelled}),clear:()=>{for(const image of images)image.removeAttribute('src');},images};
}
const signature=s=>({compact:s.compact,seed:s.seed,maps:Object.fromEntries(Object.entries(s.sets).map(([k,set])=>[k,Object.fromEntries(Object.entries(set).map(([slot,t])=>[slot,{file:basename(t.image.src),wrapS:t.wrapS,wrapT:t.wrapT,anisotropy:t.anisotropy,colorSpace:t.colorSpace,needsUpdate:t.needsUpdate}]))]))});
test('Actual old loop starts 15 images at once; V86 compact starts at most 3, identical maps, seed, sampler, color space and texture count',async()=>{
 const b=harness();const old=await baseline(T,{compact:true});assert.equal(b.stats().peak,15);assert.equal(old.textures.length,15);const expected=signature(old);
 const a=harness();const progress=[];const fresh=await preloadM15SurfaceBake(T,{compact:true,onProgress:v=>progress.push(v)});assert.equal(a.stats().peak,3);assert.equal(a.stats().starts,15);assert.equal(a.stats().active,0);
 assert.deepEqual(signature(fresh),expected);assert.equal(fresh.textures.length,15);assert.equal(progress.at(-1).ready,15);assert.ok(progress.every(v=>v.inFlight<=3));
 console.log('Compact image concurrency before/after:',b.stats().peak,a.stats().peak);
});
test('High art loads exactly same full-detail files, limits to six concurrent image requests',async()=>{
 const b=harness();const expected=signature(await baseline(T,{compact:false}));assert.equal(b.stats().peak,15);
 const a=harness();const fresh=await preloadM15SurfaceBake(T,{compact:false});assert.equal(a.stats().peak,6);assert.deepEqual(signature(fresh),expected);console.log('Full art image concurrency before/after:',b.stats().peak,a.stats().peak);
});
test('Failure old fallback leaves outstanding requests; V86 cancels all in-flight and releases completed images before fallback',async()=>{
 const fail='compact-concrete-normal.webp';const delay=f=>f.includes('concrete-color')?1:f===fail?3:80;
 const b=harness({fail,delay});assert.equal(await baseline(T,{compact:true}),null);assert.ok(b.stats().active>0);const oldActive=b.stats().active;b.clear();
 const a=harness({fail,delay});assert.equal(await preloadM15SurfaceBake(T,{compact:true}),null);assert.equal(a.stats().active,0);assert.ok(a.stats().cancelled>=1);assert.ok(a.stats().starts<15);assert.equal(a.images.every(im=>!im.src&&!im.onload&&!im.onerror),true);
 await new Promise(r=>setTimeout(r,90));assert.equal(a.stats().active,0);assert.ok(a.stats().completed<15);console.log('Outstanding jobs at fallback before/after:',oldActive,a.stats().active);
});
test('One image timeout resolves, cancels entire batch, and does not launch remaining jobs',async()=>{
 const h=harness({stall:true});const start=performance.now();assert.equal(await preloadM15SurfaceBake(T,{compact:true,timeout:15,phaseTimeout:100}),null);
 assert.ok(performance.now()-start<300);assert.equal(h.stats().starts,3);assert.equal(h.stats().active,0);assert.equal(h.stats().cancelled,3);
});
test('Global phase deadline cancels all outstanding work even if individual request timeout is longer',async()=>{
 const h=harness({stall:true});const start=performance.now();assert.equal(await preloadM15SurfaceBake(T,{compact:true,timeout:5000,phaseTimeout:20}),null);
 assert.ok(performance.now()-start<300);assert.equal(h.stats().active,0);assert.equal(h.stats().cancelled,3);
});
test('Repeat after failure is deterministic with a new complete batch; no previous failed image reused',async()=>{
 const bad=harness({fail:'compact-concrete-normal.webp'});assert.equal(await preloadM15SurfaceBake(T,{compact:true}),null);const good=harness();const a=await preloadM15SurfaceBake(T,{compact:true});assert.equal(a?.textures.length,15);assert.equal(good.stats().active,0);assert.equal(bad.stats().active,0);assert.equal(a.textures.every(t=>!bad.images.includes(t.image)),true);
});
test('Actual N15 active entry cache-bust and phase order, renderer configuration and gameplay unchanged',()=>{
 const js=readFileSync(new URL('../dist/niveau15.js',import.meta.url),'utf8'),html=readFileSync(new URL('../dist/niveau15.html',import.meta.url),'utf8');
 const boot=js.slice(js.indexOf('async function boot()'),js.indexOf('function begin()'));
 assert.match(html,/niveau15\.js\?v=pbr-v86-r1-v84-/);
 assert.ok(boot.indexOf('await createCompatibleRenderer')<boot.indexOf('const surfaceTask=preloadM15SurfaceBake'));
 assert.ok(boot.indexOf('const surfaceBake=await surfaceTask')<boot.indexOf('createWorld(profile,surfaceBake)'));
 assert.match(boot,/concurrency:profile\.phone\?3:6/);assert.match(boot,/noRepeatedReadback:!!profile\.iphone/);
 assert.match(boot,/awaitM15StartupStage\(art\.ready/);assert.match(boot,/startupPhase\('premier rendu'/);assert.match(boot,/hud\.hidden=false;started=true/);
 assert.match(boot,/traversal\.navigation\.rasterizeSolid=makeHeightfieldNavigationRaster/);assert.match(boot,/await prepareN15Residual/);
 assert.match(boot,/artQuality:|createWorld\(profile,surfaceBake\)/);
 assert.match(js,/F \/ R1 · /);
});
