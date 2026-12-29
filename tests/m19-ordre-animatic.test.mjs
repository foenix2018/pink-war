import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ORDRE_ROOM,createOrdreVisit,ordreEntryReady,ordreNear} from '../dist/m19bis-ordre-plan.js';
import {ORDRE_FILM_DURATION,ORDRE_FILM_LINES} from '../dist/m19-ordre-cinematic.js';
import {ORDRE_ANIMATIC_SECONDS,ORDRE_ANIMATIC_LEAD,ordreAnimaticCaption} from '../dist/m19-ordre-animatic.js';
const p={x:ORDRE_ROOM.threshold+.4,z:ORDRE_ROOM.z,elevation:ORDRE_ROOM.y};
test('real doorway triggers one time after defending the hall, not in hall or on another floor',()=>{
 assert.equal(ordreEntryReady(p,{hallDone:true}),true);
 for(const opts of [{hallDone:false},{hallDone:true,ordreDone:true},{hallDone:true,active:true},{hallDone:true,paused:true},{hallDone:true,mode:'drone'}])assert.equal(ordreEntryReady(p,opts),false);
 for(const player of [{...p,x:ORDRE_ROOM.threshold-.1},{...p,z:p.z+14},{...p,elevation:p.elevation+3}])assert.equal(ordreEntryReady(player,{hallDone:true}),false);
});
test('media is the clock; buffering/pausing cannot unlock the journal, ending can',()=>{
 const v=createOrdreVisit();v.reset(false,true);assert.ok(v.start());v.syncMedia(12,ORDRE_ANIMATIC_SECONDS);const t=v.snapshot().time;
 for(let i=0;i<120;i++){v.syncMedia(12,ORDRE_ANIMATIC_SECONDS);v.step(0,true);}
 assert.equal(v.snapshot().time,t);assert.equal(v.close(),false);
 v.syncMedia(4,ORDRE_ANIMATIC_SECONDS);assert.equal(v.snapshot().time,t);
 v.syncMedia(ORDRE_ANIMATIC_SECONDS,ORDRE_ANIMATIC_SECONDS);assert.equal(v.snapshot().finished,false);
 assert.equal(v.finishViewing(),true);assert.equal(v.snapshot().finished,true);assert.equal(v.snapshot().complete,false);
 assert.equal(v.close(),true);assert.equal(v.snapshot().complete,true);assert.equal(v.start(),false);
});
test('skip permits the journal, not mission completion; checkpoint 12 does not replay',()=>{
 const v=createOrdreVisit();v.start();v.syncMedia(3,ORDRE_ANIMATIC_SECONDS);assert.equal(v.skip(),true);
 assert.equal(v.snapshot().finished,true);assert.equal(v.snapshot().complete,false);
 assert.equal(ordreNear(p,ORDRE_ROOM.journal),false);
 assert.equal(v.close(),true);
 v.reset(true,true);assert.equal(v.start(),false);assert.equal(v.snapshot().complete,true);
});
test('portrait captions map all fourteen exact lines to the movie offset without using voice files',()=>{
 for(const cue of ORDRE_FILM_LINES)assert.equal(ordreAnimaticCaption((cue.at+cue.end)/2+ORDRE_ANIMATIC_LEAD)?.text,cue.text);
 assert.equal(ordreAnimaticCaption(0),null);assert.equal(ordreAnimaticCaption(ORDRE_ANIMATIC_SECONDS),null);
 assert.ok(ORDRE_ANIMATIC_SECONDS>ORDRE_FILM_DURATION);
});
test('integrated asset is the approved silent V2, not the voiced V1',()=>{
 const f=new URL('../dist/assets/films/m19-ordre-animatic-v2.mp4',import.meta.url);
 assert.equal(statSync(f).size,7091141);
 assert.equal(createHash('sha256').update(readFileSync(f)).digest('hex'),'7576ce0a66bd1617c673bcf819905933cb9a64851a59e6c57a11e58c0ccb3949');
});
test('actual N19 integration gates input, avoids renderer during film, resumes HUD and preserves journal',()=>{
 const src=readFileSync(new URL('../dist/niveau19.js',import.meta.url),'utf8');
 assert.match(src,/ordreEntryReady\(game\.player,\{hallDone,ordreDone,mode,paused,active:ordre\.snapshot\(\)\.active\}\)\)ordre\.start/);
 assert.match(src,/if\(filmOn\(\)&&!filmWasOn\)enterOrdreFilm/);
 assert.match(src,/animatic\.start\(\{sound:audioEnabled\}\)/);
 assert.match(src,/ordre\.syncMedia\(playback\.time,ORDRE_ANIMATIC_SECONDS\)/);
 assert.match(src,/busy=false;return;\s*\}\s*\}/);
 assert.match(src,/animatic\.state==='fallback'&&!filmCastTask\)void prepareOrdreFilm/);
 assert.match(src,/hud\.setVisible\(false\)/);assert.match(src,/hud\.setVisible\(showHud\)/);
 assert.match(src,/ordreNear\(game\.player,ORDRE_ROOM\.journal\)&&ordre\.close\(\)\)ordreDone=true/);
 assert.match(src,/if\(ordreDone\)finishMission\(\)/);
 assert.doesNotMatch(src,/ordreVoice|createTimedCampaignVoice/);
 assert.match(src,/cue:\{\.\.\.audition\.cue,lip:0\}/);
});
