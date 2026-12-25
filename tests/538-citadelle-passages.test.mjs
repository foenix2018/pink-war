import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FRANCHI,SANS_OBJET,limitesCitadelle,messageLimite} from '../dist/m19-passages.js';
import {createFrameBudget} from '../dist/render-budget.js';
import {LIFT_HIGH} from '../dist/m19bis-lift-plan.js';
import {COLLISIONS} from '../dist/m19bis-layout.js';
const js=readFileSync(new URL('../dist/niveau19.js',import.meta.url),'utf8');
const ordre=['cleared','railDone','forgeDone','basinDone','tunnelDone','ascentDone','cathedralDone','factoryDone','thresholdDone','hallDone'];
const etat=n=>Object.fromEntries(ordre.map((k,i)=>[k,i<n]));

test('chaque passage de la citadelle se franchit sur toute sa largeur, avant la limite de la salle',()=>{
 // [passage, étapes acquises, axe, positions en travers du passage]
 for(const [nom,n,axe,travers] of [['rail',1,'z',[8.5,12.4,16.5]],['forge',2,'z',[8.5,12.4,16.4]],['bassin',3,'z',[24,27.5,31]],
  ['ascension',5,'x',[-347,-344.7,-342.3]],['cathedrale',6,'x',[-362,-344.7,-327]],['usine',7,'x',[-348.5,-344.7,-341]],
  ['seuil',8,'x',[-349,-344.7,-340.5]],['hall',9,'x',[-348.5,-344.7,-341]]]){
  const l=limitesCitadelle(etat(n),{portailOuvert:true});
  for(const v of travers){
   const p=axe==='x'?{x:l.maxX,z:v,elevation:LIFT_HIGH}:{x:v,z:l.minZ,elevation:-3};
   assert.ok(FRANCHI[nom](p),nom+' : joueur arrêté dans le vide à '+JSON.stringify(p));
  }
 }
 const g=limitesCitadelle(etat(4));
 for(const x of [18,27.5,33,41])assert.ok(FRANCHI.galeries({x,z:g.minZ}));
});
test('l’étage bas ne valide pas l’ascension, et les seuils sans porte expliquent quoi faire',()=>{
 assert.equal(FRANCHI.ascension({x:63,z:-344.7,elevation:-3.1}),false);
 assert.match(messageLimite(etat(6),{x:135.2,z:-344}),/nœud de données/);
 assert.match(messageLimite(etat(2),{x:12,z:-245.4}),/Coulée/);
 assert.equal(messageLimite(etat(7),{x:135.2,z:-344}),'');
});
test('armes et HUD complets partout dans la citadelle, sans encadré sur la vue',()=>{
 assert.match(js,/function canFight\(\)\{return recon\|\|!exterieur;\}/);
 assert.match(js,/const engaged=canFight\(\)/);
 assert.match(readFileSync(new URL('../dist/niveau19.html',import.meta.url),'utf8'),/body>header\{display:none\}/);
});
test('téléphone : la netteté revient quand la baisse n’accélère rien, et reste réduite quand elle aide',()=>{
 const o={minScale:.6,slowFrame:20.5,fastFrame:17,stableWindows:5,utile:true},bride=createFrameBudget(o),lent=createFrameBudget(o);let net=0;
 for(let i=0;i<600;i++){if(bride.sample(33.3).scale===1)net++;const s=lent.snapshot().scale;lent.sample(5+30*s*s);}
 assert.ok(net>400,"image nette "+net+" fois sur 600");assert.ok(lent.snapshot().scale<.8);
});
test('les collisions sans objet visible sont retirées dans la citadelle',()=>{
 assert.deepEqual(COLLISIONS.filter(b=>SANS_OBJET.test(b.id||'')).map(b=>b.id).sort(),['rail-sortie','transfert-montant--1','transfert-montant-1']);
 assert.match(js,/exterieur\|\|!SANS_OBJET\.test/);
});
