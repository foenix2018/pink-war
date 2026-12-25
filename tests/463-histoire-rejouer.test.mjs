import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STORY_MAPS} from '../dist/story-map-data.js';
import {buildCards,nextStoryChapter,storyStatus,replayStatus,storyCardIndex,storyResume,readStoryMode,writeStoryMode,normalizeStoryMode,STORY_MODE_KEY} from '../dist/story-map-model.js';

import {fromStart} from '../dist/creator-mode.js';
import {prepareZoneStart} from '../dist/story-start.js';
import {M19_STAGES,readM19Checkpoint} from '../dist/m19-checkpoint-index.js';

const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
const mem=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))};};
const done=n=>Object.fromEntries(STORY_MAPS.filter(m=>m.n<=n).map(m=>[m.n,{state:'completed',heroes:[]}]));
const cards=buildCards(STORY_MAPS);

test('le mode Histoire impose le premier chapitre non terminé, dans l’ordre de la campagne',()=>{
  assert.equal(nextStoryChapter({}),1,'partie neuve : chapitre 1');
  assert.equal(nextStoryChapter(done(5)),6);
  assert.equal(nextStoryChapter({...done(5),6:{state:'checkpoint',heroes:['ghju']}}),6,'un chapitre en cours reste le chapitre imposé');
  assert.equal(nextStoryChapter(done(20)),null,'histoire terminée');
  // un trou dans la progression : l’histoire reprend au premier chapitre manquant, pas au plus avancé
  assert.equal(nextStoryChapter({1:{state:'completed'},2:{state:'completed'},4:{state:'completed'}}),3);
});

test('statut des cartes en mode Histoire : une seule à jouer, les autres consultables seulement',()=>{
  const p=done(5);
  const by=n=>storyStatus(cards.find(c=>c.kind==='map'&&c.map.n===n),p,STORY_MAPS);
  assert.equal(by(5),'done');assert.equal(by(6),'story');assert.equal(by(7),'locked');assert.equal(by(20),'locked');
  assert.equal(storyStatus(cards[0],p,STORY_MAPS),'free','le préquel reste lisible');
  assert.equal(storyStatus(cards.at(-1),p,STORY_MAPS),'bonus','la Brèche est hors campagne');
  const playable=cards.filter(c=>storyStatus(c,p,STORY_MAPS)==='story');assert.equal(playable.length,1);
  assert.equal(cards[storyCardIndex(cards,p,STORY_MAPS)].map.n,6,'la carte s’ouvre sur le chapitre imposé');
  assert.equal(cards[storyCardIndex(cards,done(20),STORY_MAPS)].map.n,20,'histoire finie : dernier chapitre');
});

test('le mode Histoire reprend à la zone du point de contrôle, sinon au début',()=>{
  const m9=STORY_MAPS.find(m=>m.n===9);
  const fresh=storyResume(m9,{chapterState:'unplayed',save:null});assert.equal(fresh.zone,0);assert.equal(fresh.stage,m9.d[0].s);
  const mid=m9.d[3],resumed=storyResume(m9,{chapterState:'checkpoint',save:{stage:mid.s}});
  assert.equal(resumed.zone,3);assert.equal(resumed.stage,mid.s);
  const m5=STORY_MAPS.find(m=>m.n===5);assert.equal(storyResume(m5,{chapterState:'checkpoint',save:{stage:4}}).stage,0,'chapitres sans reprise par zone : début');
});

test('« Rejouer un niveau » ne propose que les chapitres déjà joués (terminés ou en cours)',()=>{
  const p={...done(5),6:{state:'checkpoint',heroes:['lylu']}};
  const by=n=>replayStatus(cards.find(c=>c.kind==='map'&&c.map.n===n),p);
  assert.equal(by(1),'ok');assert.equal(by(5),'ok');assert.equal(by(6),'ok','un chapitre en cours se rejoue');
  assert.equal(by(7),'unplayed');assert.equal(by(20),'unplayed');
  assert.equal(replayStatus(cards[0],p),'ok');assert.equal(replayStatus(cards.at(-1),p),'ok','la Brèche reste libre');
  assert.equal(cards.filter(c=>c.kind==='map'&&replayStatus(c,{})==='unplayed').length,20,'partie neuve : rien à rejouer');
  assert.match(read('story-map.js'),/PAS ENCORE JOUÉ · COMMENCE-LE EN MODE « HISTOIRE »/);
});

test('le mode choisi est mémorisé et vaut « Histoire » par défaut',()=>{
  const s=mem();assert.equal(readStoryMode(s),'story');assert.equal(readStoryMode(null),'story');
  writeStoryMode(s,'replay');assert.equal(s.getItem(STORY_MODE_KEY),'replay');assert.equal(readStoryMode(s),'replay');
  writeStoryMode(s,'n’importe quoi');assert.equal(readStoryMode(s),'story');assert.equal(normalizeStoryMode('replay'),'replay');
  const broken={getItem(){throw new Error('x');},setItem(){throw new Error('x');}};assert.equal(readStoryMode(broken),'story');writeStoryMode(broken,'replay');
});

test('la carte et l’accueil sont câblés : interrupteur, verrous, reprise au point de contrôle, JOUER de l’accueil = suite logique',()=>{
  const map=read('story-map.js'),entry=read('entry.js'),css=read('story-map.css');
  assert.match(map,/HISTOIRE/);assert.match(map,/REJOUER UN NIVEAU/);
  assert.match(map,/CONTINUER L’HISTOIRE/);assert.match(map,/VERROUILLÉ · TERMINEZ D’ABORD/);
  assert.match(map,/storyResume\(map,stateInfo\(c\)\)/,'le mode Histoire reprend au point de contrôle');
  assert.match(map,/if\(statusOf\(c\)!=='story'\)\{bump\('locked'\);return;\}/,'un chapitre verrouillé ne se lance pas, même à Entrée');
  assert.match(map,/play\.disabled=true/);
  assert.match(css,/\.sm-modes/);assert.match(css,/\.sm-play:disabled/);
  assert.match(entry,/nextStoryChapter/);assert.match(entry,/onMode:/);
  assert.match(entry,/if\(!requestedMode&&character!=='nox'\)/,'un lien direct ?mode= n’est pas écrasé');
  assert.match(read('planque.js'),/story-map\.js\?v=[^']*histoire-2/,'la carte de la planque a le même interrupteur');
});

test('mode Créateur : tous les chapitres s’ouvrent dans « Rejouer un niveau », sans toucher au mode Histoire',()=>{
  for(const c of cards)assert.equal(replayStatus(c,{},{creator:true}),'ok');
  assert.equal(storyStatus(cards.find(c=>c.map?.n===12),{},STORY_MAPS),'locked','l’histoire reste dans l’ordre');
  assert.match(read('story-map.js'),/creatorEnabled/);
  const u=new URL(fromStart('./niveau4.html?character=lylu&resume=1',4));assert.equal(u.searchParams.get('resume'),'0');assert.equal(u.searchParams.get('restart'),null);
  assert.equal(new URL(fromStart('./niveau3.html',3,'jeton')).searchParams.get('restart'),'jeton');
});

test('chapitre 19 : les zones de la carte sont les vraies étapes ; la première rejoue le largage',()=>{
  const m=STORY_MAPS.find(x=>x.n===19),s=mem();s.removeItem=k=>s.setItem(k,'null');
  assert.deepEqual(m.ids,[...M19_STAGES]);assert.deepEqual(m.d.map(d=>d.s),[0,3,4,5,6,7,8,9,11]);
  for(const d of m.d.slice(1)){assert.equal(prepareZoneStart({level:19,hero:'lylu',stage:d.s,ids:m.ids,storage:s}).resume,true);assert.equal(readM19Checkpoint('lylu',s).stage,d.s,d.n);}
  s.setItem('pink-wars-ile-v1-lylu','{"version":1,"etape":2}');
  assert.equal(prepareZoneStart({level:19,hero:'lylu',stage:0,ids:m.ids,storage:s}).resume,false);
  assert.equal(readM19Checkpoint('lylu',s),null);assert.equal(s.getItem('pink-wars-ile-v1-lylu'),'null');
});
