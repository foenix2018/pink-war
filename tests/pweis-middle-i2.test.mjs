import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {zones,needsWeaponLowering} from '../dist/signature-story.js';
const source=readFileSync(new URL('../dist/i2-play.js',import.meta.url),'utf8');
test('I2 · all physical objectives accept a single action; the guarded cabin leads to Mara, not a quiz',()=>{
 const run=source.slice(source.indexOf('function interact(){'),source.indexOf('const ctx='));
 for(let zone=0;zone<zones.length;zone++){
  let step=0,n=0,talked=false,ended=false,advanced=false;
  const s={zone,step},ctx={zones,s,needsWeaponLowering,paused:false,playing:true,nearby:()=>({k:'ABX'[s.step]}),checkpoint:()=>n++,sound(){},resume(){},save(){},end(){ended=true},next(){advanced=true},faceMara(){talked=true;assert.ok(needsWeaponLowering(s))},modal:(p,t,q,body,choices)=>{assert.equal(choices.length,1);assert.equal(t,'POINT DE CONTRÔLE')}};
  runInNewContext(run,ctx);for(let i=0;i<3;i++)ctx.interact();
  assert.equal(s.step,2);assert.equal(talked,zone===3);assert.equal(ended,zone===4);assert.equal(advanced,zone<3);assert.ok(n>=2);
 }
});
