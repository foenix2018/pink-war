import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m20-layout.js';
import {createM20Mission} from '../dist/m20-mission.js';
import {VEILLE_POST,posteBox} from '../dist/m20-poste-ultime.js';
import {LOGS} from '../dist/m20-story.js';
import {ENQUETES,MEMORIES} from '../dist/investigation-data.js';
import {createInvestigation} from '../dist/investigation-engine.js';
import {drawVeille} from '../dist/investigation-ui.js';

const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
const E=ENQUETES['ch20-veille'];
const store=()=>{const o={};return {getItem:k=>o[k]??null,setItem:(k,v)=>{o[k]=String(v);},removeItem:k=>{delete o[k];}};};
const inside=(o,x,z,y,r=.55,h=1.8)=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r&&y<(o.y||0)+o.height-.02&&y+h>(o.y||0);

function fixture(){
  const g=new ArenaGame([],()=>.3,L.createTraversal(),'ghju');g.replaceObstacles=c=>{g.obstacles=c;};g.damage=()=>{};
  const log=[],m=createM20Mission({game:g,characterId:'ghju',storage:store(),campaign:true,hooks:{read:id=>log.push(id),finish(){}}});
  const to=({x,z,y=12})=>Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
  const clear=()=>{g.enemies=[];};
  m.start();return {g,m,log,to,clear};
}

test('l’enquête du chapitre 20 : 1202 vient des essais et des consciences, chaque source existe, la clé ouvre un souvenir',()=>{
  const lock=E.locks['coffre-veille'];
  assert.equal(lock.parts.map(p=>E.clues[p.clue].value).join(''),lock.digits);assert.equal(lock.digits,'1202');
  for(const c of Object.values(E.clues))for(const s of c.sources)assert.ok(LOGS[s],`${c.id} ← ${s}`);
  assert.equal(lock.opens,'cle-veille');assert.ok(E.keys['cle-veille'].memory in MEMORIES);
  assert.equal(MEMORIES['la-veille'].scene,'veille');assert.ok(lock.reward.charges>=1);
  assert.match(LOGS.ravine.lines.join(' '),/Essai de LYLU n° 12/);assert.match(LOGS.supply.lines.join(' '),/02 consciences/);
});
test('le tableau complet rappelle les cinq postes précédents, et eux seuls',()=>{
  assert.deepEqual([...E.recap],['ch2-enclave','ch6-coeur','ch10-helix','ch15-quatre','ch17-guichet']);
  for(const id of E.recap){assert.ok(ENQUETES[id],id);assert.ok(ENQUETES[id].level<20);}
  const ui=read('investigation-ui.js');assert.match(ui,/def\.recap\?\.length/);assert.match(ui,/Postes ouverts/);
  const eng=createInvestigation({storage:store()});
  assert.equal(E.recap.every(id=>eng.progress(id).solved),false,'sans les cinq postes, le tableau reste incomplet');
});
test('le tableau complet suit les cinq postes : fermé tant que leur coffre ne s’est pas ouvert, ouvert ensuite',()=>{
  const eng=createInvestigation({storage:store()});
  for(const id of E.recap){
    assert.equal(eng.progress(id).solved,false,id);
    for(const lock of Object.values(ENQUETES[id].locks)){
      assert.equal(eng.tryCode(lock.id,lock.digits).ok,true,lock.id);
    }
    assert.equal(eng.progress(id).solved,true,id);
  }
  assert.ok(E.recap.every(id=>ENQUETES[id].locks&&Object.values(ENQUETES[id].keys)[0]?.label&&Object.values(ENQUETES[id].keys)[0].memory in MEMORIES));
});
test('la règle « des humains ont accepté de servir ORDRE » n’est jamais contredite par le poste',()=>{
  const txt=JSON.stringify({intro:E.intro,notes:E.notes,clues:E.clues,memory:MEMORIES['la-veille']});
  assert.doesNotMatch(txt,/forcé à servir|contraint|enrôlés de force|lobotom/i);
  assert.match(MEMORIES['la-veille'].lines.join(' '),/Ghjulia/);assert.match(MEMORIES['la-veille'].lines.join(' '),/Carla/);
});
test('l’enquête se joue : lire, noter, mauvais code, bon code, clé, une seule récompense',()=>{
  const eng=createInvestigation({storage:store()});
  assert.ok(eng.read('ravine').length>=1);assert.ok(eng.read('supply').length>=1);
  assert.equal(eng.tryCode('coffre-veille','12').state,'short');
  assert.equal(eng.tryCode('coffre-veille','0212').ok,false);
  const ok=eng.tryCode('coffre-veille','1202');assert.equal(ok.ok,true);assert.equal(ok.key,'cle-veille');
  assert.equal(eng.claim('coffre-veille'),true);assert.equal(eng.claim('coffre-veille'),false);
});
test('le poste : point d’appui libre, table sans recouvrement, loin des étapes de la mission',()=>{
  const V=VEILLE_POST,w=L.buildCollisions(),box=posteBox();
  assert.ok(w.every(o=>!inside(o,V.reach.x,V.reach.z,V.y,.4)),'le point d’appui est libre');
  assert.ok(w.every(o=>!(Math.abs(o.x-box.x)<o.hx+box.hx-.05&&Math.abs(o.z-box.z)<o.hz+box.hz-.05&&(o.y||0)<V.y+box.height&&(o.y||0)+o.height>V.y+.05)),'la table ne recouvre aucun autre volume');
  for(const it of L.INTERACTIONS)if(Math.abs(it.y-V.y)<1.2)assert.ok(Math.hypot(it.x-V.reach.x,it.z-V.reach.z)>it.radius+.1,`${it.id} assez loin du point d’appui`);
  assert.ok(Math.abs(L.groundSample(V.x,V.z)-V.y)<.3);
});
test('le poste n’est pas disponible avant « Écouter Carla », sans ennemi à 26 m, et n’avance pas la mission',()=>{
  const t=fixture(),{g,m,to,clear}=t,V=VEILLE_POST;
  to({...V.reach,y:V.y});clear();m.update();assert.notEqual(m.nearInteraction()?.id,'veille','pas avant l’étape');
  const probe=m.done;assert.ok(!probe.includes(V.after));
  const src=read('m20-mission.js');
  assert.match(src,/done\.has\(v\.after\)&&!done\.has\(v\.until\)/);assert.match(src,/e\.hp>0&&Math\.hypot\(e\.x-v\.x,e\.z-v\.z\)<26/);
  assert.match(src,/if\(it\.kind==='veille'\)\{h\.cue\('console'\);return it;\}/);
  assert.equal(V.after,'s5-2');assert.equal(V.until,'s7-2');
  assert.ok(L.INTERACTIONS.findIndex(i=>i.id===V.after)>=0&&L.INTERACTIONS.findIndex(i=>i.id===V.until)>L.INTERACTIONS.findIndex(i=>i.id===V.after));
});
test('le poste est câblé dans la page, avec manette, Échap et sans lumière dynamique',()=>{
  const n=read('niveau20.js'),props=read('veille-props.js');
  assert.match(n,/openVeille\(\{[^}]*pad:true/);assert.match(n,/buildFinalPost/);assert.match(n,/ENQ20/);
  assert.match(n,/reading==='veille'/);assert.match(n,/closeDocument\(\)\{\s*if\(!reading\|\|reading==='veille'\)return;/);
  assert.doesNotMatch(props,/PointLight|SpotLight|DirectionalLight|new T\.\w*Light/);
  assert.match(read('niveau20.html'),/niveau20\.js\?v=veille-1-/);
  assert.match(read('m20-mission.js'),/from '\.\/m20-poste-ultime\.js'/);
});
test('l’hologramme « Les tours de veille » se dessine sans erreur sur toute sa durée',()=>{
  const calls=[];const g=new Proxy({},{get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):typeof k==='string'?(...a)=>{calls.push(k);}:undefined,set:()=>true});
  for(const [t,glitch] of [[0,0],[4,0],[9,.2],[13,0],[18,.4],[22,0],[40,0]])drawVeille(g,320,180,t,glitch);
  assert.ok(calls.length>150);
});
