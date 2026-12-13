import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderSignature} from '../dist/m16-signature.js';
import {SIGNATURE_CASING} from '../dist/m16-fixed-plaques.js';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('aucune plaque ni son boîtier ne sont créés sur les portiques, mais éclairage et emblèmes restent',()=>{
 const frame={x:1,y:12,z:2,span:9,alongX:false,depth:3.4,color:'pink',main:true,title:'PANCARTE',sub:'INDICATION'};
 const boxes=[],effects={tubes:0,banners:0,signs:0};
 renderSignature({frames:[frame]},{box:(...x)=>boxes.push(x),beam(){},tube(){effects.tubes++},banner(){effects.banners++},light(){},sign(){effects.signs++},wayfinding:false});
 assert.equal(effects.signs,0);
 assert.equal(effects.tubes,2);
 assert.equal(effects.banners,2);
 assert.ok(!boxes.some(x=>x[3]===SIGNATURE_CASING.w&&x[4]===SIGNATURE_CASING.h&&x[5]===SIGNATURE_CASING.d));
});
test('N16 ne crée plus de pancartes, sans supprimer les emblèmes ni les indications utiles',()=>{
 const art=source('m16-art.js'),route=source('niveau16.js');
 assert.doesNotMatch(art,/createMapInfoPanel|memoryTrailPlaque\(/);
 assert.match(art,/mountedSignCount=0/);
 assert.match(art,/wayfinding:false/);
 assert.match(art,/createObjectiveStation\(T,root,it/);
 assert.match(route,/combatHud\.setObjective\(/);
 assert.match(source('m16-evac-art.js'),/fillText\('AEGIS'/);
 assert.match(source('m16-pink-entry-finish.js'),/fillText\('PINK'/);
});
