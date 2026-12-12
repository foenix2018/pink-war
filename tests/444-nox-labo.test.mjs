import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {replaceDockFoyer} from '../dist/aegis-companion-docks.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan,DISTRICT_PLACES} from '../dist/hideout-district-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {NOX_LAB,NOX_LAB_COLLIDERS} from '../dist/hideout-nox-lab-layout.js';
import {NOX_PERSONA,NOX_LAB_GREETINGS,NOX_LAB_TOPICS,NOX_LAB_GRUMBLES,createNoxTalk} from '../dist/nox-character.js';

const layout=()=>{const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],l);replaceDockFoyer([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);return l;};

test('le labo de NOX occupe l\'aile ingénierie, avec une station accessible et des volumes pleins',()=>{
 const l=layout(),nav=createHideoutNavigation(l),s=l.stations.find(x=>x.id===NOX_LAB.station.id);
 assert.ok(s,'station'); assert.equal(s.room,'aegis-engineering'); assert.ok(DISTRICT_PLACES.some(p=>p.id===s.id));
 const [x1,z1,x2,z2]=NOX_LAB.bounds;
 assert.ok(s.x>x1&&s.x<x2&&s.z>z1&&s.z<z2,'station dans l\'aile');
 assert.ok(nav.free(s.x,s.z,0),'station libre'); assert.ok(nav.path(l.spawn,s)?.length,'route jusqu\'à NOX');
 for(const c of NOX_LAB_COLLIDERS){
  assert.ok(c.x-c.w/2>=x1&&c.x+c.w/2<=x2&&c.z-c.d/2>=z1&&c.z+c.d/2<=z2,c.kind+' dans l\'aile');
  assert.ok(l.colliders.some(k=>k.kind===c.kind&&k.x===c.x&&k.z===c.z&&Math.abs(k.hx-c.w/2)<1e-9),c.kind+' collider');
  assert.ok(!nav.free(c.x,c.z,0),c.kind+' plein');
 }
 // La table ne coupe ni la porte de l'aile (x 17–20, z 2,25) ni les établis, générateurs et baies.
 const t=NOX_LAB.table; assert.ok(t.z-t.d/2>3.2,'couloir d\'entrée dégagé');
 for(const p of [{x:18.5,z:3.1},{x:15.5,z:3.1},{x:21.6,z:3.1}])assert.ok(nav.free(p.x,p.z,0),'couloir '+p.x);
});

test('NOX est une tête brûlée : répliques écrites à la main, grossières mais sans insulte visant un groupe',()=>{
 assert.equal(NOX_PERSONA.archetype,'tête brûlée'); assert.ok(NOX_PERSONA.creed.length>10);
 const all=[...NOX_LAB_GREETINGS,...NOX_LAB_GRUMBLES,...NOX_LAB_TOPICS.flatMap(t=>t.replies)];
 assert.ok(all.length>=20); assert.equal(new Set(all.map(r=>r.id)).size,all.length,'ids uniques');
 for(const r of all)assert.ok(r.text.length>20&&r.text.length<260,r.id);
 assert.ok(all.filter(r=>/putain|bordel|merde|con[s ,.!?]/i.test(r.text)).length>=8,'langage de tête brûlée');
 const banned=/n[èe]gre|p[ée]d[ée]|pute|salope|enculé|youpin|bougnoul|tapette|viol|nazi/i;
 for(const r of all)assert.ok(!banned.test(r.text),'pas de propos haineux ni sexuels : '+r.id);
 assert.deepEqual(NOX_LAB_TOPICS.map(t=>t.id),['how','plan','calm']);
});

test('le dialogue est déterministe et ne répète pas une réplique avant d\'avoir tout dit',()=>{
 const a=createNoxTalk(7),b=createNoxTalk(7);
 const run=t=>[t.current.id,...['how','how','how','how','plan','calm'].map(id=>t.ask(id).id)];
 assert.deepEqual(run(a),run(b));
 const t=createNoxTalk(3),seen=new Set();
 for(let i=0;i<4;i++)seen.add(t.ask('how').id); assert.equal(seen.size,4,'quatre répliques distinctes avant répétition');
 assert.ok(t.greet().text&&t.turns===0);
});

test('le modèle de NOX allongé est livré, sans animation superflue, et le module de scène le charge à distance',()=>{
 const f=new URL('../dist/assets/nox/nox-lab.glb',import.meta.url); assert.ok(existsSync(f));
 const buf=readFileSync(f),len=buf.readUInt32LE(12),json=JSON.parse(buf.subarray(20,20+len).toString());
 assert.equal(json.animations.length,1); assert.equal(json.animations[0].name,'nox_idle'); assert.ok(buf.length<3_200_000);
 const src=readFileSync(new URL('../dist/hideout-nox-lab.js',import.meta.url),'utf8');
 assert.match(src,/loadDistance/); assert.match(src,/nox_idle|animations/); assert.ok(!/DirectionalLight|PointLight|SpotLight/.test(src),'aucune lumière dynamique');
 const pl=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(pl,/createNoxLab\(/); assert.match(pl,/noxLab\?\.update\(/); assert.match(pl,/noxTalk\.current\.text/);
});
