import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {m18SafeLaunch,m18RecoveryURL,m18CheckpointZ,m18WarmWindow} from '../dist/m18-safe-launch.js';
import {loadM18Zones,prewarmM18Zones} from '../dist/m18-load-budget.js';
const q='?character=ghju&source=campaign&autostart=1&resume=1&quality=high&creator=play&suit=7&renderer=webgl',mobile={phone:true,quality:'high'},prior=['0.0 s · le lancement précédent (niveau18.html) s’est arrêté brutalement'];
test('N18 only: high normal remains full; safe only explicit or recent interrupted N18 mobile launch',()=>{
 assert.equal(m18SafeLaunch(q,mobile),false);assert.equal(m18SafeLaunch(q,mobile,{journal:prior}),true);
 assert.equal(m18SafeLaunch(q,mobile,{journal:['0.0 s · le lancement précédent (niveau17.html) s’est arrêté brutalement']}),false);
 assert.equal(m18SafeLaunch(q,{phone:false,quality:'high'},{journal:prior}),false);
 assert.equal(m18SafeLaunch(q.replace('creator=play','creator=control'),mobile,{journal:prior}),false);
 assert.equal(m18SafeLaunch(q+'&safe=0',mobile,{journal:prior}),false);assert.equal(m18SafeLaunch(q+'&safe=1',mobile),true);
 assert.equal(m18SafeLaunch(q+'&aerial=1&safe=1',mobile),false);assert.equal(m18SafeLaunch(q+'&safe=1',mobile,{campaign18bis:false}),false);
});
test('N18 recovery link preserves every parameter (including suit 7, resume and creator); never auto-loop WebGL',()=>{
 const original='https://pink-war.vercel.app/niveau18.html'+q+'#resume',after=new URL(m18RecoveryURL(original)),before=new URL(original);
 for(const [k,v] of before.searchParams)assert.equal(after.searchParams.get(k),v);
 assert.equal(after.searchParams.get('safe'),'1');assert.equal(after.hash,'#resume');assert.equal(m18RecoveryURL(after.href),after.href);
 const js=readFileSync(new URL('../dist/niveau18.js',import.meta.url),'utf8'),html=readFileSync(new URL('../dist/niveau18.html',import.meta.url),'utf8');
 assert.match(js,/if\(recovering\|\|bootFailed\)\{location\.assign\(m18RecoveryURL/);
 assert.match(js,/if\(bootBusy\|\|recovering\|\|bootFailed\)return/);
 assert.match(js,/if\(recovering\|\|bootFailed\)return;\n if\(!running/);
 assert.match(js,/if\(!checkBoot\(\)\)return;presentedFrames\+\+/);
 assert.match(js,/mission\.start\(\{resume:params\.get\('resume'\)!=='0'\}\)/);
 assert.match(js,/mountCombatHud/);assert.match(html,/combat-hud\.css/);
 assert.match(html,/u\.searchParams\.set\("renderer","webgl"\);u\.searchParams\.set\("safe","1"\)/);
});
test('N18 interrupted decode stops queue; safe serial decode really limits active zones to one',async()=>{
 let active=0,peak=0,calls=[],go=true;
 await assert.rejects(loadM18Zones(['a','b','c','d'],async id=>{calls.push(id);go=false;return id;},{limit:1,canContinue:()=>go}),/interrompu/);
 assert.deepEqual(calls,['a']);
 const full=await loadM18Zones(['a','b','c'],async id=>{active++;peak=Math.max(active,peak);await new Promise(r=>setTimeout(r,5));active--;return id;},{limit:1});
 assert.equal(peak,1);assert.equal(full.stats.peak,1);assert.deepEqual(full.results,['a','b','c']);
});
test('N18 interrupted prewarm never submits next GPU zone, preserves real completion count',async()=>{
 let go=true,called=[],events=[];
 const ok=await prewarmM18Zones(['ext','janus','archive'],async id=>{called.push(id);if(id==='janus')go=false;return true;},{canContinue:()=>go,onStep:(i,n)=>events.push([i,n])});
 assert.equal(ok,false);assert.deepEqual(called,['ext','janus']);assert.deepEqual(events,[[1,3]]);
 assert.equal(await prewarmM18Zones(['a','b'],async()=>true),true);
 assert.equal(await prewarmM18Zones(['a'],async()=>false),false);
});

test('N18 mode sûr préchauffe le vrai voisinage du checkpoint, sans perdre les zones ultérieures',()=>{
 const zones=['ext','janus','archives','bunker','chambre','separation','puits','ancrages','coeur'].map((id,i)=>({id,fin:i===8?-Infinity:-20*(i+1)}));
 const interactions=[{id:'a'},{id:'b'},{id:'c'}],stages=[{checkpoint:{z:0}},{checkpoint:{z:-30}},{checkpoint:{z:-150}}],save={version:1,stage:2,done:['a','b']};
 assert.equal(m18CheckpointZ({save,interactions,stages}),-150);
 assert.equal(m18CheckpointZ({save:{...save,done:['bad','b']},interactions,stages}),0);
 assert.equal(m18CheckpointZ({resume:false,save,interactions,stages}),0);
 assert.equal(m18CheckpointZ({save:{...save,done:'xx'},interactions,stages}),0);
 assert.deepEqual(m18WarmWindow(0,zones),['ext','janus','archives']);
 assert.deepEqual(m18WarmWindow(-30,zones),['ext','janus','archives','bunker']);
 assert.deepEqual(m18WarmWindow(-150,zones),['separation','puits','ancrages','coeur','porte']);
 assert.equal(zones.length,9);
});
