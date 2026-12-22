import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m18bis-campaign-layout.js';
import * as G from '../dist/m18bis-layout.js';
import {M18_DEFENSES} from '../dist/m18-defense-layout.js';
import {createM18Defenses} from '../dist/m18-defenses.js';
import {createM18Mission} from '../dist/m18-mission.js';

const partie=()=>{const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());g.nextWave=Infinity;g.toSpawn=0;g.state='playing';return g;};
const parcours=stages=>stages.flatMap(id=>{const i=L.STAGES.findIndex(s=>s.id===id),r=L.findCampaignRoute(L.STAGES[i].checkpoint,L.INTERACTIONS[i].face),out=[];
 for(let k=1;k<r.length;k++){const a=r[k-1],b=r[k],m=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.5));for(let t=0;t<=m;t++)out.push({x:a.x+(b.x-a.x)*t/m,z:a.z+(b.z-a.z)*t/m});}return out;});

test('caméras et tourelles du chapitre 18 : posées au sol, hors du passage, une seule tourelle par réseau',()=>{
 const tout=parcours(L.INTERACTIONS.map(i=>i.id));assert.equal(M18_DEFENSES.length,6);const noms=M18_DEFENSES.flatMap(n=>n.units.map(u=>u.name));assert.equal(new Set(noms).size,noms.length);
 for(const n of M18_DEFENSES){
  assert.equal(n.units.filter(u=>u.id==='turret').length,1);assert.ok(n.units.some(u=>u.id!=='turret'));
  assert.equal(new Set(n.units.map(u=>u.id)).size,n.units.length,'un modèle par type et par réseau');
  const route=parcours(n.stages);
  for(const u of n.units){
   assert.ok(Math.min(...tout.map(p=>Math.hypot(p.x-u.x,p.z-u.z)))>1.4,u.name+' sur un trajet du chapitre');
   assert.ok(G.canOccupy(u.x,u.z,.5),u.name+' dans un mur');assert.equal(L.groundSample(u.x,u.z),u.y);assert.equal(L.areaAt(u.x,u.z),n.area,u.name);
   assert.ok(Math.min(...route.map(p=>Math.hypot(p.x-u.x,p.z-u.z)))>2,u.name+' sur le passage');
   for(const s of [...L.SUPPLIES,...L.EXPLORATION_LOGS,...L.INTERACTIONS.map(i=>i.face)])assert.ok(Math.hypot(s.x-u.x,s.z-u.z)>1.1,u.name+' gêne un objet');
  }
 }
 assert.ok(!M18_DEFENSES.some(n=>n.area==='chercheur'),'la chambre de Kessler reste calme');
});

test('chaque réseau couvre une partie du parcours sans jamais le couvrir entièrement',()=>{
 const g=partie();
 for(const n of M18_DEFENSES){
  const t=n.units.find(u=>u.id==='turret'),cams=n.units.filter(u=>u!==t),route=parcours(n.stages);
  const tir=route.filter(p=>cams.some(u=>Math.hypot(u.x-p.x,u.z-p.z)<8.6&&!g.blocked({x:u.x,y:1.15,z:u.z},{x:p.x,y:.95,z:p.z}))&&Math.hypot(t.x-p.x,t.z-p.z)<8.9&&!g.blocked({x:t.x,y:.86,z:t.z},{x:p.x,y:.95,z:p.z})).length;
  assert.ok(tir>=8,`${n.id} : ${tir} points menacés`);assert.ok(tir<route.length*.75,`${n.id} : aucun répit`);
 }
});

test('la tourelle annonce son tir, blesse, se tait sans caméra et s’éteint avec l’objectif',()=>{
 const g=partie(),notes=[],rig=createM18Defenses(T,new T.Scene(),{notice:s=>notes.push(s)}),net=M18_DEFENSES.find(n=>n.id==='archives'),t=net.units.find(u=>u.id==='turret'),c=net.units.find(u=>u.id==='camera');
 const mission={stageId:'s2-0',done:[]};Object.assign(g.player,{x:13.4,z:-58.4,elevation:0,hp:100});g.time=1;
 rig.update(g,mission);assert.ok(rig.snapshot().archives.network.charging);assert.equal(g.player.hp,100);assert.equal(rig.snapshot().puits,null,'construit seulement à l’approche');
 g.time=2.2;rig.update(g,mission);const apres=g.player.hp+(g.player.shield??0);assert.ok(g.drainEvents().some(e=>e.type==='turret-shot'));
 for(let i=0;i<c.hp;i++)assert.ok(rig.impact(rig.findHit({x:c.x-2,y:1,z:c.z},{x:c.x+1,y:1,z:c.z}),g));
 g.time=9;rig.update(g,mission);g.time=12;rig.update(g,mission);assert.equal(g.player.hp+(g.player.shield??0),apres);assert.equal(rig.snapshot().archives.camera.active,false);assert.ok(rig.snapshot().archives.turret.active);
 rig.reset();rig.update(g,{stageId:'s3-0',done:['s2-0','s2-1']});assert.ok(rig.snapshot().archives.network.locked);assert.equal(rig.snapshot().archives.network.detected,false);
 assert.ok(rig.findHit({x:t.x,y:.7,z:t.z+2},{x:t.x,y:.7,z:t.z-1}));rig.dispose();
});

test('les rondes occupent le campus, les archives et la cour finale sans bloquer l’objectif',()=>{
 const g=partie();
 for(const r of L.ROUNDS)for(const u of r.units){
  const p=u.patrolRoute.points;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];for(let k=0;k<=12;k++){const x=a[0]+(b[0]-a[0])*k/12,z=a[1]+(b[1]-a[1])*k/12;assert.ok(G.canOccupy(x,z,.45),`${r.id} ${u.form} ${x.toFixed(1)},${z.toFixed(1)}`);assert.ok(!g.obstacles.some(o=>o.kind==='ordre-defense-base'&&Math.abs(o.x-x)<o.hx+.45&&Math.abs(o.z-z)<o.hz+.45),u.form+' contre un appareil');}}
 }
 const groups=new Map(),jeu={enemies:[]};let n=0;const deploy=(id,units)=>{const ids=units.map(()=>++n);groups.set(id,ids);jeu.enemies.push(...ids.map(id=>({id})));};
 const compte=s=>{L.syncRound(18,s,jeu,groups,deploy);return jeu.enemies.length;};
 assert.deepEqual(['s0-0','s0-1','s1-0','s1-1','s2-0','s2-1','s3-0','s7-2','s8-0','extract','fin'].map(compte),[2,2,2,0,2,2,0,0,3,3,0]);
 for(const r of L.ROUNDS)for(const s of r.stages)assert.ok(L.STAGES.some(q=>q.id===s));
});

test('la mission démarre avec la ronde du campus et garde le premier objectif atteignable',()=>{
 const g=partie(),m=createM18Mission({game:g,layout:L,syncRound:L.syncRound,storage:null});m.start({resume:false});
 assert.equal(m.stageId,'s0-0');assert.ok(g.enemies.length>=2);const f=L.INTERACTIONS[0].face;Object.assign(g.player,{x:f.x,z:f.z,elevation:0});
 for(let i=0;i<30&&m.stageId==='s0-0';i++){g.time+=.1;m.interact();m.update();}
 assert.notEqual(m.stageId,'s0-0');
});

test('les renforts arrivent au puits, aux ancrages et au laboratoire sans erreur (plantage corrigé le 22 décembre)',()=>{
 for(const id of ['s5-0','arena','s6-2','s7-0','truth','s7-2']){
  const g=partie();g.mode='campaign';g.campaignArrivalPolicy=true;
  const i=L.STAGES.findIndex(s=>s.id===id),m=createM18Mission({game:g,layout:L,syncRound:L.syncRound,campaign:true,storage:{getItem:()=>JSON.stringify({version:1,stage:i,done:L.STAGES.slice(0,i).map(s=>s.id),reads:[]}),setItem(){},removeItem(){}}});
  m.start({resume:true});g.mode='campaign';g.campaignArrivalPolicy=true;assert.equal(m.stageId,id);
  const f=L.INTERACTIONS[i].face;Object.assign(g.player,{x:f.x,z:f.z,elevation:L.groundSample(f.x,f.z),hp:1e6});
  let vus=0;for(let k=0;k<240;k++){g.step(1/30,{});m.update();g.player.hp=1e6;vus=Math.max(vus,g.enemies.length);}
  assert.ok(vus>=L.ENCOUNTERS[id].length,`${id} : ${vus} ennemis`);
 }
});
