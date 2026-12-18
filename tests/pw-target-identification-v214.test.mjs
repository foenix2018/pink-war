import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {identifyPinkWarsActor,identifyPinkWarsTarget} from '../dist/target-identification-v214.js';
const start={x:0,y:1.55,z:0},end={x:0,y:1.55,z:-48};
test('Identifie robots, humains et indicatifs sans inventer un nom',()=>{
 assert.deepEqual(identifyPinkWarsActor({hp:8,form:'scuttler'}),{kind:'robot',name:'RPT-17 · Rampant'});
 assert.deepEqual(identifyPinkWarsActor({hp:5,form:'trooper',callsign:'VIGIE 04'}),{kind:'human',name:'VIGIE 04'});
 for(const flags of [{hp:0},{hp:10,friendly:true},{hp:2,arrivalPending:true},{hp:4,civilian:true},{hp:1,neutralized:true}])
  assert.equal(identifyPinkWarsActor({...flags,form:'synth'}),null);
});
test('La cible visible la plus proche gagne ; aucune identification derrière le mur',()=>{
 const e={id:1,form:'synth',x:0,z:-12,elevation:0,hp:80,radius:.4,yaw:0};
 const game={enemies:[e],obstacles:[{x:0,y:0,z:-3,hx:1.2,hz:.10,height:3}]};
 const checks={trace:()=>({t:.24})};
 assert.equal(identifyPinkWarsTarget(game,start,end,checks),null);
 game.obstacles=[];
 assert.equal(identifyPinkWarsTarget(game,start,end,checks).name,'SY-05 · Synthétique');
 let reads=0;
 game.campaignPropTarget=(a,b,t,probe)=>{reads++;assert.equal(probe.identification,true);return {t:.14,guardId:'m11-garde',targetName:'VIGIE 11'};};
 game.onCampaignPropImpact=()=>{throw Error('must never apply impact');};
 assert.deepEqual(identifyPinkWarsTarget(game,start,end,checks),{kind:'human',name:'VIGIE 11'});
 assert.equal(reads,1);
});
test('Ne touche pas aux commandes ni au viseur d’origine hors identification',()=>{
 const css=readFileSync(new URL('../dist/target-identification-v214.css',import.meta.url),'utf8');
 assert.match(css,/#ff5969/);assert.match(css,/#72ffae/);assert.match(css,/pointer-events:none/);
 assert.match(css,/top:calc\(100% \+ 5px\)/);
});
test('Le même HUD est branché sur les 20 chapitres et l’arène',()=>{
 const names=['m01bis-play','m02bis-play','niveau3','niveau4','ligne9',...Array.from({length:15},(_,i)=>'niveau'+(i+6)), 'game','couronne-helix'];
 for(const n of names){
  const js=readFileSync(new URL('../dist/'+n+'.js',import.meta.url),'utf8');
  assert.match(js,/combat-hud\.js\?v=viseur214/,n);
  assert.match(js,/mountCombatHud\(\{aimView:/,n);
 }
});
