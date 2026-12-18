import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {audioMock} from './audio-mock.mjs';
import {SURFACE_CLIPS,walkingSurface,footSurface} from '../dist/surface-steps.js';
import {COMBAT_SAMPLES,REAL_GUN_SAMPLES,IMPACT_GROUPS,IMPACT_SURFACE_GROUP,loadCombatSamples,playLaserImpact,playHeroSignature,playEnemyEvent,playEnemyShot,disposeLaserAudio} from '../dist/laser-sound.js';
const dist=f=>new URL('../dist/'+f,import.meta.url);
const manifests=['cc0-surfaces','cc0-impacts','cc0-guns'].map(d=>[d,JSON.parse(readFileSync(dist(`audio/${d}/manifest.json`)))]);

test('Every recording is bundled, matches its manifest hash and carries a known licence, author and source',()=>{
  for(const [dir,list] of manifests){
    assert.ok(list.length>5,dir);
    for(const e of list){
      assert.ok(existsSync(dist(e.file)),e.file);
      assert.equal(createHash('sha256').update(readFileSync(dist(e.file))).digest('hex'),e.sha256,e.file);
      assert.ok(['CC0-1.0','CC-BY-3.0'].includes(e.license),e.id+' '+e.license);
      assert.ok(e.author&&/^https:\/\//.test(e.source)&&/^https:\/\//.test(e.download)&&e.source_sha256?.length===64,e.id);
    }
  }
  // The only CC BY 3.0 material is credited by name.
  const credits=readFileSync(dist('audio/cc0-guns/CREDITS.md'),'utf8');
  assert.match(credits,/Vincent Sevedge/);assert.match(credits,/CC BY 3\.0/);
});

test('Each ground type has its own recordings and level materials map to the closest one',()=>{
  const files=Object.values(SURFACE_CLIPS).flat();
  for(const f of files)assert.ok(existsSync(dist(f)),f);
  for(const surface of ['grass','stone','sand','water','wood','carpet','concrete','gravel','metal','tarmac'])assert.ok(SURFACE_CLIPS[surface].length>=1,surface);
  const sets=['grass','stone','sand','water'].map(s=>new Set(SURFACE_CLIPS[s]));
  for(let i=0;i<sets.length;i++)for(let j=i+1;j<sets.length;j++)assert.equal([...sets[i]].filter(f=>sets[j].has(f)).length,0);
  for(const [from,to] of [['plant','grass'],['dirt','grass'],['rock','stone'],['tile','stone'],['plaster','concrete'],['sidewalk','concrete'],['fabric','carpet'],['water','water'],['metal','metal']])assert.equal(footSurface(from),to,from);
  assert.equal(footSurface('robot'),null);assert.equal(footSurface('glass'),null);
  const top=surface=>walkingSurface({player:{x:0,z:0,elevation:1},obstacles:[{x:0,z:0,hx:2,hz:2,y:0,height:1,surface}]});
  for(const [s,w] of [['plant','grass'],['tile','stone'],['plaster','concrete'],['water','water'],['wood','wood']])assert.equal(top(s),w,s);
});

// A context whose decoded buffers remember the file they came from.
async function loaded(){
  const f=audioMock(),old=globalThis.fetch;
  globalThis.fetch=async url=>{const path=String(url);assert.ok(existsSync(dist(path)),path);return {ok:true,arrayBuffer:async()=>({path})};};
  f.ctx.decodeAudioData=async data=>({duration:.4,path:data.path});
  try{assert.equal(await loadCombatSamples(f.ctx,globalThis.fetch),true);await new Promise(r=>setTimeout(r,60));}finally{globalThis.fetch=old;}
  return f;
}
const played=f=>f.nodes.filter(n=>n.kind==='buffer'&&n.buffer?.path).map(n=>n.buffer.path.replace(/^audio\/cc0-[a-z]+\//,'').replace(/\.wav$/,''));

test('Impacts play a recording of the struck material and keep the metal sound for metal',async()=>{
  const f=await loaded();
  const hit=(surface,power=.9)=>{f.ctx.tick(1);const before=played(f).length;playLaserImpact(f.ctx,{surface,distance:3,power});return played(f).slice(before);};
  const expected={wood:/^(wood|plank)-/,glass:/^glass-/,concrete:/^stone-mining/,tile:/^stone-mining/,rock:/^stone-mining/,plaster:/^plaster-/,plant:/^soft-/,fabric:/^soft-/,water:/^water-/};
  for(const [surface,re] of Object.entries(expected)){const got=hit(surface);assert.ok(got.some(id=>re.test(id)),surface+' '+got);}
  assert.ok(Object.keys(IMPACT_SURFACE_GROUP).every(s=>Object.hasOwn(IMPACT_SURFACE_GROUP,s)));
  assert.ok(hit('metal').every(id=>!/^(wood|glass|stone|plaster|soft|water)/.test(id)));
  // Strength picks the take: a glancing hit is a light glass sound, a hard hit is a heavy one.
  assert.ok(hit('glass',.3).some(id=>id.startsWith('glass-light')));assert.ok(hit('glass',1).some(id=>id.startsWith('glass-heavy')));
  // Never the same take twice in a row.
  const a=hit('wood',.9),b=hit('wood',.9);assert.notDeepEqual(a,b);
  disposeLaserAudio(f.ctx);
});

test('Impacts stay silent-safe before the recordings have loaded (previous synthesized sound)',()=>{
  const f=audioMock();f.ctx.currentTime=5;
  assert.equal(playLaserImpact(f.ctx,{surface:'wood',distance:2,power:1}),true);
  assert.equal(played(f).length,0);
});

test('GHJU, LYLU, Gaby, Cara and the enemies each fire their own real recordings',async()=>{
  const f=await loaded(),take=()=>{f.ctx.tick(1);const before=played(f).length;return ()=>played(f).slice(before);};
  const shot=(characterId,extra={})=>{const t=take();playEnemyEvent(f.ctx,{type:'shot',weapon:'r9',power:1,...extra},{game:{characterId,player:{x:0,z:0}}});return t();};
  assert.ok(shot('ghju').some(id=>id.startsWith('cz52')));
  assert.ok(shot('lylu').some(id=>id.startsWith('sks')));
  assert.deepEqual(shot('ghju',{hostile:true}),[]);
  assert.equal(playHeroSignature(f.ctx,{weapon:'arc'},'ghju'),false);
  const companion=name=>{const t=take();const ok=playEnemyEvent(f.ctx,{type:'companion-shot',name,origin:{x:2,y:1.2,z:1},weapon:'companion',power:.5},{game:{player:{x:0,z:0,elevation:0}}});return {ok,ids:t()};};
  const gaby=companion('Gaby'),cara=companion('Cara');
  assert.ok(gaby.ok&&gaby.ids.some(id=>id.startsWith('p22')));
  assert.ok(cara.ok&&cara.ids.some(id=>id.startsWith('m22')));
  assert.notEqual(companion('Gaby').ids[0],companion('Gaby').ids[0]);
  assert.equal(companion('Inconnue').ok,false);
  const enemy=(form)=>{const t=take();playEnemyShot(f.ctx,{form,source:{x:6,y:1.4,z:2},listener:{x:0,y:1.5,z:0},cue:'shot'});return t();};
  assert.ok(enemy('sp09').some(id=>id.startsWith('mosin')));
  assert.ok(enemy('brute').some(id=>id.startsWith('shotgun')));
  assert.ok(enemy('stalker').some(id=>id.startsWith('sks')));
  assert.equal(enemy('seer').some(id=>/^(cz52|sks|mosin|shotgun|p22|m22)-/.test(id)),false);
  disposeLaserAudio(f.ctx);
});

test('The core combat sample list is unchanged and the extra banks only load with the default fetch',async()=>{
  assert.equal(Object.keys(COMBAT_SAMPLES).length,9);
  const f=audioMock();let requests=0;f.ctx.decodeAudioData=async()=>({duration:.2});
  await loadCombatSamples(f.ctx,async()=>{requests++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(4)};});
  assert.equal(requests,9);assert.ok(Object.keys(REAL_GUN_SAMPLES).length>=11);assert.ok(Object.keys(IMPACT_GROUPS).length>=6);
});
