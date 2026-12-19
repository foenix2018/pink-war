import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url));
const host=read('planque.js').toString();
const tv=read('hideout-fracture-tv.js').toString();
const game=read('fracture-arcade-v2.html').toString();
test('the apartment TV selects V2 without replacing the cartridge in the common lounge',()=>{
  assert.match(host,/openedStation==='apartment-tv'\?'v2':'original'/);
  assert.match(tv,/cartridge==='v2'\?'\.\/fracture-arcade-v2\.html':'\.\/fracture-arcade\.html'/);
  assert.match(read('planque.html').toString(),/planque\.js\?[^"']*cartouche-v2/);
});
test('both cartridges retain the same CRT host, allowed controls, and trusted message boundary',()=>{
  assert.match(tv,/class="crt-tube"/);
  assert.match(tv,/iframe\.allow='autoplay; gamepad'/);
  assert.match(tv,/e\.origin!==origin\|\|e\.source!==iframe\.contentWindow/);
  assert.match(game,/e\.source!==window\.parent\|\|e\.origin!==location\.origin/);
  assert.match(game,/type:'PINK_WARS_ARCADE_(RESULT|CLOSE|READY)'/);
  for(const name of ['READY','RESULT','CLOSE','PAUSE'])assert.ok(game.includes('PINK_WARS_ARCADE_'+name));
});
test('V2 backgrounds and score are byte-identical to Antony’s supplied edition',()=>{
  const checks=[
    ['fracture-16bit.mp3','b8878ce48763909d70a32436e2411af8c18d74c263b409b76ddbc9615a4d01cc'],
    ['secteur-01.png','2f135dfc74b5094415725f04806d05f46447e9d83e8f47f106433806767233e0'],
    ['secteur-02.png','87b8d38af954bd65950ceb4c7c0682bca3bdba1b5935a6bc5df180295f3e0e81'],
    ['secteur-03.png','baf571ad1ca081c92d278ec5bf6b0ac348d184850fca14754744dad7761eadd5'],
    ['secteur-04.png','3502a07804d8c84f57dbe4c85e865060b40c79351405b5709fcae731cadf40e9']
  ];
  for(const [name,sha] of checks){
    assert.ok(game.includes('./assets/fracture-v2/'+name));
    assert.equal(createHash('sha256').update(read('assets/fracture-v2/'+name)).digest('hex'),sha);
  }
  assert.match(game,/<audio id="scoreMusic" preload="none" loop playsinline/);
});
test('analogue thumbstick, action positions and unstretched physical pixels remain',()=>{
  assert.match(game,/const target=\(digital\?dir:stickX\)/);
  assert.match(game,/class="group left"><div id="joystick"/);
  for(const key of ['swap','shield','jump','fire'])assert.match(game,new RegExp('data-key="'+key+'"'));
  assert.match(game,/let h=use\?Math\.round\(w\/ratio\):360/);
  assert.match(game,/if\(w\*h>520000\)/);
  assert.match(game,/if\(touchView\)game\.cam=trackX\(game\.p\)/);
});
