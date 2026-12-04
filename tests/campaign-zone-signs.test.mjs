import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {extraObstacles,INTERACTIONS} from '../dist/m03-layout.js';
import {M03_GUIDE_PLATES} from '../dist/m03-immersion.js';
import {M05_DIRECTION_PLATES,M05_EXIT_PLATES} from '../dist/m05-direction-plates.js';
import {M08_ROUTE_PLATES,m08ReaderArrow,M08_LIFT_WAYFINDING} from '../dist/m08-route-plates.js';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('convoi retains every named approach, with no phantom advertising post collider',()=>{
 assert.deepEqual(M03_GUIDE_PLATES.map(x=>x.id),['annexe','nord','atelier','a3','gare','bretelle']);
 assert.equal(extraObstacles().some(x=>x.kind==='sign-post'),false);
 assert.ok(INTERACTIONS.some(x=>x.id==='balise'));
 const art=source('m03-art.js');
 assert.match(art,/for\(const p of M03_GUIDE_PLATES\)/);
 assert.match(art,/BROUILLAGE ORDRE/);
 assert.doesNotMatch(art,/signs\.(?:advert|blade)|createStreetSignSupports/);
});
test('Ligne 9 and JANUS keep authored directions without mass signs repeating a single direction or rack label',()=>{
 assert.ok(M05_DIRECTION_PLATES.length>=5);
 assert.ok(M05_EXIT_PLATES.length>=2);
 const metro=source('ligne9-art.js');
 assert.match(metro,/\[\.\.\.M05_DIRECTION_PLATES,\.\.\.M05_EXIT_PLATES\]/);
 assert.doesNotMatch(metro,/⇠ SORTIE|DORMEZ CERTIFIÉ/);
 const janus=source('m08-art.js');
 assert.ok(M08_ROUTE_PLATES.some(o=>o.id==='archives'&&o.label==='ARCHIVES HELIX'));
 assert.ok(M08_ROUTE_PLATES.some(o=>o.id==='securite'&&o.label==='SALLE DE SÉCURITÉ'));
 assert.match(m08ReaderArrow(M08_LIFT_WAYFINDING),/^[↑←→]$/);
 assert.match(janus,/for\(const p of M08_ROUTE_PLATES\)/);
 assert.match(janus,/CO[N]SOLE CHEF DE SALLE/);
 assert.doesNotMatch(janus,/signs\.advert|LIGNE A · CÔTÉ MAINTENANCE/);
});
test('doors and functional room displays stay distinguishable from decoration',()=>{
 const refuge=source('aegis-refuge-art.js');
 assert.match(refuge,/\['SALLE DE REPOS','ESPACE COMMUN'/);
 assert.match(refuge,/sign\('STAND AEGIS','SAS DE QUALIFICATION'/);
 assert.match(refuge,/CONSULTER LE REGISTRE/);
 assert.doesNotMatch(refuge,/QUALIFICATION \/ AEGIS|RÉSEAU INTÉRIEUR AEGIS/);
});
