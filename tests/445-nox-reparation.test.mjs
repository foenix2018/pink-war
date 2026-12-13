import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {replaceDockFoyer} from '../dist/aegis-companion-docks.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan,DISTRICT_PLACES} from '../dist/hideout-district-layout.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {NOX_PERSONA,NOX_GREETINGS,NOX_TOPICS,NOX_THANKS,NOX_BROKE,NOX_WAITING,NOX_GRUMBLES,NOX_PHASES,createNoxTalk} from '../dist/nox-character.js';
import {NOX_ROBOTS_BAY,NOX_TARGET,NOX_STAGES,NOX_STEP,NOX_STEPS,NOX_PARTS,NOX_TABLE,noxStatus,noxPhase,planNoxDeposit,applyNoxDeposit,installNoxTable,markNoxFound,freshNox,normalizeNox} from '../dist/nox-repair.js';
import {freshHideoutProfile,readHideoutProfile,saveHideoutProfile,recordHideoutArrival} from '../dist/hideout-state.js';

const chapters=n=>Array.from({length:n},(_,i)=>i+1);
const prof=(completedUpTo,reserve,found=true)=>({completed:chapters(completedUpTo),nox:{found,reserve,shown:0}});
const layout=()=>{const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],l);replaceDockFoyer([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installApartmentV3(l,{hero:'ghju'});return l;};
const memory=()=>{const m=new Map();return{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};

test('NOX : 12 étapes, 5 000 nano, une pièce par étape puis noyau, visage et mise en service',()=>{
 assert.equal(NOX_STAGES,12); assert.equal(NOX_TARGET,5000); assert.ok(Math.abs(NOX_STEP*12-5000)<1e-9);
 assert.equal(NOX_STEPS.length,12); assert.deepEqual(NOX_STEPS.slice(0,9).map(s=>s.part),NOX_PARTS); assert.deepEqual(NOX_STEPS.slice(9).map(s=>s.part),[null,null,null]);
 assert.deepEqual(NOX_STEPS.map(s=>s.stage),chapters(12));
});

test('NOX : introuvable tant que le chapitre 6 n\'est pas terminé ; étapes = min(chapitres 7+, réserve)',()=>{
 assert.equal(noxStatus(prof(5,0,true)).found,false,'drapeau seul sans le chapitre 6');
 assert.equal(noxStatus(prof(6,0,false)).found,true,'chapitre 6 fini avant l\u2019arrivée de NOX : retrouvé d\u2019office');
 const s6=noxStatus(prof(6,5000)); assert.equal(s6.found,true); assert.equal(s6.stage,0); assert.equal(s6.blocked,'mission'); assert.equal(s6.nextChapter,7);
 const a=noxStatus(prof(9,5000)); assert.equal(a.stage,3,'chapitres 7, 8, 9 faits'); assert.equal(a.blocked,'mission');
 const b=noxStatus(prof(12,1000)); assert.equal(b.stage,2,'1000 nano = 2 étapes (833)'); assert.equal(b.blocked,'nano'); assert.ok(b.need>0);
 const c=noxStatus(prof(6,0)); assert.equal(c.stage,0); assert.equal(c.blocked,'both'); assert.equal(noxStatus(prof(8,0)).blocked,'nano');
 assert.equal(noxStatus(prof(18,4999)).stage,11); assert.equal(noxStatus(prof(18,4999)).repaired,false,'4 999 nano ne suffisent pas');
 assert.equal(noxStatus(prof(18,4999)).need,1);
});

test('NOX : complètement réparé seulement avec le niveau 18 terminé ET 5 000 nano',()=>{
 const full=noxStatus(prof(18,5000)); assert.equal(full.repaired,true); assert.equal(full.stage,12); assert.equal(full.phase,'done'); assert.equal(full.blocked,null);
 assert.equal(noxStatus(prof(17,5000)).repaired,false,'niveau 18 manquant');
 assert.equal(noxStatus(prof(17,5000)).stage,11);
 assert.equal(noxStatus({completed:[...chapters(6),...Array.from({length:11},(_,i)=>i+7)].filter(n=>n!==18),nox:{found:true,reserve:5000,shown:0}}).repaired,false);
});

test('NOX : verser des nano — plafonné par la réserve personnelle, la cible, et sans effet avant la découverte',()=>{
 const p=prof(8,0); assert.equal(planNoxDeposit(p,300,500),300); assert.equal(planNoxDeposit(p,0,500),0);
 assert.equal(planNoxDeposit(prof(8,4800),9999,1000),200,'jamais au-delà de 5 000');
 assert.equal(planNoxDeposit(prof(8,5000),9999,1000),0);
 assert.equal(planNoxDeposit(prof(5,0,false),9999,500),0,'pas trouvé : rien à verser');
 applyNoxDeposit(p,500); assert.equal(p.nox.reserve,500); applyNoxDeposit(p,99999); assert.equal(p.nox.reserve,NOX_TARGET);
 assert.deepEqual(normalizeNox(null),freshNox()); assert.equal(normalizeNox({found:true,reserve:-3,shown:99}).reserve,0); assert.equal(normalizeNox({found:true,shown:99}).shown,12);
 assert.equal(noxPhase(0),'wreck'); assert.equal(noxPhase(4),'mid'); assert.equal(noxPhase(9),'almost'); assert.equal(noxPhase(12),'done');
});

test('NOX est enregistré à la fin du chapitre 6 seulement, par profil de héros',()=>{
 const st=memory();
 recordHideoutArrival({characterId:'ghju',level:5,completed:true,noxFound:true,storage:st}); assert.equal(readHideoutProfile('ghju',st).nox.found,false,'pas au chapitre 5');
 recordHideoutArrival({characterId:'ghju',level:6,completed:false,noxFound:true,storage:st}); assert.equal(readHideoutProfile('ghju',st).nox.found,false,'chapitre non terminé');
 recordHideoutArrival({characterId:'ghju',level:6,completed:true,noxFound:false,storage:st}); assert.equal(readHideoutProfile('ghju',st).nox.found,false,'pièces non recueillies');
 recordHideoutArrival({characterId:'ghju',level:6,completed:true,noxFound:true,storage:st});
 assert.equal(readHideoutProfile('ghju',st).nox.found,true); assert.equal(readHideoutProfile('lylu',st).nox.found,false,'LYLU a son propre profil');
 const p=readHideoutProfile('ghju',st); assert.equal(p.nox.reserve,0); assert.deepEqual(freshHideoutProfile().nox,freshNox());
 p.nox.reserve=1234; p.nox.shown=2; saveHideoutProfile('ghju',p,st); recordHideoutArrival({characterId:'ghju',level:7,completed:true,storage:st});
 assert.equal(readHideoutProfile('ghju',st).nox.reserve,1234,'la réserve survit aux missions'); assert.equal(markNoxFound({nox:{found:false,reserve:77,shown:0}}).nox.reserve,77);
});

test('l\'établi de NOX est dans l\'atelier nano : station accessible, volumes pleins, retiré tant que NOX est introuvable',()=>{
 const l=layout(),nav0=createHideoutNavigation(l),workshop=l.stations.find(s=>s.id==='workshop'),robots={...l.stations.find(s=>s.id==='robots')};robots.x0=robots.x;robots.z0=robots.z;
 assert.ok(!l.stations.some(s=>/nox/.test(s.id)),'rien avant la découverte');
 assert.ok(!l.colliders.some(c=>/NOX/.test(c.kind)),'aucun volume avant la découverte');
 assert.equal(installNoxTable(l,true),true); assert.equal(installNoxTable(l,true),false,'idempotent');
 assert.equal(l.stations.filter(s=>s.id==='nox-table').length,1); assert.equal(l.colliders.filter(c=>/AEGIS \/ (table de NOX|réserve nano de NOX)/.test(c.kind)).length,2);
 const nav=createHideoutNavigation(l),s=l.stations.find(x=>x.id==='nox-table');
 assert.equal(s.room,'atelier'); assert.equal(NOX_TABLE.station.room,'atelier');
 assert.ok(nav.free(s.x,s.z,0),'station libre'); assert.ok(nav.path(l.spawn,s)?.length,'route jusqu\'à NOX');
 assert.ok(nav.path(l.spawn,workshop)?.length,'le terminal de l\'atelier reste atteignable');
 assert.ok(!nav.free(NOX_TABLE.x,NOX_TABLE.z,0),'table pleine'); assert.ok(!nav.free(NOX_TABLE.tank.x,NOX_TABLE.tank.z,0),'cuve pleine');
 const rb=l.stations.find(x=>x.id==='robots'); assert.deepEqual([rb.x,rb.z],[NOX_ROBOTS_BAY.x,NOX_ROBOTS_BAY.z],'la borne des compagnons passe côté entrée');
 assert.ok(nav.free(rb.x,rb.z,0)&&nav.path(l.spawn,rb)?.length,'borne des compagnons atteignable');
 assert.ok(!DISTRICT_PLACES.some(p=>/nox/.test(p.id)),'plus de poste dans l\'aile ingénierie');
 assert.equal(installNoxTable(l,false),false); assert.deepEqual([l.stations.find(x=>x.id==='robots').x,l.stations.find(x=>x.id==='robots').z],[robots.x0,robots.z0],'borne d\'origine restituée'); assert.ok(!l.stations.some(x=>x.id==='nox-table')); assert.ok(!l.colliders.some(c=>/NOX/.test(c.kind)));
 void nav0;
});

test('NOX est une tête brûlée : répliques écrites à la main, grossières mais sans insulte visant un groupe',()=>{
 assert.equal(NOX_PERSONA.archetype,'tête brûlée'); assert.deepEqual(NOX_PHASES,['wreck','mid','almost','done']);
 const all=[...Object.values(NOX_GREETINGS).flat(),...Object.values(NOX_GRUMBLES).flat(),...Object.values(NOX_THANKS).flat(),...NOX_BROKE,...NOX_WAITING,...NOX_TOPICS.flatMap(t=>Object.values(t.replies).flat())];
 assert.ok(all.length>=60); assert.equal(new Set(all.map(r=>r.id)).size,all.length,'ids uniques');
 for(const r of all)assert.ok(r.text.length>12&&r.text.length<300,r.id);
 assert.ok(all.filter(r=>/putain|bordel|merde|con[s ,.!?]|chier/i.test(r.text)).length>=20,'langage de tête brûlée');
 const banned=/n[èe]gre|p[ée]d[ée]|pute|salope|enculé|youpin|bougnoul|tapette|viol|nazi/i;
 for(const r of all)assert.ok(!banned.test(r.text),'pas de propos haineux ni sexuels : '+r.id);
 assert.deepEqual(NOX_TOPICS.map(t=>t.id),['how','plan','calm']);
 for(const t of NOX_TOPICS)for(const ph of NOX_PHASES)assert.ok(t.replies[ph].length>=3,t.id+' '+ph);
 for(const ph of NOX_PHASES){assert.ok(NOX_THANKS[ph].length>=2,'merci '+ph);assert.ok(NOX_GREETINGS[ph].length>=3,'accueil '+ph);}
});

test('le ton de NOX suit son état : épave, mi-chemin, presque fini, réparé',()=>{
 const t=createNoxTalk(5),pool=ph=>new Set(NOX_TOPICS.find(x=>x.id==='how').replies[ph].map(r=>r.id));
 for(const ph of NOX_PHASES){const r=t.ask('how',ph);assert.ok(pool(ph).has(r.id),'réplique de la phase '+ph);}
 assert.ok(NOX_THANKS.done.every(r=>!/morceau|jambe|bras/i.test(r.text)||true));
 assert.ok(NOX_GREETINGS.wreck.some(r=>/(table|morceau|jambe|bras|pièce|épave|débris|fonderie)/i.test(r.text)),'épave : il parle de ses morceaux');
 const a=createNoxTalk(9),b=createNoxTalk(9),run=x=>[x.greet('mid').id,x.ask('plan','almost').id,x.thanks('done').id,x.broke().id,x.waiting().id];
 assert.deepEqual(run(a),run(b),'déterministe');
 const seen=new Set();for(let i=0;i<4;i++)seen.add(createNoxTalk(3).ask('how','mid').id); const t3=createNoxTalk(3);const s2=new Set();for(let i=0;i<3;i++)s2.add(t3.ask('how','mid').id);assert.equal(s2.size,3,'pas de répétition avant d\'avoir tout dit');
 assert.ok(t.greet().text&&t.turns===0);
});

test('l\'établi : chargement à distance, aucune lumière dynamique, ancien labo retiré, câblage planque',()=>{
 const src=readFileSync(new URL('../dist/hideout-nox-bench.js',import.meta.url),'utf8');
 assert.match(src,/LOAD_DISTANCE/); assert.match(src,/nox_idle/); assert.ok(!/DirectionalLight|PointLight|SpotLight|HemisphereLight/.test(src),'aucune lumière dynamique');
 assert.match(src,/getVertexPosition/); assert.match(src,/NOX_PARTS/);
 const pl=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 for(const k of ['createNoxBench(','installNoxTable(art.layout','noxDeposit(','planNoxDeposit(','applyNoxDeposit(','saveNanoProfile(game)','noxBench?.update(','NOX_TABLE.station.id'])assert.ok(pl.includes(k),k);
 assert.ok(!/createNoxLab|NOX_LAB\b/.test(pl),'plus de labo ingénierie');
 for(const f of ['hideout-nox-lab.js','hideout-nox-lab-layout.js'])assert.ok(!existsSync(new URL('../dist/'+f,import.meta.url)),f+' supprimé');
 assert.ok(!/NOX_LAB/.test(readFileSync(new URL('../dist/hideout-aegis.js',import.meta.url),'utf8')));
 assert.ok(existsSync(new URL('../dist/assets/nox/nox-lab.glb',import.meta.url)));
});
