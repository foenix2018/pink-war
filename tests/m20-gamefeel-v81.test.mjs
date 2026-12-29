import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {patchM20GameFeel} from '../dist/m20-v81-gamefeel-patch.js';
import {patchM20Navigation} from '../dist/m20-v77-navigation-patch.js';
import {patchM20RefugeCycle} from '../dist/m20-refuge-cycle-patch.js';
import {campaignGoldLook,campaignGoldPointer,campaignGoldMove} from '../dist/campaign-gold-look.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('dist/niveau20.html');
const p=JSON.parse(html.match(/<script type="application\/json" id="pw-modules">([\s\S]*?)<\/script>/)[1]);
const packed=JSON.parse(gunzipSync(Buffer.from(p.__gzip__,'base64')));
const ENTRY='v32-campaign-entry.mjs';
const sandbox=vm.createContext({console});vm.runInContext(read('dist/m20-v50-loader-patches.js'),sandbox);
const classic=sandbox.__PW_M20_LOADER_PATCHES;
let before=patchM20Navigation(packed);
before={...before,[ENTRY]:classic.patchM20Entry(before[ENTRY])};
for(const name of ['patchM20Physical','patchM20Pweis','patchM20Melee','patchM20AnalogPad'])before=classic[name](before);
before={...before,[ENTRY]:patchM20RefugeCycle(before[ENTRY])};
const after=patchM20GameFeel(before);
test('The actual HTML applies the N20 patch after V77, V50 and refuge cycle before importmap',()=>{
 assert.ok(html.indexOf('files=patchM20Navigation(files)')<html.indexOf('files=patchM20GameFeel(files)'));
 assert.ok(html.indexOf('files=analog.patchM20AnalogPad(files)')<html.indexOf('files=patchM20GameFeel(files)'));
 assert.ok(html.indexOf('patchM20RefugeCycle(files')<html.indexOf('files=patchM20GameFeel(files)'));
 assert.ok(html.indexOf('files=patchM20GameFeel(files)')<html.indexOf('const imports=Object.fromEntries'));
 assert.ok(html.includes("'pause-view.js','campaign-gold-look.js'"));
 assert.equal(Object.keys(packed).length,178);
});
test('Exactly one actual runtime module edited; navigation and all other 177 modules identical',()=>{
 assert.deepEqual(Object.keys(after).sort(),Object.keys(before).sort());
 assert.deepEqual(Object.keys(before).filter(k=>before[k]!==after[k]),[ENTRY]);
 for(const k of Object.keys(before))if(k!==ENTRY)assert.equal(after[k],before[k],k);
 assert.match(after['m20-plan-reference.mjs'],/rasterizeSolid:navigationRaster/);
 assert.equal(patchM20GameFeel(after),after);
});
test('Fail closed against unexpected source; apply each look helper exactly once',()=>{
 const bad={...before,[ENTRY]:before[ENTRY].replace('yaw-=((ctrl.lookX||0)','yaw-=((ctrl.lookX||9)')};
 assert.throws(()=>patchM20GameFeel(bad),/ancre inattendue/);
 for(const a of ['campaignGoldLook(yaw,pitch,','campaignGoldPointer(yaw,pitch,','campaignGoldMove(ctrl,t)'])assert.equal(after[ENTRY].split(a).length,2);
});
test('Real prime, sas, elevator, HUD, pause, view, migration and finale code preserved',()=>{
 for(const a of ['mission.updatePrimeLift(dt)','refreshPrimeSigns?.(mission.phase,mission.prime?.phase,mission.primeArena.state,sasOpening>0.5)','if(sasDoor)for','primeArt.update(mission.prime,game.time,mission.primeArena,game.player);syncLift?.();','mission.update(dt,{releaseHeld:','game.step(dt,{coverMove,x:riding?0:x,z:riding?0:z','gamepadRunBlend:ctrl.gamepadRunBlend','mountCombatHud({characterId:selected','onPause:pauseNow,onResume:openRun','playerControl?.toggleView?.()','mission.restoreCheckpoint()','farewellWaiting','recordHideoutArrival({characterId:selected,level:20']){assert.ok(before[ENTRY].includes(a),a);assert.ok(after[ENTRY].includes(a),a);}
 assert.ok(after[ENTRY].includes('x=finalWait?0:goldMove.x,z=finalWait?0:goldMove.z'));
 assert.ok(after[ENTRY].includes('const fov=aim||ctrl.aim||t.aim?48:67'));
 assert.ok(after[ENTRY].includes('if(!valley?.active)yaw=meleeCameraYaw(game,yaw,dt);'));
});
test('Gold N19 control values: input gains, pointer, touch consumed and bounded combined move',()=>{
 let a={yaw:0,pitch:0},t={lookDX:0,lookDY:0};for(let i=0;i<60;i++)a=campaignGoldLook(a.yaw,a.pitch,{controls:{lookX:1.6,lookY:1.35},touch:t,dt:1/60});
 assert.ok(Math.abs(a.yaw+1.6)<1e-10);assert.equal(a.pitch,-1.34);assert.deepEqual(campaignGoldPointer(0,0,100,-100),{yaw:-.3,pitch:.3});
 assert.deepEqual(campaignGoldMove({moveX:.8,moveZ:-.8},{x:.7,z:-.6}),{x:1,z:-1});assert.deepEqual(t,{lookDX:0,lookDY:0});
});
test('Actual patched packed runtime entry parses as an ECMAScript module',()=>{
 const d=mkdtempSync(join(tmpdir(),'pw-v81-entry-'));try{const p=join(d,ENTRY);writeFileSync(p,after[ENTRY]);execFileSync(process.execPath,['--check',p]);}finally{rmSync(d,{recursive:true,force:true});}
});
