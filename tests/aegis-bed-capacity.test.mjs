import test from 'node:test';
import assert from 'node:assert/strict';
import {REFUGE_STAFF} from '../dist/aegis-refuge-layout.js';
import {AEGIS_EXTRA_SEATS,AEGIS_ROUTINE_RESIDENTS} from '../dist/aegis-refuge-life.js';
import {NANO_TECHS} from '../dist/nano-techniciens.js';
import {EQUIPE_IDS} from '../dist/aegis-service.js';
import {AEGIS_FEATURED_CAST} from '../dist/aegis-featured-cast.js';
import {REFUGE_SLEEP_SLOTS} from '../dist/aegis-resident-clock.js';
import {APARTMENT_V3_FIXTURES} from '../dist/aegis-apartment-v3.js';
import {ZC_DATA} from '../dist/aegis-zone-c-data.js';
import {zcPoint,wrapZoneCNavigation} from '../dist/aegis-zone-c-layout.js';
const ids=a=>a.map(x=>typeof x==='string'?x:x.id);
const areaAB=new Set([...ids(REFUGE_STAFF),...ids(AEGIS_EXTRA_SEATS),...ids(AEGIS_ROUTINE_RESIDENTS),...ids(NANO_TECHS),...EQUIPE_IDS,...Object.keys(AEGIS_FEATURED_CAST)]);
// Count every available horticulture work station, even though the game
// caps visible actors at 5 on desktop and 3 on phone. The -resident
// positions are bedroom approach anchors, not extra spawned people.
const growers=ZC_DATA.workers.filter(p=>p.id.startsWith('zc-grow'));
const privateBeds=APARTMENT_V3_FIXTURES.filter(p=>p.kind==='bed');
const cBeds=ZC_DATA.colliders.filter(p=>/^zc-baraque-.*-bed$/.test(p.id));
const commonBeds=new Set([...REFUGE_SLEEP_SLOTS.map(p=>p.slot),...ids(cBeds)]);
const heroes=['ghju','lylu'];
const residents=new Set([...areaAB,...ids(growers),...heroes,'commander-tony-story-reserve']);
const allBeds=commonBeds.size+privateBeds.length;
test('Réserve durable : couchages disponibles pour 4/3 des humains uniques, même avec tous les postes horticoles et Tony',()=>{
 const minimum=Math.ceil(4*residents.size/3);
 assert.ok(new Set(ZC_DATA.workers.filter(p=>p.id.endsWith('-resident')).map(p=>p.id.replace(/-resident$/,'-bed'))).size===cBeds.length);
 assert.equal(commonBeds.size,REFUGE_SLEEP_SLOTS.length+cBeds.length);
 assert.ok(allBeds>=minimum,'Couchages insuffisants à population maximale');
 // Même sans utiliser les suites des héros comme lits collectifs, la marge
 // demandée est conservée pour l'ensemble du refuge.
 assert.ok(commonBeds.size>=minimum);
 console.log('CAPACITE',JSON.stringify({uniqueAB:areaAB.size,uniqueCReserved:growers.length,heroes:heroes.length,reserveTony:1,humansReserved:residents.size,min:minimum,bedsA:REFUGE_SLEEP_SLOTS.length,bedsC:cBeds.length,privateBeds:privateBeds.length,commonBeds:commonBeds.size,totalBeds:allBeds,spare:allBeds-residents.size,sparePercent:+((allBeds/residents.size-1)*100).toFixed(1),commonSpare:commonBeds.size-residents.size,uniqueABIds:[...areaAB],zoneCWorkIds:ids(growers)}));
});
test('Les douze lits réellement placés dans les baraquements C sont atteignables, y compris les étages',()=>{
 const nav=wrapZoneCNavigation({path:()=>null,free:()=>false,inRoom:()=>false},{}),start=zcPoint(0,20,0);
 for(const bed of cBeds){
  assert.ok(bed.w>=1&&bed.d>=2,'gabarit '+bed.id);
  const approach=ZC_DATA.workers.find(p=>p.id===bed.id.replace(/-bed$/,'-resident'));assert.ok(approach);
  const p=zcPoint(approach.u,approach.s,approach.h);
  assert.ok(nav.free(p.x,p.z,p.y),bed.id+' non libre');
  const route=nav.path(start,p);assert.ok(route?.length,bed.id+' inaccessible');
  assert.ok(Math.hypot(route.at(-1).x-p.x,route.at(-1).z-p.z)<.4&&Math.abs(route.at(-1).elevation-p.elevation)<.2);
 }
});
