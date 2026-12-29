import test from 'node:test';
import assert from 'node:assert/strict';
import {ORDRE_FILM_DURATION as D,ORDRE_FILM_LINES as lines,ordreFilmFrame,ordreFilmEncounter} from '../dist/m19-ordre-cinematic.js';
import {ORDRE_ROOM as room,createOrdreVisit} from '../dist/m19bis-ordre-plan.js';
test('four earlier canonical lines retained, expanded to 14 beats across over one minute',()=>{
 assert.ok(D>=73); assert.equal(lines.length,14);
 assert.equal(new Set(lines.map(l=>l.id)).size,14);
 for(const l of lines){assert.ok(l.end>l.at&&l.end<D);assert.equal(ordreFilmEncounter((l.at+l.end)/2).beat,l);}
 for(let i=1;i<lines.length;i++)assert.ok(lines[i].at>lines[i-1].end);
 assert.ok(lines.some(l=>l.text==='Alors nous les répéterons peut-être. Mais elles seront les nôtres.'));
 assert.ok(lines.some(l=>l.text==='Tu n’as pas sauvé l’humanité. Tu l’as enfermée.'));
});
test('camera and actors remain inside the actual room at every quarter second',()=>{
 for(let t=0;t<=D;t+=.25){
  const f=ordreFilmFrame(room,t);
  for(const p of [f.eye,f.look,...f.actors.map(a=>a.position)]) {
   assert.ok(p[0]>360&&p[0]<399);assert.ok(Math.abs(p[2]-room.z)<12.69);assert.ok(p[1]>=room.y&&p[1]<room.y+9);
  }
  assert.ok(f.fov>=35&&f.fov<=76);
 }
});
test('missing hero asset degrades to safe room view; portrait and reduced motion supported',()=>{
 const first=lines.find(l=>l.id==='ghju-familles'),two=lines.find(l=>l.id==='lylu-ensemble');
 const mid=l=>(l.at+l.end)/2;
 assert.equal(ordreFilmFrame(room,mid(first),{available:{ghju:false,lylu:true}}).shot,'projection');
 assert.equal(ordreFilmFrame(room,mid(two),{available:{ghju:true,lylu:false}}).shot,'projection');
 assert.ok(ordreFilmFrame(room,mid(first),{aspect:.46}).fov>ordreFilmFrame(room,mid(first)).fov);
 assert.deepEqual(ordreFilmFrame(room,first.at+.1,{reduced:true}).eye,ordreFilmFrame(room,first.end-.1,{reduced:true}).eye);
});
test('skip ends viewing only; journal action still required, cannot close early',()=>{
 const v=createOrdreVisit(); assert.equal(v.start(),true);v.step(9);assert.equal(v.close(),false);
 assert.equal(v.skip(),true);assert.equal(v.snapshot().finished,true);assert.equal(v.snapshot().complete,false);
 assert.equal(v.close(),true);assert.equal(v.snapshot().complete,true);assert.equal(v.skip(),false);
});
test('live handoff suspends movement and cancels charged input without firing on release',async()=>{
 const {readFileSync}=await import('node:fs');const source=readFileSync(new URL('../dist/niveau19.js',import.meta.url),'utf8');
 assert.match(source,/game\.charge=0;game\.triggerHeld=false;game\.semiPending=false/);
 assert.match(source,/!hud\.isOpen&&!filmOn\(\)&&mode==='walk'/);
 assert.match(source,/ordre\.skip\(\);endOrdreFilm\(\)/);
 assert.match(source,/syncHeroRoot\(\);updateCamera\(\)/);
 assert.doesNotMatch(source,/ordreVoice\.update|createTimedCampaignVoice/);
 assert.match(source,/ordre\.syncMedia\(playback\.time,ORDRE_ANIMATIC_SECONDS\)/);
});
test('the extended scene must finish naturally before the journal can be associated',()=>{
 const visit=createOrdreVisit(); assert.equal(visit.start(),true);
 let elapsed=0;
 for(const cue of lines){
  const next=(cue.at+cue.end)/2;visit.step(next-elapsed);elapsed=next;
  assert.equal(visit.snapshot().cue.beat.id,cue.id);
  assert.equal(visit.close(),false);
 }
 visit.step(D-.01-elapsed);assert.equal(visit.snapshot().finished,false);
 visit.step(.02);assert.equal(visit.snapshot().finished,true);
 assert.equal(visit.snapshot().complete,false);
 assert.equal(visit.close(),true);assert.equal(visit.snapshot().complete,true);
});
