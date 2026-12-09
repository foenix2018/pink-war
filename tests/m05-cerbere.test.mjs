import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,traceEnemyHit} from '../dist/game-logic.js';
import {CERBERE,attachCerbere,cerbereStage} from '../dist/m05-cerbere-rules.js';
function make(){
 const g=new ArenaGame([],()=>.5);g.reset('ghju');
 const notices=[],checkpoint=[];
 const e=attachCerbere({id:g.nextId++,yaw:0},{game:g,notify:s=>notices.push(s),onPhase:s=>checkpoint.push(s)});
 g.enemies.push(e);return {g,e,notices,checkpoint};
}
test('visible left knee and first-phase head armor are independent actual ray targets',()=>{
 const {g,e,checkpoint}=make();
 const left=traceEnemyHit({x:e.x-.86,y:.49,z:e.z-7},{x:e.x-.86,y:.49,z:e.z+1},e);
 const armor=traceEnemyHit({x:e.x,y:1.55,z:e.z-7},{x:e.x,y:1.55,z:e.z+1},e);
 assert.equal(left.zone,'limb-left');assert.equal(armor.zone,'armor');
 g.damageEnemy(e,4000,{x:e.x,y:1.53,z:e.z-1.6},armor.zone,armor.multiplier);assert.equal(e.hp,CERBERE.hp);
 g.damageEnemy(e,4000,{x:e.x-.86,y:.49,z:e.z-1.1},left.zone,left.multiplier);assert.equal(e.hp,10200);
 g.damageEnemy(e,4000,{x:e.x+.86,y:.49,z:e.z-1.1},'limb-right',1);assert.equal(cerbereStage(e),2);
 assert.deepEqual(checkpoint,[2]);
});
test('charge direction is fixed after warning and a sidestep opens a real ventral window',()=>{
 const {g,e,notices}=make();e.hp=8400;
 g.player.x=e.x;g.player.z=e.z-7;
 g.time=2.5;e.stepCustom(g,.03);assert.equal(e.cerbereMode,'warn');
 const planned=[e.cerbereDX,e.cerbereDZ];assert.deepEqual(planned,[0,-1]);
 g.player.x=e.x+4;g.time=e.cerbereAt+.01;e.stepCustom(g,.03);assert.equal(e.cerbereMode,'charge');
 assert.deepEqual([e.cerbereDX,e.cerbereDZ],planned);
 for(let i=0;i<35;i++){g.time+=.033;e.stepCustom(g,.033);}
 assert.equal(e.cerbereMode,'down');assert.ok(e.cerbereOpenUntil>g.time);
 const hit=traceEnemyHit({x:e.x,y:.53,z:e.z-7},{x:e.x,y:.53,z:e.z+2},e);
 assert.equal(hit.zone,'belly');assert.ok(notices.some(s=>s.includes('BLINDAGE VENTRAL')));
});
test('the real Ligne 9 mission routes Orme through the new fight and retains the elevator finale',async()=>{
 const L=await import('../dist/ligne9-layout.js'), {createLigne9Mission}=await import('../dist/ligne9-mission.js');
 const nav=L.createTraversal(),g=new ArenaGame(L.buildCollisions(),()=>.5,nav,'lylu');
 const m=createLigne9Mission({game:g,characterId:'lylu'});
 const skip=(n=0)=>{g.time+=n;m.update();};
 const go=(x,z)=>{Object.assign(g.player,{x,z,elevation:nav.height(x,z),grounded:true});skip();};
 const clear=()=>{g.enemies.length=0;};
 const use=id=>{const it=L.INTERACTIONS.find(e=>e.id===id);go(it.x,it.z);assert.equal(m.interact()?.id,id);};
 m.start();go(0,-66);use('tableau');clear();go(46,-20);use('relais-ouest');skip(4);clear();use('relais-est');
 go(84,30);clear();use('pompe-a');skip(61);clear();go(-64,36);
 for(const id of ['vanne-1','vanne-2','vanne-3'])use(id);
 use('pupitre-p9');skip(91);clear();go(-76,58);use('ecluse');skip(46);clear();
 go(-36,72);clear();use('preuve-1');skip(4);clear();use('preuve-2');clear();go(26,86);
 assert.equal(m.boss.phase,1);assert.equal(m.boss.drones,2);assert.equal(m.available('relais-orme'),false);
 const e=g.enemies.find(v=>v.cerbere),hit=(target,zone)=>g.damageEnemy(target,4000,{x:target.x,y:.6,z:target.z},zone,1);
 for(const drone of g.enemies.filter(v=>v.form==='probe'))hit(drone,'torso');
 hit(e,'limb-left');hit(e,'limb-right');e.cerbereOpenUntil=g.time+2;hit(e,'belly');e.cerbereOpenUntil=g.time+2;hit(e,'core');skip();
 assert.ok(m.done.includes('cerbere-omega'));
 use('relais-orme');go(47,86);assert.equal(m.completed,true);
});
