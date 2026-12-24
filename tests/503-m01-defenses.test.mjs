import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {canOccupy,OPENING,FIELD_SECTORS,m01SolidObstacles} from '../dist/m01bis-world.js';
import {findM01GuidePath,guidanceGoal} from '../dist/m01bis-guide.js';
import {fieldStages,fieldRoster} from '../dist/m01bis-field-data.js';
import {M01_DEFENSES,m01DefenseObstacles} from '../dist/m01-defense-layout.js';
import {createM01Defenses} from '../dist/m01-defenses.js';
import {createStationRange} from '../dist/m01bis-range.js';

const ouvert=Array(10).fill(true),libre=(x,z,r=.29)=>canOccupy(x,z,r,...ouvert);
// Trajets d'une zone, depuis son point d'entrée : vers l'objectif de l'étape, et vers les postes ennemis qu'il faut nettoyer.
function trajet(n,goal=guidanceGoal(n)){
 const [x,z]=FIELD_SECTORS[n].start,p=findM01GuidePath({x,z},goal,(a,b)=>libre(a,b)),out=[];assert.ok(p?.length,'étape '+n+' sans chemin');
 for(let a={x,z},i=0;i<p.length;a=p[i++]){const b=p[i],m=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.4));for(let t=0;t<=m;t++)out.push({x:a.x+(b.x-a.x)*t/m,z:a.z+(b.z-a.z)*t/m});}
 return out;
}
const partie=()=>{const g=new ArenaGame([...m01SolidObstacles(),...m01DefenseObstacles()],()=>.5);g.nextWave=Infinity;g.toSpawn=0;g.state='playing';return g;};

test('caméras et tourelles du chapitre 1 : une seule tourelle par réseau, posées à l’écart du passage et des objets',()=>{
 assert.deepEqual(M01_DEFENSES.map(n=>n.stage),[8,12,15,25]);const noms=M01_DEFENSES.flatMap(n=>n.units.map(u=>u.name));assert.equal(new Set(noms).size,noms.length);
 for(const n of M01_DEFENSES){
  assert.ok(fieldStages.includes(n.stage));assert.equal(n.units.filter(u=>u.id==='turret').length,1);assert.ok(n.units.some(u=>u.id!=='turret'));
  const route=trajet(n.stage),b=FIELD_SECTORS[n.stage].bounds;
  for(const u of n.units){
   assert.ok(u.x>b.minX&&u.x<b.maxX&&u.z>b.minZ&&u.z<b.maxZ,u.name+' hors de sa zone');
   assert.ok(Math.min(...route.map(p=>Math.hypot(p.x-u.x,p.z-u.z)))>1.2,u.name+' sur le passage');
   for(const s of OPENING)if(s.at)assert.ok(Math.hypot(s.at[0]-u.x,s.at[1]-u.z)>1.4,u.name+' gêne '+s.id);
   for(const e of fieldRoster(n.stage))assert.ok(Math.hypot(e.x-u.x,e.z-u.z)>1.2,u.name+' sur un poste ennemi');
   for(const p of [...m01SolidObstacles()])assert.ok(Math.abs(p.x-u.x)>p.hx+u.halfX*.75||Math.abs(p.z-u.z)>p.hz+u.halfZ*.74,u.name+' dans '+p.kind);
  }
 }
});

test('chaque réseau menace une partie du trajet et laisse un répit',()=>{
 const g=partie();
 for(const n of M01_DEFENSES){
  const t=n.units.find(u=>u.id==='turret'),cams=n.units.filter(u=>u!==t),route=[...trajet(n.stage),...fieldRoster(n.stage).flatMap(e=>trajet(n.stage,{x:e.x,z:e.z,r:1.5}))];
  const vu=route.filter(p=>cams.some(u=>Math.hypot(u.x-p.x,u.z-p.z)<8.6&&!g.blocked({x:u.x,y:1.15,z:u.z},{x:p.x,y:.95,z:p.z}))&&Math.hypot(t.x-p.x,t.z-p.z)<8.9&&!g.blocked({x:t.x,y:.86,z:t.z},{x:p.x,y:.95,z:p.z})).length;
  assert.ok(vu>=12,`${n.id} : ${vu} points menacés`);assert.ok(vu<route.length*.8,`${n.id} : aucun répit (${vu}/${route.length})`);
 }
});

test('la tourelle veille sans combat ni bouton, ne tire que si une caméra voit le joueur, et se tait une fois la zone sécurisée',()=>{
 const g=partie(),notes=[],rig=createM01Defenses(T,new T.Scene(),{notice:s=>notes.push(s)}),net=M01_DEFENSES.find(n=>n.id==='ilot'),t=net.units.find(u=>u.id==='turret'),c=net.units.find(u=>u.id==='camera');
 const avance=(o={})=>rig.update(g,{secured:()=>false,...o}),vie=()=>g.player.hp+(g.player.shield??0);
 Object.assign(g.player,{x:29.4,z:-81.6,elevation:0,hp:100});g.time=1;
 avance({secured:()=>true});g.time=4;avance({secured:()=>true});assert.equal(vie(),100+(g.player.shield??0));
 avance();assert.ok(rig.snapshot().ilot.network.charging);assert.equal(rig.snapshot().serre,null,'construit seulement à l’approche');
 g.time=5.2;avance();const apres=vie();assert.ok(g.drainEvents().some(e=>e.type==='turret-shot'));
 // Les balles d'un combat rencontrent les appareils, celles des ennemis les ignorent.
 rig.lier(g);rig.lier(g);const a={x:c.x-2,y:1,z:c.z},b={x:c.x+1,y:1,z:c.z};
 assert.equal(g.campaignPropTarget(a,b,1,{hostile:true}),null);
 for(let i=0;i<c.hp;i++){const cible=g.campaignPropTarget(a,b,1,{});assert.ok(cible?.net);g.onCampaignPropImpact(cible,{});}
 for(const u of net.units)if(u.id==='dome')for(let i=0;i<u.hp;i++)rig.impact(rig.findHit({x:u.x-2,y:1,z:u.z},{x:u.x+1,y:1,z:u.z}),g);
 g.time=12;avance();g.time=16;avance();assert.equal(vie(),apres);assert.equal(rig.snapshot().ilot.camera.active,false);assert.ok(rig.snapshot().ilot.turret.active);
 rig.reset(12);avance({secured:n=>n===12});assert.ok(rig.snapshot().ilot.network.locked);assert.ok(rig.findHit({x:t.x,y:.7,z:t.z+2},{x:t.x,y:.7,z:t.z-1}));rig.dispose();
});

test('hors combat aussi, une balle de marche détruit caméra et tourelle, et le réseau garde son horloge d’une partie à l’autre',()=>{
 const g=partie(),rig=createM01Defenses(T,new T.Scene(),{}),net=M01_DEFENSES.find(n=>n.id==='viaduc'),t=net.units.find(u=>u.id==='turret');
 Object.assign(g.player,{x:t.x,z:t.z+6,elevation:0,hp:100});g.time=300;rig.update(g,{secured:()=>false});
 const portee=createStationRange(T,()=>[],null,rig),tir=()=>{g.bullets.push({id:'t'+g.time,x:t.x,y:.8,z:t.z+6,vx:0,vy:0,vz:-60,life:2,weapon:'mosin',originX:t.x,originY:.8,originZ:t.z+6});const out=[];for(let i=0;i<20;i++){g.time+=.02;out.push(...portee.step(g,.02));}return out;};
 for(let i=0;i<t.hp;i++)assert.equal(tir().find(e=>e.type==='impact')?.surface,'metal');
 assert.equal(rig.snapshot().viaduc.turret.active,false);
 const combat=partie();Object.assign(combat.player,{x:t.x,z:t.z+6,elevation:0});combat.time=.1;rig.update(combat,{secured:()=>false});assert.equal(rig.snapshot().viaduc.turret.health,0);
 rig.dispose();
});
