// Terminal de maintenance intégré à la planque : sauvegarde des pièces, effets réels, usure de mission,
// annulation sur échec d’écriture, pièces « à venir » consultables seulement, silhouettes capturées.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
import {configureNanoForge,discoverNanoBlueprint,normaliseNanoProfile,saveNanoProfile,recordMaintenanceWear} from '../dist/nano-forge.js';
import {normaliseMaintenance,wearEfficiency,MISSION_WEAR_FLOOR,isLivePart} from '../dist/nano-maintenance.js';
import {terminalItems,partState,repairPart,upgradePart,installVariant,itemSummary,isDormant} from '../dist/workshop-terminal-catalog.js';
import {createGameTerminalProfile,equipmentRepairOffer,repairAllEquipment} from '../dist/workshop-terminal-game.js';
import {parseBakedSilhouette} from '../dist/workshop-terminal-baked.js';
import {nanoWorkshopVRMenu} from '../dist/nano-workshop-panel.js';

const flat={height:()=>0,surfaces:()=>[],routes:[],lifts:[]};
const storage=()=>{const m=new Map();return{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),m};};
function fixture({hero='ghju',level=3,store=storage(),hideout=false}={}){
 const g=new ArenaGame([],()=>.5,flat,hero);g.configureWeaponAccess({mode:'campaign',level});g.nano=null;g.inHideout=hideout;
 configureNanoForge(g,{storage:store});g.nano.placed=true;g.nextWave=Infinity;g.toSpawn=0;return g;
}
const item=(family,id)=>terminalItems(family).find(i=>i.id===id);
const partOf=(it,id)=>it.parts.find(p=>p.id===id);

test('maintenance : la sauvegarde ne garde que des pièces valides, bornées', ()=>{
 const m=normaliseMaintenance({'arme-r9:canon':{condition:140,mark:9,variant:'inconnue',fabricated:['canon-court','<x>']},'MAUVAISE CLÉ':{condition:10},'arme-r9:laser':{condition:-3},'tenue-2:plastron':null});
 assert.deepEqual(Object.keys(m).sort(),['arme-r9:canon','arme-r9:laser']);
 assert.deepEqual(m['arme-r9:canon'],{condition:100,mark:4,variant:'standard',fabricated:['standard','canon-court']});
 assert.equal(m['arme-r9:laser'].condition,0);
 assert.deepEqual(normaliseNanoProfile({version:1,maintenance:'rien'}).maintenance,{});
 assert.deepEqual(normaliseNanoProfile({version:1,maintenance:{'gants:doigts':{condition:50,mark:1}}}).maintenance['gants:doigts'].condition,50);
});

test('effets réels : une pièce neuve est neutre, un canon usé et amélioré change les dégâts des tirs', ()=>{
 const g=fixture(),base=WEAPONS[g.weaponIndex];
 assert.equal(g.weapon.damage,base.damage,'aucune entrée = aucune différence');
 g.nano.profile.maintenance['arme-'+base.id+':canon']={condition:35,mark:1,variant:'standard',fabricated:['standard']};
 assert.equal(saveNanoProfile(g),true);
 const expected=base.damage*(1+.04)*wearEfficiency(35);
 assert.ok(Math.abs(g.weapon.damage-expected)<1e-9,g.weapon.damage+' ≠ '+expected);
 g.shoot({x:0,y:1.3,z:0},{x:0,y:0,z:-1});assert.ok(Math.abs(g.bullets[0].damage-expected)<1e-9);
 // Plastron usé : la tenue portée encaisse moins bien.
 g.nano.profile.maintenance['tenue-'+g.nano.profile.equippedSuit+':plastron']={condition:35,mark:0,variant:'standard',fabricated:['standard']};
 saveNanoProfile(g);assert.ok(Math.abs(g.nanoStats.armor-1/wearEfficiency(35))<1e-9);
});

test('usure de mission : seules les pièces utilisées s’usent, plancher à 5 %, sauvegarde ou annulation', ()=>{
 const store=storage(),g=fixture({store}),id=WEAPONS[g.weaponIndex].id;
 assert.ok(g.maintenanceUse,'suivi actif en campagne hors planque');
 for(let i=0;i<200;i++)g.event('shot',{weapon:id});
 const changes=recordMaintenanceWear(g,g.nanoWeapons);
 const canon=g.nano.profile.maintenance['arme-'+id+':canon'];
 assert.ok(canon&&canon.condition===92,JSON.stringify(changes));
 for(const c of changes){const [it,part]=c.key.split(':'),group=it.startsWith('arme-')?'weapon':it.startsWith('tenue-')?'suit':it;assert.ok(isLivePart(group,part),c.key);}
 assert.equal(JSON.parse(store.getItem([...store.m.keys()][0])).maintenance['arme-'+id+':canon'].condition,92,'écrit dans la sauvegarde nano');
 assert.deepEqual(recordMaintenanceWear(g,g.nanoWeapons),[],'appliquée une seule fois');
 canon.condition=7;for(let i=0;i<5000;i++)g.event('shot',{weapon:id});recordMaintenanceWear(g,g.nanoWeapons);
 assert.equal(canon.condition,MISSION_WEAR_FLOOR,'jamais hors service par l’usure');
 // Écriture impossible : l’usure n’est pas appliquée en mémoire non plus.
 const before=structuredClone(g.nano.profile.maintenance);store.setItem=()=>{throw Error('quota');};
 g.nano.profile.maintenance['arme-'+id+':canon'].condition=80;before['arme-'+id+':canon'].condition=80;
 for(let i=0;i<300;i++)g.event('shot',{weapon:id});
 assert.deepEqual(recordMaintenanceWear(g,g.nanoWeapons),[]);assert.deepEqual(g.nano.profile.maintenance,before);
 // Planque : aucun suivi d’usure.
 assert.equal(fixture({hideout:true}).maintenanceUse,null);
});

test('terminal relié au jeu : réparation payée et sauvegardée, annulée si l’écriture échoue', ()=>{
 const store=storage(),g=fixture({store,hideout:true}),id=WEAPONS[g.weaponIndex].id,profile=createGameTerminalProfile(g,'ghju');
 const it=item('weapons','arme-'+id),canon=partOf(it,'canon');
 g.nano.profile.balance=500;g.nano.profile.maintenance['arme-'+id+':canon']={condition:40,mark:0,variant:'standard',fabricated:['standard']};
 const snap=profile.snapshot(),r=repairPart(profile,it,canon);
 assert.equal(r.ok,true);assert.ok(profile.save());
 assert.equal(g.nano.profile.balance,500-r.cost);assert.equal(JSON.parse(store.getItem([...store.m.keys()][0])).maintenance['arme-'+id+':canon'].condition,100);
 // Échec d’écriture : l’interface restaure l’instantané (réserve et pièces).
 g.nano.profile.maintenance['arme-'+id+':canon'].condition=30;const saved=profile.snapshot();store.setItem=()=>{throw Error('quota');};
 assert.equal(repairPart(profile,it,canon).ok,true);assert.equal(profile.save(),false);profile.restore(saved);
 assert.equal(g.nano.profile.maintenance['arme-'+id+':canon'].condition,30);assert.equal(g.nano.profile.balance,saved.balance);
 assert.ok(snap.balance===500);
});

test('pièces sans mécanique : consultables, ni réparées ni améliorées, jamais écrites', ()=>{
 const g=fixture({hideout:true}),profile=createGameTerminalProfile(g,'ghju');g.nano.profile.balance=5000;
 const it=item('weapons','arme-'+WEAPONS[g.weaponIndex].id),dormant=it.parts.find(p=>isDormant(profile,p));
 assert.ok(dormant,'au moins une pièce à venir');
 assert.equal(partState(profile,it,dormant).condition,100);
 assert.equal(repairPart(profile,it,dormant).ok,false);assert.equal(upgradePart(profile,it,dormant).ok,false);
 assert.deepEqual(Object.keys(g.nano.profile.maintenance),[],'aucune entrée créée');
 assert.equal(itemSummary(profile,item('helmets',terminalItems('helmets')[0].id)).live,0,'casques : effets à venir');
});

test('variante d’une pièce à module : vrai module de la nano-forge, payé et sauvegardé', ()=>{
 const g=fixture({hideout:true}),profile=createGameTerminalProfile(g,'ghju'),index=g.weaponIndex;
 const it=item('weapons','arme-'+WEAPONS[index].id),canon=partOf(it,'canon');
 assert.equal(installVariant(profile,it,canon,'canon-court').ok,false,'plan requis');
 assert.equal(discoverNanoBlueprint(g,'canons'),true);g.nano.profile.balance=500;
 const r=installVariant(profile,it,canon,'canon-court');
 assert.equal(r.ok,true);assert.equal(r.persisted,true);
 assert.equal(g.nano.profile.weaponParts[index].barrel,'canon-court');assert.equal(g.nano.profile.balance,430);
 assert.equal(profile.modules.installed(it,canon),'canon-court');
});

test('VR : « Tout réparer » remet à neuf l’équipement accessible au même prix que l’écran', ()=>{
 const g=fixture({hideout:true}),id=WEAPONS[g.weaponIndex].id;g.nano.profile.balance=40;
 g.nano.profile.maintenance['arme-'+id+':canon']={condition:50,mark:0,variant:'standard',fabricated:['standard']};
 g.nano.profile.maintenance['gants:doigts']={condition:80,mark:0,variant:'standard',fabricated:['standard']};
 const offer=equipmentRepairOffer(g,'ghju');assert.equal(offer.count,2);assert.ok(offer.cost>40&&!offer.affordable);
 const menu=nanoWorkshopVRMenu({game:g,family:'laser',slot:null,onFamily(){},onSlot(){},onFit(){},repair:{...offer,onSelect(){}}});
 assert.equal(menu.buttons[0].label,'Tout réparer');assert.equal(menu.buttons[0].disabled,true);
 assert.equal(repairAllEquipment(g,'ghju').ok,false);assert.equal(g.nano.profile.balance,40);
 g.nano.profile.balance=1000;const r=repairAllEquipment(g,'ghju');
 assert.equal(r.ok,true);assert.equal(r.cost,offer.cost);assert.equal(g.nano.profile.balance,1000-offer.cost);
 assert.equal(g.nano.profile.maintenance['gants:doigts'].condition,100);assert.equal(equipmentRepairOffer(g,'ghju').count,0);
});

test('silhouettes capturées : 2 héroïnes × 6 tenues, lisibles, cadrages et repères présents', ()=>{
 const dir=new URL('../dist/assets/terminal/',import.meta.url),files=readdirSync(dir).filter(f=>f.endsWith('.bin.gz'));
 assert.equal(files.length,12);
 for(const f of files)assert.ok(statSync(new URL(f,dir)).size<900_000,f);
 const raw=gunzipSync(readFileSync(new URL('silhouette-lylu-6.bin.gz',dir))),buffer=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
 const data=parseBakedSilhouette(T,buffer);
 assert.deepEqual([...data.meshes.keys()].sort(),[0,1,2,3,4]);
 for(const geo of data.meshes.values()){geo.computeBoundingBox();assert.ok(geo.boundingBox.max.y<2.2&&geo.boundingBox.min.y>-.2);}
 for(const id of ['tenue-6','casque-6','gants','bras']){const shot=data.items[id];assert.ok(shot&&shot.frame&&Object.keys(shot.anchors).length,id);}
});
