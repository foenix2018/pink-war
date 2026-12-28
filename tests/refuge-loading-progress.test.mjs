import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {chapterLoadingStage,clampProgress,createRefugeLoadingProgress} from '../dist/refuge-loading-progress.js';
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('stages advance only upon actual chapter startup events',()=>{
 const phases=['Préparation du moteur…','Chargement du complexe BIO-LAB…','Décor Blender · 1/17','Décor Blender · 8/17','Décor Blender · 17/17','Armes, commandes et machines…','Premier rendu…','Secteur prêt'];
 let prior=-1;
 for(const phase of phases){const next=chapterLoadingStage(phase);assert.ok(next>=prior,phase);prior=next;}
 assert.equal(prior,1);assert.equal(chapterLoadingStage('Impossible de lancer : WebGL'),null);
 assert.equal(chapterLoadingStage(''),0);assert.equal(clampProgress(4),1);assert.equal(clampProgress(-4),0);
});
test('native meter never rewinds and loading failure is recoverable without a fictitious 100%',()=>{
 const node=()=>({hidden:false,dataset:{},classList:{},setAttribute(){},append(){}});
 const doc={querySelector:()=>true,createElement:node,head:{append(){}}};
 const ui=createRefugeLoadingProgress(node(),{doc});
 ui.set(.55,'Décor prêt');ui.set(.3,'Autre étape');assert.equal(ui.meter.value,.55);
 ui.fail('Rendu perdu');assert.equal(ui.root.dataset.loadingState,'error');assert.equal(ui.retryButton.hidden,false);assert.equal(ui.meter.value,.55);
 ui.set(1,'Faux succès');assert.equal(ui.meter.value,.55);
 ui.reset();assert.equal(ui.meter.value,0);ui.set(.88,'Premier rendu');ui.finish();assert.equal(ui.meter.value,1);ui.hide();assert.equal(ui.root.hidden,true);
});
test('20 canonical chapters and interludes are wired to a real native loading indicator',()=>{
 for(const page of ['niveau3','niveau4','ligne9','niveau6','niveau8','niveau9','niveau10','niveau11','niveau12','niveau13','niveau14','niveau15','niveau16','niveau17','niveau18']){
  assert.match(read(page+'.html'),/decorateShade\(/,page);
 }
 assert.match(read('mission-briefing.js'),/observeChapterLoading\(shade,status,start/);
 for(const [page,id] of [['niveau1bis','m01-route-progress'],['niveau2','m02-load-progress'],['ile','load-bar'],['interlude3','load-bar'],['niveau21','pw-native-load'],['creuset-des-cendres','pw-native-load'],['prequel-jouable','pw-native-load']]){
  assert.match(read(page+'.html'),new RegExp('<progress[^>]+id="'+id+'"'),page);
 }
 assert.match(read('foret-exploration.html'),/loading\?\.set\(v,t\)/);
 assert.match(read('niveau19.js'),/createMissionLoading/);
 assert.match(read('interlude2.html'),/i2-progress-entry/);
 assert.match(read('i2-play.js'),/__pwI2Loading\?\.finish\(\)/);
 assert.match(read('niveau20.html'),/createRefugeLoadingProgress\(document\.getElementById\('sheet'\)/);
 assert.match(read('index.html'),/<progress id="loading-progress-track"/);
});
test('planque bar dimensions and colour are shared without adding a render pass',()=>{
 const css=read('refuge-loading-progress.css');assert.match(css,/width:min\(340px,80vw\)!important;height:4px!important;accent-color:#f467b0/);
 assert.match(read('planque.css'),/width:min\(340px,80vw\);height:4px;accent-color:#f467b0/);
 assert.doesNotMatch(read('refuge-loading-progress.js'),/requestAnimationFrame|WebGLRenderer/);
});
test('Convergence loading hooks match exact anchors in the existing compressed entry',()=>{
 const page=read('niveau20.html'),raw=JSON.parse(page.match(/<script type="application\/json" id="pw-modules">([\s\S]*?)<\/script>/)[1]);
 const modules=JSON.parse(gunzipSync(Buffer.from(raw.__gzip__,'base64')));
 const entry=modules['v32-campaign-entry.mjs'];
 for(const anchor of ["if(loading)return;loading=true;paused=true;valley=null;","status.textContent='Chargement de la vallée et des tourelles…';","status.textContent='Préparation des unités de campagne…';","openRun();if(valley.active)sayNative('s0-0');","status.textContent=e.message;console.error(e);","renderer.render(scene,camera);"]){
  assert.equal(entry.split(anchor).length,2,anchor);assert.ok(page.includes(anchor),anchor);
 }
});
