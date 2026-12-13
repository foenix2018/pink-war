import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../dist/'+path,import.meta.url),'utf8');

test('each canonical chapter mounts the real shared combat HUD, not the HUD demo',()=>{
 const files=['m01bis-play','m02bis-play','niveau3','niveau4','ligne9','niveau6','niveau7',
 'niveau8','niveau9','niveau10','niveau11','niveau12','niveau13','niveau14','niveau15',
 'niveau16','niveau17','niveau18','niveau19','niveau20'];
 for(const file of [...files,'game']){
  const src=read(file+'.js');
  assert.match(src,/import .*mountCombatHud.*combat-hud\.js/,file);
  assert.match(src,/mountCombatHud\(\{/m,file);
 }
 assert.match(read('niveau1bis.html'),/m01bis-play\.js/);
 assert.match(read('niveau2.html'),/m02bis-play\.js/);
});
test('chapter one preloads the complete route without a mission-stage condition',()=>{
 const src=read('m01bis-play.js');
 const route=src.slice(src.indexOf('const routeJobs='),src.indexOf('const limit=surfaceOptions.low'));
 for(const loader of ['loadRescue','loadAnnex','loadWest','loadBridge','loadA3','loadArchives'])assert.ok(route.includes('load:'+loader));
 assert.ok(src.indexOf('await preloadM01Route(routeJobs')<src.indexOf('ready=true;'));
 assert.ok(src.indexOf("label:'Grande serre',load:loadGreenhouse")<src.indexOf('ready=true;'));
 assert.match(src,/chapterHud\.update\(g,\{/);
});
