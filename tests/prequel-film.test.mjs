import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const file=p=>readFileSync(new URL('../dist/'+p,import.meta.url));
test('Le jour de la Chute • accès depuis les deux menus',()=>{
  const entry=String(file('entry.js'));
  assert.match(entry,/onPrequel:openPrequel/);
  assert.match(entry,/replay.onclick=openPrequel/);
  assert.match(entry,/location.assign\('.\/veillee.html'\)/);assert.match(String(file('veillee.js')),/location.assign\('.\/prologue.html'\)/);
  assert.match(String(file('prologue.html')),/id="skip"/);
  assert.doesNotMatch(String(file('prologue.html')),/story-prologue.js/);
});
for(const mode of ['auto','iOS','error','skip'])test('Préquel • '+mode,async()=>{
  const handlers={},elements={},dest=[];
  const on=(k,f)=>handlers[k]=f;
  const getElementById=k=>elements[k]??={hidden:true,addEventListener:on,pause(){},href:'./index.html?screen=chapters',async play(){if(mode==='iOS'&&!this.ready){this.ready=true;throw Error('geste')}}};
  let movie;
  await runInNewContext(String(file('prequel-film.js')),{
    window:{addEventListener:on},document:{getElementById,addEventListener:on},
    location:{replace:v=>dest.push(v)},Blob,URL:{createObjectURL:x=>{movie=x;return 'blob:test'}},
    fetch:async p=>({ok:mode!=='error',blob:async()=>new Blob([file(p)])})
  });
  if(mode==='error'){assert.equal(elements.play.textContent,'Réessayer');return}
  assert.equal(createHash('sha256').update(Buffer.from(await movie.arrayBuffer())).digest('hex'),'dd347a7ed8ce852bfa3db253b25aabeea0baa3bb690322bf6da14c4d6c70552b');
  if(mode==='iOS'){assert.equal(elements.play.hidden,false);await elements.play.onclick()}
  assert.equal(elements.panel.hidden,true);
  if(mode==='skip')handlers.click({preventDefault(){}});
  handlers.ended();
  assert.deepEqual(dest,['./index.html?screen=chapters']);
});
