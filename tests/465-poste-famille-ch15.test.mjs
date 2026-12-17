import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m15-layout.js';
import {createM15Mission} from '../dist/m15-mission.js';
import {m15WorldCollisions} from '../dist/m15-environment.js';
import {VEILLE_POST,posteBox} from '../dist/m15-veille.js';
import {LOGS} from '../dist/m15-story.js';
import {ENQUETES,MEMORIES} from '../dist/investigation-data.js';
import {createInvestigation} from '../dist/investigation-engine.js';
import {drawFamily} from '../dist/investigation-ui.js';

const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
const E=ENQUETES['ch15-quatre'];
const store=()=>{const o={};return {getItem:k=>o[k]??null,setItem:(k,v)=>{o[k]=String(v);},removeItem:k=>{delete o[k];}};};
const inside=(o,x,z,y,r=.55,h=1.8)=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r&&y<(o.y||0)+o.height-.02&&y+h>(o.y||0);

function fixture(){
  const g=new ArenaGame([],()=>.3,L.createTraversal(),'ghju');g.replaceObstacles=c=>{g.obstacles=c;};g.damage=()=>{};
  const log=[],m=createM15Mission({game:g,characterId:'ghju',storage:store(),campaign:true,hooks:{read:id=>log.push(id),finish(){}}});
  const to=({x,z,y})=>Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
  const clear=()=>{g.enemies=g.enemies.filter(e=>e.m15Nyx);};
  m.start();return {g,m,log,to,clear};
}
// Joue les étapes jusqu'à la fin de celle qui porte cet identifiant (même boucle que le test de la campagne complète).
function playThrough(t,lastId){
  const {g,m,to,clear}=t;
  for(const [stage,goal] of L.INTERACTIONS.entries()){
    assert.equal(m.stageId,goal.id);to(goal);
    for(let tries=0;tries<8&&m.stage===stage;tries++){m.update();clear();if(m.stage!==stage)break;if(!m.hold)m.interact();g.time+=(m.hold?.remaining??0)+.1;}
    if(goal.id===lastId)return;
  }
}

test('l’enquête du chapitre 15 : 0304 vient des deux scellés, chaque source existe, la clé ouvre un souvenir',()=>{
  const lock=E.locks['coffre-famille'];
  assert.equal(lock.parts.map(p=>E.clues[p.clue].value).join(''),lock.digits);assert.equal(lock.digits,'0304');
  for(const c of Object.values(E.clues))for(const s of c.sources)assert.ok(LOGS[s]||L.INTERACTIONS.some(i=>i.id===s),`${c.id} ← ${s}`);
  assert.equal(lock.opens,'cle-famille');assert.ok(E.keys['cle-famille'].memory in MEMORIES);
  assert.equal(MEMORIES['les-quatre'].scene,'family');assert.ok(lock.reward.charges>=1);
  assert.match(LOGS.maintenance.lines.join(' '),/Scellé 03/);assert.match(LOGS.ravine.lines.join(' '),/Scellé 04/);
});
test('avant l’archive familiale, rien ne parle de sœurs, de Gabrielle ni de Carla dans les indices ; le souvenir vient après la révélation',()=>{
  const txt=JSON.stringify({notes:E.notes,intro:E.intro,clues:E.clues,logs:[LOGS.maintenance,LOGS.ravine]});
  assert.doesNotMatch(txt,/Gabrielle|Carla|Gaby|Cara\b|sœur|soeur/i);
  assert.match(JSON.stringify(MEMORIES['les-quatre']),/Gabrielle/);assert.equal(VEILLE_POST.after,'truth');
});
test('l’enquête se joue : lire, noter, mauvais code, bon code, clé, une seule récompense',()=>{
  const eng=createInvestigation({storage:store()});
  assert.ok(eng.read('maintenance').length>=1);assert.ok(eng.read('ravine').length>=1);
  assert.equal(eng.tryCode('coffre-famille','03').state,'short');
  assert.equal(eng.tryCode('coffre-famille','0403').ok,false);
  const ok=eng.tryCode('coffre-famille','0304');assert.equal(ok.ok,true);assert.equal(ok.key,'cle-famille');
  assert.equal(eng.claim('coffre-famille'),true);assert.equal(eng.claim('coffre-famille'),false);
  // les registres des caissons suffisent aussi : lire pod-c et pod-d donne les mêmes indices
  const eng2=createInvestigation({storage:store()});assert.ok(eng2.read('pod-c').length>=1);assert.ok(eng2.read('pod-d').length>=1);assert.equal(eng2.tryCode('coffre-famille','0304').ok,true);
});
test('le poste : table pleine dans le monde, point d’appui libre, loin des étapes de la mission',()=>{
  const V=VEILLE_POST,w=m15WorldCollisions();
  const desk=w.filter(o=>o.kind==='poste du registre familial');assert.equal(desk.length,0,'la boîte est posée par la mission, pas par la carte statique');
  const box=posteBox();
  assert.ok(w.every(o=>!inside(o,V.reach.x,V.reach.z,V.y,.3)),'le point d’appui est libre');
  assert.ok(w.every(o=>!(Math.abs(o.x-box.x)<o.hx+box.hx-.05&&Math.abs(o.z-box.z)<o.hz+box.hz-.05&&(o.y||0)<V.y+box.height&&(o.y||0)+o.height>V.y+.05)),'la table ne recouvre aucun autre volume');
  for(const it of L.INTERACTIONS)if(Math.abs(it.y-V.y)<1.2)assert.ok(Math.hypot(it.x-V.x,it.z-V.z)>it.radius+.5,`${it.id} assez loin`);
});
test('le poste n’apparaît qu’après l’archive familiale, sans ennemi à 26 m ; les registres et archives alimentent l’enquête',()=>{
  const t=fixture(),{g,m,log,to,clear}=t,V=VEILLE_POST;
  to({...V.reach,y:V.y});m.update();assert.notEqual(m.nearInteraction()?.id,'veille','pas avant la vérité');
  playThrough(t,'truth');
  assert.ok(m.done.includes('truth'),m.stageId);
  for(const id of ['pod-a','pod-b','pod-c','pod-d'])assert.ok(log.includes(id),`le registre ${id} donne un indice`);
  // une archive secondaire (carnet B2) : lue au terminal, transmise à l'enquête
  const term=L.EXPLORATION_LOGS.find(l=>l.log==='maintenance');to({x:term.x,z:term.z,y:term.y});clear();
  assert.equal(m.interact()?.log,'maintenance');assert.ok(log.includes('maintenance'));
  to({...V.reach,y:V.y});clear();m.update();
  const before=m.stageId,near=m.nearInteraction();assert.equal(near?.id,'veille');assert.equal(near.label,V.label);
  assert.equal(m.interact()?.id,'veille');assert.equal(m.stageId,before,'ouvrir le poste ne fait pas avancer la mission');
  // un ennemi vivant à moins de 26 m : le poste se tait
  g.enemies.push({hp:10,x:V.x+5,z:V.z,id:99991});assert.notEqual(m.nearInteraction()?.id,'veille');
});
test('le poste est câblé dans la page, avec manette, Échap et sans lumière dynamique',()=>{
  const n=read('niveau15.js'),props=read('veille-props.js');
  assert.match(n,/openVeille\(\{[^}]*pad:true/);assert.match(n,/buildFamilyPost/);assert.match(n,/ENQ15/);
  assert.match(n,/reading==='veille'/);assert.match(n,/closeDocument\(\)\{\s*if\(!reading\|\|reading==='veille'\)return;/);
  assert.doesNotMatch(props,/PointLight|SpotLight|DirectionalLight|new T\.\w*Light/);
  assert.match(read('niveau15.html'),/niveau15\.js\?v=[^"']*veille-1/);
  assert.match(read('m15-mission.js'),/from '\.\/m15-veille\.js'/);
});
test('l’hologramme « Les quatre » se dessine sans erreur sur toute sa durée',()=>{
  const calls=[];const g=new Proxy({},{get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):typeof k==='string'?(...a)=>{calls.push(k);}:undefined,set:()=>true});
  for(const [t,glitch] of [[0,0],[4,0],[9,.2],[13,0],[14,0],[18,.4],[22,0],[40,0]])drawFamily(g,320,180,t,glitch);
  assert.ok(calls.length>150);
});
