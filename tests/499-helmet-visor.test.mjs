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
  const {lower,lights,boot,unlock,raise}=HELMET_TIMING;assert.ok(lower+lights+boot<1800);assert.ok(unlock+raise<900);
});
test('only recordings already shipped with their licence are used',async()=>{
  const asked=[];const ctx={state:'running',decodeAudioData:async()=>({})};
  const s=createHelmetSounds({context:()=>ctx,fetchFile:async u=>{asked.push(u.pathname.split('/').pop());return {ok:false};}});
  await s.preload();const manifest=['mechanical/manifest','helmet/manifest','machinery/vent-manifest'].flatMap(f=>JSON.parse(read('audio/cc0-'+f+'.json')));
  assert.equal(asked.length,8);
  for(const f of asked){const e=manifest.find(x=>x.file===f);assert.ok(e,f);assert.match(e.license,/CC0/);}
  assert.equal(createHelmetSounds({context:()=>null}).play('lock'),false);
});
test('the overlay never takes a touch, never blurs the screen, and sits under the HUD',()=>{
  const css=read('helmet-visor.css').replace(/\/\*[\s\S]*?\*\//g,'');
  assert.match(css,/\.pw-visor\{[^}]*z-index:1;[^}]*pointer-events:none/);
  assert.doesNotMatch(css,/backdrop-filter/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/orientation:portrait/);
  assert.match(css,/\.pw-helmet-toggle\{[^}]*safe-area-inset-left[^}]*safe-area-inset-bottom/);
});
test('the refuge shows the visor in first person and the button in both views, outfit on, outside menus',()=>{
  const js=read('planque.js');
  assert.match(js,/const inside=!civilMode&&!!rig&&view==='visit'&&!vr\?\.active&&!leaving/);
  assert.match(js,/const present=inside\|\|!civilMode&&!!rig&&view==='third'&&!vr\?\.active&&!leaving;/);
  assert.match(js,/setAvailable\(present&&!paused&&!opened&&!training&&!refugeMenuOpen\(\)&&!armorTransferBusy\(\)\)/);
  assert.match(js,/if\(control\.charge\)helmetVisor\?\.toggle\(\)/);assert.match(js,/KeyN'&&!e\.repeat\)\{helmetVisor\?\.toggle\(\)/);
  assert.match(read('planque.html'),/id="vitals"[^>]*data-pw-visor-hud/);
});

const HUD=await import('../dist/helmet-hud.js');
test('the levels only offer the helmet button in calm moments',()=>{
  const at=(enemies=[],more={})=>HUD.calmMoment({state:'playing',time:100,player:{x:0,z:0,hp:80},enemies,...more});
  assert.equal(at(),true);
  assert.equal(at([{x:30,z:0,hp:50,awareness:'engaged'}]),false);
  assert.equal(at([{x:30,z:0,hp:50,awareness:'search'}]),false);
  assert.equal(at([{x:30,z:0,hp:50,awareness:'patrol'}]),true);
  assert.equal(at([{x:8,z:0,hp:50,awareness:'patrol'}]),false);
  assert.equal(at([{x:8,z:0,hp:0,awareness:'engaged'},{x:2,z:0,hp:50,arrivalPending:true}]),true);
  assert.equal(at([],{lastHit:{time:97}}),false);assert.equal(at([],{lastHit:{time:90}}),true);
  assert.equal(at([],{toSpawn:3}),false);assert.equal(at([],{state:'paused'}),false);assert.equal(at([],{player:{x:0,z:0,hp:0}}),false);
  assert.equal(at([{x:3,z:0,hp:50}],{mode:'training'}),true,'nothing threatens the player at the range');
  assert.equal(HUD.calmMoment(null),false);
});
test('camera heading is read from its matrix',()=>{
  const yaw=.7,pitch=-.2,back=[Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
  const e=new Array(16).fill(0);[e[8],e[9],e[10]]=back;const h=HUD.cameraHeading({matrixWorld:{elements:e}});
  assert.ok(Math.abs(h.yaw-yaw)<1e-9&&Math.abs(h.pitch-pitch)<1e-9);assert.equal(HUD.cameraHeading(null),null);
});
test('every playable page tells the common HUD which view is shown, and the key is free everywhere',()=>{
  const dir=new URL('../dist/',import.meta.url),pages=fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&!/preview|^combat-hud|drone/.test(f)&&read(f).includes('mountCombatHud({'));
  assert.ok(pages.length>=25,String(pages.length));
  for(const f of pages)assert.match(read(f),/aimView:\(\)=>\(\{camera(:[^,]+)?,view/,f);
  const users=fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&!/preview|drone/.test(f)&&/['"]KeyN['"]/.test(read(f)));
  assert.deepEqual(users.sort(),['helmet-hud.js','planque.js']);
});

test('the pink visor, its light line and the reflections stay behind the helmet rim; the breath never stops',()=>{
  const js=read('helmet-visor.js'),css=read('helmet-visor.css'),order=['pw-visor-lid','pw-visor-sweep','pw-visor-concave','pw-visor-sheen','class="pw-visor-shell"'].map(k=>js.indexOf(k,js.indexOf('root.innerHTML')));
  assert.ok(order.every((n,i)=>n>0&&(!i||n>order[i-1])),'du verre vers le bord');
  assert.doesNotMatch(css,/pw-visor-chin/);assert.match(css,/\.pw-visor-concave\{/);
  assert.match(js,/BREATH=Object\.freeze\(\{calm:\.05,/);assert.match(js,/BREATH\.calm\)\*\(shown\?1:BREATH\.outside\)/);
});
