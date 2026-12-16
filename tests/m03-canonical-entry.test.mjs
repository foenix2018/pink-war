import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const at=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('aliases use only the campaign entry and preserve the player and inspection flags',()=>{
 for(const page of ['niveau3bis.html','niveau3-reconstruction.html']){
  const html=at('dist/'+page);
  const old='https://pink-war.vercel.app/'+page+'?m03=legacy&character=lylu&renderer=webgl&quality=low&drone=1#quai';
  let replacement;
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,1);
  runInNewContext(scripts[0][1],{URL,location:{href:old,search:new URL(old).search,hash:new URL(old).hash,replace:x=>{replacement=x;}}});
  assert.equal(replacement,'https://pink-war.vercel.app/niveau3.html?character=lylu&renderer=webgl&quality=low&drone=1#quai');
  assert.doesNotMatch(html,/<canvas|id="start"|TESTER LA RECONSTRUCTION/);
 }
});

test('the numbered chapter uses exactly the active reconstruction boot and unchanged checkpoint API',()=>{
 const html=at('dist/niveau3.html'), runtime=at('dist/niveau3.js');
 assert.match(html,/import\('\.\/niveau3\.js/);
 assert.match(html,/href="\.\/niveau3\.html\?drone=1"/);
 assert.doesNotMatch(html,/niveau3-reconstruction\.html/);
 assert.match(runtime,/const reconstruction=true/);
 assert.match(runtime,/writeM03ReconstructionSave/);
 assert.match(runtime,/m03NextChapterURL/);
 const legacy=JSON.parse(at('vercel.json')).redirects.find(x=>x.source==='/vesper-level1-v7.html'&&x.has?.some(y=>y.key==='chapter'&&y.value==='3'));
 assert.equal(legacy.destination,'/niveau3.html');
 const n19=at('dist/niveau19bis.html');
 assert.match(n19,/location\.replace\('\.\/niveau19\.html'\+location\.search\+location\.hash\)/);
});
test('the chapter four handoff is available in the visible mission debrief',()=>{
 const js=at('dist/niveau3.js'),html=at('dist/niveau3.html');
 assert.match(js,/const refuge=addHideoutDebrief.*level:3/);
 assert.match(js,/actions=refuge\?\.closest\('\.pw-debrief-actions'\)/);
 assert.match(js,/next\.href=nextURL;next\.textContent='Continuer au niveau 4/);
 assert.match(js,/actions\.prepend\(next\)/);
 assert.match(html,/data-debrief-next\]\{grid-column:1\/-1/);
});
