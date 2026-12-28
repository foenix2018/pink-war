import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as L from '../dist/m17-layout.js';
import {m17BootCheckpoint,readM17Checkpoint,m17CheckpointKey} from '../dist/m17-mission.js';
import {m17RecoveryURL} from '../dist/m17-iphone-budget.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('checkpoint boot selects the exact late sector from the same validation as the mission',()=>{
 const cp={version:1,stage:20,done:L.INTERACTIONS.slice(0,20).map(p=>p.id),reads:['unknown']};
 const storage={getItem:key=>{assert.equal(key,m17CheckpointKey('ghju',true));return JSON.stringify(cp);}};
 const valid=readM17Checkpoint(storage,{characterId:'ghju',campaign:true});assert.equal(valid.stage,20);assert.deepEqual(valid.reads,[]);
 assert.deepEqual(m17BootCheckpoint(storage,{characterId:'ghju',campaign:true,resume:true}),L.STAGES[20].checkpoint);
 assert.deepEqual(m17BootCheckpoint(storage,{characterId:'ghju',campaign:true,resume:false}),L.START);
 assert.deepEqual(m17BootCheckpoint(storage,{characterId:'ghju',campaign:true,resume:true,inspection:true}),L.START);
 const invalid={getItem:()=>JSON.stringify({...cp,done:['wrong']})};
 assert.equal(readM17Checkpoint(invalid),null);assert.deepEqual(m17BootCheckpoint(invalid),L.START);
});
test('a WebGL recovery from a fresh-run URL preserves the already-written checkpoint and all gameplay options',()=>{
 const u='https://pink-war.vercel.app/niveau17.html?character=lylu&resume=0&renderer=webgpu&quality=high&suit=6&creator=play';
 const recovered=new URL(m17RecoveryURL(u,{checkpointStarted:true}));
 assert.equal(recovered.searchParams.get('resume'),'1');assert.equal(recovered.searchParams.get('renderer'),'webgl');
 for(const [k,v] of [['character','lylu'],['quality','high'],['suit','6'],['creator','play']])assert.equal(recovered.searchParams.get(k),v);
 const before=new URL(m17RecoveryURL(u,{checkpointStarted:false}));assert.equal(before.searchParams.get('resume'),'0');
});
test('real boot waits for resumed zone, detects failure and does not create a second renderer in place',()=>{
 const s=source('niveau17.js');
 assert.match(s,/const checkpoint=m17BootCheckpoint/);
 assert.match(s,/zones.whenReady\(checkpoint.x,checkpoint.z/);
 assert.match(s,/!zones.readyAt\(checkpoint.x,checkpoint.z\)/);
 assert.match(s,/if\(bootFailed\|\|recovering\)\{location.replace\(m17RecoveryURL/);
 assert.match(s,/rendererBackend\(renderer\)==='webgpu'/);
 assert.match(source('m17-zones.js'),/readyAt:\(x,z\)=>loaded.has\(ZONES\[nearestIndex\(x,z\)\].zone\)/);
});
test('N17 maintains authored residual instance verification, bounded loads, and disposes a failed swap',()=>{
 const s=source('m17-residual-authored.js');
 assert.match(s,/await orderedShardDownload/);assert.match(s,/counts.get\(key\)!==n/);
 assert.match(s,/controller.abort\(\).*freeSource/);assert.match(source('m17-art.js'),/!blenderResidual.apply\(\)\)blenderResidual.dispose\(\)/);
});
