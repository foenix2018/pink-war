import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m10-layout.js';
import {createM10Mission} from '../dist/m10-mission.js';
import {LOGS} from '../dist/m10-story.js';
import {ENQUETES,MEMORIES} from '../dist/investigation-data.js';
import {createInvestigation} from '../dist/investigation-engine.js';
import {automaticStage} from '../dist/campaign-zone-progression.js';
import {drawLab} from '../dist/investigation-ui.js';

const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
const E=ENQUETES['ch10-helix'];
const store=()=>{const o={};return {getItem:k=>o[k]??null,setItem:(k,v)=>{o[k]=String(v);},removeItem:k=>{delete o[k];}};};
const inside=(o,x,z,y,r=.55,h=1.8)=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r&&y<(o.y||0)+o.height-.02&&y+h>(o.y||0);
function fixture(){
  const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'ghju'),log=[];
  const m=createM10Mission({game:g,characterId:'ghju',storage:store(),hooks:{read:id=>log.push(id)}});m.start();g.invulnerable=1e9;return {g,m,log};
}
const place=(g,x,z,y)=>Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
function use(g,m,it){
  if(it.id==='extraction')return;
  place(g,it.x,it.z,it.y);m.update();g.enemies=[];
  if(automaticStage(10,it.id))m.update();
  else m.interact();
  if(m.hold){g.time+=L.HOLDS[it.id]+.01;m.update();}
}

test('l’enquête du chapitre 10 : le code 0114 vient des deux numéros de nacelle, chaque source existe',()=>{
  const lock=E.locks['coffre-t2'];
  assert.equal(lock.parts.map(p=>E.clues[p.clue].value).join(''),lock.digits);assert.equal(lock.digits,'0114');
  for(const c of Object.values(E.clues))for(const s of c.sources)assert.ok(LOGS[s],`${c.id} ← ${s}`);
  assert.equal(lock.opens,'cle-t2');assert.ok(E.keys['cle-t2'].memory in MEMORIES);
  assert.equal(MEMORIES['lot-t2'].scene,'lab');assert.ok(lock.reward.charges>=1);
});
test('avant le chapitre 15, ni « Gaby » ni « Cara » ni parenté dans les documents du poste',()=>{
  const txt=[...Object.keys(LOGS).map(k=>JSON.stringify(LOGS[k]())),JSON.stringify(MEMORIES['lot-t2']),JSON.stringify(E)].join(' ');
  assert.doesNotMatch(txt,/Gaby|Cara\b|Gabrielle|Carla|sœur|soeur|s\u0153ur/i);
});
test('l’enquête se joue : lire, noter, mauvais code, bon code, clé, une seule récompense',()=>{
  const eng=createInvestigation({storage:store()});
  assert.ok(eng.read('cahier-paillasse').length>=1);eng.read('journal-labo');
  assert.equal(eng.tryCode('coffre-t2','01').state,'short');
  assert.equal(eng.tryCode('coffre-t2','0115').ok,false);
  const ok=eng.tryCode('coffre-t2','0114');assert.equal(ok.ok,true);assert.equal(ok.key,'cle-t2');
  assert.equal(eng.claim('coffre-t2'),true);assert.equal(eng.claim('coffre-t2'),false);
});
test('le poste : table pleine, point d’appui libre, lectures libres et loin des étapes de la mission',()=>{
  const V=L.VEILLE_POST,w=L.buildCollisions(),y=V.y;
  const desk=w.filter(o=>o.kind==='poste de recherche');assert.equal(desk.length,1);assert.equal(desk[0].x,V.x);
  assert.ok(w.every(o=>o===desk[0]||!inside(o,V.reach.x,V.reach.z,y,.3)),'le point d’appui est libre');
  for(const r of L.READINGS){
    assert.ok(w.every(o=>!inside(o,r.x,r.z,r.y,.3)),`${r.id} libre`);
    for(const it of L.INTERACTIONS)if(Math.abs(it.y-r.y)<1.2&&!(r.id==='journal-labo'&&it.id==='laboratoires'))assert.ok(Math.hypot(it.x-r.x,it.z-r.z)>Math.max(r.radius,it.radius)+.3,`${r.id} ≠ ${it.id}`);
  }
  const t=L.createTraversal();assert.ok(Number.isFinite(t.height(V.reach.x,V.reach.z)));
});
test('les lectures donnent leur identifiant à l’enquête et n’avancent pas la mission ; le poste attend les laboratoires',()=>{
  const {g,m,log}=fixture();
  const V=L.VEILLE_POST;place(g,V.reach.x,V.reach.z,V.y);g.enemies=[];m.update();
  assert.notEqual(m.nearInteraction()?.id,'veille','pas avant les laboratoires');
  for(const it of L.INTERACTIONS.slice(0,4))use(g,m,it);
  assert.ok(m.done.includes('laboratoires'),m.stageId);
  const r=L.READINGS.find(x=>x.id==='cahier-paillasse');place(g,r.x,r.z,r.y);g.enemies=[];m.update();
  const before=m.stageId;assert.equal(m.interact()?.id,'cahier-paillasse');assert.deepEqual(log,['cahier-paillasse']);assert.equal(m.stageId,before);
  place(g,V.reach.x,V.reach.z,V.y);g.enemies=[];m.update();
  const near=m.nearInteraction();assert.equal(near?.id,'veille');assert.equal(near.label,V.label);
  assert.equal(m.interact()?.id,'veille');assert.equal(m.stageId,before);
  const k=L.READINGS.find(x=>x.id==='liaison-kessler');place(g,k.x,k.z,k.y);g.enemies=[];m.update();
  assert.notEqual(m.nearInteraction()?.id,'liaison-kessler','pas avant Kessler');
});
test('le poste est câblé dans la page, avec manette et sans lumière dynamique',()=>{
  const n=read('niveau10.js'),props=read('veille-props.js');
  assert.match(n,/openVeille\(\{[^}]*pad:true/);assert.match(n,/buildResearchPost/);assert.match(n,/ENQ10/);
  assert.match(n,/reading==='veille'/);assert.doesNotMatch(props,/PointLight|SpotLight|DirectionalLight|new T\.\w*Light/);
  assert.match(read('niveau10.html'),/niveau10\.js\?v=[^"']*veille-1/);
});
test('l’hologramme « Le lot T-2 » se dessine sans erreur sur toute sa durée',()=>{
  const calls=[];const g=new Proxy({},{get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):typeof k==='string'?(...a)=>{calls.push(k);}:undefined,set:()=>true});
  for(const [t,glitch] of [[0,0],[2,0],[8,.2],[13,0],[20,.6],[40,0]])drawLab(g,320,180,t,glitch);
  assert.ok(calls.length>100);
});
