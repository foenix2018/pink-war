import {test} from 'node:test';
import assert from 'node:assert/strict';
import {KESSLER_SETS,kesslerPhase} from '../dist/m10-kessler-scene.js';
import {STAGES,OPEN_FOR,WALKTHROUGH} from '../dist/m10-layout.js';

test('the first call is on the crown, the lockdown call is in the archives, and the original escape stays clear',()=>{
 const first=kesslerPhase(['kessler'],'kessler',2);
 assert.equal(first.set,'crown');assert.equal(first.live,true);assert.equal(first.lockdown,false);
 const last=kesslerPhase(['kessler','archives'],'capture',2);
 assert.equal(last.set,'archives');assert.equal(last.live,true);assert.equal(last.lockdown,true);
 assert.equal(kesslerPhase(['kessler','archives'],'capture',22).live,false);
 assert.equal(kesslerPhase(['kessler','archives','confinement'],'capture',5).key,'cleared');
 assert.equal(kesslerPhase(['kessler','archives'],null).key,'restricted');
 assert.deepEqual(OPEN_FOR.confinement,['evacuation']);
 assert.ok(STAGES.some(s=>s.id==='extraction'));
 for(const p of Object.values(KESSLER_SETS))assert.ok(WALKTHROUGH.every(w=>Math.hypot(w.x-p.x,w.z-p.z)>1.3));
});

test('the compiled archive and bridge stay intact while the old video wall is removed',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {parsePWM}=await import('../dist/blender-models.js');
 const {stripLegacyKessler}=await import('../dist/m10-kessler-scene.js');
 const file=gunzipSync(readFileSync(new URL('../dist/assets/m10/helix.pwm.gz',import.meta.url)));
 const p=parsePWM(T,file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength));
 const removed=Object.fromEntries(p.primitives.map(a=>[a.material,stripLegacyKessler(T,a.geometry,a.material)]));
 assert.ok(removed.steel>0&&removed.ice>0&&removed.screen>0&&removed.rose>0,JSON.stringify(removed));
 for(const k of ['paving','pane','terminal-ui'])assert.equal(removed[k],0,k);
});
