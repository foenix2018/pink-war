import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {helmetWorn,saveHelmetWorn,visorStyle,stepVisorDrift,DRIFT_PX,HELMET_KEY,HELMET_TIMING,createHelmetSounds} from '../dist/helmet-visor.js';
const read=f=>fs.readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),m};};

test('the helmet is worn by default and the choice is kept per heroine',()=>{
  const s=store();assert.equal(helmetWorn('ghju',s),true);assert.equal(helmetWorn('lylu',s),true);
  saveHelmetWorn('lylu',false,s);
  assert.equal(helmetWorn('lylu',s),false);assert.equal(helmetWorn('ghju',s),true);assert.equal(s.m.get(HELMET_KEY+'lylu'),'0');
  saveHelmetWorn('lylu',true,s);assert.equal(helmetWorn('lylu',s),true);
  assert.equal(helmetWorn('ghju',{getItem(){throw Error('blocked');}}),true);
});
test('all six outfits have a helmet, in two visor styles',()=>{
  assert.deepEqual([1,2,3,4,5,6].map(visorStyle),['shadow','shadow','shadow','glass','glass','glass']);
});
test('head inertia stays a few pixels, recentres, and ignores camera jumps',()=>{
  const s={x:0,y:0,glow:0,yaw:null,pitch:null};let yaw=0;
  for(let i=0;i<60;i++){yaw+=.12;stepVisorDrift(s,1/60,yaw,0);assert.ok(Math.abs(s.x)<=DRIFT_PX);}
  assert.ok(s.x>3&&s.glow>.8,'a sharp turn is felt');
  for(let i=0;i<120;i++)stepVisorDrift(s,1/60,yaw,0);
  assert.equal(s.x,0);assert.equal(s.glow,0);
  stepVisorDrift(s,1/60,yaw+3,0);assert.equal(s.x,0,'a teleport is not a head movement');
  const w={x:0,y:0,glow:0,yaw:Math.PI-.01,pitch:0};stepVisorDrift(w,1/60,-Math.PI+.01,0);assert.ok(Math.abs(w.x)<1,'no spike when the angle wraps');
});
test('putting the helmet on or taking it off is short',()=>{
  const {lower,lights,boot,unlock,raise}=HELMET_TIMING;assert.ok(lower+lights+boot<1500);assert.ok(unlock+raise<900);
});
test('only recordings already shipped with their licence are used',async()=>{
  const asked=[];const ctx={state:'running',decodeAudioData:async()=>({})};
  const s=createHelmetSounds({context:()=>ctx,fetchFile:async u=>{asked.push(u.pathname.split('/').pop());return {ok:false};}});
  await s.preload();const manifest=JSON.parse(read('audio/cc0-mechanical/manifest.json'));
  assert.equal(asked.length,4);
  for(const f of asked){const e=manifest.find(x=>x.file===f);assert.ok(e,f);assert.match(e.license,/CC0/);}
  assert.equal(createHelmetSounds({context:()=>null}).play('lock'),false);
});
test('the overlay never takes a touch, never blurs the screen, and sits under the HUD',()=>{
  const css=read('helmet-visor.css').replace(/\/\*[\s\S]*?\*\//g,'');
  assert.match(css,/\.pw-visor\{[^}]*z-index:1;[^}]*pointer-events:none/);
  assert.doesNotMatch(css,/backdrop-filter/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/orientation:portrait/);
  assert.match(css,/\.pw-helmet-toggle\{[^}]*safe-area-inset-left[^}]*safe-area-inset-bottom/);
});
test('the refuge shows the button only in first person with an outfit on, outside menus',()=>{
  const js=read('planque.js');
  assert.match(js,/const inside=!civilMode&&!!rig&&view==='visit'&&!vr\?\.active&&!leaving/);
  assert.match(js,/setAvailable\(inside&&!paused&&!opened&&!training&&!refugeMenuOpen\(\)&&!armorTransferBusy\(\)\)/);
  assert.match(js,/if\(control\.charge\)helmetVisor\?\.toggle\(\)/);assert.match(js,/KeyH'&&!e\.repeat\)\{helmetVisor\?\.toggle\(\)/);
  assert.match(read('planque.html'),/id="vitals"[^>]*data-pw-visor-hud/);
});
