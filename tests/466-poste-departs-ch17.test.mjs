import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m17-layout.js';
import {createM17Mission} from '../dist/m17-mission.js';
import {VEILLE_POST,posteBox} from '../dist/m17-veille.js';
import {LOGS} from '../dist/m17-story.js';
import {ENQUETES,MEMORIES} from '../dist/investigation-data.js';
import {createInvestigation} from '../dist/investigation-engine.js';
import {drawGuichet} from '../dist/investigation-ui.js';

const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
const E=ENQUETES['ch17-guichet'];
const store=()=>{const o={};return {getItem:k=>o[k]??null,setItem:(k,v)=>{o[k]=String(v);},removeItem:k=>{delete o[k];}};};
const inside=(o,x,z,y,r=.55,h=1.8)=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r&&y<(o.y||0)+o.height-.02&&y+h>(o.y||0);

function fixture(){
  const g=new ArenaGame([],()=>.3,L.createTraversal(),'ghju');g.replaceObstacles=c=>{g.obstacles=c;};g.damage=()=>{};
  const log=[],m=createM17Mission({game:g,characterId:'ghju',storage:store(),campaign:true,hooks:{read:id=>log.push(id),finish(){}}});
  const stations=L.objectiveStations();
  const to=({x,z,y=12})=>Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
  const clear=()=>{g.enemies=[];};
  m.start();return {g,m,log,to,clear,stations};
}
function playThrough(t,lastId){
  const {g,m,to,clear,stations}=t;
  for(const [stage,goal] of L.INTERACTIONS.entries()){
    assert.equal(m.stageId,goal.id);const st=stations[stage];to(st?.face?{...st.face,y:goal.y}:goal);
    for(let tries=0;tries<10&&m.stage===stage;tries++){m.update();clear();if(m.stage!==stage)break;if(!m.hold)m.interact();g.time+=(m.hold?.remaining??0)+.1;}
    if(goal.id===lastId)return;
  }
}

test('l’enquête du chapitre 17 : 0619 vient des deux remises, chaque source existe, la clé ouvre un souvenir',()=>{
  const lock=E.locks['carnet-remises'];
  assert.equal(lock.parts.map(p=>E.clues[p.clue].value).join(''),lock.digits);assert.equal(lock.digits,'0619');
  for(const c of Object.values(E.clues))for(const s of c.sources)assert.ok(LOGS[s],`${c.id} ← ${s}`);
  assert.equal(lock.opens,'cle-guichet');assert.ok(E.keys['cle-guichet'].memory in MEMORIES);
  assert.equal(MEMORIES['les-departs'].scene,'guichet');assert.ok(lock.reward.charges>=1);
  assert.match(LOGS.ravine.lines.join(' '),/Remise n° 06/);assert.match(LOGS.maintenance.lines.join(' '),/Remise n° 19/);assert.match(LOGS.ridge.lines.join(' '),/Personne n’est repris/);
});
test('la règle « des humains ont accepté de servir ORDRE » : jamais de contrainte, toujours un choix de partir',()=>{
  const txt=JSON.stringify({intro:E.intro,notes:E.notes,clues:E.clues,memory:MEMORIES['les-departs']});
  assert.match(txt,/de leur plein gré|Personne ici n’a été obligé|ont signé/);assert.match(txt,/Ils avaient accepté de servir/);
  assert.doesNotMatch(txt,/forcé à servir|contraint|enrôlés de force|lobotom/i);
  assert.doesNotMatch(txt,/Gabrielle|Carla|Gaby|Cara\b/);
});
test('l’enquête se joue : lire, noter, mauvais code, bon code, clé, une seule récompense',()=>{
  const eng=createInvestigation({storage:store()});
  assert.ok(eng.read('ravine').length>=1);assert.ok(eng.read('maintenance').length>=1);assert.ok(eng.read('ridge').length>=1);
  assert.equal(eng.tryCode('carnet-remises','06').state,'short');
  assert.equal(eng.tryCode('carnet-remises','1906').ok,false);
  const ok=eng.tryCode('carnet-remises','0619');assert.equal(ok.ok,true);assert.equal(ok.key,'cle-guichet');
  assert.equal(eng.claim('carnet-remises'),true);assert.equal(eng.claim('carnet-remises'),false);
});
test('le poste : point d’appui libre, table sans recouvrement, loin des étapes de la mission',()=>{
  const V=VEILLE_POST,w=L.buildCollisions(),box=posteBox();
  assert.ok(w.every(o=>!inside(o,V.reach.x,V.reach.z,V.y,.4)),'le point d’appui est libre');
  assert.ok(w.every(o=>!(Math.abs(o.x-box.x)<o.hx+box.hx-.05&&Math.abs(o.z-box.z)<o.hz+box.hz-.05&&(o.y||0)<V.y+box.height&&(o.y||0)+o.height>V.y+.05)),'la table ne recouvre aucun autre volume');
  for(const it of L.INTERACTIONS)if(Math.abs(it.y-V.y)<1.2)assert.ok(Math.hypot(it.x-V.reach.x,it.z-V.reach.z)>it.radius+.1,`${it.id} assez loin du point d’appui`);
  assert.ok(Math.abs(L.groundSample(V.x,V.z)-V.y)<.3);
});
test('le poste n’apparaît qu’après l’étape truth, sans ennemi à 26 m ; les archives alimentent l’enquête',()=>{
  const t=fixture(),{g,m,log,to,clear}=t,V=VEILLE_POST;
  to({...V.reach,y:V.y});m.update();assert.notEqual(m.nearInteraction()?.id,'veille','pas avant');
  playThrough(t,'truth');
  assert.ok(m.done.includes('truth'),m.stageId);
  const term=L.EXPLORATION_LOGS.find(l=>l.log==='ravine'),pos=L.terminalPosition(term);to({x:pos.x,z:pos.z,y:L.groundSample(pos.x,pos.z)});clear();
  assert.equal(m.interact()?.log,'ravine');assert.ok(log.includes('ravine'));
  to({...V.reach,y:V.y});clear();m.update();
  const before=m.stageId,near=m.nearInteraction();assert.equal(near?.id,'veille');assert.equal(near.label,V.label);
  assert.equal(m.interact()?.id,'veille');assert.equal(m.stageId,before,'ouvrir le poste ne fait pas avancer la mission');
  g.enemies.push({hp:10,x:V.x+5,z:V.z,id:99991});assert.notEqual(m.nearInteraction()?.id,'veille');
});
test('le poste est câblé dans la page, avec manette, Échap et sans lumière dynamique',()=>{
  const n=read('niveau17.js'),props=read('veille-props.js');
  assert.match(n,/openVeille\(\{[^}]*pad:true/);assert.match(n,/buildDepartPost/);assert.match(n,/ENQ17/);
  assert.match(n,/reading==='veille'/);assert.match(n,/closeDocument\(\)\{\s*if\(!reading\|\|reading==='veille'\)return;/);
  assert.doesNotMatch(props,/PointLight|SpotLight|DirectionalLight|new T\.\w*Light/);
  assert.match(read('niveau17.html'),/niveau17\.js\?v=[^"']*veille-1/);
  assert.match(read('m17-mission.js'),/from '\.\/m17-veille\.js'/);
});
test('l’hologramme « Le guichet des départs » se dessine sans erreur sur toute sa durée',()=>{
  const calls=[];const g=new Proxy({},{get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):typeof k==='string'?(...a)=>{calls.push(k);}:undefined,set:()=>true});
  for(const [t,glitch] of [[0,0],[4,0],[9,.2],[13,0],[18,.4],[22,0],[40,0]])drawGuichet(g,320,180,t,glitch);
  assert.ok(calls.length>150);
});
