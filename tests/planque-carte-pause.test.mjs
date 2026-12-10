import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {campaignStorySource} from '../dist/campaign-story-source.js';
import {prepareZoneStart} from '../dist/story-start.js';
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('only the annotated controls appear in the compact refuge menu',()=>{
 const html=read('planque.html'),menu=html.match(/<dialog id="refuge-menu"[\s\S]*?<\/dialog>/)?.[0]??'';
 for(const id of ['refuge-menu-close','view','overview-view','drone-view','civil-portrait','civil-outfit','pause-button'])assert.ok(menu.includes('id="'+id+'"'));
 assert.match(menu,/GHJU[\s\S]*LYLU/);
 assert.match(menu,/>Accueil</);
 assert.doesNotMatch(menu,/data-station|data-refuge-action|stow-weapon|hub-nav/);
});
test('refuge and home use one map component, including the rebuilt Convoi',()=>{
 const a=read('entry.js'),b=read('planque.js');
 for(const s of [a,b]){assert.match(s,/story-map\.js\?v=m03-campagne-reconstruite-1/);assert.match(s,/campaignStorySource/);}
 const src=campaignStorySource(()=>'lylu');
 assert.equal(src.maps.length,20);
 assert.equal(src.maps.find(m=>m.n===3).d[0].n,'Avenue des Secours');
 assert.equal(src.hero(),'lylu');
 assert.match(b,/if\(!prepareHideoutDeparture\(game,[\s\S]+map\.zone\.prepareZoneStart/);
});
test('a zone departure targets the selected hero, not the other checkpoint',()=>{
 const data=new Map([['pink-wars-m09-checkpoint-v1-ghju','keep']]);
 const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const map=campaignStorySource(()=>'lylu').maps.find(m=>m.n===9),stage=map.d[1].s;
 const p=prepareZoneStart({level:9,hero:'lylu',stage,ids:map.ids,storage});
 assert.equal(p.resume,true);assert.equal(JSON.parse(data.get('pink-wars-m09-checkpoint-v1-lylu')).stage,stage);
 assert.equal(data.get('pink-wars-m09-checkpoint-v1-ghju'),'keep');
});
