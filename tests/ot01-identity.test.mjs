import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {OT01_CODE,OT01_TITLE,OT01_DISPLAY,canonicalOT01Name} from '../dist/ot01-identity.js';
import {identifyPinkWarsActor} from '../dist/target-identification-v214.js';
import {ENEMY_BEHAVIORS} from '../dist/enemy-specialists.js';
import {M21_ENEMY_BLUEPRINTS,createEnemyPlanCanvas} from '../dist/m21-blueprints.js';
import {M21_ARCHIVE_FILES} from '../dist/m21-archive-terminal.js';

test('OT-01 labels the original hunter, with no change to its form or to other Spectres',()=>{
 for(const old of ['Spectre K-9','spectre K-09','SPECTRE K‑9 / ombre traqueuse','K-09','OT‑01'])assert.equal(canonicalOT01Name(old),OT01_CODE);
 assert.equal(canonicalOT01Name('SP-09'),'SP-09');
 assert.equal(ENEMY_BEHAVIORS.spectre.label,OT01_CODE);
 assert.equal(ENEMY_BEHAVIORS.sp09.label,'SP-09');
 const actor={form:'spectre',hp:160,ranged:false};
 assert.deepEqual(identifyPinkWarsActor(actor),{kind:'robot',name:OT01_DISPLAY});
 assert.deepEqual(identifyPinkWarsActor({...actor,callsign:'Spectre K-09'}),{kind:'robot',name:OT01_DISPLAY});
 assert.equal(identifyPinkWarsActor({...actor,boss:'NYX-9'}).name,'NYX-9');
 assert.equal(identifyPinkWarsActor({...actor,form:'sp09'}).name,'SP-09 · Spectre');
 assert.equal(actor.form,'spectre');
});
test('archive menu and actual blueprint both carry the new code',()=>{
 const i=M21_ENEMY_BLUEPRINTS.findIndex(row=>row[0]===OT01_CODE);
 assert.ok(i>=0);assert.equal(M21_ENEMY_BLUEPRINTS[i][1],OT01_TITLE.toUpperCase());
 assert.ok(!M21_ARCHIVE_FILES.some(f=>f.id==='K-9'));
 assert.equal(M21_ARCHIVE_FILES[i+1].id,OT01_CODE);
 const texts=[];
 const ctx=new Proxy({}, {get(target,key){return target[key]??((...args)=>{if(key==='fillText')texts.push(args[0]);});}});
 createEnemyPlanCanvas(i,{createElement:()=>({getContext:()=>ctx})});
 assert.ok(texts.includes(OT01_CODE)&&texts.includes(OT01_TITLE.toUpperCase()));
 const code=readFileSync(new URL('../dist/enemy-spectre.js',import.meta.url),'utf8');
 assert.match(code, /fillText\(OT01_CODE,/);
});
