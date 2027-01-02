import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHAPTER_ROUTES} from '../dist/hideout-state.js';
import {missionOutcomeInfo,interruptionURL,outcomeReturnURL} from '../dist/mission-outcome.js';
import {patchM20Outcome} from '../dist/m20-outcome-patch.js';
const base='https://pink-war.vercel.app/';
const src=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
test('all 20 actual campaign routes identify the proper artwork and both heroes',()=>{
 for(const [chapter,path] of Object.entries(CHAPTER_ROUTES))for(const hero of ['ghju','lylu']){
  const n=Number(chapter),i=missionOutcomeInfo(undefined,undefined,base+path+'?character='+hero);assert.equal(i.chapter,n);assert.equal(i.hero,hero);assert.match(i.image,new RegExp('chapter-'+chapter.padStart(2,'0')+'\\.webp'));assert.match(i.portrait,new RegExp('chapter-'+chapter.padStart(2,'0')+'-portrait\\.webp'));assert.ok(i.title);
 }
 for(const [route,title] of [['niveau21.html','Les Sables muets'],['interlude2.html','La Signature'],['interlude3.html','ORDRE contre-attaque'],['interlude-prix-du-choix.html','Le Prix du choix'],['creuset-des-cendres.html','Le Creuset des Cendres']])assert.equal(missionOutcomeInfo(undefined,'ghju',base+route).title,title);
});
test('recovery URLs preserve selected hero/armor/quality and campaign equipment: safe mode is voluntary',()=>{
 const input=base+'niveau9.html?character=lylu&source=campaign&quality=high&suit=6&renderer=webgl&restart=1&autostart=1';
 const ordinary=new URL(interruptionURL(input,{checkpoint:true}));assert.equal(ordinary.searchParams.get('resume'),'1');assert.equal(ordinary.searchParams.get('quality'),'high');assert.equal(ordinary.searchParams.get('suit'),'6');assert.equal(ordinary.searchParams.get('source'),'campaign');assert.equal(ordinary.searchParams.get('character'),'lylu');assert.equal(ordinary.searchParams.has('restart'),false);
 const safe=new URL(interruptionURL(input,{checkpoint:true,safe:true}));assert.equal(safe.searchParams.get('renderer'),'webgl');assert.equal(safe.searchParams.get('safe'),'1');assert.equal(safe.searchParams.get('quality'),'low');assert.equal(safe.searchParams.get('resume'),'1');
 const beforeBoot=new URL(interruptionURL(input,{checkpoint:false}));assert.equal(beforeBoot.searchParams.has('resume'),false);
 assert.equal(new URL(outcomeReturnURL(input)).searchParams.get('character'),'lylu');
});
test('the mission outcome module itself cannot update any campaign progress or score',()=>{
 const s=src('mission-outcome.js');assert.doesNotMatch(s,/localStorage\.(?:setItem|removeItem)|recordHideoutArrival|finishRefugeMission|pink-wars-last-cleared/);assert.match(s,/cannot|late context loss|already completed mission/i);
 const debrief=src('hideout-links.js');assert.match(debrief,/shouldRecord/);assert.match(debrief,/recordHideoutArrival\(\{/);assert.match(debrief,/mountMissionDebriefAppearance/);
});
test('the effective live scripts all wire a technical interruption distinct from their own mission completion',()=>{
 const live=['m01bis-play','m02bis-play','niveau3','niveau4','ligne9',...Array.from({length:14},(_,i)=>'niveau'+(i+6)), 'm20-outcome-patch','m01-creuset-play','niveau21','i2-play','i3-play','prison-play'];
 for(const name of live){const s=src(name+'.js');assert.match(s,/showMissionInterruption/,name);assert.match(s,/showMission(?:Failure|Result)|modal\(.*down/s,name);}
 assert.match(src('niveau20.html'),/patchM20Outcome\(files\)/);assert.equal(typeof patchM20Outcome,'function');assert.match(src('i2-progress-entry.js'),/showMissionInterruption/);
});
