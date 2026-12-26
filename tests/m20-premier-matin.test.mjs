import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PIXELS_DURATION,POST_CREDIT_CUES,pixelsAt,pixelsCamera} from '../dist/m20-post-credits-rules.js';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url));
test('Post-credits follow the silent black, old monitor, two pixels, then the second room',()=>{
 assert.equal(pixelsAt(0).black,1);assert.equal(pixelsAt(3).black,1);
 assert.equal(pixelsAt(6).crt,'off');assert.equal(pixelsAt(9).crt,'cursor');assert.equal(pixelsAt(13).crt,'boot');
 assert.equal(pixelsAt(18).dots.filter(x=>x.visible).length,1);assert.equal(pixelsAt(21).dots.filter(x=>x.visible).length,2);
 assert.ok(Math.abs(pixelsAt(25).dots[1].x-pixelsAt(25).dots[0].x)<Math.abs(pixelsAt(19.3).dots[1].x-pixelsAt(19.3).dots[0].x));
 assert.equal(pixelsAt(28).crt,'guardians');assert.equal(pixelsAt(31).crt,'restore');
 assert.equal(pixelsAt(34.84).black,1);assert.equal(pixelsAt(37).scene,'corridor');
 assert.ok(pixelsAt(37).door<1);assert.equal(pixelsAt(40).door,1);
 assert.equal(pixelsAt(44).linelight,false);assert.equal(pixelsAt(49).linelight,true);
 assert.equal(pixelsAt(54).secondary,true);assert.ok(pixelsAt(55.7).line<=.80);
 assert.equal(pixelsAt(PIXELS_DURATION).ended,true);assert.equal(pixelsAt(PIXELS_DURATION).black,1);
 assert.equal(pixelsAt(PIXELS_DURATION).linelight,false);
 assert.equal(POST_CREDIT_CUES.filter(c=>c.name==='contact').length,2);
});
test('Camera does not jump ahead of the actual cut, and reduced motion uses static framing',()=>{
 const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
 assert.ok(dist(pixelsCamera(34.839).eye,pixelsCamera(34.845).eye)<.02);
 assert.ok(dist(pixelsCamera(34.845).eye,pixelsCamera(34.851).eye)>4);
 assert.deepEqual(pixelsCamera(40,true).eye,pixelsCamera(53,true).eye);
 for(const t of [0,5,8,13,16,24,33,38,44,55,60])assert.ok(pixelsCamera(t).eye.every(Number.isFinite));
});
test('Original CRT is drawn from a small palette of material batches',()=>{
 const model=source('assets/m20-deux-pixels/terminal-ancien.glb');
 assert.equal(model.toString('ascii',0,4),'glTF');assert.equal(model.length,model.readUInt32LE(8));assert.ok(model.length<365000);
 const g=JSON.parse(model.toString('utf8',20,20+model.readUInt32LE(12))),p=g.meshes.flatMap(m=>m.primitives);
 assert.ok(p.length>=4&&p.length<=7);assert.ok(g.materials.every(m=>m.pbrMetallicRoughness));
 const html=source('niveau20.html').toString(), main=source('niveau20.js').toString();
 assert.match(html,/VOIR LE PREMIER MATIN/);assert.doesNotMatch(html,/VOIR LES DEUX PIXELS/);
 assert.match(main,/if\(!completed\(\)\|\|xr\?\.active\|\|epilogue\)return/);
});
test('The city has its own dialogue and end title before the opening blackout of the separate teaser',async()=>{
 const {morningAt,MORNING_LINES,MORNING_DURATION,MORNING_CREDITS_END}=await import('../dist/m20-first-morning.js');
 assert.equal(MORNING_LINES.length,4);
 assert.ok(MORNING_LINES.every((l,i)=>l.to>l.at&&l.at>=(MORNING_LINES[i-1]?.to??0)));
 assert.equal(morningAt(5.1).signal,true);assert.equal(morningAt(8).dialogue.who,'LYLU');
 assert.equal(morningAt(30).dialogue,null);
 assert.equal(morningAt(43).dialogue,null); // silence on the preserved rear tracking
 assert.equal(morningAt(MORNING_DURATION).city,false);
 assert.equal(morningAt(52.5).title,true);assert.equal(morningAt(52.5).black,1);
 assert.equal(morningAt(MORNING_CREDITS_END).done,true);assert.equal(pixelsAt(0).black,1);
});
test('The roof has daylight and shadows without additive sun shafts',()=>{
 const scene=source('m20-first-morning.js').toString();
 assert.doesNotMatch(scene,/sunRayMat|sunRays|walkRays|finalRays/);
 assert.match(scene,/const sun=new T\.DirectionalLight/);
 assert.match(scene,/R\.zone\('toit'\)/,'toit éclairé dans Blender');
 assert.match(scene,/R\.zone\('vesper'\)/,'ville éclairée dans Blender');
 assert.match(scene,/SOLEILS\.toit/,'la lampe des héros suit le soleil cuit');
});
