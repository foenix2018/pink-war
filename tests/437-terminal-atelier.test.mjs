import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {WEAPONS} from '../dist/game-logic.js';
import {TERMINAL_FAMILIES,MAX_MARK,UPGRADE_MIN_CONDITION,terminalItems,terminalItem,isLocked,wearEfficiency,wearState,
 createTerminalProfile,partState,repairCost,upgradeCost,variantCost,partReading,itemSummary,repairPart,repairItem,upgradePart,
 installVariant,simulateMission} from '../dist/workshop-terminal-catalog.js';

const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const part=(item,id)=>item.parts.find(p=>p.id===id);
const seeded=(seed=7)=>()=>((seed=Math.imul(seed,1103515245)+12345>>>0)%100000)/100000;

test('terminal : quatre familles sur la ligne du haut, chaque objet du jeu en dessous', ()=>{
 assert.deepEqual(TERMINAL_FAMILIES.map(f=>f.id),['weapons','suits','helmets','gear']);
 assert.equal(terminalItems('weapons').length,WEAPONS.length);
 assert.equal(terminalItems('suits').length,6);
 assert.equal(terminalItems('helmets').length,6);
 assert.deepEqual(terminalItems('gear').map(i=>i.id),['bras','gants','jetpack']);
 const ids=TERMINAL_FAMILIES.flatMap(f=>terminalItems(f.id).map(i=>i.id));
 assert.equal(new Set(ids).size,ids.length);
 for(const f of TERMINAL_FAMILIES)for(const item of terminalItems(f.id)){
  assert.ok(item.parts.length>=3,item.id);
  assert.equal(new Set(item.parts.map(p=>p.id)).size,item.parts.length,item.id);
  for(const p of item.parts){assert.ok(p.anchor&&p.label&&p.stat?.label,item.id+':'+p.id);assert.equal(typeof p.stat.apply(0,1),'string');}
 }
});

test('terminal : les pièces demandées existent (armes, bras, gants)', ()=>{
 const rifle=terminalItem('arme-bloom');
 for(const id of ['canon','chargeur','visee','grossissement','crosse','assistance'])assert.ok(part(rifle,id),id);
 assert.equal(part(rifle,'visee').label,'Type de visée');
 assert.equal(part(rifle,'grossissement').label,'Puissance du viseur');
 assert.equal(part(rifle,'assistance').label,'Assistance de tir');
 assert.deepEqual(terminalItem('bras').parts.map(p=>p.id),['bouclier','grappin','canon','batterie']);
 assert.ok(part(terminalItem('bras'),'canon').variants.some(v=>/laser/i.test(v.label)),'canon impulsion laser');
 assert.ok(part(terminalItem('arme-groza40'),'lance-grenades'));
 // Le sabre n’a ni canon ni chargeur.
 assert.deepEqual(terminalItem('arme-aurora').parts.map(p=>p.id),['lame','cellule','garde','poignee']);
});

test('terminal : usure — pleine efficacité jusqu’à 70 %, hors service à 0', ()=>{
 assert.equal(wearEfficiency(100),1);assert.equal(wearEfficiency(70),1);
 assert.ok(Math.abs(wearEfficiency(35)-.85)<1e-9);assert.equal(wearEfficiency(0),0);
 assert.deepEqual([100,85,84,60,59,30,29,1,0].map(c=>wearState(c).label),
  ['NOMINAL','NOMINAL','USÉ','USÉ','ENDOMMAGÉ','ENDOMMAGÉ','CRITIQUE','CRITIQUE','HORS SERVICE']);
 const item=terminalItem('arme-lance'),p=part(item,'canon'),profile=createTerminalProfile();
 const s=partState(profile,item,p);s.condition=0;
 assert.equal(partReading(item,p,s).now,'—');
 assert.equal(itemSummary(profile,item).alert,true);
});

test('terminal : réparation aux nanoparticules', ()=>{
 const profile=createTerminalProfile({balance:5000}),item=terminalItem('arme-thorn'),p=part(item,'canon'),s=partState(profile,item,p);
 s.condition=40;s.mark=1;
 const cost=repairCost(item,p,s);assert.ok(cost>0);
 const r=repairPart(profile,item,p);
 assert.equal(r.ok,true);assert.equal(r.cost,cost);assert.equal(profile.balance,5000-cost);assert.equal(s.condition,100);
 assert.equal(repairPart(profile,item,p).ok,false,'déjà à 100 %');
 // Réserve insuffisante : rien n’est débité ni réparé.
 const poor=createTerminalProfile({balance:3}),ps=partState(poor,item,p);ps.condition=10;
 assert.equal(repairPart(poor,item,p).ok,false);assert.equal(poor.balance,3);assert.equal(ps.condition,10);
 // Tout réparer = somme des pièces.
 const all=createTerminalProfile({balance:99999}),tenue=terminalItem('tenue-4');
 const expected=tenue.parts.reduce((sum,q)=>sum+repairCost(tenue,q,partState(all,tenue,q)),0);
 const res=repairItem(all,tenue);
 if(expected>0){assert.equal(res.cost,expected);assert.ok(tenue.parts.every(q=>partState(all,tenue,q).condition===100));}
});

test('terminal : amélioration MK I → MK V, après réparation', ()=>{
 const profile=createTerminalProfile({balance:99999}),item=terminalItem('casque-6'),p=part(item,'vision'),s=partState(profile,item,p);
 s.condition=UPGRADE_MIN_CONDITION-1;s.mark=0;
 assert.equal(upgradePart(profile,item,p).ok,false,'trop usée');
 s.condition=UPGRADE_MIN_CONDITION;
 const before=partReading(item,p,s);
 const r=upgradePart(profile,item,p);assert.equal(r.ok,true);assert.equal(s.mark,1);
 assert.equal(partReading(item,p,s).now,before.next);
 let last=r.cost;
 while(s.mark<MAX_MARK){const c=upgradeCost(item,p,s);assert.ok(c>last,'chaque cran coûte plus');last=c;assert.equal(upgradePart(profile,item,p).ok,true);}
 assert.equal(upgradeCost(item,p,s),null);assert.equal(upgradePart(profile,item,p).ok,false);
});

test('terminal : variantes fabriquées une fois, réinstallées gratuitement', ()=>{
 const profile=createTerminalProfile({balance:5000}),item=terminalItem('arme-bloom'),p=part(item,'crosse'),s=partState(profile,item,p);
 const v=p.variants.find(x=>x.cost>0);
 assert.equal(variantCost(p,s,v.id),v.cost);
 assert.equal(installVariant(profile,item,p,v.id).ok,true);assert.equal(profile.balance,5000-v.cost);assert.equal(s.variant,v.id);
 assert.equal(installVariant(profile,item,p,'standard').ok,true);
 const b=profile.balance;assert.equal(variantCost(p,s,v.id),0);
 assert.equal(installVariant(profile,item,p,v.id).ok,true);assert.equal(profile.balance,b);
 assert.equal(installVariant(profile,item,p,'inconnue').ok,false);
});

test('terminal : verrous de tenue (objet et pièce)', ()=>{
 const profile=createTerminalProfile({balance:99999,suitStage:1});
 for(const id of ['bras','jetpack','tenue-2','casque-6'])assert.equal(isLocked(terminalItem(id).requires,profile),true,id);
 assert.equal(isLocked(terminalItem('gants').requires,profile),false);
 const jet=terminalItem('jetpack'),tank=part(jet,'reservoir');partState(profile,jet,tank).condition=10;
 assert.equal(repairPart(profile,jet,tank).ok,false);assert.equal(repairItem(profile,jet).ok,false);assert.equal(upgradePart(profile,jet,tank).ok,false);
 assert.equal(profile.balance,99999);
 // Tenue 3 : bras débloqué, grappin (tenue 4) encore verrouillé.
 profile.suitStage=3;
 const arm=terminalItem('bras'),grapple=part(arm,'grappin');partState(profile,arm,grapple).condition=20;
 assert.equal(repairPart(profile,arm,grapple).ok,false);
 const shield=part(arm,'bouclier');partState(profile,arm,shield).condition=20;
 assert.equal(repairPart(profile,arm,shield).ok,true);
});

test('terminal : une mission use l’équipement emporté et rapporte des nanoparticules', ()=>{
 const profile=createTerminalProfile({balance:100,suitStage:2}),random=seeded(11);
 const r=simulateMission(profile,random,{weapons:['arme-bloom','arme-r9']});
 assert.equal(r.ok,true);assert.ok(profile.balance>=280&&profile.balance<=440,String(profile.balance));
 assert.deepEqual([...r.worn].sort(),['arme-bloom','arme-r9','bras','casque-2','gants','tenue-2']);
 const keys=Object.keys(profile.parts);
 assert.ok(keys.every(k=>!k.startsWith('jetpack:')&&!k.startsWith('arme-thorn:')),'rien d’autre n’est touché');
 assert.ok(!keys.includes('bras:grappin'),'pièce verrouillée épargnée');
});

test('terminal : chaque point de pièce est placé par la vue', ()=>{
 const view=read('workshop-terminal-view.js'),hero=read('workshop-terminal-hero-live.js');
 for(const f of TERMINAL_FAMILIES)for(const item of terminalItems(f.id))for(const p of item.parts){
  const known=item.model.kind==='weapon'?new RegExp('\\b'+p.anchor+':').test(view):hero.includes(`case'${p.anchor}'`);
  assert.ok(known,item.id+':'+p.id+' → '+p.anchor);
 }
});

test('terminal : deux tons stricts, bleu et noir', ()=>{
 const css=read('workshop-terminal.css'),colors=[];
 for(const m of css.matchAll(/#([0-9a-f]{6})\b/gi))colors.push([0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)));
 for(const m of css.matchAll(/rgba?\((\d+),(\d+),(\d+)/g))colors.push([+m[1],+m[2],+m[3]]);
 assert.ok(colors.length>10);
 for(const [r,g,b] of colors){
  const max=Math.max(r,g,b),min=Math.min(r,g,b);if(max<30)continue;// noirs
  const h=(max===b?4+(r-g)/(max-min):max===g?2+(b-r)/(max-min):(g-b)/(max-min))*60;
  assert.ok(h>=185&&h<=215&&b===max,`couleur hors bi-ton : ${r},${g},${b}`);
 }
});

test('terminal : remplace l’écran de l’atelier de la planque, aperçu autonome conservé', ()=>{
 const page=read('apercu-terminal-atelier.html');
 assert.match(page,/<meta name="robots" content="noindex">/);
 assert.match(page,/apercu-terminal-atelier\.js/);
 const planque=read('planque.js'),html=read('planque.html');
 assert.match(html,/workshop-terminal\.css/);
 const branch=planque.slice(planque.indexOf('function mountRefugeWorkshop('),planque.indexOf('function openStation('));
 const entry=planque.slice(planque.indexOf("}else if(id==='workshop'){"),planque.indexOf("}else if(action==='archive'){"));
 assert.match(entry,/mountRefugeWorkshop\(content,workshopFocus\)/);
 assert.match(branch,/createWorkshopTerminal\(/);
 assert.match(branch,/createGameTerminalProfile\(game,characterId\)/);
 assert.match(branch,/createBakedHero\(/,'silhouettes capturées, aucune héroïne animée en plus');
 assert.doesNotMatch(branch,/loadTerminalHero|installPinkWarsSoldier|createNanoWorkshopPanel/);
 assert.match(branch,/id:'forge'[\s\S]+createNanoForgePanel/,'la forge reste accessible (onglet 05)');
 assert.doesNotMatch(planque,/loadTerminalHero|workshop-terminal-hero-live/);
 assert.doesNotMatch(read('workshop-terminal-models.js'),/hero-arm-module|installPinkWarsSoldier/);
 // Plus de rendu de la planque derrière le terminal plein écran.
 assert.match(planque,/if\(!workshopTerminal\|\|vr\?\.active\)await renderRefuge\(\)/);
 for(const f of readdirSync(new URL('../dist/',import.meta.url)).filter(f=>f.endsWith('.html')&&!/^(planque|apercu-terminal-atelier)\.html$/.test(f)))
  assert.ok(!/workshop-terminal|apercu-terminal-atelier/.test(read(f)),f);
});
