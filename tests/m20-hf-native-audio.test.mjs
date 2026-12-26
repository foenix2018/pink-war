import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {patchM20Entry} from '../dist/m20-v50-entry-audio-patch.mjs';
import {audible20,SOURCES,mix,roomAt} from '../dist/m20-v50-ambiences.mjs';
const world=(x,z,elevation)=>({x:x-140,z:z+105,elevation});
test('10 physical sources in actual V50 coordinates, max two and altitude-separated',()=>{
 assert.equal(SOURCES.length,10);
 for(const [x,z,y,room] of [[-8,3,12,'hangar'],[-8,3,-4,'centrale'],[113,9,5,'distribution']]){
  const p=world(x,z,y);
  assert.equal(roomAt(p),room);const m=mix(p,0,{});
  assert.ok(m.sources.length>0&&m.sources.length<=2);
  assert.ok(m.sources.every(s=>s.room===room&&s.kind==='transformer'));
 }
 assert.equal(mix(world(130,0,-19),0,{}).sources.length,0);
 assert.equal(mix(world(175,0,12),0,{}).sources.length,0);
 assert.equal(mix(world(229,0,12),0,{}).sources.length,0);
});
test('silent on boss, final scenes, film, outside, pause, hidden and audio off',()=>{
 const f={active:true,hidden:false,valley:false,film:false,phase:'centralRoom'};
 assert.equal(audible20(f),true);
 for(const changes of [{active:false},{hidden:true},{valley:true},{film:true},{sound:false},{phase:'boss'},{phase:'terrace'},{phase:'done'}])assert.equal(audible20({...f,...changes}),false);
});
test('actual packed entry is patched once, with original Gold narrative preserved',()=>{
 const html=readFileSync(new URL('../dist/niveau20.html',import.meta.url),'utf8');
 const p=JSON.parse(html.match(/<script type="application\/json" id="pw-modules">([\s\S]*?)<\/script>/)[1]);
 const modules=p.__gzip__?JSON.parse(gunzipSync(Buffer.from(p.__gzip__,'base64')).toString('utf8')):p;
 const original=modules['v32-campaign-entry.mjs'],updated=patchM20Entry(original);
 assert.ok(updated.includes('m20-v50-ambiences.mjs'));
 assert.ok(updated.includes('traceEnemyHit,segmentBox'));
 assert.ok(updated.includes('ambience20Boot();'));
 assert.ok(updated.includes('trace:segmentBox'));
 assert.ok(updated.includes("hostImport('m20-story.js"));
 assert.ok(updated.includes("const f=film.tick"));
 assert.ok(html.includes('m20-v50-entry-audio-patch.mjs'));
 assert.throws(()=>patchM20Entry(updated));
 assert.throws(()=>patchM20Entry('changed entry'));
});
