// Creuset des Cendres (fin du niveau 1) : décor Blender, parcours, collisions visibles, surveillance et gardien.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import * as P from '../dist/m01-creuset-plan.js';
import {CREUSET_SOLIDES,CREUSET_MOBILES} from '../dist/m01-creuset-solides.js';
import {creusetCollisions,creusetPortes} from '../dist/m01-creuset-monde.js';
import {CREUSET_DEFENSES,creusetDefenseObstacles} from '../dist/m01-creuset-defenses.js';
import {ArenaGame,traceEnemyHit} from '../dist/game-logic.js';
import {creusetCerbereArena,eclairerCerbere,spawnCreusetCerbere,CREUSET_CERBERE_SCALE_FACTOR} from '../dist/m01-creuset-cerbere.js';
import {creusetEcranTon} from '../dist/m01-creuset-ecrans.js';
import {CREUSET_STAGES,createCreusetSequence} from '../dist/m01-creuset-state.js';
import {bodyOverlapsHeight,footprintContains,shotIntersection} from '../dist/world-collision.js';

const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const solides=[...creusetCollisions(),...creusetDefenseObstacles()],portes=creusetPortes();
const libre=(x,z,r,liste=solides)=>{
 if(!P.creusetCanWalk(x,z,r)||P.creusetHazardAt(x,z))return false;
 const p={x,z,elevation:P.creusetHeight(x,z)};
 return !liste.some(b=>bodyOverlapsHeight(p,b)&&footprintContains(b,x,z,r));
};
// Remplissage à 0,4 m : tout ce qu'un corps de 0,42 m atteint depuis la cage, portes ouvertes.
const PAS=.4,cle=(i,j)=>i*4096+j,atteint=(()=>{
 const vu=new Set(),pile=[[Math.round(P.CREUSET_START.x/PAS),Math.round(P.CREUSET_START.z/PAS)]];vu.add(cle(...pile[0]));
 while(pile.length){
  const [i,j]=pile.pop();
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const k=cle(i+a,j+b),x=(i+a)*PAS,z=(j+b)*PAS;
   if(vu.has(k)||!libre(x,z,.42)||Math.abs(P.creusetHeight(x,z)-P.creusetHeight(i*PAS,j*PAS))>.62)continue;
   vu.add(k);pile.push([i+a,j+b]);
  }
 }
 return (x,z,r)=>{const n=Math.ceil(r/PAS);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const i=Math.round(x/PAS)+a,j=Math.round(z/PAS)+b;if(vu.has(cle(i,j))&&Math.hypot(i*PAS-x,j*PAS-z)<=r)return true;}return false;};
})();

test('les huit salles sont livrées avec leur géométrie, leurs deux lumières et leur reflet',()=>{
 for(const id of P.CREUSET_ZONE_IDS){
  for(const f of ['.bin.gz','-lm.webp','-lm-m.webp','-env.webp'])assert.ok(existsSync(new URL('../dist/assets/creuset/'+id+f,import.meta.url)),id+f);
  assert.ok(CREUSET_SOLIDES[id].length>=20,id+' : collisions');
 }
});
test('chaque poste, réserve, arrivée et passage est atteignable à pied',()=>{
 P.CREUSET_STATIONS.forEach((s,i)=>{
  for(const c of [...s.controls,s.alternate,s.supply].filter(Boolean))assert.ok(atteint(c.x,c.z,1.2),`${P.CREUSET_ZONE_NAMES[i]} : poste ${c.id??'réserve'}`);
  for(const a of s.spawns){assert.ok(libre(a.x,a.z,.55),`${P.CREUSET_ZONE_NAMES[i]} : arrivée ${a.x},${a.z}`);assert.ok(atteint(a.x,a.z,.6),`${P.CREUSET_ZONE_NAMES[i]} : arrivée isolée ${a.x},${a.z}`);}
  assert.equal(s.controls.length,CREUSET_STAGES[i].commands.length,'un pupitre par commande');
 });
 for(const p of [P.CREUSET_CHECKPOINT,P.CREUSET_EXIT])assert.ok(atteint(p.x,p.z,.6));
});
test('une porte fermée bloque, une porte ouverte ne laisse aucune barrière invisible',()=>{
 for(const b of portes){
  const [dx,dz]=b.hx>b.hz?[0,1.6]:[1.6,0],y=b.y+1.3,a={x:b.x-dx,y,z:b.z-dz},c={x:b.x+dx,y,z:b.z+dz};
  assert.notEqual(shotIntersection(a,c,b),null);
  assert.ok(!solides.some(s=>shotIntersection(a,c,s)!==null),'tir libre dans l’axe de la porte '+b.porte);
  assert.ok(libre(b.x,b.z,.42),'passage libre '+b.porte);
 }
});
test('garde-corps : la balle passe entre les barres et touche les lisses',()=>{
 const g=solides.filter(b=>b.kind==='garde-corps');assert.ok(g.length>20);
 for(const b of g)for(const s of b.shotParts){assert.ok(s.r<.09,'barre fine');assert.ok([...s.a,...s.b,s.r].every(Number.isFinite));}
});
test('la surveillance se tient sur un sol libre et laisse le passage',()=>{
 const murs=creusetCollisions();
 for(const n of CREUSET_DEFENSES){
  assert.equal(n.units.filter(u=>u.id==='turret').length,1);assert.ok(n.units.some(u=>u.id!=='turret'),'une caméra voit pour la tourelle');
  for(const u of n.units){
   assert.ok(libre(u.x,u.z,.62,murs),u.name);assert.equal(u.y,P.creusetHeight(u.x,u.z));
   assert.equal(P.creusetStageAt(u.x,u.z),n.stage,u.name);
   assert.ok(!P.CREUSET_STATIONS.some(s=>[...s.controls,...s.spawns].some(q=>Math.hypot(q.x-u.x,q.z-u.z)<1.5)),u.name+' gêne un poste');
  }
 }
});
const arene={gateBoxes:portes,bounds:P.CREUSET_BOUNDS,bossSpawn:P.CREUSET_BOSS_SPAWN,arena:P.CREUSET_ARENE,stageContains:P.creusetStageContains,canWalk:P.creusetCanWalk,height:P.creusetHeight,solids:creusetCollisions(),stations:P.CREUSET_STATIONS,bossLanes:P.CREUSET_BOSS_LANES};
test('CERBÈRE garde l’arène : il y tient, s’y déplace et y pivote',()=>{
 const a=creusetCerbereArena(arene);let n=0;
 assert.ok(a.inside(a.spawn.x,a.spawn.z));
 for(let x=-10;x<=10;x+=2)for(let z=-10;z<=10;z+=2)if(Math.hypot(x,z)<=10)for(let k=0;k<8;k++)n+=a.inside(x,306+z,k*Math.PI/4)?1:0;
 assert.ok(n>430,'positions utilisables au centre : '+n);
 const jeu=lire('m01bis-play.js');
 assert.match(jeu,/const greenhouseBossEnabled=false;/,'aucun boss dans la serre du niveau 1');
 assert.match(jeu,/Entrer dans le Creuset des Cendres/);
});
test('CERBÈRE attaque, garde ses zones d’impact et ne sort jamais de l’arène',()=>{
 const zone=creusetCerbereArena(arene),game=new ArenaGame([],()=>.4,{bounds:arene.bounds,routes:[],lifts:[],height:arene.height,canWalk:arene.canWalk});
 Object.assign(game.player,{x:0,z:268,elevation:0});
 const b=spawnCreusetCerbere(game,arene),e=b.cerbereScale;assert.equal(e,CREUSET_CERBERE_SCALE_FACTOR);assert.equal(b.hp,2000);assert.equal(b.bossRewardId,'cerbere-creuset');
 const fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw);
 assert.equal(traceEnemyHit({x:b.x+fx*7*e,y:1.31*e,z:b.z+fz*7*e},{x:b.x,y:1.31*e,z:b.z},b)?.zone,'optique');
 game.replaceObstacles(arene.solids);
 const vus=new Set();let parcouru=0;
 // Le joueur tourne autour du gardien, au large des abris.
 for(let f=0;f<60*40;f++){
  const t=f/60*.10;Object.assign(game.player,{x:Math.sin(t+Math.PI)*31,z:306+Math.cos(t+Math.PI)*31,elevation:0,hp:100});
  const [x,z]=[b.x,b.z];game.time+=1/60;b.stepCustom(game,1/60);parcouru+=Math.hypot(b.x-x,b.z-z);vus.add(b.bossMotion);
  assert.ok(zone.inside(b.x,b.z,b.yaw),'hors de l’arène à '+f);
 }
 assert.ok(vus.has('rush')||vus.has('leap'),[...vus].join());assert.ok(parcouru>25,'déplacement '+parcouru.toFixed(1));
});
test('les afficheurs suivent les commandes réelles',()=>{
 const seq=createCreusetSequence({checkpoint:false}),p=id=>P.CREUSET_PUPITRES.find(q=>q.id===id);
 assert.equal(creusetEcranTon(p('secours'),{...seq.snapshot(),readyCommand:false}),0);seq.tick(.1,{inside:true});
 assert.equal(creusetEcranTon(p('secours'),seq.snapshot()),1);assert.equal(creusetEcranTon(p('reacteur'),seq.snapshot()),0);
 seq.command('bridge');assert.equal(creusetEcranTon(p('secours'),seq.snapshot()),2);
 assert.equal(creusetEcranTon(p('derivation'),{stage:1,commands:1,route:'bridge'}),0);
 assert.equal(creusetEcranTon(p('derivation'),{stage:1,commands:1,route:'stealth'}),2);
 assert.equal(creusetEcranTon(p('palier-median'),{stage:5,commands:1,readyCommand:true}),1);
});
test('le métal en fusion ne brûle que là où il se voit, et les tabliers le franchissent',()=>{
 assert.ok(P.creusetHazardAt(-13.5,195));assert.ok(!P.creusetHazardAt(0,177),'tablier central');
 for(const [x0,x1,z0,z1] of P.CREUSET_TABLIERS)assert.ok(!P.creusetHazardAt((x0+x1)/2,(z0+z1)/2));
 assert.ok(CREUSET_MOBILES.assemblage.some(m=>m.n==='pont')&&CREUSET_MOBILES.assemblage.filter(m=>/^bras/.test(m.n)).length===6);
});
test('les unités poursuivent le joueur hors de leur salle et le niveau reste dans le ton',()=>{
 const s=lire('m01-creuset-play.js');
 assert.match(s,/e\.worldCanWalk=world\.canWalk/);assert.doesNotMatch(s,/worldCanWalk=\(x,z,r,elevation\)=>\(world\.stageContains/);
 assert.doesNotMatch(s+lire('m01-creuset-dialogue.js'),/Carla|CARLA/,'le nom n’est révélé qu’au chapitre 15');
 assert.match(s,/createM01Defenses/);assert.match(s,/createWorldShadows/);
});
test('CERBÈRE reste lisible à contre-jour de la lave, sans lampe ajoutée',()=>{
 const m={isMeshStandardMaterial:true},sh={uniforms:{},fragmentShader:'#include <common>\nvoid main(){\n#include <emissivemap_fragment>\n}'};
 let part=0;const suivre=eclairerCerbere({traverse:f=>{f({isMesh:true,material:m});f({isMesh:true,material:[m]});f({isMesh:false});}},()=>part);
 m.onBeforeCompile(sh);assert.equal(sh.fragmentShader.split('uniform float uArene').length,2,'une seule injection');assert.match(sh.fragmentShader,/totalEmissiveRadiance\+=uArene/);
 suivre();const nuit=sh.uniforms.uArene.value;part=1;suivre();assert.ok(nuit<.25&&sh.uniforms.uArene.value===1,'suit la lave et le réacteur');
 assert.match(lire('m01-creuset-play.js'),/bossGlow=eclairerCerbere/);
});
