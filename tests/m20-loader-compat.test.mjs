import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {gunzipSync} from 'node:zlib';
import {buildM20LoaderBundle,fixM20LoaderHTML} from '../tools/m20-loader-compat.mjs';
import {patchM20Entry} from '../dist/m20-v50-entry-audio-patch.mjs';
import {patchM20Physical} from '../dist/m20-v50-physical-patch.mjs';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
const sources=Object.fromEntries(['m20-v50-entry-audio-patch.mjs','m20-v50-physical-patch.mjs'].map(n=>[n,read(n)]));
try{sources['m20-v50-pweis-patch.mjs']=read('m20-v50-pweis-patch.mjs');}catch{}
try{sources['m20-v50-melee-visual-patch.mjs']=read('m20-v50-melee-visual-patch.mjs');}catch{}
try{sources['m20-v50-analog-pad-patch.mjs']=read('m20-v50-analog-pad-patch.mjs');}catch{}
const html=read('niveau20.html'),pack=JSON.parse(html.match(/<script type="application\/json" id="pw-modules">([\s\S]*?)<\/script>/)[1]);
const files=JSON.parse(gunzipSync(Buffer.from(pack.__gzip__,'base64')));
test('classic loader bundle is reproducible and performs identical native audio + physical transformations',()=>{
 const bundle=read('m20-v50-loader-patches.js');assert.equal(bundle,buildM20LoaderBundle(sources));
 const context={};vm.runInNewContext(bundle,context);const api=context.__PW_M20_LOADER_PATCHES;
 assert.equal(api.patchM20Entry(files['v32-campaign-entry.mjs']),patchM20Entry(files['v32-campaign-entry.mjs']));
 const audioFiles={...files,'v32-campaign-entry.mjs':patchM20Entry(files['v32-campaign-entry.mjs'])};
 const a=api.patchM20Physical(audioFiles),b=patchM20Physical(audioFiles);assert.equal(JSON.stringify(a),JSON.stringify(b));
});
test('N20 inserts an importmap before importing modules and retains all controller external overrides',()=>{
 const pos=html.indexOf("const map=document.createElement('script')"),a=html.indexOf('// N20 HF:');assert.ok(a>0&&pos>a);
 assert.match(html,/m20-v50-loader-patches\.js\?v=classic-importmap-2-melee-v4/);assert.doesNotMatch(html.slice(a,pos),/\bimport\s*\(/);
 assert.ok(html.indexOf("await import('pw/v32-campaign-entry.mjs')")>pos);
 assert.match(html,/\['desktop-input\.js','level2-input\.js','controller-journal\.js','combat-hud\.js','fracture-menu\.js','pause-view\.js'\]/);
 assert.equal(fixM20LoaderHTML(html,sources),html);
});
