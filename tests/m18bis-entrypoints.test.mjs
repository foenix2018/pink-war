import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');

test('18bis is the default in campaign, creator inspection and aerial, with explicit archive only',()=>{
  const js=read('niveau18.js');
  const declaration=js.match(/const useBis=(.*);/)[1];
  const decide=new Function('params','return '+declaration);
  for(const query of ['','source=campaign&autostart=1','creator=play&suit=6','creator=control','aerial=1','renderer=webgl','edition=18bis']) {
    assert.equal(decide(new URLSearchParams(query)),true,query);
  }
  assert.equal(decide(new URLSearchParams('edition=legacy')),false);
  assert.match(read('niveau18.html'),/niveau18\.js\?v=m18bis-toutes-entrees-1/);
});

test('the official drone uses the 18bis campaign collision layout and the same scenery builder',()=>{
  const js=read('m18-drone.js');
  assert.match(js,/const useBis=q\.get\('edition'\)!=='legacy';/);
  assert.match(js,/useBis\?await import\('\.\/m18bis-campaign-layout\.js'\)/);
  assert.match(js,/useBis\?await \(await import\('\.\/m18bis-art\.js'\)\)\.buildM18Bis/);
  assert.match(read('niveau18-drone.html'),/m18-drone\.js\?v=m18bis-toutes-entrees-1/);
});
