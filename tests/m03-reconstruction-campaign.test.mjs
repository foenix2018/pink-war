import test from 'node:test';
import assert from 'node:assert/strict';
import {STORY_MAPS} from '../dist/story-map-data.js';
import {m03ChapterURL,m03NextChapterURL,m03PreviewMaps} from '../dist/m03-reconstruction-campaign.js';

test('la carte d’essai affiche le tracé reconstruit et conserve un accès à l’original',()=>{
  const params=new URLSearchParams('m03=reconstruction');
  assert.equal(m03ChapterURL(params),'./niveau3-reconstruction.html');
  assert.equal(m03ChapterURL(params,'legacy'),'./niveau3.html?m03=legacy');
  assert.equal(m03ChapterURL(new URLSearchParams()),'./niveau3-reconstruction.html');
  assert.equal(m03ChapterURL(new URLSearchParams(),'bis'),'./niveau3bis.html');
  assert.equal(m03ChapterURL(new URLSearchParams('m03=legacy')),'./niveau3.html');
  const staged=m03PreviewMaps(STORY_MAPS);
  assert.equal(staged.length,STORY_MAPS.length);
  assert.equal(staged.find(c=>c.n===3).d.length,12);
  assert.equal(staged.find(c=>c.n===3).d.at(-1).id,'arrimage');
  assert.equal(staged.find(c=>c.n===3).photo,false);
  assert.equal(staged.find(c=>c.n===4),STORY_MAPS.find(c=>c.n===4));
});
test('la sortie du chapitre 3 conserve héros et moteur vers le niveau 4',()=>{
  const url=m03NextChapterURL('https://pink-war.vercel.app/niveau3-reconstruction.html',{characterId:'lylu',quality:'low',renderer:'webgl'});
  assert.equal(url.pathname,'/niveau4.html');
  assert.equal(url.searchParams.get('character'),'lylu');
  assert.equal(url.searchParams.get('autostart'),'1');
  assert.equal(url.searchParams.get('quality'),'low');
  assert.equal(url.searchParams.get('renderer'),'webgl');
});
