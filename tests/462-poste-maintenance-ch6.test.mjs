import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m06-layout.js';
import {createM06Mission} from '../dist/m06-mission.js';
import {LOGS} from '../dist/m06-story.js';
import {ENQUETES,MEMORIES} from '../dist/investigation-data.js';
import {createInvestigation} from '../dist/investigation-engine.js';
import {drawFoundry} from '../dist/investigation-ui.js';
import {createM02bisPad} from '../dist/m02bis-gamepad.js';

const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
const E=ENQUETES['ch6-coeur'];
const inside=(o,x,z,y=0,r=.6,h=1.8)=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r&&y<(o.y||0)+o.height-.02&&y+h>(o.y||0);
function mem(){const o={};return {getItem:k=>o[k]??null,setItem:(k,v)=>{o[k]=String(v);},removeItem:k=>{delete o[k];}};}

function mission(){
  const traversal=L.createTraversal(),g=new ArenaGame(L.buildCollisions(),()=>.5,traversal);g.reset('ghju');g.enableArmorShield();
  const log={read:[],said:[]};
  const m=createM06Mission({game:g,characterId:'ghju',hooks:{say:id=>log.said.push(id),notice(){},stage(){},setDoor(){},finish(){},setLine(){},adapt(){},read:id=>log.read.push(id)}});
  return {g,m,log};
}
const step=(g,m,dt=1/30)=>{g.nextWave=Infinity;g.toSpawn=0;g.invulnerable=1e9;g.step(dt,{});m.update(dt);};
const run=(g,m,s,{clear=false}={})=>{for(let t=0;t<s;t+=1/30){if(clear)g.enemies=g.enemies.filter(e=>e.n08);step(g,m);}};
const go=(g,m,x,z)=>{Object.assign(g.player,{x,z,elevation:L.createTraversal().height(x,z)||0,grounded:true});step(g,m);};
const use=(g,m,id)=>{const it=L.INTERACTIONS.find(i=>i.id===id);Object.assign(g.player,{x:it.x,z:it.z,elevation:it.y||0,grounded:true});return m.interact();};
function toNoyau(){
  const t=mission();const {g,m}=t;m.start();g.enemies.length=0;go(g,m,-40,84);g.enemies.length=0;
  use(g,m,'cle');use(g,m,'commande');run(g,m,4+12+.2);run(g,m,L.HOLDS.commande,{clear:true});
  go(g,m,0,60);g.enemies.length=0;step(g,m);use(g,m,'varenne');go(g,m,60,30);g.enemies.length=0;
  for(const id of ['disj-1','disj-2','disj-3']){g.enemies.length=0;use(g,m,id);run(g,m,L.HOLDS[id]+1,{clear:true});}
  g.enemies.length=0;step(g,m);use(g,m,'kim');g.enemies.length=0;go(g,m,10,-30);
  g.enemies=g.enemies.filter(e=>e.n08);step(g,m);g.enemies.length=0;step(g,m);
  return t;
}

test('l’enquête du chapitre 6 : les chiffres du code viennent des indices, chaque source existe dans les archives de la fonderie',()=>{
  const lock=E.locks['armoire-nx'];
  assert.equal(lock.parts.map(p=>E.clues[p.clue].value).join(''),lock.digits,'le code = année de service + hausse de cadence');
  assert.equal(lock.digits,'8612');
  for(const c of Object.values(E.clues))for(const s of c.sources)assert.ok(LOGS[s],`${c.id} ← ${s}`);
  assert.match(LOGS.plaque().lines.join(' '),/2186/);assert.match(LOGS.cadence().lines.join(' '),/\+12\s?%/);
  assert.equal(E.locks['armoire-nx'].opens,'cle-armoire-nx');assert.ok(E.keys['cle-armoire-nx'].memory in MEMORIES);
  assert.ok(MEMORIES['cible-nx1'],'la clé ouvre une mémoire');assert.equal(MEMORIES['cible-nx1'].scene,'foundry');
});

test('l’enquête se joue : lire, noter, mauvais code, bon code, clé, récompense une seule fois',()=>{
  const eng=createInvestigation({storage:mem()});
  assert.ok(eng.read('plaque').length>=1,'la plaque livre un indice');assert.ok(eng.read('cadence').length>=1);
  assert.equal(eng.tryCode('armoire-nx','86').state,'short');
  eng.read('bon-p0');eng.read('journal-n08');
  assert.equal(eng.tryCode('armoire-nx','8611').ok,false);
  const ok=eng.tryCode('armoire-nx','8612');assert.equal(ok.ok,true);assert.equal(ok.key,'cle-armoire-nx');
  assert.equal(eng.hasKey('cle-armoire-nx'),true);
  assert.equal(eng.claim('armoire-nx'),true);assert.equal(eng.claim('armoire-nx'),false,'une seule récompense');
});

test('le poste de maintenance : table pleine, point d’appui libre, rien d’autre à moins de 1,2 m',()=>{
  const V=L.VEILLE_POST,w=L.buildCollisions();
  assert.ok(L.areaAt(V.x,V.z),'dans une zone du niveau');
  const desk=w.filter(o=>o.kind==='post');assert.equal(desk.length,1);assert.equal(desk[0].x,V.x);assert.equal(desk[0].z,V.z);
  assert.ok(w.filter(o=>o!==desk[0]).every(o=>!inside(o,V.x,V.z+1.1,0,.3)),'le point d’appui est libre');
  for(const it of L.INTERACTIONS)if(it.id!=='noyau')assert.ok(Math.hypot(it.x-V.x,it.z-V.z)>1.2,`${it.id} assez loin`);
  const t=L.createTraversal();assert.ok(Number.isFinite(t.height(V.x,V.z+1.1)));
});

test('le poste n’est pas utilisable avant le cœur, ni tant que la SY-05 ou son escorte sont debout',()=>{
  const {g,m}=mission();m.start();
  Object.assign(g.player,{x:L.VEILLE_POST.x,z:L.VEILLE_POST.z+1.1,elevation:0,grounded:true});
  assert.notEqual(m.nearInteraction()?.id,'veille','pas encore');
  const t=toNoyau();
  assert.ok(['noyau','sortie'].includes(t.m.stageId),t.m.stageId);
  Object.assign(t.g.player,{x:L.VEILLE_POST.x,z:L.VEILLE_POST.z+1.1,elevation:0,grounded:true});
  t.g.enemies.length=0;t.m.update(1/30);
  const near=t.m.nearInteraction();assert.equal(near?.id,'veille');assert.equal(near.label,L.VEILLE_POST.label);
  const before=t.m.stageId;assert.equal(t.m.interact()?.id,'veille');assert.equal(t.m.stageId,before,'ouvrir le poste ne fait pas avancer la mission');
});

test('les documents lus transmettent leur identifiant à l’enquête (hook read)',()=>{
  const t=toNoyau();use(t.g,t.m,'noyau');assert.ok(t.log.read.includes('journal-n08'));
  const src=read('m06-mission.js');assert.match(src,/h\.read\(it\.log\)/);
});

test('le poste du chapitre 6 est câblé dans la page, avec manette et sans lumière dynamique',()=>{
  const n6=read('niveau6.js'),props=read('veille-props.js');
  assert.match(n6,/openVeille\(\{[^}]*pad:true/);assert.match(n6,/buildMaintenancePost/);assert.match(n6,/ENQ6/);
  assert.doesNotMatch(props,/PointLight|SpotLight|DirectionalLight|new T\.\w*Light/);
  assert.match(read('niveau6.html'),/niveau6\.js\?v=[^"']*veille-1/);
});

test('l’hologramme « La cible » se dessine sans erreur sur toute sa durée',()=>{
  const calls=[];const g=new Proxy({},{get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):typeof k==='string'?(...a)=>{calls.push(k);}:undefined,set:()=>true});
  for(const [t,glitch] of [[0,0],[3,0],[10,.2],[14.5,0],[20,.6],[40,0]])drawFoundry(g,320,180,t,glitch);
  assert.ok(calls.length>100,'le dessin trace quelque chose');
});

test('manette : le menu publie la croix directionnelle (poste du chapitre 2 et du chapitre 6)',()=>{
  const input=createM02bisPad();
  const p={index:0,id:'DualShock 4',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  const set=(i,v=true)=>{p.buttons[i]={pressed:v,value:Number(v)};};
  input.poll(p,{menu:true});
  set(12);let c=input.poll(p,{menu:true});assert.equal(c.up,true);assert.equal(c.down,false);
  c=input.poll(p,{menu:true});assert.equal(c.up,false,'front, pas maintenu');
  set(12,false);input.poll(p,{menu:true});set(15);c=input.poll(p,{menu:true});assert.equal(c.right,true);
  set(15,false);input.poll(p,{menu:true});set(14);c=input.poll(p,{menu:true});assert.equal(c.left,true);
  set(14,false);input.poll(p,{menu:true});set(13);c=input.poll(p,{menu:true});assert.equal(c.down,true);
  const idle=input.poll(null,{menu:true});assert.equal(idle.up,false);assert.equal(idle.left,false);
  const play=input.poll(p);assert.equal(play.up??false,false,'hors menu, la croix ne publie rien');
});
test('manette : la fenêtre du poste déplace le focus par direction et le retire à la fermeture',()=>{
  const ui=read('investigation-ui.js');
  assert.match(ui,/dialog\.padNav\s*=/);assert.match(ui,/delete dialog\.padNav/);
  assert.match(read('m02bis-play.js'),/openDialog\.padNav\(controls\)/);
});
