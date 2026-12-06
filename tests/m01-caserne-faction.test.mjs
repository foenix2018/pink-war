import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(f)=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');

test('Station 07 retains its AEGIS identity without the former confiscation projection',()=>{
 const art=read('m01-extension-art.js');
 assert.match(art,/AEGIS · STATION 07/);
 assert.match(art,/SORTIE DE SECOURS · NE PAS STATIONNER/);
 assert.doesNotMatch(art,/ZONE CONFISQUÉE|VÉHICULES SAISIS|sealTex/);
 assert.match(art,/streamM01Bay\(d,model/);
});
test('ORDRE interference remains a story event, not station ownership',()=>{
 const story=read('m01-extension-story.js');
 assert.match(story,/STATION AEGIS 07 · SALLE DE VEILLE/);
 assert.match(story,/ORDRE a verrouillé la porte/);
 assert.match(story,/Aucun véhicule ne quitte le hangar sans autorisation du réseau/);
 assert.match(story,/On sort quand même/);
});
